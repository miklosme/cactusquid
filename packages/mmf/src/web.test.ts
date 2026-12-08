import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { encodePng } from "@cactusquid/pack";
import { decodePngRgba, loadMmfDumpFromDir } from "./node.ts";
import { MmfRuntime } from "./runtime.ts";
import {
  attachMmfKeyboard,
  decodePngRgbaAsync,
  eventToMmfVirtualKey,
  hydrateMmfPack,
  isPageControlTarget,
  MmfFrameLoop,
  MmfFramePacer,
  mmfVolumeToGain,
  MmfWebAudio,
  planMmfAudioPreload,
  serializeMmfPack,
  shouldHandleMmfKeyEvent,
  type AtlasPlacement,
  type MmfFrameLoopHooks,
} from "./web.ts";

const DUNGEON_DUMP = resolve(import.meta.dir, "../../../decompiled/dungeon");

interface FakeSource {
  buffer: AudioBuffer | null;
  loop: boolean;
  connectedTo: unknown[];
  startedWith: number[][] | null;
  stopped: boolean;
  disconnected: boolean;
  onended: (() => void) | null;
  connect(dest: unknown): void;
  disconnect(): void;
  start(...args: number[]): void;
  stop(): void;
}

interface FakeGain {
  gain: { value: number };
  connectedTo: unknown[];
  disconnected: boolean;
  connect(dest: unknown): void;
  disconnect(): void;
}

