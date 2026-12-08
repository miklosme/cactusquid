import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { encodePng } from "@cactusquid/pack";
import { decodePngRgba, loadMmfDumpFromDir } from "./node.ts";
import { MmfRuntime } from "./runtime.ts";
import {
  decodePngRgbaAsync,
  eventToMmfVirtualKey,
  hydrateMmfPack,
  MmfWebAudio,
  serializeMmfPack,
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
    // Channel 32 gain was set to 80 -> 0.8
    const ch32Gain = music0.connectedTo[0] as FakeGain;
    expect(ch32Gain.gain.value).toBeCloseTo(0.8, 5);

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
    expect((jump.connectedTo[0] as FakeGain).gain.value).toBeCloseTo(0.75, 5);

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
});
