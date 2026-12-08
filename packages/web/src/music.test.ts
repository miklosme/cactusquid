import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Game, musicBaseKey, NotImplemented, NullGfx, SilentMusic, SPECTRUM_WINDOW } from "@cactusquid/runner";
import { parseMusicMeta } from "@cactusquid/pack";
import { fixturePack, global } from "../../runner/src/fixture.ts";
import {
  DEFAULT_MUSIC_DECODE_TIMEOUT_MS,
  DEFAULT_MUSIC_MAX_RETRIES,
  DEFAULT_MUSIC_MIN_BYTES_PER_SEC,
  DEFAULT_MUSIC_OPENMPT_INIT_TIMEOUT_MS,
  DEFAULT_MUSIC_STALL_TIMEOUT_MS,
  initLibOpenMpt,
  LibOpenMpt,
  WebMusic,
  type PreloadedMusicAsset,
} from "./music.ts";

const ROOT = resolve(import.meta.dir, "../../..");
const VENDOR = resolve(import.meta.dir, "../vendor/libopenmpt");

let openmpt: LibOpenMpt;

beforeAll(async () => {
  const jsText = readFileSync(resolve(VENDOR, "libopenmpt.js"), "utf8");
  const wasmBytes = readFileSync(resolve(VENDOR, "libopenmpt.wasm"));
  openmpt = await initLibOpenMpt(jsText, wasmBytes);
});

function loadAsset(relPath: string, name?: string): [string, PreloadedMusicAsset] {
  const bytes = new Uint8Array(readFileSync(resolve(ROOT, relPath)));
  const file = name ?? relPath.split("/").pop()!;
  return [musicBaseKey(file), { kind: "module", bytes, file }];
}

describe("libopenmpt WASM decoding", () => {
  test("decodes real .mod, .xm, and .it modules with non-silent PCM, duration, and order/row progress", () => {
    const cases: { path: string; expectedType: number }[] = [
      { path: "decompiled/ultra-mission/music/a_minute.mod", expectedType: 1 },
      { path: "decompiled/stallions-in-america/music/algar_-_five.xm", expectedType: 3 },
      { path: "decompiled/cactus-arcade-ii/music/Ping1.it", expectedType: 4 },
    ];

    for (const c of cases) {
      const bytes = new Uint8Array(readFileSync(resolve(ROOT, c.path)));
      const mod = openmpt.createModule(bytes);
      expect(mod).not.toBeNull();
      if (!mod) continue;

      expect(mod.getType()).toBe(c.expectedType);
      expect(mod.getDurationSeconds()).toBeGreaterThan(1);
      expect(mod.getNumOrders()).toBeGreaterThan(0);
      expect(mod.getNumPatterns()).toBeGreaterThan(0);
      expect(mod.getNumChannels()).toBeGreaterThan(0);
      expect(mod.getNumSamples()).toBeGreaterThan(0);

      // Render ~2 seconds of audio and assert non-silent PCM and playback progress.
      const left = new Float32Array(2048);
      const right = new Float32Array(2048);
      let peak = 0;
      const seenRows = new Set<string>();
      for (let i = 0; i < 45; i++) {
        const n = mod.renderFloatStereo(44100, 2048, left, right);
        expect(n).toBeGreaterThan(0);
        for (let j = 0; j < n; j++) {
          const a = Math.max(Math.abs(left[j]!), Math.abs(right[j]!));
          if (a > peak) peak = a;
        }
        seenRows.add(`${mod.getCurrentOrder()}:${mod.getCurrentRow()}`);
      }
      expect(peak).toBeGreaterThan(0.01);
      expect(mod.getPositionSeconds()).toBeGreaterThan(1.5);
      expect(seenRows.size).toBeGreaterThan(4);

      mod.destroy();
    }
  });

  test("non-looping module reaches end of track and sets isPlaying to false", () => {
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/ultra-mission/music/close_e.mod"),
    ]);
    const music = new WebMusic(assets, openmpt, null);
    const h = music.load("close_e.mod");
    expect(h).toBeGreaterThan(0);

    const dur = music.getDuration(h);
    expect(dur).toBeGreaterThan(5);

    music.play(h, false);
    expect(music.isPlaying(h)).toBe(true);
    expect(music.isLooping(h)).toBe(false);

    // Seek close to the end and advance until the track finishes.
    music.setPosition(h, Math.max(0, dur - 0.5));
    for (let i = 0; i < 60 && music.isPlaying(h); i++) {
      music.tick(0.05);
    }
    expect(music.isPlaying(h)).toBe(false);
    expect(music.isPaused(h)).toBe(false);
    music.close();
  });

  test("looping module stays playing past duration", () => {
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/ultra-mission/music/a_minute.mod"),
    ]);
    const music = new WebMusic(assets, openmpt, null);
    const h = music.load("a_minute.mod");
    const dur = music.getDuration(h);

    music.play(h, true);
    music.setPosition(h, Math.max(0, dur - 0.2));
    for (let i = 0; i < 30; i++) music.tick(0.05);
    expect(music.isPlaying(h)).toBe(true);
    music.close();
  });
});

describe("WebMusic controls and SilentMusic pack validation", () => {
  test("supports volume, fades, pan, frequency, pause/resume, order seek, and missing files", () => {
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/stallions-in-america/music/algar_-_five.xm"),
    ]);
    const music = new WebMusic(assets, openmpt, null);

    expect(music.load("does_not_exist.xm")).toBe(0);
    // Path prefixes and case differences resolve by basename.
    const h = music.load("C:\\music\\ALGAR_-_FIVE.XM");
    expect(h).toBeGreaterThan(0);

    music.play(h, true);
    music.setVolume(h, 0.8);
    expect(music.getVolume(h)).toBeCloseTo(0.8);
    music.fadeVolume(h, 0.2, 200);
    expect(music.isFading(h)).toBe(true);
    music.tick(0.1);
    expect(music.getVolume(h)).toBeCloseTo(0.5, 1);
    music.tick(0.15);
    expect(music.isFading(h)).toBe(false);
    expect(music.getVolume(h)).toBeCloseTo(0.2);

    music.setPan(h, -0.5);
    expect(music.getPan(h)).toBeCloseTo(-0.5);
    music.setFrequency(h, 22050);
    expect(music.getFrequency(h)).toBe(22050);
    music.setPanSeparation(h, 0.5);

    music.pause(h);
    expect(music.isPaused(h)).toBe(true);
    expect(music.isPlaying(h)).toBe(false);
    music.resume(h);
    expect(music.isPaused(h)).toBe(false);
    expect(music.isPlaying(h)).toBe(true);

    if (music.getNumOrders(h) > 1) {
      music.setOrder(h, 1);
      expect(music.getOrder(h)).toBe(1);
    }

    music.unload(h);
    expect(music.isLoaded(h)).toBe(false);
    music.close();
  });

  test("SilentMusic rejects files absent from the pack", () => {
    const music = new SilentMusic([{ name: "track.xm", file: "track.xm" }]);
    expect(music.load("missing.xm")).toBe(0);
    const h = music.load("music/TRACK.XM");
    expect(h).toBeGreaterThan(0);
    expect(music.isLoaded(h)).toBe(true);

    const empty = new SilentMusic([]);
    expect(empty.load("track.xm")).toBe(0);
  });
});

describe("jbfmod dispatcher metadata with a real module", () => {
  test("queries real pattern length, instruments, samples, type, and pan separation", () => {
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/stallions-in-america/music/algar_-_five.xm"),
      loadAsset("decompiled/ultra-mission/music/a_minute.mod"),
    ]);
    const music = new WebMusic(assets, openmpt, null);

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              dll = "jbfmod.dll";
              f_init = external_define(dll, "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_load = external_define(dll, "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_play = external_define(dll, "PlaySong", dll_cdecl, ty_real, 1, ty_real);
              f_plen = external_define(dll, "GetPatternLength", dll_cdecl, ty_real, 0);
              f_ninst = external_define(dll, "GetNumInstruments", dll_cdecl, ty_real, 1, ty_real);
              f_nsamp = external_define(dll, "GetNumSamples", dll_cdecl, ty_real, 1, ty_real);
              f_type = external_define(dll, "GetType", dll_cdecl, ty_real, 1, ty_real);
              f_psep = external_define(dll, "SetPanSeperation", dll_cdecl, ty_real, 1, ty_real);
              f_err = external_define(dll, "GetErrorCode", dll_cdecl, ty_real, 0);

              external_call(f_init, 3, 32);
              global.missingOk = external_call(f_load, 9, "nope.xm");
              global.missingErr = external_call(f_err);

              global.loadXm = external_call(f_load, 1, "algar_-_five.xm");
              global.loadMod = external_call(f_load, 2, "a_minute.mod");
              external_call(f_play, 1);

              global.plen = external_call(f_plen);
              global.xmInst = external_call(f_ninst, 1);
              global.xmSamp = external_call(f_nsamp, 1);
              global.xmType = external_call(f_type, 1);
              global.modType = external_call(f_type, 2);
              global.modSamp = external_call(f_nsamp, 2);
              global.psepOk = external_call(f_psep, 0.75);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();

    expect(global(game, "missingOk")).toBe(0);
    expect(global(game, "missingErr")).toBe(2); // jbfmod.dll:0x409f34 File not found
    expect(global(game, "loadXm")).toBe(1);
    expect(global(game, "loadMod")).toBe(1);
    expect(Number(global(game, "plen"))).toBeGreaterThan(0);
    expect(Number(global(game, "xmInst"))).toBeGreaterThan(0);
    expect(Number(global(game, "xmSamp"))).toBeGreaterThan(0);
    expect(global(game, "xmType")).toBe(3); // XM
    expect(global(game, "modType")).toBe(1); // MOD
    expect(Number(global(game, "modSamp"))).toBeGreaterThan(0);
    expect(global(game, "psepOk")).toBe(1);
    music.close();
  });

  test("unimplemented jbfmod metadata queries throw NotImplemented", () => {
    for (const fn of ["GetCPUUsage", "GetJBInfo", "GetPackInfo"]) {
      const pack = fixturePack({
        objects: {
          ctrl: {
            events: {
              create: `
                f = external_define("jbfmod.dll", "${fn}", dll_cdecl, ty_real, 0);
                external_call(f);
              `,
            },
          },
        },
        rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
      });
      const game = new Game(pack, { gfx: new NullGfx() });
      expect(() => game.start()).toThrow(NotImplemented);
    }
  });

  test("GetChannelsPlaying returns active playing channels rather than total module channels", () => {
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/cactus-arcade-ii/music/SUICIDE_loop.xm"),
    ]);
    const music = new WebMusic(assets, openmpt, null);

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              dll = "jbfmod.dll";
              f_init = external_define(dll, "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_load = external_define(dll, "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_play = external_define(dll, "PlaySong", dll_cdecl, ty_real, 1, ty_real);
              f_nch = external_define(dll, "GetNumChannels", dll_cdecl, ty_real, 1, ty_real);
              f_pch = external_define(dll, "GetChannelsPlaying", dll_cdecl, ty_real, 0);

              external_call(f_init, 3, 32);
              external_call(f_load, 1, "SUICIDE_loop.xm");
              external_call(f_play, 1);
              global.totalCh = external_call(f_nch, 1);
            `,
            step: `
              global.playingCh = external_call(f_pch);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();
    for (let i = 0; i < 10; i++) game.step();

    expect(global(game, "totalCh")).toBe(32);
    expect(Number(global(game, "playingCh"))).toBeGreaterThan(0);
    expect(Number(global(game, "playingCh"))).toBeLessThan(32);
    music.close();
  });
});

// ---- Fake AudioContext + fake presentation queue for timing & spectrum tests -------------------

interface FakeGainNode {
  gain: { value: number };
  connect: () => void;
  disconnect: () => void;
}

interface FakePanNode {
  pan: { value: number };
  connect: () => void;
  disconnect: () => void;
}

