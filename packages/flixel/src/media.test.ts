import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  Event,
  MemoryAssetStore,
  MemoryStorage,
  mp3DurationMs,
  setPlatform,
  Sound,
  SoundTransform,
  TtfFontRasterizer,
} from "./index.ts";
import { BrowserAudioPort } from "./web.ts";

interface MockSource {
  buffer: AudioBuffer | null;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  onended: (() => void) | null;
  startedArgs: number[] | null;
  stopped: boolean;
  connectedTo: any[];
  connect(dest: any): void;
  disconnect(): void;
  start(...args: number[]): void;
  stop(): void;
}

function createMockAudioContext(durationSec = 2.0) {
  const sources: MockSource[] = [];
  const gains: { gain: { value: number }; disconnected: boolean; connect(d: any): void; disconnect(): void }[] = [];
  const panners: { pan: { value: number }; disconnected: boolean; connect(d: any): void; disconnect(): void }[] = [];
  let currentTime = 10.0;
  let decodeShouldFail = false;

  const ctx = {
    state: "running",
    destination: { kind: "destination" },
    get currentTime() {
      return currentTime;
    },
    advanceTime(sec: number) {
      currentTime += sec;
    },
    setDecodeShouldFail(v: boolean) {
      decodeShouldFail = v;
    },
    async resume() {
      this.state = "running";
    },
    async close() {
      this.state = "closed";
    },
    async decodeAudioData(_arr: ArrayBuffer): Promise<AudioBuffer> {
      if (decodeShouldFail) throw new Error("corrupt audio stream");
      return { duration: durationSec } as AudioBuffer;
    },
    createBufferSource(): MockSource {
      const src: MockSource = {
        buffer: null,
        loop: false,
        loopStart: 0,
        loopEnd: 0,
        onended: null,
        startedArgs: null,
        stopped: false,
        connectedTo: [],
        connect(dest: any) {
          this.connectedTo.push(dest);
        },
        disconnect() {},
        start(...args: number[]) {
          this.startedArgs = args;
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(src);
      return src;
    },
    createGain() {
      const g = {
        gain: { value: 1 },
        disconnected: false,
        connect(_d: any) {},
        disconnect() {
          this.disconnected = true;
        },
      };
      gains.push(g);
      return g;
    },
    createStereoPanner() {
      const p = {
        pan: { value: 0 },
        disconnected: false,
        connect(_d: any) {},
        disconnect() {
          this.disconnected = true;
        },
      };
      panners.push(p);
      return p;
    },
  };

  return { ctx: ctx as unknown as AudioContext & { advanceTime(s: number): void; setDecodeShouldFail(v: boolean): void }, sources, gains, panners };
}

function makeOkFetch(bytes = new Uint8Array([0, 1, 2, 3])): (url: string) => Promise<Response> {
  return async () => new Response(bytes, { status: 200 });
}

describe("mp3DurationMs", () => {
  test("computes positive durations for all 61 Hot Throttle MP3 sounds", () => {
    const soundsDir = resolve(import.meta.dir, "../../../decompiled/hot-throttle/sounds");
    const files = readdirSync(soundsDir).filter((f) => f.endsWith(".mp3"));
    expect(files.length).toBe(61);
    for (const f of files) {
      const bytes = new Uint8Array(readFileSync(join(soundsDir, f)));
      const ms = mp3DurationMs(bytes);
      expect(ms).toBeGreaterThan(20);
      expect(ms).toBeLessThan(600_000);
    }
  });
});

describe("flash.media & BrowserAudioPort", () => {
  test("finite loops, SOUND_COMPLETE, Sound.length, position, transform, and stop", async () => {
    const { ctx, sources, gains, panners } = createMockAudioContext(2.5);
    const errors: Error[] = [];
    const audio = new BrowserAudioPort("http://test/", { sfx: "sfx.mp3", music: "music.mp3" }, {
      createContext: () => ctx,
      fetchFn: makeOkFetch(),
      onAudioError: (e) => errors.push(e),
    });
    await audio.preload();
    expect(errors).toEqual([]);

    setPlatform({
      assets: new MemoryAssetStore(),
      audio,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    // Sound.length reflects decoded duration in milliseconds.
    const sfx = new Sound("sfx");
    expect(sfx.length).toBeCloseTo(2500, 3);
    expect(new Sound("missing").length).toBe(0);
    expect(new Sound("missing").play()).toBeNull();

    // loops = 0 plays once without looping and fires SOUND_COMPLETE on end.
    let completed0 = 0;
    const ch0 = sfx.play(100, 0, new SoundTransform(0.6, -0.5))!;
    expect(ch0).not.toBeNull();
    ch0.addEventListener(Event.SOUND_COMPLETE, () => completed0++);
    expect(sources.length).toBe(1);
    expect(sources[0]!.loop).toBe(false);
    expect(sources[0]!.startedArgs).toEqual([0, 0.1]);
    expect(gains[0]!.gain.value).toBeCloseTo(0.6, 5);
    expect(panners[0]!.pan.value).toBeCloseTo(-0.5, 5);

    ctx.advanceTime(0.4);
    expect(ch0.position).toBeCloseTo(500, 3);

    // Updating soundTransform updates gain and pan immediately (and clamps pan to [-1, 1]).
    ch0.soundTransform = new SoundTransform(0.25, 2.0);
    expect(gains[0]!.gain.value).toBeCloseTo(0.25, 5);
    expect(panners[0]!.pan.value).toBe(1);

    // Natural end triggers SOUND_COMPLETE.
    sources[0]!.onended?.();
    expect(completed0).toBe(1);
    expect(ch0.position).toBeCloseTo(2500, 3);

    // loops = 1 also plays once (Flash semantics: loops <= 1 plays 1 time).
    const ch1 = sfx.play(0, 1)!;
    expect(sources[1]!.loop).toBe(false);
    expect(sources[1]!.startedArgs).toEqual([0, 0]);
    ch1.stop();

    // loops = 3 plays 3 finite iterations looping back to startTime, then completes.
    let completed3 = 0;
    const ch3 = sfx.play(500, 3, new SoundTransform(0.8, 0.25))!;
    ch3.addEventListener(Event.SOUND_COMPLETE, () => completed3++);
    const s3 = sources[2]!;
    expect(s3.loop).toBe(true);
    expect(s3.loopStart).toBeCloseTo(0.5, 5);
    expect(s3.loopEnd).toBeCloseTo(2.5, 5);
    // Each iteration is 2.0s (2.5 - 0.5), so 3 iterations = 6.0s total duration.
    expect(s3.startedArgs![0]).toBe(0);
    expect(s3.startedArgs![1]).toBeCloseTo(0.5, 5);
    expect(s3.startedArgs![2]).toBeCloseTo(6.0, 5);

    // Position wraps across loop iterations within [startTime, length).
    ctx.advanceTime(2.3); // 1 full 2.0s loop + 0.3s into 2nd loop => 500 + 300 = 800 ms
    expect(ch3.position).toBeCloseTo(800, 3);

    s3.onended?.();
    expect(completed3).toBe(1);

    // Manual stop() does NOT dispatch SOUND_COMPLETE and freezes position.
    let completedStopped = 0;
    const chStop = sfx.play(200, 2)!;
    chStop.addEventListener(Event.SOUND_COMPLETE, () => completedStopped++);
    ctx.advanceTime(0.3);
    chStop.stop();
    expect(sources[3]!.stopped).toBe(true);
    expect(sources[3]!.onended).toBeNull();
    expect(completedStopped).toBe(0);
    expect(chStop.position).toBeCloseTo(500, 3);
    ctx.advanceTime(1.0);
    expect(chStop.position).toBeCloseTo(500, 3);

    audio.dispose();
  });

  test("reports HTTP fetch errors and audio decode errors instead of swallowing them", async () => {
    const origError = console.error;
    const logged: unknown[][] = [];
    console.error = (...args: unknown[]) => logged.push(args);
    try {
      // 1) HTTP 404 fetch failure
      const { ctx: ctx404 } = createMockAudioContext(1.0);
      const errors404: Error[] = [];
      const audio404 = new BrowserAudioPort("http://test/", { bad: "missing.mp3" }, {
        createContext: () => ctx404,
        fetchFn: async () => new Response(null, { status: 404 }),
        onAudioError: (e) => errors404.push(e),
      });
      await audio404.preload();
      expect(errors404.length).toBe(1);
      expect(errors404[0]!.message).toContain("HTTP 404");

      // 2) decodeAudioData failure
      const { ctx: ctxBad } = createMockAudioContext(1.0);
      ctxBad.setDecodeShouldFail(true);
      const errorsDecode: Error[] = [];
      const audioBad = new BrowserAudioPort("http://test/", { corrupt: "corrupt.mp3" }, {
        createContext: () => ctxBad,
        fetchFn: makeOkFetch(),
        onAudioError: (e) => errorsDecode.push(e),
      });
      await audioBad.preload();
      expect(errorsDecode.length).toBe(1);
      expect(errorsDecode[0]!.message).toContain("corrupt audio stream");
      expect(logged.length).toBeGreaterThanOrEqual(2);
    } finally {
      console.error = origError;
    }
  });
});
