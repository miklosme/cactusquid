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
  MmfFramePacer,
  mmfVolumeToGain,
  MmfWebAudio,
  planMmfAudioPreload,
  serializeMmfPack,
  shouldHandleMmfKeyEvent,
  type AtlasPlacement,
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

  test("planMmfAudioPreload awaits only Frame-0 WAVs and orders music by frame appearance (ending track last)", () => {
    const dump = loadMmfDumpFromDir(DUNGEON_DUMP);
    const plan = planMmfAudioPreload(dump.frames, [...dump.sounds.values()]);
    // Frame 0 WAVs only: gameover_0 (4) and die (3); OGG music and Frame-2 WAVs never block boot.
    expect(plan.initialSfx).toEqual([4, 3]);
    // Title music (7) is first in background preload; ending track (5) is last.
    expect(plan.priorityOrder[0]).toBe(7);
    expect(plan.priorityOrder[plan.priorityOrder.length - 1]).toBe(5);
    expect(new Set(plan.priorityOrder)).toEqual(new Set(dump.sounds.keys()));
  });

  test("MmfWebAudio preloadHandles fetches only requested handles and late-arriving samples start at catch-up offset", async () => {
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
    ];
    const audio = new MmfWebAudio("./pack/", sounds, {
      createContext: () => fake.ctx,
      fetchFn: (url) => {
        fetched.push(url);
        if (url.includes("003_die.wav")) {
          return Promise.resolve(new Response(new Uint8Array(800), { status: 200 })); // duration 0.8s
        }
        return new Promise<Response>((resolve) => {
          resolvers.set(url, resolve);
        });
      },
    });

    // Boot awaits only Frame-0 WAV handle [3]: does NOT wait on ending track (5) or title music (7).
    await audio.preloadHandles([3]);
    expect(fetched).toEqual(["./pack/sounds/003_die.wav"]);

    // Play looping music_0 (handle 7) before its bytes arrive; it arrives 1.5s later (buffer duration 4.0s).
    audio.playChannelSample(7, 32, 0);
    expect(fake.sources.length).toBe(0);
    fakeNow = 11.5;
    resolvers.get("./pack/sounds/007_music_0.ogg")!(new Response(new Uint8Array(4000), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(fake.sources.length).toBe(1);
    expect(fake.sources[0]!.loop).toBe(true);
    expect(fake.sources[0]!.startedWith).toEqual([[0, 1.5]]);

    // Play a late-arriving one-shot jump (duration 0.5s) whose response arrives 2.0s late -> skipped (expired).
    audio.playChannelSample(0, 1, 1);
    fakeNow = 13.5;
    resolvers.get("./pack/sounds/000_jump.wav")!(new Response(new Uint8Array(500), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(fake.sources.length).toBe(1);

    // Play finite 3-loop ending sample (duration 2.0s -> total 6.0s) arriving 2.5s late -> starts at 0.5s for 3.5s.
    audio.playChannelSample(5, 2, 3);
    fakeNow = 16.0;
    resolvers.get("./pack/sounds/005_music_1.ogg")!(new Response(new Uint8Array(2000), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(fake.sources.length).toBe(2);
    expect(fake.sources[1]!.loop).toBe(true);
    expect(fake.sources[1]!.startedWith).toEqual([[0, 0.5, 3.5]]);

    audio.dispose();
  });
});