interface FakeBufferSourceNode {
  buffer: AudioBuffer | null;
  loop: boolean;
  playbackRate: { value: number };
  onended: (() => void) | null;
  started: boolean;
  stopped: boolean;
  startOffset: number;
  connect: () => void;
  disconnect: () => void;
  start: (_when?: number, offset?: number) => void;
  stop: () => void;
}

interface FakeProcNode {
  onaudioprocess: ((ev: any) => void) | null;
  connected: boolean;
  connect: () => void;
  disconnect: () => void;
}

function makeFakeAudioContext(options?: {
  fillLeft?: (out: Float32Array) => void;
  fillRight?: (out: Float32Array) => void;
  decodeDuration?: number;
  decodeAudioData?: (buf: ArrayBuffer) => Promise<AudioBuffer>;
  state?: AudioContextState;
}) {
  const gains: FakeGainNode[] = [];
  const panners: FakePanNode[] = [];
  const procs: FakeProcNode[] = [];
  const sources: FakeBufferSourceNode[] = [];
  let analyserLeftCalls = 0;
  let analyserRightCalls = 0;
  let analyserCount = 0;
  let decodeCalls = 0;
  let currentTime = 0;
  let state: AudioContextState = options?.state ?? "running";

  const ctx = {
    sampleRate: 44100,
    get state() {
      return state;
    },
    set state(v: AudioContextState) {
      state = v;
    },
    get currentTime() {
      return currentTime;
    },
    set currentTime(v: number) {
      currentTime = v;
    },
    destination: {},
    createGain(): FakeGainNode {
      const node: FakeGainNode = {
        gain: { value: 1 },
        connect() {},
        disconnect() {},
      };
      gains.push(node);
      return node;
    },
    createStereoPanner(): FakePanNode {
      const node: FakePanNode = { pan: { value: 0 }, connect() {}, disconnect() {} };
      panners.push(node);
      return node;
    },
    createChannelSplitter() {
      return { connect() {}, disconnect() {} };
    },
    createAnalyser() {
      const isRight = analyserCount++ === 1;
      return {
        fftSize: 1024,
        smoothingTimeConstant: 0,
        connect() {},
        disconnect() {},
        getFloatTimeDomainData(arr: Float32Array) {
          if (isRight) {
            analyserRightCalls++;
            if (options?.fillRight) options.fillRight(arr);
            else arr.fill(0);
          } else {
            analyserLeftCalls++;
            if (options?.fillLeft) options.fillLeft(arr);
            else arr.fill(0);
          }
        },
      };
    },
    createBufferSource(): FakeBufferSourceNode {
      const node: FakeBufferSourceNode = {
        buffer: null,
        loop: false,
        playbackRate: { value: 1 },
        onended: null,
        started: false,
        stopped: false,
        startOffset: 0,
        connect() {},
        disconnect() {},
        start(_when = 0, offset = 0) {
          this.started = true;
          this.startOffset = offset;
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(node);
      return node;
    },
    async decodeAudioData(buf: ArrayBuffer): Promise<AudioBuffer> {
      decodeCalls++;
      if (options?.decodeAudioData) return options.decodeAudioData(buf);
      return {
        duration: options?.decodeDuration ?? 120,
        sampleRate: 44100,
        length: Math.round((options?.decodeDuration ?? 120) * 44100),
        numberOfChannels: 2,
      } as unknown as AudioBuffer;
    },
    createScriptProcessor(): FakeProcNode {
      const proc: FakeProcNode = {
        onaudioprocess: null,
        connected: false,
        connect() {
          this.connected = true;
        },
        disconnect() {
          this.connected = false;
        },
      };
      procs.push(proc);
      return proc;
    },
  };

  return {
    ctx: ctx as unknown as AudioContext,
    rawCtx: ctx,
    gains,
    panners,
    procs,
    sources,
    getAnalyserLeftCalls: () => analyserLeftCalls,
    getAnalyserRightCalls: () => analyserRightCalls,
    getDecodeCalls: () => decodeCalls,
  };
}

class FakePresentationQueue {
  private readonly items: ({ kind: "wait"; ms: number } | { kind: "action"; fn: () => void })[] = [];

  wait(ms: number): void {
    if (ms > 0) this.items.push({ kind: "wait", ms });
  }

  isWaiting(): boolean {
    return this.items.some((i) => i.kind === "wait");
  }

  pendingWaitMs(): number {
    let sum = 0;
    for (const i of this.items) if (i.kind === "wait") sum += i.ms;
    return sum;
  }

  enqueue(fn: () => void): boolean {
    if (!this.isWaiting()) return false;
    this.items.push({ kind: "action", fn });
    return true;
  }

  advance(dtMs: number, onWait: (stepMs: number) => void): boolean {
    let remaining = Math.max(0, dtMs);
    while (this.items.length > 0) {
      const head = this.items[0]!;
      if (head.kind === "action") {
        this.items.shift();
        head.fn();
      } else {
        if (remaining < head.ms) {
          head.ms -= remaining;
          if (remaining > 0) onWait(remaining);
          return true;
        }
        const step = head.ms;
        remaining -= step;
        this.items.shift();
        if (step > 0) onWait(step);
      }
    }
    return false;
  }
}

describe("WebMusic presentation-order waits, spectrum caching and WASM rejection", () => {
  test("fade, sleep, stop, play sequence runs fade through the wait and defers stop/play until after it", () => {
    const fake = makeFakeAudioContext();
    const queue = new FakePresentationQueue();
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/ultra-mission/music/a_minute.mod"),
      loadAsset("decompiled/ultra-mission/music/close_e.mod"),
    ]);
    const music = new WebMusic(assets, openmpt, fake.ctx);
    music.setDefer(
      (fn) => queue.enqueue(fn),
      () => queue.pendingWaitMs(),
    );

    // gains[0] is masterGain, gains[1] is s1, gains[2] is s2.
    const s1 = music.load("a_minute.mod");
    const s2 = music.load("close_e.mod");
    const gain1 = fake.gains[1]!;

    // Simulate one GML event: play s1, fade s1 to 0 over 1000ms, sleep 500ms, query, sleep 500ms, stop s1, play s2.
    music.play(s1, true);
    music.fadeVolume(s1, 0, 1000);
    queue.wait(500);

    // Mid-wait in-event queries answer as of t = 500ms.
    expect(music.getVolume(s1)).toBeCloseTo(0.5, 2);
    expect(music.isFading(s1)).toBe(true);
    expect(music.getPosition(s1)).toBeCloseTo(0.5, 2);

    queue.wait(500);
    music.stop(s1);
    music.play(s2, true);

    // Post-wait in-event queries answer as of t = 1000ms.
    expect(music.isPlaying(s1)).toBe(false);
    expect(music.isPlaying(s2)).toBe(true);

    // Audible state at t = 0: s1 is still playing at full volume, s2 has not started!
    expect(gain1.gain.value).toBeCloseTo(1.0, 2);
    expect(fake.procs).toHaveLength(1);
    expect(fake.procs[0]!.connected).toBe(true);

    // Advance fake clock by 250ms: s1 fades to 0.75, still playing, s2 still not started.
    const onWait = (ms: number) => music.tick(ms / 1000);
    expect(queue.advance(250, onWait)).toBe(true);
    expect(gain1.gain.value).toBeCloseTo(0.75, 2);
    expect(fake.procs).toHaveLength(1);
    expect(fake.procs[0]!.connected).toBe(true);

    // Advance by another 500ms (total 750ms): s1 fades to 0.25, still playing.
    expect(queue.advance(500, onWait)).toBe(true);
    expect(gain1.gain.value).toBeCloseTo(0.25, 2);
    expect(fake.procs).toHaveLength(1);
    expect(fake.procs[0]!.connected).toBe(true);

    // Advance by final 250ms (total 1000ms): s1 finishes fade to 0, stops, and s2 starts!
    expect(queue.advance(250, onWait)).toBe(false);
    expect(gain1.gain.value).toBeCloseTo(0, 2);
    expect(fake.procs[0]!.connected).toBe(false);
    expect(fake.procs).toHaveLength(2);
    expect(fake.procs[1]!.connected).toBe(true);
    expect(music.isPlaying(s1)).toBe(false);
    expect(music.isPlaying(s2)).toBe(true);

    music.close();
  });

  test("master volume fades inside a sleep loop run in lockstep with waits (silentchain pattern)", () => {
    const fake = makeFakeAudioContext();
    const queue = new FakePresentationQueue();
    const assets = new Map<string, PreloadedMusicAsset>([
      loadAsset("decompiled/ultra-mission/music/a_minute.mod"),
    ]);
    const music = new WebMusic(assets, openmpt, fake.ctx);
    music.setDefer(
      (fn) => queue.enqueue(fn),
      () => queue.pendingWaitMs(),
    );

    const masterGain = fake.gains[0]!;
    const s1 = music.load("a_minute.mod");
    music.play(s1, true);

    for (let i = 0; i < 4; i++) {
      music.setMasterVolume(1 - i * 0.25);
      queue.wait(20);
    }
    music.stop(s1);

    // At t = 0, only iteration 0 ran immediately (master = 1.0); iterations 1..3 are queued.
    expect(masterGain.gain.value).toBeCloseTo(1.0, 2);
    expect(fake.procs[0]!.connected).toBe(true);

    const onWait = (ms: number) => music.tick(ms / 1000);
    queue.advance(20, onWait);
    expect(masterGain.gain.value).toBeCloseTo(0.75, 2);
    queue.advance(20, onWait);
    expect(masterGain.gain.value).toBeCloseTo(0.5, 2);
    queue.advance(20, onWait);
    expect(masterGain.gain.value).toBeCloseTo(0.25, 2);
    queue.advance(20, onWait);
    expect(fake.procs[0]!.connected).toBe(false);

    music.close();
  });

  test("getSpectrum runs one analysis per step, separates stereo channels, and applies requested FFT windows", () => {
    const N = 1024;
    const binCenter = 32;
    const binOffCenter = 32.5;
    // Left channel: full-scale bin-centered sine at bin 32.
    // Right channel: silent (hard-panned left source).
    const fake = makeFakeAudioContext({
      fillLeft: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * binCenter * n) / N);
      },
      fillRight: (arr) => arr.fill(0),
    });
    const music = new WebMusic(new Map(), null, fake.ctx);

    // 1. One analysis per step: 64 band reads across left + right trigger only 1 capture each.
    let leftPeak = 0;
    let rightPeak = 0;
    for (let i = 0; i < 64; i++) {
      const l = music.getSpectrum(i, 0, SPECTRUM_WINDOW.RECT);
      const r = music.getSpectrum(i, 1, SPECTRUM_WINDOW.RECT);
      if (i === binCenter) {
        leftPeak = l;
        rightPeak = r;
      }
    }
    expect(fake.getAnalyserLeftCalls()).toBe(1);
    expect(fake.getAnalyserRightCalls()).toBe(1);

    // 2. Stereo separation: hard-panned left source has 1.0 on left, 0.0 on right, 0.5 on mono mix.
    expect(leftPeak).toBeCloseTo(1.0, 2);
    expect(rightPeak).toBe(0);
    expect(music.getSpectrum(binCenter, -1, SPECTRUM_WINDOW.RECT)).toBeCloseTo(0.5, 2);
    // Still only 1 capture in this step even after querying mono mix.
    expect(fake.getAnalyserLeftCalls()).toBe(1);

    // 3. Rectangular vs Blackman on a bin-centered sine:
    // Rectangular has 0 sidelobe leakage in adjacent bins; Blackman widens the main lobe into bin±1.
    const rectAdj = music.getSpectrum(binCenter + 1, 0, SPECTRUM_WINDOW.RECT);
    const blackmanPeak = music.getSpectrum(binCenter, 0, SPECTRUM_WINDOW.BLACKMAN);
    const blackmanAdj = music.getSpectrum(binCenter + 1, 0, SPECTRUM_WINDOW.BLACKMAN);
    expect(rectAdj).toBeLessThan(0.001);
    expect(blackmanPeak).toBeCloseTo(1.0, 2);
    expect(blackmanAdj).toBeGreaterThan(0.5);

    // Advancing one step invalidates the cache so the next batch captures once more.
    music.tick(1 / 30);
    for (let i = 0; i < 64; i++) music.getSpectrum(i);
    expect(fake.getAnalyserLeftCalls()).toBe(2);
    expect(fake.getAnalyserRightCalls()).toBe(2);
    music.close();

    // 4. Rectangular vs Blackman on an off-bin sine (bin 32.5):
    // Rectangular leaks heavily into distant bins (e.g. bin 40); Blackman suppresses distant sidelobes.
    const offFake = makeFakeAudioContext({
      fillLeft: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * binOffCenter * n) / N);
      },
      fillRight: (arr) => arr.fill(0),
    });
    const offMusic = new WebMusic(new Map(), null, offFake.ctx);
    const rectLeak = offMusic.getSpectrum(binCenter + 8, 0, SPECTRUM_WINDOW.RECT);
    const blackmanLeak = offMusic.getSpectrum(binCenter + 8, 0, SPECTRUM_WINDOW.BLACKMAN);
    expect(rectLeak).toBeGreaterThan(0.03);
    expect(blackmanLeak).toBeLessThan(0.001);
    offMusic.close();
  });

  test("SXMS sxfmod_channel_getSpectrum forwards channel offset and window type", () => {
    const N = 1024;
    const fake = makeFakeAudioContext({
      fillLeft: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * 16 * n) / N);
      },
      fillRight: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * 48 * n) / N);
      },
    });
    const music = new WebMusic(new Map(), null, fake.ctx);
    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              dll = "SXMS-3.dll";
              f_ch = external_define(dll, "sxfmod_channel_getSpectrum", dll_cdecl, ty_real, 4, ty_real, ty_real, ty_real, ty_real);
              f_get = external_define(dll, "sxfmod_getSpectrum", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_ch, 0, 512, 0, 0);
              global.l16 = external_call(f_get, 16);
              global.l48 = external_call(f_get, 48);
              external_call(f_ch, 0, 512, 1, 0);
              global.r16 = external_call(f_get, 16);
              global.r48 = external_call(f_get, 48);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });
    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();
    expect(Number(global(game, "l16"))).toBeCloseTo(1.0, 2);
    expect(Number(global(game, "l48"))).toBeLessThan(0.001);
    expect(Number(global(game, "r16"))).toBeLessThan(0.001);
    expect(Number(global(game, "r48"))).toBeCloseTo(1.0, 2);
    expect(fake.getAnalyserLeftCalls()).toBe(1);
    expect(fake.getAnalyserRightCalls()).toBe(1);
    music.close();
  });

  test("initLibOpenMpt rejects when WebAssembly instantiation fails", async () => {
    const jsText = readFileSync(resolve(VENDOR, "libopenmpt.js"), "utf8");
    const corruptWasm = new Uint8Array([0xde, 0xad, 0xbe, 0xef]);
    await expect(initLibOpenMpt(jsText, corruptWasm)).rejects.toThrow();
  });
});

