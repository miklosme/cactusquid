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
});
