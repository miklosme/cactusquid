import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Game, musicBaseKey, NotImplemented, NullGfx, SilentMusic, SPECTRUM_WINDOW } from "@cactusquid/runner";
import { parseMusicMeta } from "@cactusquid/pack";
import { fixturePack, global } from "../../runner/src/fixture.ts";
import { initLibOpenMpt, LibOpenMpt, WebMusic, type PreloadedMusicAsset } from "./music.ts";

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

              external_call(f_init, 44100, 32);
              global.missingOk = external_call(f_load, 9, "nope.xm");
              global.missingErr = external_call(f_err);

              global.loadXm = external_call(f_load, 0, "algar_-_five.xm");
              global.loadMod = external_call(f_load, 1, "a_minute.mod");
              external_call(f_play, 0);

              global.plen = external_call(f_plen);
              global.xmInst = external_call(f_ninst, 0);
              global.xmSamp = external_call(f_nsamp, 0);
              global.xmType = external_call(f_type, 0);
              global.modType = external_call(f_type, 1);
              global.modSamp = external_call(f_nsamp, 1);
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
    expect(global(game, "missingErr")).toBe(1);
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

              external_call(f_init, 44100, 32);
              external_call(f_load, 0, "SUICIDE_loop.xm");
              external_call(f_play, 0);
              global.totalCh = external_call(f_nch, 0);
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

  const ctx = {
    sampleRate: 44100,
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
    async decodeAudioData(_buf: ArrayBuffer): Promise<AudioBuffer> {
      decodeCalls++;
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
              external_call(f_jb_init, 44100, 32);
              external_call(f_jb_load, 0, "jb_bad.xm");
              external_call(f_jb_play, 0);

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

              global.jbExists = external_call(f_jb_ex, 0);
              global.jbErrCode = external_call(f_jb_ec);
              global.jbErrMsg = external_call(f_jb_em);
              global.jbReplay = external_call(f_jb_play, 0);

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

    // Next step observes each DLL's load error path.
    game.step();
    expect(global(game, "bgmLoaded")).toBe(0);
    expect(global(game, "bgmPlaying")).toBe(-1);
    expect(global(game, "bgmErr")).toBe("Failed to load bgm_bad.xm");
    expect(global(game, "bgmReplay")).toBe(0);
    expect(global(game, "bgmReplayErr")).toBe("Failed to load bgm_bad.xm");

    expect(global(game, "jbExists")).toBe(0);
    expect(global(game, "jbErrCode")).toBe(1);
    expect(global(game, "jbErrMsg")).toBe("Failed to load jb_bad.xm");
    expect(global(game, "jbReplay")).toBe(0);

    expect(global(game, "ssPlaying")).toBe("-1");

    expect(global(game, "sxPlaying")).toBe(0);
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
});
