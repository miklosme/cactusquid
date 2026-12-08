import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { writePack } from "@cactusquid/pack";
import { buildApp } from "./build.ts";

const ROOT = resolve(import.meta.dir, "..");

describe("site asset deduplication and standalone packaging", () => {
  test("two packs sharing an assetDir store each identical atlas, sound and music file once", () => {
    const dir = mkdtempSync(join(tmpdir(), "cactusquid-dedupe-test-"));
    try {
      const assetDir = join(dir, "assets");
      const packADir = join(dir, "games", "xoldiers");
      const packBDir = join(dir, "games", "cactus-arcade-ii", "programs", "xoldiers");

      const packA = writePack(join(ROOT, "decompiled", "xoldiers", "dump"), packADir, { assetDir });
      const packB = writePack(join(ROOT, "decompiled", "cactus-arcade-ii", "xoldiers", "dump"), packBDir, { assetDir });

      expect(packA.assetBase).toBe("../../assets/");
      expect(packB.assetBase).toBe("../../../../assets/");

      // Both packs reference the exact same content-addressed atlas, sound and music files.
      expect(packA.atlas.length).toBeGreaterThan(0);
      expect(packA.atlas.map((a) => a.file)).toEqual(packB.atlas.map((a) => a.file));

      const soundsA = packA.sounds.filter((s) => s?.file).map((s) => s!.file);
      const soundsB = packB.sounds.filter((s) => s?.file).map((s) => s!.file);
      expect(soundsA.length).toBeGreaterThan(0);
      expect(soundsA).toEqual(soundsB);

      const musicA = packA.music ?? [];
      const musicB = packB.music ?? [];
      expect(musicA.length).toBeGreaterThan(0);
      expect(musicA.map((m) => m.file)).toEqual(musicB.map((m) => m.file));
      // Original filenames stay in `name` so GML `bgm_Load(filename)` lookups still match.
      expect(musicA.every((m) => m.name !== m.file)).toBe(true);

      // Every referenced file exists at the resolved relative `assetBase` path and only once on disk.
      for (const a of packA.atlas) {
        expect(existsSync(resolve(packADir, packA.assetBase!, a.file))).toBe(true);
        expect(existsSync(resolve(packBDir, packB.assetBase!, a.file))).toBe(true);
      }
      for (const f of soundsA) {
        expect(existsSync(resolve(packADir, packA.assetBase!, "sounds", f!))).toBe(true);
        expect(existsSync(resolve(packBDir, packB.assetBase!, "sounds", f!))).toBe(true);
      }
      for (const m of musicA) {
        expect(existsSync(resolve(packADir, packA.assetBase!, "music", m.file))).toBe(true);
        expect(existsSync(resolve(packBDir, packB.assetBase!, "music", m.file))).toBe(true);
      }

      // Neither pack directory carries its own duplicate copies of sounds or atlas pages.
      expect(readdirSync(packADir)).toEqual(["game.json"]);
      expect(readdirSync(packBDir)).toEqual(["game.json"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("buildApp produces a self-contained standalone folder without external assetBase references", async () => {
    const outdir = await buildApp("ted-s-wet-adventure", false);
    const packDir = join(outdir, "pack");
    const pack = await Bun.file(join(packDir, "game.json")).json();

    expect(existsSync(join(outdir, "index.html"))).toBe(true);
    expect(existsSync(join(outdir, "soundfont", "gm-subset.sf2"))).toBe(true);
    expect(pack.assetBase).toBeUndefined();
    for (const a of pack.atlas) {
      expect(a.file.includes("..")).toBe(false);
      expect(existsSync(join(packDir, a.file))).toBe(true);
    }
    for (const s of pack.sounds) {
      if (!s?.file) continue;
      expect(s.file.includes("..")).toBe(false);
      expect(existsSync(join(packDir, "sounds", s.file))).toBe(true);
    }
  });

  test("buildApp for Dungeon produces a minimal self-contained MMF2 standalone folder", async () => {
    const outdir = await buildApp("dungeon", false);
    const packDir = join(outdir, "pack");
    const pack = await Bun.file(join(packDir, "game.json")).json();

    expect(existsSync(join(outdir, "index.html"))).toBe(true);
    // MMF2 standalone build does not ship Game Maker runtime assets.
    expect(existsSync(join(outdir, "libopenmpt"))).toBe(false);
    expect(existsSync(join(outdir, "soundfont"))).toBe(false);
    expect(existsSync(join(outdir, "audio-fx"))).toBe(false);
    expect(pack.format).toBe(1);
    expect(existsSync(join(packDir, pack.atlas.file))).toBe(true);
    for (const s of pack.sounds) {
      if (!s?.file) continue;
      expect(existsSync(join(packDir, s.file))).toBe(true);
    }
  });
});
