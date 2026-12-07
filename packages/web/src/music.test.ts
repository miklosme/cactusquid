import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Game, musicBaseKey, NotImplemented, NullGfx, SilentMusic } from "@cactusquid/runner";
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

interface FakeProcNode {
  onaudioprocess: ((ev: any) => void) | null;
  connected: boolean;
  connect: () => void;
  disconnect: () => void;
}

function makeFakeAudioContext(fillDb?: (out: Float32Array) => void) {
  const gains: FakeGainNode[] = [];
  const procs: FakeProcNode[] = [];
  let analyserCalls = 0;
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
    createStereoPanner() {
      return { pan: { value: 0 }, connect() {}, disconnect() {} };
    },
    createAnalyser() {
      return {
        fftSize: 1024,
        smoothingTimeConstant: 0.5,
        connect() {},
        disconnect() {},
        getFloatFrequencyData(arr: Float32Array) {
          analyserCalls++;
          if (fillDb) fillDb(arr);
          else arr.fill(-100);
        },
      };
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
    procs,
    getAnalyserCalls: () => analyserCalls,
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

  test("getSpectrum reads the analyser once per step and calibrates Blackman 1/N dB to [0, 1]", () => {
    const fullScaleSineDb = 20 * Math.log10(0.5 * 0.42); // -13.5556 dB
    const fake = makeFakeAudioContext((arr) => {
      arr.fill(-120);
      arr[0] = fullScaleSineDb;
      arr[1] = -35;
    });
    const music = new WebMusic(new Map(), null, fake.ctx);

    // 64 band reads in one step must trigger only 1 analyser FFT read.
    let bin0 = 0;
    let bin1 = 0;
    for (let i = 0; i < 64; i++) {
      const v = music.getSpectrum(i);
      if (i === 0) bin0 = v;
      if (i === 1) bin1 = v;
    }
    expect(fake.getAnalyserCalls()).toBe(1);
    expect(bin0).toBeCloseTo(1.0, 3);
    expect(bin1).toBeCloseTo(Math.pow(10, -35 / 20) / (0.5 * 0.42), 3);
    expect(music.getSpectrum(2)).toBe(0);

    // Advancing one step invalidates the cache so the next batch reads once more.
    music.tick(1 / 30);
    for (let i = 0; i < 64; i++) music.getSpectrum(i);
    expect(fake.getAnalyserCalls()).toBe(2);

    music.close();
  });

  test("initLibOpenMpt rejects when WebAssembly instantiation fails", async () => {
    const jsText = readFileSync(resolve(VENDOR, "libopenmpt.js"), "utf8");
    const corruptWasm = new Uint8Array([0xde, 0xad, 0xbe, 0xef]);
    await expect(initLibOpenMpt(jsText, corruptWasm)).rejects.toThrow();
  });
});