describe("WebMusic lazy loading", () => {
  test("nothing is fetched before load(), missing files fail immediately, and libopenmpt loads only for modules", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 95 });
    const fetchedUrls: string[] = [];
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    let openmptLoads = 0;

    const fetchFn = ((url: string) => {
      fetchedUrls.push(String(url));
      return new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => {
          resolve(new Response(bytes.slice().buffer, { status: 200 }));
        });
      });
    }) as unknown as typeof fetch;

    const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/stallions-in-america/music/algar_-_five.xm")));
    const modMeta = parseMusicMeta("algar_-_five.xm", modBytes)!;
    const oggMeta = { duration: 95 };

    const music = await WebMusic.load(
      [
        { name: "track.ogg", file: "track.ogg", meta: oggMeta },
        { name: "algar_-_five.xm", file: "algar_-_five.xm", meta: modMeta },
      ],
      "http://test/pack/",
      {
        context: fake.ctx,
        fetchFn,
        loadOpenMpt: async () => {
          openmptLoads++;
          return openmpt;
        },
      },
    );

    // Zero network requests and zero libopenmpt loads at boot!
    expect(fetchedUrls).toHaveLength(0);
    expect(openmptLoads).toBe(0);
    expect(fake.getDecodeCalls()).toBe(0);

    // Missing file fails synchronously with zero fetches.
    expect(music.load("nope.ogg")).toBe(0);
    expect(fetchedUrls).toHaveLength(0);

    // Loading a stream fetches only that stream, NOT libopenmpt or the module.
    const hStream = music.load("track.ogg");
    expect(hStream).toBeGreaterThan(0);
    expect(music.isLoaded(hStream)).toBe(true);
    expect(music.getDuration(hStream)).toBe(95);
    expect(fetchedUrls).toEqual(["http://test/pack/music/track.ogg"]);
    expect(openmptLoads).toBe(0);

    // Calls issued before bytes arrive apply in order when bytes arrive.
    music.play(hStream, true);
    music.setVolume(hStream, 0.4);
    music.setPan(hStream, -0.75);
    music.setFrequency(hStream, 22050);
    music.setPosition(hStream, 12.5);
    music.pause(hStream);
    expect(music.isPaused(hStream)).toBe(true);
    expect(music.isPlaying(hStream)).toBe(false);
    music.resume(hStream);
    expect(music.isPlaying(hStream)).toBe(true);
    expect(music.getVolume(hStream)).toBeCloseTo(0.4, 3);
    expect(music.getPan(hStream)).toBeCloseTo(-0.75, 3);
    expect(music.getPosition(hStream)).toBeCloseTo(12.5, 3);
    expect(fake.sources).toHaveLength(0);

    // Resolve stream bytes -> decode runs and playback starts at the accumulated offset and settings.
    resolvers.get("http://test/pack/music/track.ogg")!(new Uint8Array([1, 2, 3, 4]));
    await new Promise((r) => setTimeout(r, 10));

    expect(fake.getDecodeCalls()).toBe(1);
    expect(fake.sources).toHaveLength(1);
    const src = fake.sources[0]!;
    expect(src.started).toBe(true);
    expect(src.startOffset).toBeCloseTo(12.5, 3);
    expect(src.loop).toBe(true);
    expect(src.playbackRate.value).toBeCloseTo(0.5, 3);
    // gains[0] is masterGain, gains[1] is hStream's gain.
    expect(fake.gains[1]!.gain.value).toBeCloseTo(0.4, 3);
    expect(fake.panners[0]!.pan.value).toBeCloseTo(-0.75, 3);

    // Loading a module fetches both the module and libopenmpt, and answers metadata synchronously before arrival.
    const hMod = music.load("algar_-_five.xm");
    expect(hMod).toBeGreaterThan(0);
    expect(openmptLoads).toBe(1);
    expect(fetchedUrls).toEqual(["http://test/pack/music/track.ogg", "http://test/pack/music/algar_-_five.xm"]);
    expect(music.getType(hMod)).toBe(3);
    expect(music.getNumOrders(hMod)).toBe(modMeta.numOrders!);
    expect(music.getNumPatterns(hMod)).toBe(modMeta.numPatterns!);
    expect(music.getNumChannels(hMod)).toBe(modMeta.numChannels!);
    expect(music.getNumInstruments(hMod)).toBe(modMeta.numInstruments!);
    expect(music.getNumSamples(hMod)).toBe(modMeta.numSamples!);
    expect(music.getPatternLength(hMod)).toBe(modMeta.firstPatternRows!);

    // Play then stop before module arrives -> when bytes arrive, it must stay stopped.
    music.play(hMod, true);
    music.setOrder(hMod, 2);
    music.stop(hMod);
    resolvers.get("http://test/pack/music/algar_-_five.xm")!(modBytes);
    await new Promise((r) => setTimeout(r, 10));
    expect(fake.procs).toHaveLength(0);
    expect(music.isPlaying(hMod)).toBe(false);

    // Now play starts the loaded module immediately.
    music.play(hMod, false);
    expect(fake.procs).toHaveLength(1);
    expect(fake.procs[0]!.connected).toBe(true);

    music.close();
  });

  test("unloading a track before its fetch arrives cancels playback cleanly", async () => {
    const fake = makeFakeAudioContext();
    let resolveBytes!: (bytes: Uint8Array) => void;
    const fetchFn = (() =>
      new Promise<Response>((resolve) => {
        resolveBytes = (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 }));
      })) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [{ name: "song.ogg", file: "song.ogg" }],
      "http://test/pack/",
      { context: fake.ctx, fetchFn },
    );

    const h = music.load("song.ogg");
    music.play(h, true);
    music.unload(h);
    expect(music.isLoaded(h)).toBe(false);

    resolveBytes(new Uint8Array([1, 2, 3]));
    await new Promise((r) => setTimeout(r, 10));
    expect(fake.sources).toHaveLength(0);
    music.close();
  });

  test("play before arrival holds, arrival releases at requested position, and queries during hold stay consistent", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 60 });
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      })) as unknown as typeof fetch;

    const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/stallions-in-america/music/algar_-_five.xm")));
    const music = await WebMusic.load(
      [
        { name: "menu.ogg", file: "menu.ogg", meta: { duration: 60 } },
        { name: "algar_-_five.xm", file: "algar_-_five.xm", meta: parseMusicMeta("algar_-_five.xm", modBytes) },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    // load() alone does not hold (keeps first frame fast).
    const hStream = music.load("menu.ogg");
    expect(music.isWaiting()).toBe(false);

    // play() before arrival holds; isPlaying() reports true so playlist checks do not skip.
    music.play(hStream, true);
    expect(music.isWaiting()).toBe(true);
    expect(music.isPlaying(hStream)).toBe(true);
    expect(music.getPosition(hStream)).toBe(0);
    expect(fake.sources).toHaveLength(0);

    // Arrival releases the hold and starts playback from position 0.
    resolvers.get("http://test/pack/music/menu.ogg")!(new Uint8Array([1, 2, 3, 4]));
    await new Promise((r) => setTimeout(r, 10));
    expect(music.isWaiting()).toBe(false);
    expect(music.isPlaying(hStream)).toBe(true);
    expect(fake.sources).toHaveLength(1);
    expect(fake.sources[0]!.started).toBe(true);
    expect(fake.sources[0]!.startOffset).toBe(0);

    // Seeking / querying a pending module holds until arrival, then starts at the requested order.
    const hMod = music.load("algar_-_five.xm");
    expect(music.isWaiting()).toBe(false);
    music.play(hMod, true);
    music.setOrder(hMod, 2);
    expect(music.isWaiting()).toBe(true);
    expect(music.isPlaying(hMod)).toBe(true);
    expect(music.getOrder(hMod)).toBe(2);
    expect(music.getRow(hMod)).toBe(0);
    expect(music.getSpectrum(4)).toBe(0);

    resolvers.get("http://test/pack/music/algar_-_five.xm")!(modBytes);
    await new Promise((r) => setTimeout(r, 10));
    expect(music.isWaiting()).toBe(false);
    expect(music.isPlaying(hMod)).toBe(true);
    expect(music.getOrder(hMod)).toBe(2);
    expect(fake.procs).toHaveLength(1);
    expect(fake.procs[0]!.connected).toBe(true);

    music.close();
  });

  test("queries and seeks before arrival trigger a hold, and stop releases it", async () => {
    const fake = makeFakeAudioContext();
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      })) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [{ name: "song.xm", file: "song.xm" }],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    const h = music.load("song.xm");
    expect(music.isWaiting()).toBe(false);

    // Querying position on a pending track holds.
    expect(music.getPosition(h)).toBe(0);
    expect(music.isWaiting()).toBe(true);

    // Stopping clears the hold immediately.
    music.stop(h);
    expect(music.isWaiting()).toBe(false);

    // Querying row holds again; unloading clears it.
    expect(music.getRow(h)).toBe(0);
    expect(music.isWaiting()).toBe(true);
    music.unload(h);
    expect(music.isWaiting()).toBe(false);

    music.close();
  });

  test("failed fetch releases the hold and reports each DLL's load error", async () => {
    const fake = makeFakeAudioContext();
    const rejecters = new Map<string, (res: Response) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        rejecters.set(String(url), resolve);
      })) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [
        { name: "bgm_bad.xm", file: "bgm_bad.xm" },
        { name: "jb_bad.xm", file: "jb_bad.xm" },
        { name: "ss_bad.ogg", file: "ss_bad.ogg" },
        { name: "sx_bad.mp3", file: "sx_bad.mp3" },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              // bgm.dll
              f_bgm_init = external_define("bgm.dll", "bgm_Init", dll_cdecl, ty_real, 0);
              f_bgm_load = external_define("bgm.dll", "bgm_LoadMod", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_play = external_define("bgm.dll", "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_bgm_ispl = external_define("bgm.dll", "bgm_IsPlayingById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_isld = external_define("bgm.dll", "bgm_IsLoadedById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_err  = external_define("bgm.dll", "bgm_Error", dll_cdecl, ty_string, 0);
              external_call(f_bgm_init);
              s_bgm = external_call(f_bgm_load, "bgm_bad.xm", 0);
              external_call(f_bgm_play, s_bgm, 1);

              // jbfmod.dll
              f_jb_init = external_define("jbfmod.dll", "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_jb_load = external_define("jbfmod.dll", "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_jb_play = external_define("jbfmod.dll", "PlaySong", dll_cdecl, ty_real, 1, ty_real);
              f_jb_ex   = external_define("jbfmod.dll", "GetSongExists", dll_cdecl, ty_real, 1, ty_real);
              f_jb_ec   = external_define("jbfmod.dll", "GetErrorCode", dll_cdecl, ty_real, 0);
              f_jb_em   = external_define("jbfmod.dll", "GetErrorMessage", dll_cdecl, ty_string, 0);
              external_call(f_jb_init, 3, 32);
              external_call(f_jb_load, 1, "jb_bad.xm");
              external_call(f_jb_play, 1);

              // supersound.dll
              f_ss_load = external_define("supersound.dll", "SS_LoadSound", dll_cdecl, ty_string, 1, ty_string);
              f_ss_loop = external_define("supersound.dll", "SS_LoopSound", dll_cdecl, ty_string, 1, ty_string);
              f_ss_ispl = external_define("supersound.dll", "SS_IsSoundPlaying", dll_cdecl, ty_string, 1, ty_string);
              s_ss = external_call(f_ss_load, "ss_bad.ogg");
              external_call(f_ss_loop, s_ss);

              // SXMS-3.dll
              f_sx_cs = external_define("SXMS-3.dll", "sxfmod_system_createSound", dll_cdecl, ty_real, 4, ty_string, ty_real, ty_real, ty_real);
              f_sx_ps = external_define("SXMS-3.dll", "sxfmod_system_playSound", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
              f_sx_ip = external_define("SXMS-3.dll", "sxfmod_channel_isPlaying", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_sx_cs, "sx_bad.mp3", 0, 0, 1);
              sx_ch = external_call(f_sx_ps, 1, 0, 0);
            `,
            step: `
              global.bgmLoaded = external_call(f_bgm_isld, s_bgm);
              global.bgmPlaying = external_call(f_bgm_ispl, s_bgm);
              global.bgmErr = external_call(f_bgm_err);
              global.bgmReplay = external_call(f_bgm_play, s_bgm, 1);
              global.bgmReplayErr = external_call(f_bgm_err);

              global.jbExists = external_call(f_jb_ex, 1);
              global.jbErrCode = external_call(f_jb_ec);
              global.jbErrMsg = external_call(f_jb_em);
              global.jbReplay = external_call(f_jb_play, 1);

              global.ssPlaying = external_call(f_ss_ispl, s_ss);

              global.sxPlaying = external_call(f_sx_ip, sx_ch);
              global.sxReplay = external_call(f_sx_ps, 1, 0, 0);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();

    // All 4 tracks were played before arrival -> holding.
    expect(music.isWaiting()).toBe(true);

    // Fail all 4 fetches with HTTP 404.
    for (const resolve of rejecters.values()) {
      resolve(new Response("Not Found", { status: 404 }));
    }
    await new Promise((r) => setTimeout(r, 15));

    // Hold ends immediately; never hangs.
    expect(music.isWaiting()).toBe(false);

    // Next step observes each DLL's load error path (accepted late async failure -> invalidated handle).
    game.step();
    expect(global(game, "bgmLoaded")).toBe(0);
    expect(global(game, "bgmPlaying")).toBe(0xffffffff);
    expect(global(game, "bgmErr")).toBe("Failed to load module - Could not open file.");
    expect(global(game, "bgmReplay")).toBe(0);
    expect(global(game, "bgmReplayErr")).toBe("Failed to load module - Could not open file.");

    expect(global(game, "jbExists")).toBe(0);
    expect(global(game, "jbErrCode")).toBe(5);
    expect(global(game, "jbErrMsg")).toBe("Error 5 - Not a known module file type");
    expect(global(game, "jbReplay")).toBe(0);

    expect(global(game, "ssPlaying")).toBe("-1");

    expect(global(game, "sxPlaying")).toBe(-1);
    expect(global(game, "sxReplay")).toBe(-1);

    music.close();
  });

  test("fetches loaded tracks in load order, promotes held tracks, and prefetches remaining tracks after first frame", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 30 });
    const fetchedUrls: string[] = [];
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) => {
      fetchedUrls.push(String(url));
      return new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      });
    }) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [
        { name: "first.ogg", file: "first.ogg" },
        { name: "second.ogg", file: "second.ogg" },
        { name: "third.ogg", file: "third.ogg" },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn },
    );

    // Nothing fetched before load() or first frame.
    expect(fetchedUrls).toEqual([]);

    // Game loads second.ogg then first.ogg -> only second.ogg starts immediately (in load order).
    const hSecond = music.load("second.ogg");
    const hFirst = music.load("first.ogg");
    expect(fetchedUrls).toEqual(["http://test/pack/music/second.ogg"]);

    // First isWaiting() (after first frame) schedules remaining pack tracks (third.ogg) behind loadQueue.
    expect(music.isWaiting()).toBe(false);
    expect(fetchedUrls).toEqual(["http://test/pack/music/second.ogg"]);

    // Playing hFirst promotes first.ogg immediately instead of waiting behind second.ogg.
    music.play(hFirst, true);
    expect(music.isWaiting()).toBe(true);
    expect(fetchedUrls).toEqual(["http://test/pack/music/second.ogg", "http://test/pack/music/first.ogg"]);

    // Resolving first.ogg releases the hold immediately even while second.ogg is still in flight.
    resolvers.get("http://test/pack/music/first.ogg")!(new Uint8Array([1, 2, 3]));
    await new Promise((r) => setTimeout(r, 10));
    expect(music.isWaiting()).toBe(false);
    expect(fake.sources).toHaveLength(1);

    // Resolving second.ogg triggers background prefetch of third.ogg.
    resolvers.get("http://test/pack/music/second.ogg")!(new Uint8Array([4, 5, 6]));
    await new Promise((r) => setTimeout(r, 10));
    expect(fetchedUrls).toEqual([
      "http://test/pack/music/second.ogg",
      "http://test/pack/music/first.ogg",
      "http://test/pack/music/third.ogg",
    ]);

    // Once third.ogg finishes prefetching, loading it is synchronous and ready with zero hold.
    resolvers.get("http://test/pack/music/third.ogg")!(new Uint8Array([7, 8, 9]));
    await new Promise((r) => setTimeout(r, 10));
    const hThird = music.load("third.ogg");
    music.play(hThird, false);
    expect(music.isWaiting()).toBe(false);
    expect(fake.sources).toHaveLength(2);
    expect(hSecond).toBeGreaterThan(0);

    music.close();
  });

  test("stalled fetch aborts after stall limit, retries once, reports URL, and fails through DLL error paths", async () => {
    expect(DEFAULT_MUSIC_STALL_TIMEOUT_MS).toBeGreaterThanOrEqual(3000);
    expect(DEFAULT_MUSIC_MAX_RETRIES).toBe(1);

    const fake = makeFakeAudioContext();
    const attemptsByUrl = new Map<string, number>();
    const abortedSignals: boolean[] = [];
    const errors: { url: string; error: unknown }[] = [];

    const fetchFn = ((url: string, init?: RequestInit) => {
      const key = String(url);
      attemptsByUrl.set(key, (attemptsByUrl.get(key) ?? 0) + 1);
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => {
            abortedSignals.push(true);
            reject(init.signal?.reason ?? new Error("Aborted"));
          },
          { once: true },
        );
      });
    }) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [
        { name: "Mother.mp3", file: "hash_mother.mp3", meta: { duration: 209.789 } },
        { name: "stalled.xm", file: "stalled.xm" },
      ],
      "http://test/pack/",
      {
        context: fake.ctx,
        fetchFn,
        loadOpenMpt: async () => openmpt,
        stallTimeoutMs: 40,
        maxRetries: 1,
        onLoadError: (url, error) => errors.push({ url, error }),
      },
    );

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              f_sx_cs = external_define("SXMS-3.dll", "sxfmod_system_createSound", dll_cdecl, ty_real, 4, ty_string, ty_real, ty_real, ty_real);
              f_sx_ps = external_define("SXMS-3.dll", "sxfmod_system_playSound", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
              f_sx_ip = external_define("SXMS-3.dll", "sxfmod_channel_isPlaying", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_sx_cs, "Mother.mp3", 0, 0, 1);
              sx_ch = external_call(f_sx_ps, 1, 0, 0);

              f_bgm_init = external_define("bgm.dll", "bgm_Init", dll_cdecl, ty_real, 0);
              f_bgm_load = external_define("bgm.dll", "bgm_LoadMod", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_play = external_define("bgm.dll", "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_bgm_ispl = external_define("bgm.dll", "bgm_IsPlayingById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_err  = external_define("bgm.dll", "bgm_Error", dll_cdecl, ty_string, 0);
              external_call(f_bgm_init);
              s_bgm = external_call(f_bgm_load, "stalled.xm", 0);
              external_call(f_bgm_play, s_bgm, 1);
            `,
            step: `
              global.sxPlaying = external_call(f_sx_ip, sx_ch);
              global.bgmPlaying = external_call(f_bgm_ispl, s_bgm);
              global.bgmErr = external_call(f_bgm_err);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();
    expect(music.isWaiting()).toBe(true);

    // Wait past 2 x 40ms attempts + scheduling slack.
    await new Promise((r) => setTimeout(r, 170));

    expect(music.isWaiting()).toBe(false);
    expect(attemptsByUrl.get("http://test/pack/music/hash_mother.mp3")).toBe(2);
    expect(attemptsByUrl.get("http://test/pack/music/stalled.xm")).toBe(2);
    expect(abortedSignals.length).toBe(4);
    expect(errors.map((e) => e.url).sort()).toEqual([
      "http://test/pack/music/hash_mother.mp3",
      "http://test/pack/music/stalled.xm",
    ]);

    game.step();
    expect(global(game, "sxPlaying")).toBe(-1);
    expect(global(game, "bgmPlaying")).toBe(0xffffffff);
    expect(global(game, "bgmErr")).toBe("Failed to load module - Could not open file.");
    music.close();
  });

  test("slow-but-moving stream keeps holding past stallTimeoutMs and succeeds; mid-stream stall retries and recovers or fails", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 42 });

    // 1. Slow-but-moving stream stays holding past stallTimeoutMs and finishes on attempt 1.
    {
      let slowAttempts = 0;
      const music = await WebMusic.load(
        [{ name: "slow.ogg", file: "slow.ogg", meta: { duration: 42 } }],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 65,
          maxRetries: 1,
          fetchFn: ((_url: string, init?: RequestInit) => {
            slowAttempts++;
            const stream = new ReadableStream<Uint8Array>({
              async start(controller) {
                for (let i = 0; i < 6; i++) {
                  if (init?.signal?.aborted) return;
                  // 1 KB every 25 ms (~40 KB/s): slow-but-healthy link well above the 8 KB/s trickle floor.
                  controller.enqueue(new Uint8Array(1024).fill(i + 1));
                  await new Promise((r) => setTimeout(r, 25));
                }
                controller.close();
              },
            });
            return Promise.resolve(new Response(stream, { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );
      const hSlow = music.load("slow.ogg");
      music.play(hSlow, true);
      expect(music.isWaiting()).toBe(true);
      await new Promise((r) => setTimeout(r, 85));
      // Still downloading past the 65ms stall timeout because chunks keep arriving.
      expect(music.isWaiting()).toBe(true);
      await new Promise((r) => setTimeout(r, 150));
      expect(music.isWaiting()).toBe(false);
      expect(music.isReady(hSlow)).toBe(true);
      expect(slowAttempts).toBe(1);
      music.close();
    }

    // 2. Mid-stream stall aborts attempt 1 and succeeds on retry attempt 2.
    {
      let midAttempts = 0;
      const music = await WebMusic.load(
        [{ name: "midstall.ogg", file: "midstall.ogg", meta: { duration: 42 } }],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 50,
          maxRetries: 1,
          fetchFn: (() => {
            midAttempts++;
            if (midAttempts === 1) {
              const stream = new ReadableStream<Uint8Array>({
                start(controller) {
                  controller.enqueue(new Uint8Array([9, 9]));
                },
              });
              return Promise.resolve(new Response(stream, { status: 200 }));
            }
            return Promise.resolve(new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );
      const hMid = music.load("midstall.ogg");
      music.play(hMid, true);
      expect(music.isWaiting()).toBe(true);
      await new Promise((r) => setTimeout(r, 120));
      expect(music.isWaiting()).toBe(false);
      expect(music.isReady(hMid)).toBe(true);
      expect(midAttempts).toBe(2);
      music.close();
    }

    // 3. Mid-stream stall on both attempts aborts twice and fails cleanly.
    {
      let permMidAttempts = 0;
      const errors: string[] = [];
      const music = await WebMusic.load(
        [{ name: "midfail.ogg", file: "midfail.ogg", meta: { duration: 42 } }],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 40,
          maxRetries: 1,
          onLoadError: (url) => errors.push(url),
          fetchFn: (() => {
            permMidAttempts++;
            const stream = new ReadableStream<Uint8Array>({
              start(controller) {
                controller.enqueue(new Uint8Array([7, 7]));
              },
            });
            return Promise.resolve(new Response(stream, { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );
      const hFail = music.load("midfail.ogg");
      music.play(hFail, true);
      expect(music.isWaiting()).toBe(true);
      await new Promise((r) => setTimeout(r, 150));
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(hFail)).toBe(false);
      expect(permMidAttempts).toBe(2);
      expect(errors).toEqual(["http://test/pack/music/midfail.ogg"]);
      music.close();
    }

    // 4. Transient HTTP 503 retries once and succeeds; permanent HTTP 404 fails without retrying.
    {
      const attempts = new Map<string, number>();
      const music = await WebMusic.load(
        [
          { name: "transient503.ogg", file: "transient503.ogg", meta: { duration: 42 } },
          { name: "missing404.ogg", file: "missing404.ogg" },
        ],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 50,
          maxRetries: 1,
          fetchFn: ((url: string) => {
            const key = String(url);
            const n = (attempts.get(key) ?? 0) + 1;
            attempts.set(key, n);
            if (key.endsWith("/transient503.ogg")) {
              if (n === 1) return Promise.resolve(new Response("Service Unavailable", { status: 503 }));
              return Promise.resolve(new Response(new Uint8Array([5, 6, 7, 8]), { status: 200 }));
            }
            return Promise.resolve(new Response("Not Found", { status: 404 }));
          }) as unknown as typeof fetch,
        },
      );
      const h503 = music.load("transient503.ogg");
      const h404 = music.load("missing404.ogg");
      music.play(h503, true);
      music.play(h404, true);
      await new Promise((r) => setTimeout(r, 40));
      expect(music.isWaiting()).toBe(false);
      expect(music.isReady(h503)).toBe(true);
      expect(music.isLoaded(h404)).toBe(false);
      expect(attempts.get("http://test/pack/music/transient503.ogg")).toBe(2);
      expect(attempts.get("http://test/pack/music/missing404.ogg")).toBe(1);
      music.close();
    }
  });

  test("stalled libopenmpt WASM fetch times out, reports error, and releases module hold", async () => {
    const fake = makeFakeAudioContext();
    const errors: string[] = [];
    const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));
    const fetchFn = ((url: string, init?: RequestInit) => {
      if (String(url).includes("libopenmpt")) {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
        });
      }
      return Promise.resolve(new Response(modBytes.slice().buffer, { status: 200 }));
    }) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [{ name: "a_minute.mod", file: "a_minute.mod" }],
      "http://test/pack/",
      {
        context: fake.ctx,
        libopenmptUrl: "http://test/libopenmpt/",
        fetchFn,
        stallTimeoutMs: 35,
        maxRetries: 1,
        onLoadError: (url) => errors.push(url),
      },
    );

    const h = music.load("a_minute.mod");
    music.play(h, true);
    expect(music.isWaiting()).toBe(true);
    await new Promise((r) => setTimeout(r, 140));
    expect(music.isWaiting()).toBe(false);
    expect(music.isLoaded(h)).toBe(false);
    expect(errors).toContain("http://test/libopenmpt/");
    music.close();
  });

  test("already-playing track fades and advances during a hold while held track waits to fade", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 60 });
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      })) as unknown as typeof fetch;

    const modA = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));
    const music = await WebMusic.load(
      [
        { name: "a_minute.mod", file: "a_minute.mod" },
        { name: "trackB.ogg", file: "trackB.ogg", meta: { duration: 60 } },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    const hA = music.load("a_minute.mod");
    music.play(hA, true);
    resolvers.get("http://test/pack/music/a_minute.mod")!(modA);
    await new Promise((r) => setTimeout(r, 15));
    expect(music.isWaiting()).toBe(false);
    expect(music.isReady(hA)).toBe(true);

    // Start fading Track A down over 200ms while playing an unready Track B (which triggers a hold).
    music.fadeVolume(hA, 0, 200);
    const hB = music.load("trackB.ogg");
    music.play(hB, true);
    music.fadeVolume(hB, 0.2, 200);
    expect(music.isWaiting()).toBe(true);

    // Simulate host ticking music during the hold (as index.ts does in the music.isWaiting() branch).
    // gains[0] = master, gains[1] = hA, gains[2] = hB.
    music.tick(0.1);
    expect(music.getVolume(hA)).toBeCloseTo(0.5, 2);
    expect(fake.gains[1]!.gain.value).toBeCloseTo(0.5, 2);
    expect(music.isFading(hA)).toBe(true);
    // Held Track B has not started playing yet, so its fade waits until arrival.
    expect(music.getVolume(hB)).toBeCloseTo(1.0, 2);
    expect(music.isFading(hB)).toBe(true);

    music.tick(0.1);
    expect(music.getVolume(hA)).toBeCloseTo(0, 2);
    expect(fake.gains[1]!.gain.value).toBeCloseTo(0, 2);
    expect(music.isFading(hA)).toBe(false);

    // Once Track B arrives, its fade advances normally.
    resolvers.get("http://test/pack/music/trackB.ogg")!(new Uint8Array([1, 2, 3]));
    await new Promise((r) => setTimeout(r, 15));
    expect(music.isWaiting()).toBe(false);
    music.tick(0.1);
    expect(music.getVolume(hB)).toBeCloseTo(0.6, 2);
    music.tick(0.1);
    expect(music.getVolume(hB)).toBeCloseTo(0.2, 2);
    expect(music.isFading(hB)).toBe(false);

    music.close();
  });

  test("queries on the step that starts a hold return new track's initial values and metadata, never stale values from a previous track", async () => {
    const N = 1024;
    // Inject a loud sine into AnalyserNode to simulate leftover ring-buffer samples from Track A.
    const fake = makeFakeAudioContext({
      decodeDuration: 209.789,
      fillLeft: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * 16 * n) / N);
      },
      fillRight: (arr) => {
        for (let n = 0; n < N; n++) arr[n] = Math.sin((2 * Math.PI * 16 * n) / N);
      },
    });
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      })) as unknown as typeof fetch;

    const modA = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));
    const modB = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/stallions-in-america/music/algar_-_five.xm")));
    const metaA = parseMusicMeta("a_minute.mod", modA)!;
    const metaB = parseMusicMeta("algar_-_five.xm", modB)!;

    const music = await WebMusic.load(
      [
        { name: "a_minute.mod", file: "a_minute.mod", meta: metaA },
        { name: "algar_-_five.xm", file: "algar_-_five.xm", meta: metaB },
        { name: "old.ogg", file: "old.ogg", meta: { duration: 30 } },
        { name: "Mother.mp3", file: "Mother.mp3", meta: { duration: 209.789 } },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              // jbfmod
              f_jb_init = external_define("jbfmod.dll", "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_jb_load = external_define("jbfmod.dll", "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_jb_play = external_define("jbfmod.dll", "PlaySong", dll_cdecl, ty_real, 1, ty_real);
              f_jb_ispl = external_define("jbfmod.dll", "IsPlaying", dll_cdecl, ty_real, 0);
              f_jb_time = external_define("jbfmod.dll", "GetTime", dll_cdecl, ty_real, 0);
              f_jb_ord  = external_define("jbfmod.dll", "GetOrder", dll_cdecl, ty_real, 0);
              f_jb_row  = external_define("jbfmod.dll", "GetRow", dll_cdecl, ty_real, 0);
              f_jb_seto = external_define("jbfmod.dll", "SetOrder", dll_cdecl, ty_real, 1, ty_real);
              f_jb_bpm  = external_define("jbfmod.dll", "GetBPM", dll_cdecl, ty_real, 0);
              f_jb_type = external_define("jbfmod.dll", "GetType", dll_cdecl, ty_real, 1, ty_real);
              f_jb_isp  = external_define("jbfmod.dll", "InitSpectrum", dll_cdecl, ty_real, 0);
              f_jb_gsp  = external_define("jbfmod.dll", "GetSpectrum", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_jb_init, 3, 32);
              external_call(f_jb_isp);
              external_call(f_jb_load, 1, "a_minute.mod");
              external_call(f_jb_load, 2, "algar_-_five.xm");
              external_call(f_jb_play, 1);

              // SXMS
              f_sx_cs = external_define("SXMS-3.dll", "sxfmod_system_createSound", dll_cdecl, ty_real, 4, ty_string, ty_real, ty_real, ty_real);
              f_sx_ps = external_define("SXMS-3.dll", "sxfmod_system_playSound", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
              f_sx_gp = external_define("SXMS-3.dll", "sxfmod_channel_getPosition", dll_cdecl, ty_real, 1, ty_real);
              f_sx_gl = external_define("SXMS-3.dll", "sxfmod_sound_getLength", dll_cdecl, ty_real, 1, ty_real);
              f_sx_ip = external_define("SXMS-3.dll", "sxfmod_channel_isPlaying", dll_cdecl, ty_real, 1, ty_real);
              f_sx_cs2 = external_define("SXMS-3.dll", "sxfmod_channel_getSpectrum", dll_cdecl, ty_real, 4, ty_real, ty_real, ty_real, ty_real);
              f_sx_gs = external_define("SXMS-3.dll", "sxfmod_getSpectrum", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_sx_cs, "old.ogg", 0, 0, 0);
              sx_ch = external_call(f_sx_ps, 0, 0, 0);
              phase = 0;
            `,
            step: `
              phase += 1;
              if (phase == 1) {
                // While Track A & old.ogg are ready and playing: advance order and populate SXMS spectrum.
                external_call(f_jb_seto, 2);
                global.oldJbSpec = external_call(f_jb_gsp, 16);
                external_call(f_sx_cs2, sx_ch, 512, 0, 0);
                global.oldSxSpec = external_call(f_sx_gs, 16);
              } else if (phase == 2) {
                // Switch both jbfmod and SXMS to pending tracks on this step!
                external_call(f_jb_play, 2);
                external_call(f_sx_cs, "Mother.mp3", 0, 0, 1);
                sx_ch = external_call(f_sx_ps, 1, 0, 0);

                global.newJbPlaying = external_call(f_jb_ispl);
                global.newJbTime = external_call(f_jb_time);
                global.newJbOrder = external_call(f_jb_ord);
                global.newJbRow = external_call(f_jb_row);
                global.newJbBpm = external_call(f_jb_bpm);
                global.newJbType = external_call(f_jb_type, 2);
                global.newJbSpec = external_call(f_jb_gsp, 16);

                global.newSxPlaying = external_call(f_sx_ip, sx_ch);
                global.newSxPos = external_call(f_sx_gp, sx_ch);
                global.newSxLen = external_call(f_sx_gl, 1);
                // Reading SXMS spectrum before refreshing must not return stale cached bins,
                // and refreshing while only pending tracks play must return 0.
                global.newSxSpecBefore = external_call(f_sx_gs, 16);
                external_call(f_sx_cs2, sx_ch, 512, 0, 0);
                global.newSxSpecAfter = external_call(f_sx_gs, 16);
              }
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();
    // Resolve only the initial ready tracks (a_minute.mod and old.ogg).
    resolvers.get("http://test/pack/music/a_minute.mod")!(modA);
    resolvers.get("http://test/pack/music/old.ogg")!(new Uint8Array([1, 2, 3, 4]));
    await new Promise((r) => setTimeout(r, 15));
    expect(music.isWaiting()).toBe(false);

    // Advance AudioContext clock so old.ogg is at a non-zero position (10s).
    fake.rawCtx.currentTime = 10;
    game.step(); // phase 1: Track A + old.ogg playing with active spectrum.
    expect(Number(global(game, "oldJbSpec"))).toBeGreaterThan(0.5);
    expect(Number(global(game, "oldSxSpec"))).toBeGreaterThan(0.5);

    // Phase 2: switch to pending algar_-_five.xm and Mother.mp3 -> triggers hold.
    game.step();
    expect(music.isWaiting()).toBe(true);
    expect(global(game, "newJbPlaying")).toBe(1);
    expect(global(game, "newJbTime")).toBe(0);
    expect(global(game, "newJbOrder")).toBe(0);
    expect(global(game, "newJbRow")).toBe(0);
    expect(global(game, "newJbBpm")).toBe(metaB.bpm!);
    expect(global(game, "newJbType")).toBe(3);
    expect(global(game, "newJbSpec")).toBe(0);

    expect(global(game, "newSxPlaying")).toBe(1);
    expect(global(game, "newSxPos")).toBe(0);
    expect(global(game, "newSxLen")).toBe(209789);
    expect(global(game, "newSxSpecBefore")).toBe(0);
    expect(global(game, "newSxSpecAfter")).toBe(0);

    // Also verify bgm.dll and supersound.dll return playing=1, pos=0, real meta length on trigger step.
    const pack2 = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              f_bgm_init = external_define("bgm.dll", "bgm_Init", dll_cdecl, ty_real, 0);
              f_bgm_load = external_define("bgm.dll", "bgm_Load", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_play = external_define("bgm.dll", "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_bgm_stop = external_define("bgm.dll", "bgm_StopById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_ispl = external_define("bgm.dll", "bgm_IsPlayingById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_pos  = external_define("bgm.dll", "bgm_GetPosById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_len  = external_define("bgm.dll", "bgm_GetLenById", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_bgm_init);
              b_old = external_call(f_bgm_load, "old.ogg", 0);
              b_new = external_call(f_bgm_load, "Mother.mp3", 0);
              external_call(f_bgm_play, b_old, 1);

              f_ss_load = external_define("supersound.dll", "SS_LoadSound", dll_cdecl, ty_string, 1, ty_string);
              f_ss_loop = external_define("supersound.dll", "SS_LoopSound", dll_cdecl, ty_string, 1, ty_string);
              f_ss_stop = external_define("supersound.dll", "SS_StopSound", dll_cdecl, ty_string, 1, ty_string);
              f_ss_ispl = external_define("supersound.dll", "SS_IsSoundPlaying", dll_cdecl, ty_string, 1, ty_string);
              f_ss_pos  = external_define("supersound.dll", "SS_GetSoundPosition", dll_cdecl, ty_string, 1, ty_string);
              f_ss_len  = external_define("supersound.dll", "SS_GetSoundLength", dll_cdecl, ty_string, 1, ty_string);
              ss_old = external_call(f_ss_load, "old.ogg");
              ss_new = external_call(f_ss_load, "Mother.mp3");
              external_call(f_ss_loop, ss_old);
            `,
            step: `
              external_call(f_bgm_stop, b_old);
              external_call(f_bgm_play, b_new, 1);
              global.bgmOldPl = external_call(f_bgm_ispl, b_old);
              global.bgmNewPl = external_call(f_bgm_ispl, b_new);
              global.bgmNewPos = external_call(f_bgm_pos, b_new);
              global.bgmNewLen = external_call(f_bgm_len, b_new);

              external_call(f_ss_stop, ss_old);
              external_call(f_ss_loop, ss_new);
              global.ssOldPl = external_call(f_ss_ispl, ss_old);
              global.ssNewPl = external_call(f_ss_ispl, ss_new);
              global.ssNewPos = external_call(f_ss_pos, ss_new);
              global.ssNewLen = external_call(f_ss_len, ss_new);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game2 = new Game(pack2, { gfx: new NullGfx(), music });
    game2.start();
    fake.rawCtx.currentTime = 20;
    game2.step();
    expect(global(game2, "bgmOldPl")).toBe(0);
    expect(global(game2, "bgmNewPl")).toBe(1);
    expect(global(game2, "bgmNewPos")).toBe(0);
    expect(global(game2, "bgmNewLen")).toBe(209); // bgm.dll:0x6d744864..0x6d7448bb returns truncated integer seconds

    expect(global(game2, "ssOldPl")).toBe("0");
    expect(global(game2, "ssNewPl")).toBe("1");
    expect(global(game2, "ssNewPos")).toBe("0");
    expect(global(game2, "ssNewLen")).toBe(String(Math.round(209.789 * 44100 * 4)));

    music.close();
  });

  test("required load starts immediately without waiting behind an in-flight background prefetch for another file", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 25 });
    const fetchedUrls: string[] = [];
    const resolvers = new Map<string, (bytes: Uint8Array) => void>();
    const fetchFn = ((url: string) => {
      fetchedUrls.push(String(url));
      return new Promise<Response>((resolve) => {
        resolvers.set(String(url), (bytes) => resolve(new Response(bytes.slice().buffer, { status: 200 })));
      });
    }) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [
        { name: "bg_unrelated.ogg", file: "bg_unrelated.ogg" },
        { name: "arena.ogg", file: "arena.ogg", meta: { duration: 25 } },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn },
    );

    // First isWaiting() starts background prefetch of bg_unrelated.ogg (first manifest entry).
    expect(music.isWaiting()).toBe(false);
    expect(fetchedUrls).toEqual(["http://test/pack/music/bg_unrelated.ogg"]);

    // While bg_unrelated.ogg is still in flight, the game loads arena.ogg:
    // arena.ogg must start fetching immediately without waiting for bg_unrelated.ogg!
    const hArena = music.load("arena.ogg");
    expect(fetchedUrls).toEqual([
      "http://test/pack/music/bg_unrelated.ogg",
      "http://test/pack/music/arena.ogg",
    ]);
    expect(music.isLoaded(hArena)).toBe(true);
    expect(music.isPending(hArena)).toBe(true);
    expect(music.isReady(hArena)).toBe(false);

    music.play(hArena, true);
    expect(music.isWaiting()).toBe(true);

    // Resolving arena.ogg ends the hold immediately even though bg_unrelated.ogg never resolved.
    resolvers.get("http://test/pack/music/arena.ogg")!(new Uint8Array([1, 2, 3, 4]));
    await new Promise((r) => setTimeout(r, 15));
    expect(music.isWaiting()).toBe(false);
    expect(music.isReady(hArena)).toBe(true);
    expect(music.isPending(hArena)).toBe(false);
    expect(fake.sources).toHaveLength(1);
    expect(fake.sources[0]!.started).toBe(true);

    music.close();
  });

  test("bgm_IsLoaded and jbfmod GetSongExists hold a pending track and settle cleanly on failure", async () => {
    const fake = makeFakeAudioContext();
    const rejecters = new Map<string, (res: Response) => void>();
    const fetchFn = ((url: string) =>
      new Promise<Response>((resolve) => {
        rejecters.set(String(url), resolve);
      })) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [
        { name: "bgm_pending.xm", file: "bgm_pending.xm" },
        { name: "jb_pending.xm", file: "jb_pending.xm" },
      ],
      "http://test/pack/",
      { context: fake.ctx, fetchFn, loadOpenMpt: async () => openmpt },
    );

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              f_bgm_init = external_define("bgm.dll", "bgm_Init", dll_cdecl, ty_real, 0);
              f_bgm_load = external_define("bgm.dll", "bgm_LoadMod", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_isld = external_define("bgm.dll", "bgm_IsLoadedById", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_bgm_init);
              s_bgm = external_call(f_bgm_load, "bgm_pending.xm", 0);
              global.bgmLoadedInitial = external_call(f_bgm_isld, s_bgm);

              f_jb_init = external_define("jbfmod.dll", "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_jb_load = external_define("jbfmod.dll", "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_jb_ex   = external_define("jbfmod.dll", "GetSongExists", dll_cdecl, ty_real, 1, ty_real);
              external_call(f_jb_init, 3, 32);
              external_call(f_jb_load, 1, "jb_pending.xm");
              global.jbExistsInitial = external_call(f_jb_ex, 1);
            `,
            step: `
              global.bgmLoadedAfter = external_call(f_bgm_isld, s_bgm);
              global.jbExistsAfter = external_call(f_jb_ex, 1);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();
    // On trigger step: returns 1 (GM's synchronous load result) and holds until settled.
    expect(global(game, "bgmLoadedInitial")).toBe(1);
    expect(global(game, "jbExistsInitial")).toBe(1);
    expect(music.isWaiting()).toBe(true);

    for (const resolve of rejecters.values()) resolve(new Response("Not Found", { status: 404 }));
    await new Promise((r) => setTimeout(r, 15));
    expect(music.isWaiting()).toBe(false);

    game.step();
    expect(global(game, "bgmLoadedAfter")).toBe(0);
    expect(global(game, "jbExistsAfter")).toBe(0);
    music.close();
  });

  test("hold completes without hanging when AudioContext is suspended (audio not yet unlocked)", async () => {
    const fake = makeFakeAudioContext({ decodeDuration: 55, state: "suspended" });
    let resolveFetch!: (res: Response) => void;
    const fetchFn = (() =>
      new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      })) as unknown as typeof fetch;

    const music = await WebMusic.load(
      [{ name: "intro.ogg", file: "intro.ogg", meta: { duration: 55 } }],
      "http://test/pack/",
      { context: fake.ctx, fetchFn },
    );

    const h = music.load("intro.ogg");
    music.play(h, true);
    expect(music.isWaiting()).toBe(true);
    expect(fake.ctx.state).toBe("suspended");

    resolveFetch(new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 }));
    await new Promise((r) => setTimeout(r, 15));

    // Hold releases even though AudioContext is still suspended (no user gesture yet).
    expect(fake.ctx.state).toBe("suspended");
    expect(music.isWaiting()).toBe(false);
    expect(music.isReady(h)).toBe(true);
    expect(fake.getDecodeCalls()).toBe(1);
    expect(fake.sources).toHaveLength(1);
    expect(fake.sources[0]!.started).toBe(true);

    music.close();
  });

  test("never-settling decodeAudioData times out, reports error, releases hold, and ignores late rejection", async () => {
    expect(DEFAULT_MUSIC_DECODE_TIMEOUT_MS).toBeGreaterThanOrEqual(5000);
    let rejectLateDecode!: (err: Error) => void;
    const fake = makeFakeAudioContext({
      decodeAudioData: () =>
        new Promise<AudioBuffer>((_resolve, reject) => {
          rejectLateDecode = reject;
        }),
    });
    const errors: { url: string; error: unknown }[] = [];

    const music = await WebMusic.load(
      [{ name: "Mother.mp3", file: "Mother.mp3", meta: { duration: 209.789 } }],
      "http://test/pack/",
      {
        context: fake.ctx,
        decodeTimeoutMs: 45,
        fetchFn: (() =>
          Promise.resolve(new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 }))) as unknown as typeof fetch,
        onLoadError: (url, error) => errors.push({ url, error }),
      },
    );

    const h = music.load("Mother.mp3");
    music.play(h, true);
    expect(music.isWaiting()).toBe(true);
    expect(music.isPlaying(h)).toBe(true);

    await new Promise((r) => setTimeout(r, 110));

    expect(fake.getDecodeCalls()).toBe(1);
    expect(music.isWaiting()).toBe(false);
    expect(music.isLoaded(h)).toBe(false);
    expect(music.isReady(h)).toBe(false);
    expect(music.isPlaying(h)).toBe(false);
    expect(fake.sources).toHaveLength(0);
    expect(errors).toHaveLength(1);
    expect(errors[0]!.url).toBe("http://test/pack/music/Mother.mp3");
    expect(String(errors[0]!.error)).toContain("timed out");

    // Late rejection from the abandoned decode promise must not surface as unhandled.
    rejectLateDecode(new Error("late browser decode failure"));
    await new Promise((r) => setTimeout(r, 10));
    music.close();
  });

  test("never-settling libopenmpt start-up (custom loader and initLibOpenMpt) times out and releases module hold", async () => {
    expect(DEFAULT_MUSIC_OPENMPT_INIT_TIMEOUT_MS).toBeGreaterThanOrEqual(5000);
    const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));

    // 1. Direct initLibOpenMpt with Emscripten script that never invokes onRuntimeInitialized.
    await expect(initLibOpenMpt("// hangs forever", new Uint8Array([0, 97, 115, 109]), 35)).rejects.toThrow(
      /timed out/i,
    );

    // 2. WebMusic with custom loadOpenMpt that never settles.
    {
      const fake = makeFakeAudioContext();
      const errors: string[] = [];
      const music = await WebMusic.load(
        [{ name: "a_minute.mod", file: "a_minute.mod" }],
        "http://test/pack/",
        {
          context: fake.ctx,
          libopenmptUrl: "http://test/libopenmpt-custom/",
          fetchFn: (() =>
            Promise.resolve(new Response(modBytes.slice().buffer, { status: 200 }))) as unknown as typeof fetch,
          loadOpenMpt: () => new Promise<LibOpenMpt>(() => {}),
          openmptInitTimeoutMs: 40,
          onLoadError: (url) => errors.push(url),
        },
      );

      const h = music.load("a_minute.mod");
      music.play(h, true);
      expect(music.isWaiting()).toBe(true);

      await new Promise((r) => setTimeout(r, 100));
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(music.isPlaying(h)).toBe(false);
      expect(errors).toContain("http://test/libopenmpt-custom/");
      music.close();
    }

    // 3. WebMusic fetching a libopenmpt.js whose initialization never calls onRuntimeInitialized.
    {
      const fake = makeFakeAudioContext();
      const errors: string[] = [];
      const music = await WebMusic.load(
        [{ name: "a_minute.mod", file: "a_minute.mod" }],
        "http://test/pack/",
        {
          context: fake.ctx,
          libopenmptUrl: "http://test/libopenmpt-hang/",
          openmptInitTimeoutMs: 40,
          fetchFn: ((url: string) => {
            if (String(url).endsWith("libopenmpt.js")) {
              return Promise.resolve(new Response("/* never calls onRuntimeInitialized */", { status: 200 }));
            }
            if (String(url).endsWith("libopenmpt.wasm")) {
              return Promise.resolve(new Response(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]), { status: 200 }));
            }
            return Promise.resolve(new Response(modBytes.slice().buffer, { status: 200 }));
          }) as unknown as typeof fetch,
          onLoadError: (url) => errors.push(url),
        },
      );

      const h = music.load("a_minute.mod");
      music.play(h, true);
      expect(music.isWaiting()).toBe(true);

      await new Promise((r) => setTimeout(r, 110));
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(errors).toContain("http://test/libopenmpt-hang/");
      music.close();
    }
  });

  test("module load failure (corrupt module returning null or createModule throwing) fails track cleanly", async () => {
    const fake = makeFakeAudioContext();

    // 1. Corrupt module bytes -> real openmpt.createModule returns null.
    {
      const errors: string[] = [];
      const music = await WebMusic.load(
        [{ name: "corrupt.xm", file: "corrupt.xm" }],
        "http://test/pack/",
        {
          context: fake.ctx,
          fetchFn: (() =>
            Promise.resolve(new Response(new Uint8Array([0xde, 0xad, 0xbe, 0xef]), { status: 200 }))) as unknown as typeof fetch,
          loadOpenMpt: async () => openmpt,
          onLoadError: (url) => errors.push(url),
        },
      );
      const h = music.load("corrupt.xm");
      music.play(h, true);
      await new Promise((r) => setTimeout(r, 20));
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(music.isPlaying(h)).toBe(false);
      expect(errors).toEqual(["http://test/pack/music/corrupt.xm"]);
      music.close();
    }

    // 2. createModule throwing -> caught cleanly, no unhandled rejection, hold released.
    {
      const errors: string[] = [];
      const throwingOpenMpt = {
        version: 1,
        createModule: () => {
          throw new Error("wasm trap");
        },
      } as unknown as LibOpenMpt;
      const music = await WebMusic.load(
        [{ name: "trap.mod", file: "trap.mod" }],
        "http://test/pack/",
        {
          context: fake.ctx,
          fetchFn: (() =>
            Promise.resolve(new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 }))) as unknown as typeof fetch,
          loadOpenMpt: async () => throwingOpenMpt,
          onLoadError: (url) => errors.push(url),
        },
      );
      const h = music.load("trap.mod");
      music.play(h, true);
      await new Promise((r) => setTimeout(r, 20));
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(errors).toEqual(["http://test/pack/music/trap.mod"]);
      music.close();
    }
  });

  test("trickling response body aborts via progress floor, retries once, and fails; small complete files succeed", async () => {
    expect(DEFAULT_MUSIC_MIN_BYTES_PER_SEC).toBeGreaterThanOrEqual(4096);
    const fake = makeFakeAudioContext({ decodeDuration: 30 });

    // 1. Stream trickling 8 bytes every 15 ms (~533 B/s < 8192 B/s floor): resets the per-byte stall
    //    timer continuously, yet the progress floor aborts attempt 1 and retry attempt 2.
    {
      let trickleAttempts = 0;
      const errors: { url: string; error: unknown }[] = [];
      const timers: ReturnType<typeof setInterval>[] = [];
      const music = await WebMusic.load(
        [{ name: "trickle.ogg", file: "trickle.ogg", meta: { duration: 30 } }],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 60,
          minBytesPerSec: DEFAULT_MUSIC_MIN_BYTES_PER_SEC,
          maxRetries: 1,
          onLoadError: (url, error) => errors.push({ url, error }),
          fetchFn: ((_url: string, init?: RequestInit) => {
            trickleAttempts++;
            const stream = new ReadableStream<Uint8Array>({
              start(controller) {
                const iv = setInterval(() => {
                  if (init?.signal?.aborted) {
                    clearInterval(iv);
                    return;
                  }
                  try {
                    controller.enqueue(new Uint8Array(8).fill(1));
                  } catch {
                    clearInterval(iv);
                  }
                }, 15);
                timers.push(iv);
              },
              cancel() {
                for (const iv of timers) clearInterval(iv);
              },
            });
            return Promise.resolve(new Response(stream, { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );

      const h = music.load("trickle.ogg");
      music.play(h, true);
      expect(music.isWaiting()).toBe(true);

      await new Promise((r) => setTimeout(r, 230));
      for (const iv of timers) clearInterval(iv);

      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(trickleAttempts).toBe(2);
      expect(errors).toHaveLength(1);
      expect(errors[0]!.url).toBe("http://test/pack/music/trickle.ogg");
      expect(String(errors[0]!.error)).toContain("Transfer too slow");
      music.close();
    }

    // 2. Small file (64 bytes < minBytesPerWindow) that completes cleanly within the first window succeeds.
    {
      const music = await WebMusic.load(
        [{ name: "tiny.ogg", file: "tiny.ogg", meta: { duration: 30 } }],
        "http://test/pack/",
        {
          context: fake.ctx,
          stallTimeoutMs: 120,
          minBytesPerSec: DEFAULT_MUSIC_MIN_BYTES_PER_SEC,
          fetchFn: (() => {
            const stream = new ReadableStream<Uint8Array>({
              async start(controller) {
                controller.enqueue(new Uint8Array(32).fill(1));
                await new Promise((r) => setTimeout(r, 10));
                controller.enqueue(new Uint8Array(32).fill(2));
                controller.close();
              },
            });
            return Promise.resolve(new Response(stream, { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );
      const h = music.load("tiny.ogg");
      music.play(h, true);
      await new Promise((r) => setTimeout(r, 50));
      expect(music.isWaiting()).toBe(false);
      expect(music.isReady(h)).toBe(true);
      music.close();
    }

    // 3. Trickling libopenmpt.wasm is also caught by the progress floor and fails the module hold.
    {
      const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));
      let wasmAttempts = 0;
      const errors: string[] = [];
      const timers: ReturnType<typeof setInterval>[] = [];
      const music = await WebMusic.load(
        [{ name: "a_minute.mod", file: "a_minute.mod" }],
        "http://test/pack/",
        {
          context: fake.ctx,
          libopenmptUrl: "http://test/libopenmpt-trickle/",
          stallTimeoutMs: 60,
          minBytesPerSec: DEFAULT_MUSIC_MIN_BYTES_PER_SEC,
          maxRetries: 1,
          onLoadError: (url) => errors.push(url),
          fetchFn: ((url: string, init?: RequestInit) => {
            if (String(url).endsWith("libopenmpt.wasm")) {
              wasmAttempts++;
              const stream = new ReadableStream<Uint8Array>({
                start(controller) {
                  const iv = setInterval(() => {
                    if (init?.signal?.aborted) {
                      clearInterval(iv);
                      return;
                    }
                    try {
                      controller.enqueue(new Uint8Array(8).fill(1));
                    } catch {
                      clearInterval(iv);
                    }
                  }, 15);
                  timers.push(iv);
                },
                cancel() {
                  for (const iv of timers) clearInterval(iv);
                },
              });
              return Promise.resolve(new Response(stream, { status: 200 }));
            }
            if (String(url).endsWith("libopenmpt.js")) {
              return Promise.resolve(new Response("// js", { status: 200 }));
            }
            return Promise.resolve(new Response(modBytes.slice().buffer, { status: 200 }));
          }) as unknown as typeof fetch,
        },
      );
      const h = music.load("a_minute.mod");
      music.play(h, true);
      expect(music.isWaiting()).toBe(true);
      await new Promise((r) => setTimeout(r, 230));
      for (const iv of timers) clearInterval(iv);
      expect(music.isWaiting()).toBe(false);
      expect(music.isLoaded(h)).toBe(false);
      expect(wasmAttempts).toBe(2);
      expect(errors).toContain("http://test/libopenmpt-trickle/");
      music.close();
    }
  });

  test("all four DLL wrappers: absent-from-pack fails synchronously and late decode/start-up timeouts play silent with invalidated handles", async () => {
    const fake = makeFakeAudioContext({
      // Never-settling decoder for stream tracks (supersound.dll & SXMS-3.dll).
      decodeAudioData: () => new Promise<AudioBuffer>(() => {}),
    });
    const modBytes = new Uint8Array(readFileSync(resolve(ROOT, "decompiled/ultra-mission/music/a_minute.mod")));
    const errors: string[] = [];

    const music = await WebMusic.load(
      [
        { name: "bgm_late.mod", file: "bgm_late.mod" },
        { name: "jb_late.mod", file: "jb_late.mod" },
        { name: "ss_late.ogg", file: "ss_late.ogg" },
        { name: "sx_late.mp3", file: "sx_late.mp3" },
      ],
      "http://test/pack/",
      {
        context: fake.ctx,
        libopenmptUrl: "http://test/libopenmpt-late/",
        decodeTimeoutMs: 40,
        openmptInitTimeoutMs: 40,
        loadOpenMpt: () => new Promise<LibOpenMpt>(() => {}),
        fetchFn: ((url: string) => {
          const body = String(url).endsWith(".mod") ? modBytes.slice().buffer : new Uint8Array([1, 2, 3, 4]).buffer;
          return Promise.resolve(new Response(body, { status: 200 }));
        }) as unknown as typeof fetch,
        onLoadError: (url) => errors.push(url),
      },
    );

    const pack = fixturePack({
      objects: {
        ctrl: {
          events: {
            create: `
              // ---- 1. bgm.dll ----
              f_bgm_init = external_define("bgm.dll", "bgm_Init", dll_cdecl, ty_real, 0);
              f_bgm_load = external_define("bgm.dll", "bgm_LoadMod", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_play = external_define("bgm.dll", "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_bgm_plfn = external_define("bgm.dll", "bgm_PlayByFname", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_bgm_isld = external_define("bgm.dll", "bgm_IsLoadedById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_ispl = external_define("bgm.dll", "bgm_IsPlayingById", dll_cdecl, ty_real, 1, ty_real);
              f_bgm_err  = external_define("bgm.dll", "bgm_Error", dll_cdecl, ty_string, 0);
              external_call(f_bgm_init);
              // Absent from pack: fails synchronously like original DLL.
              global.bgmMissLoad = external_call(f_bgm_load, "missing.xm", 0);
              global.bgmMissErr = external_call(f_bgm_err);
              global.bgmMissPlayId = external_call(f_bgm_play, 0, 1);
              global.bgmMissPlayIdErr = external_call(f_bgm_err);
              global.bgmMissPlayFn = external_call(f_bgm_plfn, "missing.xm", 1);
              global.bgmMissPlayFnErr = external_call(f_bgm_err);
              // Present in pack, fails late (openmpt start-up timeout).
              s_bgm = external_call(f_bgm_load, "bgm_late.mod", 0);
              global.bgmLateLoadRet = s_bgm;
              global.bgmLatePlayRet = external_call(f_bgm_play, s_bgm, 1);

              // ---- 2. jbfmod.dll ----
              f_jb_init = external_define("jbfmod.dll", "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_jb_load = external_define("jbfmod.dll", "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
              f_jb_play = external_define("jbfmod.dll", "PlaySong", dll_cdecl, ty_real, 1, ty_real);
              f_jb_ex   = external_define("jbfmod.dll", "GetSongExists", dll_cdecl, ty_real, 1, ty_real);
              f_jb_ispl = external_define("jbfmod.dll", "IsPlaying", dll_cdecl, ty_real, 0);
              f_jb_ec   = external_define("jbfmod.dll", "GetErrorCode", dll_cdecl, ty_real, 0);
              f_jb_em   = external_define("jbfmod.dll", "GetErrorMessage", dll_cdecl, ty_string, 0);
              external_call(f_jb_init, 3, 32);
              // Absent from pack: fails synchronously with native error codes.
              global.jbBadSlotLoad = external_call(f_jb_load, 0, "jb_late.mod");
              global.jbBadSlotErr = external_call(f_jb_ec);
              global.jbMissLoad = external_call(f_jb_load, 5, "missing.xm");
              global.jbMissErrCode = external_call(f_jb_ec);
              global.jbMissErrMsg = external_call(f_jb_em);
              global.jbMissPlay = external_call(f_jb_play, 5);
              global.jbMissPlayCode = external_call(f_jb_ec);
              global.jbMissPlayMsg = external_call(f_jb_em);
              // Present in pack, fails late (using valid native slot 1).
              global.jbLateLoadRet = external_call(f_jb_load, 1, "jb_late.mod");
              global.jbLatePlayRet = external_call(f_jb_play, 1);

              // ---- 3. supersound.dll ----
              f_ss_load = external_define("supersound.dll", "SS_LoadSound", dll_stdcall, ty_string, 1, ty_string);
              f_ss_play = external_define("supersound.dll", "SS_PlaySound", dll_stdcall, ty_string, 1, ty_string);
              f_ss_loop = external_define("supersound.dll", "SS_LoopSound", dll_stdcall, ty_string, 1, ty_string);
              f_ss_ispl = external_define("supersound.dll", "SS_IsSoundPlaying", dll_stdcall, ty_string, 1, ty_string);
              // Absent from pack: fails synchronously with "No" (supersound.dll:0x1000112f).
              global.ssMissLoad = external_call(f_ss_load, "missing.ogg");
              global.ssMissPlay = external_call(f_ss_play, global.ssMissLoad);
              global.ssMissIsPl = external_call(f_ss_ispl, global.ssMissLoad);
              // Present in pack, fails late (decode timeout).
              s_ss = external_call(f_ss_load, "ss_late.ogg");
              global.ssLateLoadRet = s_ss;
              global.ssLateLoopRet = external_call(f_ss_loop, s_ss);

              // ---- 4. SXMS-3.dll ----
              f_sx_cs = external_define("SXMS-3.dll", "sxfmod_system_createSound", dll_cdecl, ty_real, 4, ty_string, ty_real, ty_real, ty_real);
              f_sx_ps = external_define("SXMS-3.dll", "sxfmod_system_playSound", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
              f_sx_ip = external_define("SXMS-3.dll", "sxfmod_channel_isPlaying", dll_cdecl, ty_real, 1, ty_real);
              // Absent from pack: fails synchronously.
              global.sxMissLoad = external_call(f_sx_cs, "missing.mp3", 0, 0, 9);
              global.sxMissPlay = external_call(f_sx_ps, 9, 0, 0);
              // Present in pack, fails late (decode timeout).
              global.sxLateLoadRet = external_call(f_sx_cs, "sx_late.mp3", 0, 0, 1);
              sx_ch = external_call(f_sx_ps, 1, 0, 0);
              global.sxLatePlayRet = sx_ch;
            `,
            step: `
              global.bgmLateLoaded = external_call(f_bgm_isld, s_bgm);
              global.bgmLatePlaying = external_call(f_bgm_ispl, s_bgm);
              global.bgmLateErr = external_call(f_bgm_err);
              global.bgmLateReplay = external_call(f_bgm_play, s_bgm, 1);

              global.jbLateExists = external_call(f_jb_ex, 1);
              global.jbLatePlaying = external_call(f_jb_ispl);
              global.jbLateErrCode = external_call(f_jb_ec);
              global.jbLateErrMsg = external_call(f_jb_em);
              global.jbLateReplay = external_call(f_jb_play, 1);

              global.ssLatePlaying = external_call(f_ss_ispl, s_ss);

              global.sxLatePlaying = external_call(f_sx_ip, sx_ch);
              global.sxLateReplay = external_call(f_sx_ps, 1, 0, 0);
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });

    const game = new Game(pack, { gfx: new NullGfx(), music });
    game.start();

    // Synchronous missing-from-pack results match each original DLL binary.
    expect(global(game, "bgmMissLoad")).toBe(0);
    expect(global(game, "bgmMissErr")).toBe("Failed to load module - Could not open file.");
    expect(global(game, "bgmMissPlayId")).toBe(0);
    expect(global(game, "bgmMissPlayIdErr")).toBe("Failed to play song - Invalid song ID.");
    expect(global(game, "bgmMissPlayFn")).toBe(0);
    expect(global(game, "bgmMissPlayFnErr")).toBe("Failed to load module - Could not open file.");

    expect(global(game, "jbBadSlotLoad")).toBe(0);
    expect(global(game, "jbBadSlotErr")).toBe(23);
    expect(global(game, "jbMissLoad")).toBe(0);
    expect(global(game, "jbMissErrCode")).toBe(2);
    expect(global(game, "jbMissErrMsg")).toBe("Error 2 - File not found");
    expect(global(game, "jbMissPlay")).toBe(0);
    expect(global(game, "jbMissPlayCode")).toBe(8);
    expect(global(game, "jbMissPlayMsg")).toBe("Error 8 - No song in slot");

    expect(global(game, "ssMissLoad")).toBe("No");
    expect(global(game, "ssMissPlay")).toBe("0");
    expect(global(game, "ssMissIsPl")).toBe("-1");

    expect(global(game, "sxMissLoad")).toBe(0);
    expect(global(game, "sxMissPlay")).toBe(-1);

    // Accepted async browser difference: pack-listed tracks return synchronous handles/success
    // and hold until settled; late network/decode failures cannot re-run the game's load branch.
    expect(Number(global(game, "bgmLateLoadRet"))).toBeGreaterThan(0);
    expect(global(game, "bgmLatePlayRet")).toBe(1);
    expect(global(game, "jbLateLoadRet")).toBe(1);
    expect(global(game, "jbLatePlayRet")).toBe(1);
    expect(Number(global(game, "ssLateLoadRet"))).toBeGreaterThan(0);
    expect(global(game, "ssLateLoopRet")).toBe("0");
    expect(global(game, "sxLateLoadRet")).toBe(1);
    expect(Number(global(game, "sxLatePlayRet"))).toBeGreaterThan(0);
    expect(music.isWaiting()).toBe(true);

    // Wait past 40ms decode + openmpt start-up timeouts.
    await new Promise((r) => setTimeout(r, 120));
    expect(music.isWaiting()).toBe(false);
    expect(errors).toContain("http://test/libopenmpt-late/");
    expect(errors).toContain("http://test/pack/music/ss_late.ogg");
    expect(errors).toContain("http://test/pack/music/sx_late.mp3");

    // Game steps silently; subsequent DLL calls see invalidated handles and native error states.
    game.step();
    expect(global(game, "bgmLateLoaded")).toBe(0);
    expect(global(game, "bgmLatePlaying")).toBe(0xffffffff);
    expect(global(game, "bgmLateErr")).toBe("Failed to load module - Could not open file.");
    expect(global(game, "bgmLateReplay")).toBe(0);

    expect(global(game, "jbLateExists")).toBe(0);
    expect(global(game, "jbLatePlaying")).toBe(0);
    expect(global(game, "jbLateErrCode")).toBe(5);
    expect(global(game, "jbLateErrMsg")).toBe("Error 5 - Not a known module file type");
    expect(global(game, "jbLateReplay")).toBe(0);

    expect(global(game, "ssLatePlaying")).toBe("-1");

    expect(global(game, "sxLatePlaying")).toBe(-1);
    expect(global(game, "sxLateReplay")).toBe(-1);

    music.close();
  });
});