function makeFakeAudioContext(initialState: AudioContextState = "running") {
  let state: AudioContextState = initialState;
  const sources: FakeSource[] = [];
  const gains: FakeGain[] = [];
  let resumeCalls = 0;
  let suspendCalls = 0;
  let closeCalls = 0;
  const destination = { kind: "destination" };

  const ctx = {
    get state() {
      return state;
    },
    destination,
    onstatechange: null as (() => void) | null,
    createGain(): FakeGain {
      const g: FakeGain = {
        gain: { value: 1 },
        connectedTo: [],
        disconnected: false,
        connect(dest: unknown) {
          this.connectedTo.push(dest);
        },
        disconnect() {
          this.disconnected = true;
        },
      };
      gains.push(g);
      return g;
    },
    createBufferSource(): FakeSource {
      const s: FakeSource = {
        buffer: null,
        loop: false,
        connectedTo: [],
        startedWith: null,
        stopped: false,
        disconnected: false,
        onended: null,
        connect(dest: unknown) {
          this.connectedTo.push(dest);
        },
        disconnect() {
          this.disconnected = true;
        },
        start(...args: number[]) {
          this.startedWith = [...(this.startedWith ?? []), args];
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(s);
      return s;
    },
    async decodeAudioData(arr: ArrayBuffer): Promise<AudioBuffer> {
      const len = arr.byteLength;
      return { duration: len / 1000, length: len, sampleRate: 44100, numberOfChannels: 1 } as unknown as AudioBuffer;
    },
    async resume(): Promise<void> {
      resumeCalls++;
      state = "running";
      ctx.onstatechange?.();
    },
    async suspend(): Promise<void> {
      suspendCalls++;
      state = "suspended";
    },
    async close(): Promise<void> {
      closeCalls++;
      state = "closed";
    },
  };

  return {
    ctx: ctx as unknown as AudioContext,
    sources,
    gains,
    get resumeCalls() {
      return resumeCalls;
    },
    get suspendCalls() {
      return suspendCalls;
    },
    get closeCalls() {
      return closeCalls;
    },
  };
}

describe("@cactusquid/mmf/web", () => {
  test("eventToMmfVirtualKey maps MMF2 Windows VK codes including unified Shift and layout letters", () => {
    expect(eventToMmfVirtualKey({ key: "Enter", code: "Enter" })).toBe(13);
    expect(eventToMmfVirtualKey({ key: "Enter", code: "NumpadEnter" })).toBe(13);
    expect(eventToMmfVirtualKey({ key: "Escape", code: "Escape" })).toBe(27);
    expect(eventToMmfVirtualKey({ key: "Shift", code: "ShiftLeft" })).toBe(16);
    expect(eventToMmfVirtualKey({ key: "Shift", code: "ShiftRight" })).toBe(16);
    expect(eventToMmfVirtualKey({ key: "ArrowLeft", code: "ArrowLeft" })).toBe(37);
    expect(eventToMmfVirtualKey({ key: "ArrowRight", code: "ArrowRight" })).toBe(39);
    expect(eventToMmfVirtualKey({ key: "z", code: "KeyZ" })).toBe(90);
    expect(eventToMmfVirtualKey({ key: "Z", code: "KeyY" })).toBe(90); // QWERTZ layout Z key
    expect(eventToMmfVirtualKey({ key: "a", code: "KeyQ" })).toBe(65); // AZERTY layout A key
    expect(eventToMmfVirtualKey({ key: "Dead", code: "KeyR" })).toBe(82); // fallback to physical code
  });

  test("decodePngRgbaAsync preserves exact straight RGBA including low-alpha pixels", async () => {
    const raw60 = new Uint8Array(readFileSync(resolve(DUNGEON_DUMP, "images/0060.png")));
    const syncImg = decodePngRgba(raw60);
    const asyncImg = await decodePngRgbaAsync(raw60);
    expect(asyncImg.width).toBe(syncImg.width);
    expect(asyncImg.height).toBe(syncImg.height);
    expect(Array.from(asyncImg.data.slice(0, 4))).toEqual([255, 255, 254, 7]);
    expect(Buffer.compare(asyncImg.data, syncImg.data)).toBe(0);
  });

  test("serializeMmfPack + hydrateMmfPack round-trips Dungeon with bit-exact screenshots", async () => {
    const orig = loadMmfDumpFromDir(DUNGEON_DUMP);

    // Shelf-pack all images into one PNG atlas.
    const imgs = [...orig.images.values()].sort((a, b) => b.height - a.height || b.width - a.width);
    const atlasW = 1024;
    let x = 0;
    let y = 0;
    let rowH = 0;
    const placements = new Map<number, AtlasPlacement>();
    for (const img of imgs) {
      if (x + img.width > atlasW) {
        x = 0;
        y += rowH;
        rowH = 0;
      }
      placements.set(img.handle, { ax: x, ay: y });
      x += img.width;
      if (img.height > rowH) rowH = img.height;
    }
    const atlasH = y + rowH;
    const atlasData = new Uint8Array(atlasW * atlasH * 4);
    for (const img of imgs) {
      const p = placements.get(img.handle)!;
      const rowBytes = img.width * 4;
      for (let ry = 0; ry < img.height; ry++) {
        atlasData.set(
          img.rgba.subarray(ry * rowBytes, (ry + 1) * rowBytes),
          ((p.ay + ry) * atlasW + p.ax) * 4,
        );
      }
    }

    const atlasPng = encodePng({ width: atlasW, height: atlasH, data: atlasData });
    const pack = serializeMmfPack(orig, { file: "atlas.png", width: atlasW, height: atlasH }, placements);
    const jsonRoundTrip = JSON.parse(JSON.stringify(pack));
    const decodedAtlas = await decodePngRgbaAsync(atlasPng);
    const hydrated = hydrateMmfPack(jsonRoundTrip, decodedAtlas);

    expect(hydrated.images.size).toBe(orig.images.size);
    expect(hydrated.objects.size).toBe(orig.objects.size);
    expect(hydrated.frames.length).toBe(orig.frames.length);

    // Run both runtimes identically and compare title + gameplay screenshots byte for byte.
    const rtA = new MmfRuntime(orig, { seed: 7 });
    const rtB = new MmfRuntime(hydrated, { seed: 7 });
    for (let i = 0; i < 30; i++) {
      rtA.step([]);
      rtB.step([]);
    }
    expect(Buffer.compare(rtA.screenshot().data, rtB.screenshot().data)).toBe(0);

    rtA.step([13]);
    rtB.step([13]);
    for (let i = 0; i < 30; i++) {
      rtA.step([]);
      rtB.step([]);
    }
    expect(rtA.frame).toBe(2);
    expect(rtB.frame).toBe(2);
    expect(Buffer.compare(rtA.screenshot().data, rtB.screenshot().data)).toBe(0);
  });

  test("MmfWebAudio handles numbered channels, loops, channel volumes, suspended unlock, and stopAll", async () => {
    const fake = makeFakeAudioContext("suspended");
    const fetchedUrls: string[] = [];
    const sounds = [
      { handle: 0, name: "jump", format: "WAV", file: "sounds/000_jump.wav" },
      { handle: 3, name: "die", format: "WAV", file: "sounds/003_die.wav" },
      { handle: 7, name: "music_0", format: "OGG", file: "sounds/007_music_0.ogg" },
      { handle: 8, name: "music_2", format: "OGG", file: "sounds/008_music_2.ogg" },
    ];
    const audio = new MmfWebAudio("./pack/", sounds, {
      createContext: () => fake.ctx,
      fetchFn: async (url) => {
        fetchedUrls.push(url);
        const bytes = new Uint8Array(url.includes("music") ? 4000 : 500);
        return new Response(bytes, { status: 200 });
      },
    });

    await audio.preload();
    expect(fetchedUrls.length).toBe(4);

    // While AudioContext is suspended (before first key press):
    // - looping music on channel 32 is armed
    // - one-shot SFX on channel 3 is suppressed (does not burst later on unlock)
    audio.setChannelVolume(32, 80);
    audio.playChannelSample(7, 32, 0);
    audio.playChannelSample(3, 3, 1);
    expect(fake.sources.length).toBe(0);

    // First user gesture unlocks Web Audio and immediately starts armed channel 32 music!
    audio.unlock();
    expect(fake.resumeCalls).toBe(1);
    expect(fake.sources.length).toBe(1);
    const music0 = fake.sources[0]!;
    expect(music0.loop).toBe(true);
    expect(music0.startedWith).toEqual([[0]]);
    // Channel 32 gain was set to 80 -> MMF2 DirectSound curve
    const ch32Gain = music0.connectedTo[0] as FakeGain;
    expect(ch32Gain.gain.value).toBeCloseTo(mmfVolumeToGain(80), 5);

    // Mute channel 32 to 0 (death sequence) and unmute back to 100.
    audio.setChannelVolume(32, 0);
    expect(ch32Gain.gain.value).toBe(0);
    audio.setChannelVolume(32, 100);
    expect(ch32Gain.gain.value).toBe(1);

    // Replacing channel 32 with music_2 stops music_0 and starts music_2 looping.
    audio.playChannelSample(8, 32, 0);
    expect(music0.stopped).toBe(true);
    expect(fake.sources.length).toBe(2);
    const music2 = fake.sources[1]!;
    expect(music2.loop).toBe(true);
    expect(music2.startedWith).toEqual([[0]]);

    // One-shot jump SFX on channel 1 (vol 75%) and finite 3-loop sample on channel 3.
    audio.setChannelVolume(1, 75);
    audio.playChannelSample(0, 1, 1);
    const jump = fake.sources[2]!;
    expect(jump.loop).toBe(false);
    expect(jump.startedWith).toEqual([[0]]);
    expect((jump.connectedTo[0] as FakeGain).gain.value).toBeCloseTo(mmfVolumeToGain(75), 5);

    audio.playChannelSample(3, 3, 3);
    const die3 = fake.sources[3]!;
    expect(die3.loop).toBe(true);
    expect(die3.startedWith).toEqual([[0, 0, 1.5]]); // 500/1000 * 3

    // stopAll stops all playing channels; dispose closes context.
    audio.stopAll();
    expect(music2.stopped).toBe(true);
    expect(jump.stopped).toBe(true);
    expect(die3.stopped).toBe(true);

    audio.dispose();
    expect(fake.closeCalls).toBe(1);
  });

  test("mmfVolumeToGain matches MMF2 mmfs2.dll DirectSound curve for 100, 75, 50, 20, and 0", () => {
    expect(mmfVolumeToGain(100)).toBe(1);
    expect(mmfVolumeToGain(120)).toBe(1);
    expect(mmfVolumeToGain(75)).toBeCloseTo(10 ** (-416 / 2000), 6); // ~0.61944 (-4.16 dB)
    expect(mmfVolumeToGain(50)).toBeCloseTo(10 ** (-1003 / 2000), 6); // ~0.31514 (-10.03 dB)
    expect(mmfVolumeToGain(20)).toBeCloseTo(10 ** (-2329 / 2000), 6); // ~0.06847 (-23.29 dB)
    expect(mmfVolumeToGain(0)).toBe(0);
    expect(mmfVolumeToGain(-10)).toBe(0);
  });

  test("MmfFramePacer runs low frame rates (<= 9 fps) and Mode 11 variable rates without stalling or losing debt", () => {
    // Constant 7 fps (stepMs = 142.857 ms) at 60 Hz display ticks for 1500 ms -> 10 or 11 steps (not 0).
    const pacerLow = new MmfFramePacer();
    let lowSteps = 0;
    for (let i = 0; i < 90; i++) {
      pacerLow.tick(1000 / 60, () => 7, () => true, () => { lowSteps++; });
    }
    expect(lowSteps).toBeGreaterThanOrEqual(10);
    expect(lowSteps).toBeLessThanOrEqual(11);

    // Variable 5..14 fps changing every step for 10,000 ms (Mode 11): total sum(1000 / fps_i) matches elapsed time.
    const pacerVar = new MmfFramePacer();
    const rates = [5, 7, 14, 6, 9, 11, 5, 8, 13, 10, 6, 12, 7, 14, 8];
    let idx = 0;
    let currentFps = 60;
    let expectedElapsedMs = 0;
    let varSteps = 0;
    const totalMs = 10_000;
    const tickMs = 1000 / 60;
    for (let t = 0; t < totalMs; t += tickMs) {
      pacerVar.tick(
        tickMs,
        () => currentFps,
        () => true,
        () => {
          expectedElapsedMs += 1000 / currentFps;
          varSteps++;
          currentFps = rates[idx++ % rates.length]!;
        },
      );
    }
    expect(varSteps).toBeGreaterThan(70);
    // Elapsed wall time matches sum of scheduled step intervals within one slow step.
    expect(Math.abs(expectedElapsedMs - totalMs)).toBeLessThanOrEqual(200);

    // Debt preservation across rate changes: firing 0.5 ms early on 1 ms tolerance leaves -0.5 ms debt intact.
    const pacerDebt = new MmfFramePacer();
    let fps = 60;
    let ran = pacerDebt.tick(1000 / 60 - 0.5, () => fps, () => true, () => { fps = 7; });
    expect(ran).toBe(1);
    expect(pacerDebt.accumMs).toBeCloseTo(-0.5, 5);
  });

  test("runtime.step(keys, pressed) counts consecutive-step key taps without swallowing the second KeyPressed", () => {
    const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
    const rt = new MmfRuntime(dump, { seed: 1 });
    // Enter Frame 2 (Title -> Intro -> Gameplay).
    rt.step([13], [13]);
    for (let i = 0; i < 40 && rt.frame !== 2; i++) rt.step([], []);
    expect(rt.frame).toBe(2);

    // Reveal Counter (#24) with Shift+A+R+T.
    rt.step([16, 65, 82, 84], [16, 65, 82, 84]);
    const counter = rt.getInstances(24)[0]!;
    expect(counter.visible).toBe(true);
    expect(counter.counter?.value.value).toBe(0);

    // Tap E (69) on two consecutive steps: both KeyPressed events fire -> Counter goes 0 -> 1 -> 2.
    rt.step([69], [69]);
    expect(counter.counter?.value.value).toBe(1);
    rt.step([69], [69]);
    expect(counter.counter?.value.value).toBe(2);

    // Holding E without a new press edge does NOT increment again.
    rt.step([69], []);
    expect(counter.counter?.value.value).toBe(2);

    // Headless call omitting `pressed` still edge-detects from prevKeysDown -> keysDown.
    rt.step([]);
    rt.step([69]);
    expect(counter.counter?.value.value).toBe(3);
    rt.step([69]);
    expect(counter.counter?.value.value).toBe(3);
  });

  test("shouldHandleMmfKeyEvent leaves Tab and interactive page controls to the page", () => {
    const canvas = { tagName: "CANVAS", closest: () => null } as unknown as HTMLCanvasElement;
    const body = { tagName: "BODY", closest: () => null } as unknown as EventTarget;
    const button = {
      tagName: "BUTTON",
      closest: (sel: string) => (sel.includes("button") ? {} : null),
    } as unknown as EventTarget;
    const link = {
      tagName: "A",
      closest: (sel: string) => (sel.includes("a") ? {} : null),
    } as unknown as EventTarget;

    const mkEvt = (code: string, target: EventTarget | null, mods: Partial<KeyboardEvent> = {}) => ({
      code,
      target,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      ...mods,
    });

    expect(isPageControlTarget(button, canvas)).toBe(true);
    expect(isPageControlTarget(link, canvas)).toBe(true);
    expect(isPageControlTarget(canvas, canvas)).toBe(false);
    expect(isPageControlTarget(body, canvas)).toBe(false);

    // Tab and F12 stay with the browser regardless of target.
    expect(shouldHandleMmfKeyEvent(mkEvt("Tab", canvas), canvas)).toBe(false);
    expect(shouldHandleMmfKeyEvent(mkEvt("Tab", body), canvas)).toBe(false);
    expect(shouldHandleMmfKeyEvent(mkEvt("F12", canvas), canvas)).toBe(false);
    expect(shouldHandleMmfKeyEvent(mkEvt("KeyI", canvas, { ctrlKey: true, shiftKey: true }), canvas)).toBe(false);

    // Enter / Space / Escape on focused page controls belong to the page, not the canvas.
    expect(shouldHandleMmfKeyEvent(mkEvt("Enter", button), canvas)).toBe(false);
    expect(shouldHandleMmfKeyEvent(mkEvt("Space", button), canvas)).toBe(false);
    expect(shouldHandleMmfKeyEvent(mkEvt("Enter", link), canvas)).toBe(false);

    // Gameplay keys on canvas or document.body go to the game.
    expect(shouldHandleMmfKeyEvent(mkEvt("Enter", canvas), canvas)).toBe(true);
    expect(shouldHandleMmfKeyEvent(mkEvt("Enter", body), canvas)).toBe(true);
    expect(shouldHandleMmfKeyEvent(mkEvt("ArrowRight", body), canvas)).toBe(true);
    expect(shouldHandleMmfKeyEvent(mkEvt("KeyZ", canvas), canvas)).toBe(true);
  });

  test("MmfWebAudio honours SamplesWhenNotFocused on visibilitychange and plays late-arriving samples if still current", async () => {
    const listeners = new Map<string, Set<() => void>>();
    const prevDoc = (globalThis as { document?: unknown }).document;
    const fakeDoc = {
      hidden: false,
      addEventListener(type: string, fn: () => void) {
        let set = listeners.get(type);
        if (!set) listeners.set(type, (set = new Set()));
        set.add(fn);
      },
      removeEventListener(type: string, fn: () => void) {
        listeners.get(type)?.delete(fn);
      },
    };
    (globalThis as { document?: unknown }).document = fakeDoc;

    try {
      const sounds = [
        { handle: 7, name: "music_0", format: "OGG", file: "sounds/007_music_0.ogg" },
        { handle: 8, name: "music_2", format: "OGG", file: "sounds/008_music_2.ogg" },
      ];

      // 1. SamplesWhenNotFocused = true (Dungeon): hidden tab does NOT suspend AudioContext.
      const fakeKeep = makeFakeAudioContext("running");
      let resolveLate!: (res: Response) => void;
      const latePromise = new Promise<Response>((r) => { resolveLate = r; });
      const audioKeep = new MmfWebAudio("./pack/", sounds, {
        createContext: () => fakeKeep.ctx,
        samplesWhenNotFocused: true,
        fetchFn: (url) => (url.includes("music_0") ? latePromise : Promise.resolve(new Response(new Uint8Array(2000), { status: 200 }))),
      });

      // Request music_0 BEFORE its bytes arrive.
      audioKeep.playChannelSample(7, 32, 0);
      expect(fakeKeep.sources.length).toBe(0);

      // Hide tab while SamplesWhenNotFocused is true: AudioContext stays running!
      fakeDoc.hidden = true;
      for (const fn of listeners.get("visibilitychange") ?? []) fn();
      expect(fakeKeep.suspendCalls).toBe(0);
      expect(fakeKeep.ctx.state).toBe("running");

      // Now music_0 arrives late while still channel 32's sample -> starts looping!
      resolveLate(new Response(new Uint8Array(4000), { status: 200 }));
      await new Promise((r) => setTimeout(r, 10));
      expect(fakeKeep.sources.length).toBe(1);
      expect(fakeKeep.sources[0]!.loop).toBe(true);
      expect(fakeKeep.sources[0]!.startedWith).toEqual([[0]]);
      audioKeep.dispose();

      // 2. Late-arriving sample superseded before arrival does NOT overwrite the newer sample.
      const fakeSuperseded = makeFakeAudioContext("running");
      let resolveOld!: (res: Response) => void;
      const oldPromise = new Promise<Response>((r) => { resolveOld = r; });
      const audioSuperseded = new MmfWebAudio("./pack/", sounds, {
        createContext: () => fakeSuperseded.ctx,
        samplesWhenNotFocused: true,
        fetchFn: (url) => (url.includes("music_0") ? oldPromise : Promise.resolve(new Response(new Uint8Array(2000), { status: 200 }))),
      });
      audioSuperseded.playChannelSample(7, 32, 0);
      audioSuperseded.playChannelSample(8, 32, 0);
      await new Promise((r) => setTimeout(r, 10));
      expect(fakeSuperseded.sources.length).toBe(1); // music_2 started
      resolveOld(new Response(new Uint8Array(4000), { status: 200 }));
      await new Promise((r) => setTimeout(r, 10));
      expect(fakeSuperseded.sources.length).toBe(1); // stale music_0 ignored
      expect(fakeSuperseded.sources[0]!.stopped).toBe(false);
      audioSuperseded.dispose();

      // 3. SamplesWhenNotFocused = false: hidden tab DOES suspend and visible DOES resume.
      fakeDoc.hidden = false;
      const fakeSuspend = makeFakeAudioContext("running");
      const audioSuspend = new MmfWebAudio("./pack/", sounds, {
        createContext: () => fakeSuspend.ctx,
        samplesWhenNotFocused: false,
        fetchFn: async () => new Response(new Uint8Array(1000), { status: 200 }),
      });
      audioSuspend.unlock();
      fakeDoc.hidden = true;
      for (const fn of listeners.get("visibilitychange") ?? []) fn();
      expect(fakeSuspend.suspendCalls).toBe(1);
      fakeDoc.hidden = false;
      for (const fn of listeners.get("visibilitychange") ?? []) fn();
      expect(fakeSuspend.resumeCalls).toBe(1);
      audioSuspend.dispose();
    } finally {
      (globalThis as { document?: unknown }).document = prevDoc;
    }
  });

  test("attachMmfKeyboard releases held keys on blur, visibilitychange (no blur), pagehide, and focusin to page control", () => {
    const winListeners = new Map<string, Set<(e: Event) => void>>();
    const docListeners = new Map<string, Set<(e: Event) => void>>();
    const fakeWin = {
      addEventListener(type: string, fn: (e: Event) => void) {
        let s = winListeners.get(type);
        if (!s) winListeners.set(type, (s = new Set()));
        s.add(fn);
      },
      removeEventListener(type: string, fn: (e: Event) => void) {
        winListeners.get(type)?.delete(fn);
      },
      dispatch(type: string, e: unknown = {}) {
        for (const fn of [...(winListeners.get(type) ?? [])]) fn(e as Event);
      },
    };
    const fakeDoc = {
      hidden: false,
      addEventListener(type: string, fn: (e: Event) => void) {
        let s = docListeners.get(type);
        if (!s) docListeners.set(type, (s = new Set()));
        s.add(fn);
      },
      removeEventListener(type: string, fn: (e: Event) => void) {
        docListeners.get(type)?.delete(fn);
      },
      dispatch(type: string, e: unknown = {}) {
        for (const fn of [...(docListeners.get(type) ?? [])]) fn(e as Event);
      },
    };
    const canvas = { tagName: "CANVAS", closest: () => null } as unknown as HTMLCanvasElement;
    const button = {
      tagName: "BUTTON",
      closest: (sel: string) => (sel.includes("button") ? {} : null),
    } as unknown as EventTarget;
    const body = { tagName: "BODY", closest: () => null } as unknown as EventTarget;

    let unlocks = 0;
    const visEvents: boolean[] = [];
    const kb = attachMmfKeyboard({
      canvas,
      win: fakeWin as unknown as Window,
      doc: fakeDoc as unknown as Document,
      onUnlock: () => unlocks++,
      onVisibilityChange: (hidden) => visEvents.push(hidden),
    });

    const pressRight = () => {
      let prevented = false;
      fakeWin.dispatch("keydown", {
        code: "ArrowRight",
        key: "ArrowRight",
        target: canvas,
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        repeat: false,
        preventDefault: () => {
          prevented = true;
        },
      });
      return prevented;
    };

    // 1. Visibility-only tab hide (Chrome switching tabs without blur) releases held Right.
    expect(pressRight()).toBe(true);
    expect(unlocks).toBe(1);
    expect(kb.consumeStepInput()).toEqual({ keys: [39], pressed: [39] });
    expect(kb.consumeStepInput()).toEqual({ keys: [39], pressed: [] });
    fakeDoc.hidden = true;
    fakeDoc.dispatch("visibilitychange");
    expect(visEvents).toEqual([true]);
    // Keydown while hidden is ignored.
    expect(pressRight()).toBe(false);
    fakeDoc.hidden = false;
    fakeDoc.dispatch("visibilitychange");
    expect(visEvents).toEqual([true, false]);
    expect(kb.consumeStepInput()).toEqual({ keys: [], pressed: [] });

    // 2. Window blur releases held keys.
    expect(pressRight()).toBe(true);
    fakeWin.dispatch("blur");
    expect(kb.consumeStepInput()).toEqual({ keys: [], pressed: [] });

    // 3. Pagehide releases held keys.
    expect(pressRight()).toBe(true);
    fakeWin.dispatch("pagehide");
    expect(kb.consumeStepInput()).toEqual({ keys: [], pressed: [] });

    // 4. Focus moving to an interactive page control releases held keys; focus on canvas/body does not.
    expect(pressRight()).toBe(true);
    fakeDoc.dispatch("focusin", { target: body });
    expect(kb.consumeStepInput()).toEqual({ keys: [39], pressed: [39] });
    fakeDoc.dispatch("focusin", { target: canvas });
    expect(kb.consumeStepInput()).toEqual({ keys: [39], pressed: [] });
    fakeDoc.dispatch("focusin", { target: button });
    expect(kb.consumeStepInput()).toEqual({ keys: [], pressed: [] });

    // 5. Real Dungeon physics check: releasing via visibilitychange matches a normal keyup deceleration (10 px, not 132 px).
    const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
    const rt = new MmfRuntime(dump, { seed: 1 });
    rt.step([13], [13]);
    for (let i = 0; i < 40 && rt.frame !== 2; i++) rt.step([], []);
    for (let i = 0; i < 20; i++) rt.step([], []); // land on floor
    expect(pressRight()).toBe(true);
    for (let i = 0; i < 12; i++) {
      const { keys, pressed } = kb.consumeStepInput();
      rt.step(keys, pressed);
    }
    const xBeforeHide = rt.objects(9)[0]!.x;
    fakeDoc.hidden = true;
    fakeDoc.dispatch("visibilitychange");
    fakeDoc.hidden = false;
    fakeDoc.dispatch("visibilitychange");
    for (let i = 0; i < 33; i++) {
      const { keys, pressed } = kb.consumeStepInput();
      rt.step(keys, pressed);
    }
    const xAfterReturn = rt.objects(9)[0]!.x;
    expect(xAfterReturn - xBeforeHide).toBe(10); // 4 + 3 + 2 + 1 px deceleration, then stopped

    // 6. dispose removes every listener.
    kb.dispose();
    for (const s of winListeners.values()) expect(s.size).toBe(0);
    for (const s of docListeners.values()) expect(s.size).toBe(0);
  });

  test("planMmfAudioPreload awaits all effects plus Frame 0 music and keeps later tracks out of boot", () => {
    const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
    const plan = planMmfAudioPreload(dump.frames, [...dump.sounds.values()]);
    // All 5 WAV effects across all frames are decoded before step 0 so no effect is ever dropped.
    expect(plan.effects).toEqual([4, 3, 0, 1, 2]);
    // Per-frame required samples derived directly from each frame's event actions.
    expect(plan.frameRequired).toEqual([
      [7, 4, 3], // Frame 0: title (music_0, gameover_0, die)
      [4, 3], // Frame 1: intro flash (gameover_0, die)
      [8, 0, 1, 2, 3], // Frame 2: gameplay (music_2, jump, step1, step2, die)
      [4, 3, 5], // Frame 3: ending (gameover_0, die, music_1)
    ]);
    // Boot awaits all effects + Frame 0's own sounds (never music_2 or ending music_1).
    expect(plan.bootHandles).toEqual([4, 3, 0, 1, 2, 7]);
    expect(plan.bootHandles).not.toContain(8);
    expect(plan.bootHandles).not.toContain(5);
    // Title music (7) is first in priority order; ending track (5) is last.
    expect(plan.priorityOrder[0]).toBe(7);
    expect(plan.priorityOrder[plan.priorityOrder.length - 1]).toBe(5);
    expect(new Set(plan.priorityOrder)).toEqual(new Set(dump.sounds.keys()));
  });

  test("MmfWebAudio starts background tracks sequentially, prioritizes urgent frames, and always starts at offset 0", async () => {
    let fakeNow = 10.0;
    const fake = makeFakeAudioContext("running");
    Object.defineProperty(fake.ctx, "currentTime", { get: () => fakeNow });

    const fetched: string[] = [];
    const resolvers = new Map<string, (res: Response) => void>();
    const sounds = [
      { handle: 0, name: "jump", format: "WAV", file: "sounds/000_jump.wav" },
      { handle: 3, name: "die", format: "WAV", file: "sounds/003_die.wav" },
      { handle: 5, name: "music_1", format: "OGG", file: "sounds/005_music_1.ogg" },
      { handle: 7, name: "music_0", format: "OGG", file: "sounds/007_music_0.ogg" },
      { handle: 8, name: "music_2", format: "OGG", file: "sounds/008_music_2.ogg" },
    ];
    const audio = new MmfWebAudio("./pack/", sounds, {
      createContext: () => fake.ctx,
      fetchFn: (url) => {
        fetched.push(url);
        if (url.endsWith(".wav") || url.includes("007_music_0.ogg")) {
          return Promise.resolve(new Response(new Uint8Array(url.includes("music") ? 4000 : 800), { status: 200 }));
        }
        return new Promise<Response>((resolve) => {
          resolvers.set(url, resolve);
        });
      },
    });

    // Boot awaits WAV effects + Frame 0 music (not music_2 or music_1).
    await audio.preloadHandles([3, 0, 7]);
    expect(fetched).toEqual([
      "./pack/sounds/003_die.wav",
      "./pack/sounds/000_jump.wav",
      "./pack/sounds/007_music_0.ogg",
    ]);
    expect(audio.areHandlesSettled([3, 0, 7])).toBe(true);
    expect(audio.isHandleSettled(8)).toBe(false);
    expect(audio.isHandleSettled(5)).toBe(false);

    // Background preload fetches music_2 first and does NOT start music_1 until music_2 settles.
    audio.startBackgroundPreload([7, 3, 8, 0, 5]);
    expect(fetched).toEqual([
      "./pack/sounds/003_die.wav",
      "./pack/sounds/000_jump.wav",
      "./pack/sounds/007_music_0.ogg",
      "./pack/sounds/008_music_2.ogg",
    ]);

    // Prioritizing Frame 3's ending track starts it immediately without waiting for music_2.
    const urgentP = audio.prioritizeHandles([5]);
    expect(fetched).toContain("./pack/sounds/005_music_1.ogg");

    // Advance clock before resolving: playback still starts at offset 0 (never mid-phrase, never dropped).
    fakeNow = 12.5;
    resolvers.get("./pack/sounds/005_music_1.ogg")!(new Response(new Uint8Array(2000), { status: 200 }));
    await urgentP;
    expect(audio.isHandleSettled(5)).toBe(true);

    audio.playChannelSample(7, 32, 0);
    audio.playChannelSample(0, 1, 1);
    audio.playChannelSample(5, 2, 3);
    expect(fake.sources.length).toBe(3);
    expect(fake.sources[0]!.startedWith).toEqual([[0]]);
    expect(fake.sources[1]!.startedWith).toEqual([[0]]);
    expect(fake.sources[2]!.startedWith).toEqual([[0, 0, 6]]);

    // Finish music_2 too.
    resolvers.get("./pack/sounds/008_music_2.ogg")!(new Response(new Uint8Array(3000), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(audio.isHandleSettled(8)).toBe(true);

    audio.dispose();
  });

  test("MmfFrameLoop holds before entering a frame with unready music, preserves SamplesOverFrames and input, and resumes with 1 step", async () => {
    const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
    const plan = planMmfAudioPreload(dump.frames, [...dump.sounds.values()]);
    const fake = makeFakeAudioContext("running");
    const resolvers = new Map<string, (res: Response) => void>();

    const audio = new MmfWebAudio("./pack/", dump.sounds.values(), {
      createContext: () => fake.ctx,
      fetchFn: (url) => {
        if (url.includes("008_music_2.ogg") || url.includes("005_music_1.ogg")) {
          return new Promise<Response>((resolve) => {
            resolvers.set(url, resolve);
          });
        }
        return Promise.resolve(new Response(new Uint8Array(url.endsWith(".ogg") ? 4000 : 500), { status: 200 }));
      },
    });

    // Boot completes immediately with music_2 and music_1 still pending.
    await audio.preloadHandles(plan.bootHandles);
    expect(audio.areHandlesSettled(plan.frameRequired[0]!)).toBe(true);
    expect(audio.areHandlesSettled(plan.frameRequired[1]!)).toBe(true);
    expect(audio.areHandlesSettled(plan.frameRequired[2]!)).toBe(false);
    expect(audio.areHandlesSettled(plan.frameRequired[3]!)).toBe(false);

    const winListeners = new Map<string, Set<(e: Event) => void>>();
    const docListeners = new Map<string, Set<(e: Event) => void>>();
    const fakeWin = {
      addEventListener(type: string, fn: (e: Event) => void) {
        let s = winListeners.get(type);
        if (!s) winListeners.set(type, (s = new Set()));
        s.add(fn);
      },
      removeEventListener(type: string, fn: (e: Event) => void) {
        winListeners.get(type)?.delete(fn);
      },
      dispatch(type: string, e: unknown = {}) {
        for (const fn of [...(winListeners.get(type) ?? [])]) fn(e as Event);
      },
    };
    const fakeDoc = {
      hidden: false,
      addEventListener(type: string, fn: (e: Event) => void) {
        let s = docListeners.get(type);
        if (!s) docListeners.set(type, (s = new Set()));
        s.add(fn);
      },
      removeEventListener(type: string, fn: (e: Event) => void) {
        docListeners.get(type)?.delete(fn);
      },
    };
    const canvas = { tagName: "CANVAS", closest: () => null } as unknown as HTMLCanvasElement;
    const kb = attachMmfKeyboard({
      canvas,
      win: fakeWin as unknown as Window,
      doc: fakeDoc as unknown as Document,
      onUnlock: () => audio.unlock(),
    });
    const sendKey = (type: "keydown" | "keyup", code: string, key: string) =>
      fakeWin.dispatch(type, {
        code,
        key,
        target: canvas,
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        repeat: false,
        preventDefault: () => {},
      });

    const runtime = new MmfRuntime(dump, { seed: 1, audio });
    const loop = new MmfFrameLoop();
    let steps = 0;
    let presents = 0;
    const stepOnce = () => {
      const { keys, pressed } = kb.consumeStepInput();
      runtime.step(keys, pressed);
      steps++;
    };
    const hooks: MmfFrameLoopHooks = {
      getFrameRate: () => runtime.frameRate,
      getPendingFrame: () => runtime.pendingFrame,
      isStopped: () => false,
      isEnded: () => runtime.ended,
      isHidden: () => fakeDoc.hidden,
      isFrameAudioReady: (fi) => audio.areHandlesSettled(plan.frameRequired[fi] ?? []),
      prioritizeFrameAudio: (fi) => {
        void audio.prioritizeHandles(plan.frameRequired[fi] ?? []);
      },
      stepOnce,
      present: () => {
        presents++;
      },
    };

    // Frame 0 step 0: music_0 + gameover_0 + die start immediately at offset 0.
    stepOnce();
    presents++;
    audio.startBackgroundPreload(plan.priorityOrder);
    expect(runtime.frame).toBe(0);
    expect(fake.sources.length).toBe(3);
    const music0Src = fake.sources[0]!;
    expect(music0Src.loop).toBe(true);
    expect(music0Src.startedWith).toEqual([[0]]);

    // Press Return on title -> enters Frame 1 (intro flash) with zero hold.
    sendKey("keydown", "Enter", "Enter");
    sendKey("keyup", "Enter", "Enter");
    loop.tick(17, hooks); // Frame 0 queues nextFrame (1)
    expect(runtime.frame).toBe(0);
    expect(runtime.pendingFrame).toBe(1);
    expect(loop.holding).toBe(false);
    loop.tick(17, hooks); // Enters Frame 1 step 0
    expect(runtime.frame).toBe(1);
    expect(loop.holding).toBe(false);
    expect(music0Src.stopped).toBe(false); // SamplesOverFrames keeps music_0 playing

    // Press Return on Frame 1 -> queues nextFrame (2); Frame 2's music_2 is NOT ready -> HOLD!
    sendKey("keydown", "Enter", "Enter");
    sendKey("keyup", "Enter", "Enter");
    const presentsBeforeHold = presents;
    loop.tick(34, hooks); // 2 steps worth of dt, but MUST stop after Frame 1 queues Frame 2!
    expect(runtime.frame).toBe(1);
    expect(runtime.pendingFrame).toBe(2);
    expect(loop.holding).toBe(true);
    expect(loop.pacer.accumMs).toBe(0);
    expect(presents).toBe(presentsBeforeHold + 1); // Departing Frame 1 picture presented once
    const stepsAtHoldStart = steps;

    // Advance 20 display frames (~333 ms) during the hold:
    // - game time does NOT advance, canvas does NOT re-present, music_0 keeps playing!
    for (let i = 0; i < 20; i++) {
      expect(loop.tick(16.67, hooks)).toBe(0);
    }
    expect(runtime.frame).toBe(1);
    expect(steps).toBe(stepsAtHoldStart);
    expect(presents).toBe(presentsBeforeHold + 1);
    expect(loop.holding).toBe(true);
    expect(loop.holdMs).toBeCloseTo(20 * 16.67, 1);
    expect(loop.pacer.accumMs).toBe(0);
    expect(music0Src.stopped).toBe(false);

    // Hold ArrowRight during the hold -> preserved until Frame 2 resumes!
    sendKey("keydown", "ArrowRight", "ArrowRight");

    // Now music_2 finishes loading!
    resolvers.get("./pack/sounds/008_music_2.ogg")!(new Response(new Uint8Array(3000), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(audio.areHandlesSettled(plan.frameRequired[2]!)).toBe(true);

    // Even with a large dt (150 ms) on the resume tick, runs EXACTLY 1 step (no catch-up burst!).
    const sourcesBeforeFrame2 = fake.sources.length;
    expect(loop.tick(150, hooks)).toBe(1);
    expect(loop.holding).toBe(false);
    expect(loop.pacer.accumMs).toBe(0);
    expect(runtime.frame).toBe(2);
    expect(steps).toBe(stepsAtHoldStart + 1);
    expect(music0Src.stopped).toBe(true); // Replaced by music_2 on channel 32
    expect(fake.sources.length).toBe(sourcesBeforeFrame2 + 1);
    const music2Src = fake.sources[sourcesBeforeFrame2]!;
    expect(music2Src.loop).toBe(true);
    expect(music2Src.startedWith).toEqual([[0]]); // Starts at offset 0!
    // ArrowRight held during the hold was seen on Frame 2 step 0 -> player vx (Alt A) incremented to 1!
    const player = runtime.getInstances(9)[0]!;
    expect(player.getAlterableValue(0).value).toBe(1);

    // Release ArrowRight, let player land, and press Z -> jump WAV plays immediately at offset 0!
    sendKey("keyup", "ArrowRight", "ArrowRight");
    for (let i = 0; i < 25; i++) loop.tick(17, hooks);
    const sourcesBeforeJump = fake.sources.length;
    sendKey("keydown", "KeyZ", "z");
    sendKey("keyup", "KeyZ", "z");
    loop.tick(17, hooks);
    expect(fake.sources.length).toBe(sourcesBeforeJump + 1);
    const jumpSrc = fake.sources[sourcesBeforeJump]!;
    expect(jumpSrc.loop).toBe(false);
    expect(jumpSrc.startedWith).toEqual([[0]]);

    // Cleanup
    kb.dispose();
    audio.dispose();
  });

  test("MmfWebAudio settles failed loads (404, network retry, stall timeout, decode failure) without hanging holds or boot", async () => {
    const origWarn = console.warn;
    const warnings: string[] = [];
    console.warn = (...args: unknown[]) => warnings.push(args.map(String).join(" "));
    try {
      const sounds = [
        { handle: 0, name: "ok_wav", format: "WAV", file: "sounds/000_ok.wav" },
        { handle: 1, name: "missing_404", format: "OGG", file: "sounds/001_404.ogg" },
        { handle: 2, name: "flaky_net", format: "OGG", file: "sounds/002_flaky.ogg" },
        { handle: 3, name: "dead_net", format: "OGG", file: "sounds/003_dead.ogg" },
        { handle: 4, name: "stalled", format: "OGG", file: "sounds/004_stall.ogg" },
        { handle: 5, name: "bad_decode", format: "OGG", file: "sounds/005_bad.ogg" },
      ];

      const attempts = new Map<string, number>();
      const fake = makeFakeAudioContext("running");
      const origDecode = fake.ctx.decodeAudioData;
      fake.ctx.decodeAudioData = async (arr: ArrayBuffer) => {
        if (arr.byteLength === 13) throw new Error("corrupt audio");
        return origDecode(arr);
      };

      const audio = new MmfWebAudio("./pack/", sounds, {
        createContext: () => fake.ctx,
        stallTimeoutMs: 40,
        decodeTimeoutMs: 40,
        maxRetries: 1,
        fetchFn: (url, init) => {
          attempts.set(url, (attempts.get(url) ?? 0) + 1);
          if (url.includes("001_404")) {
            return Promise.resolve(new Response("Not found", { status: 404 }));
          }
          if (url.includes("002_flaky")) {
            if (attempts.get(url) === 1) return Promise.reject(new TypeError("transient network error"));
            return Promise.resolve(new Response(new Uint8Array(2000), { status: 200 }));
          }
          if (url.includes("003_dead")) {
            return Promise.reject(new TypeError("offline"));
          }
          if (url.includes("004_stall")) {
            return new Promise<Response>((_resolve, reject) => {
              init?.signal?.addEventListener("abort", () => reject(init.signal?.reason ?? new Error("aborted")));
            });
          }
          if (url.includes("005_bad")) {
            return Promise.resolve(new Response(new Uint8Array(13), { status: 200 }));
          }
          return Promise.resolve(new Response(new Uint8Array(500), { status: 200 }));
        },
      });

      // All handles settle (none hang forever!).
      await audio.preloadHandles([0, 1, 2, 3, 4, 5]);
      expect(audio.areHandlesSettled([0, 1, 2, 3, 4, 5])).toBe(true);

      // 404 is non-retryable (1 attempt); transient/persistent network & stall retry once (2 attempts).
      expect(attempts.get("./pack/sounds/001_404.ogg")).toBe(1);
      expect(attempts.get("./pack/sounds/002_flaky.ogg")).toBe(2);
      expect(attempts.get("./pack/sounds/003_dead.ogg")).toBe(2);
      expect(attempts.get("./pack/sounds/004_stall.ogg")).toBe(2);
      expect(attempts.get("./pack/sounds/005_bad.ogg")).toBe(1);

      // Good handle (0) and recovered flaky handle (2) play normally at offset 0.
      audio.playChannelSample(0, 1, 1);
      audio.playChannelSample(2, 32, 0);
      expect(fake.sources.length).toBe(2);
      expect(fake.sources[0]!.startedWith).toEqual([[0]]);
      expect(fake.sources[1]!.startedWith).toEqual([[0]]);

      // Playing a failed handle stops the channel's previous source cleanly, stays silent, and does not re-fetch.
      audio.playChannelSample(1, 32, 0);
      expect(fake.sources[1]!.stopped).toBe(true);
      expect(fake.sources.length).toBe(2);
      expect(attempts.get("./pack/sounds/001_404.ogg")).toBe(1);
      expect(warnings.length).toBeGreaterThanOrEqual(4);

      audio.dispose();

      // Verify a failed Frame 2 track releases an active MmfFrameLoop hold so gameplay continues silently.
      const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
      const plan = planMmfAudioPreload(dump.frames, [...dump.sounds.values()]);
      const fake2 = makeFakeAudioContext("running");
      const audio2 = new MmfWebAudio("./pack/", dump.sounds.values(), {
        createContext: () => fake2.ctx,
        fetchFn: (url) => {
          if (url.includes("008_music_2.ogg")) return Promise.resolve(new Response("Gone", { status: 404 }));
          return Promise.resolve(new Response(new Uint8Array(600), { status: 200 }));
        },
      });
      await audio2.preloadHandles(plan.bootHandles);
      const rt = new MmfRuntime(dump, { seed: 1, audio: audio2 });
      const loop = new MmfFrameLoop();
      rt.step([13], [13]); // Frame 0 -> queues Frame 1
      rt.step([], []); // Frame 1 step 0
      rt.step([13], [13]); // Frame 1 -> queues Frame 2
      expect(rt.pendingFrame).toBe(2);

      const hooks: MmfFrameLoopHooks = {
        getFrameRate: () => rt.frameRate,
        getPendingFrame: () => rt.pendingFrame,
        isStopped: () => false,
        isEnded: () => rt.ended,
        isHidden: () => false,
        isFrameAudioReady: (fi) => audio2.areHandlesSettled(plan.frameRequired[fi] ?? []),
        prioritizeFrameAudio: (fi) => {
          void audio2.prioritizeHandles(plan.frameRequired[fi] ?? []);
        },
        stepOnce: () => rt.step([], []),
        present: () => {},
      };

      // Initially holds while 404 fetch is in flight, then settles and enters Frame 2 cleanly!
      expect(loop.tick(17, hooks)).toBe(0);
      expect(loop.holding).toBe(true);
      await new Promise((r) => setTimeout(r, 15));
      expect(audio2.areHandlesSettled(plan.frameRequired[2]!)).toBe(true);
      expect(loop.tick(17, hooks)).toBe(1);
      expect(loop.holding).toBe(false);
      expect(rt.frame).toBe(2);
      audio2.dispose();
    } finally {
      console.warn = origWarn;
    }
  });
  test("MmfFrameLoop drops key presses made during a hold and asks once per frame entry for failed audio again", () => {
    let pending: number | null = 2;
    let ready = false;
    const calls: string[] = [];
    const hooks: MmfFrameLoopHooks = {
      getFrameRate: () => 60,
      getPendingFrame: () => pending,
      isStopped: () => false,
      isEnded: () => false,
      isHidden: () => false,
      isFrameAudioReady: () => ready,
      prioritizeFrameAudio: () => {},
      retryFrameAudio: (fi) => calls.push(`retry ${fi}`),
      discardPressEdges: () => calls.push("discard"),
      stepOnce: () => {
        calls.push("step");
        pending = null;
      },
      present: () => {},
    };
    const loop = new MmfFrameLoop();
    loop.tick(17, hooks);
    loop.tick(17, hooks);
    expect(loop.holding).toBe(true);
    expect(calls).toEqual(["retry 2", "discard", "discard"]);
    ready = true;
    expect(loop.tick(17, hooks)).toBe(1);
    expect(calls).toEqual(["retry 2", "discard", "discard", "discard", "step"]);

    // The next entry into a frame asks again, once.
    pending = 0;
    loop.tick(17, hooks);
    loop.tick(17, hooks);
    expect(calls.filter((c) => c.startsWith("retry"))).toEqual(["retry 2", "retry 0"]);
  });

  test("MmfFrameLoop ends a catch-up batch at a step that queues a frame change, so the departing picture is presented", () => {
    let pending: number | null = null;
    let steps = 0;
    const presented: number[] = [];
    const hooks: MmfFrameLoopHooks = {
      getFrameRate: () => 60,
      getPendingFrame: () => pending,
      isStopped: () => false,
      isEnded: () => false,
      isHidden: () => false,
      isFrameAudioReady: () => true,
      prioritizeFrameAudio: () => {},
      stepOnce: () => {
        steps++;
        // Step 1 queues a change (Return on the title); step 2 takes it and runs the next frame.
        pending = steps === 1 ? 1 : null;
      },
      present: () => presented.push(steps),
    };
    const loop = new MmfFrameLoop();
    // 34 ms owes two steps at 60 fps: only the first runs, and its picture is shown.
    expect(loop.tick(34, hooks)).toBe(1);
    expect(presented).toEqual([1]);
    // The step owed is kept: the next display frame runs it and the one it owes itself.
    expect(loop.tick(17, hooks)).toBe(2);
    expect(steps).toBe(3);
    expect(presented).toEqual([1, 3]);
  });

  test("MmfFrameLoop ends a catch-up batch at Return on the last frame, whose change has no destination frame", () => {
    let leaving = false;
    let ended = false;
    let steps = 0;
    const presented: number[] = [];
    const hooks: MmfFrameLoopHooks = {
      getFrameRate: () => 60,
      // NextFrame on the last frame ends the application: there is no frame to load.
      getPendingFrame: () => null,
      isTransitionPending: () => leaving,
      isStopped: () => false,
      isEnded: () => ended,
      isHidden: () => false,
      isFrameAudioReady: () => true,
      prioritizeFrameAudio: () => {},
      stepOnce: () => {
        steps++;
        if (leaving) ended = true;
        else leaving = true;
      },
      present: () => presented.push(steps),
    };
    const loop = new MmfFrameLoop();
    expect(loop.tick(34, hooks)).toBe(1);
    expect(ended).toBe(false);
    expect(presented).toEqual([1]);
    expect(loop.tick(17, hooks)).toBe(1);
    expect(ended).toBe(true);
  });

  test("MmfFrameLoop asks for failed audio again when the step that enters a frame queues the next change", () => {
    let pending: number | null = 2;
    const calls: string[] = [];
    const hooks: MmfFrameLoopHooks = {
      getFrameRate: () => 60,
      getPendingFrame: () => pending,
      isStopped: () => false,
      isEnded: () => false,
      isHidden: () => false,
      isFrameAudioReady: () => true,
      prioritizeFrameAudio: () => {},
      retryFrameAudio: (fi) => calls.push(`retry ${fi}`),
      stepOnce: () => {
        // Escape on the first step of the game frame: the step that enters frame 2 queues frame 0.
        pending = pending === 2 ? 0 : null;
      },
      present: () => {},
    };
    const loop = new MmfFrameLoop();
    loop.tick(17, hooks);
    loop.tick(17, hooks);
    expect(calls).toEqual(["retry 2", "retry 0"]);
  });

  test("MmfWebAudio.unlock resumes again on a later gesture when the first one could not (touch contact, then release)", async () => {
    const fake = makeFakeAudioContext("suspended");
    const resume = fake.ctx.resume.bind(fake.ctx);
    let gestures = 0;
    // A touch contact does not activate the page: resume() only takes effect from the release.
    fake.ctx.resume = () => (++gestures < 2 ? new Promise<void>(() => {}) : resume());
    const audio = new MmfWebAudio("./pack/", [{ handle: 1, name: "music", format: "OGG", file: "sounds/001_music.ogg" }], {
      createContext: () => fake.ctx,
      fetchFn: () => Promise.resolve(new Response(new Uint8Array(2000), { status: 200 })),
    });
    await audio.preloadHandles([1]);
    audio.unlock();
    expect(fake.ctx.state).toBe("suspended");
    audio.unlock();
    await Promise.resolve();
    expect(fake.ctx.state).toBe("running");
    audio.dispose();
  });

  test("MmfWebAudio.retryFailedHandles requests a failed sample again so it plays on the next entry", async () => {
    const origWarn = console.warn;
    console.warn = () => {};
    try {
      const fake = makeFakeAudioContext("running");
      let attempts = 0;
      const audio = new MmfWebAudio("./pack/", [{ handle: 1, name: "music", format: "OGG", file: "sounds/001_music.ogg" }], {
        createContext: () => fake.ctx,
        fetchFn: () => {
          attempts++;
          return Promise.resolve(
            attempts === 1 ? new Response("Gone", { status: 404 }) : new Response(new Uint8Array(2000), { status: 200 }),
          );
        },
      });
      await audio.preloadHandles([1]);
      expect(audio.areHandlesSettled([1])).toBe(true);
      audio.playChannelSample(1, 32, 0);
      expect(fake.sources.length).toBe(0);

      audio.retryFailedHandles([1]);
      expect(audio.areHandlesSettled([1])).toBe(false);
      await audio.prioritizeHandles([1]);
      expect(attempts).toBe(2);
      expect(audio.areHandlesSettled([1])).toBe(true);
      audio.playChannelSample(1, 32, 0);
      expect(fake.sources.length).toBe(1);
      expect(fake.sources[0]!.startedWith).toEqual([[0]]);
      audio.dispose();
    } finally {
      console.warn = origWarn;
    }
  });
});
