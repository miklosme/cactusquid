import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildPack, findDumps, readCode, resolveResourceStems } from "./index.ts";

const decompiled = join(import.meta.dir, "../../../decompiled");

test("every game.json resource entry in every dump resolves to its dumped file", () => {
  const dumps = findDumps(decompiled);
  const missing: string[] = [];
  let checked = 0;

  for (const dump of dumps) {
    const game = JSON.parse(readFileSync(join(dump, "game.json"), "latin1"));
    for (const [kind, rawEntries] of Object.entries(game.resources ?? {})) {
      const ext = kind === "scripts" ? ".gml" : ".json";
      const entries = rawEntries as { index: number; name: string }[];
      for (const resolved of resolveResourceStems(entries)) {
        checked++;
        const filePath = join(dump, kind, `${resolved.stem}${ext}`);
        if (!existsSync(filePath)) {
          missing.push(`${dump} ${kind}[${resolved.index}] ${resolved.name} -> ${resolved.stem}${ext}`);
        }
      }
    }
  }

  expect(dumps.length).toBeGreaterThan(70);
  expect(checked).toBeGreaterThan(10000);
  expect(missing).toEqual([]);
});

test("buildPack and readCode load case-colliding and exact-colliding resources", () => {
  // fractal-fighter has bgm_Init (earlier) and bgm_init (later -> bgm_init__2.gml)
  const ffDump = join(decompiled, "fractal-fighter/dump");
  const ffCode = readCode(ffDump);
  expect(ffCode.scripts).toContain("bgm_Init");
  expect(ffCode.scripts).toContain("bgm_init");
  expect(ffCode.scripts).not.toContain("bgm_init__2");

  const ffPack = buildPack(ffDump).pack;
  const bgmInit = ffPack.scripts.find((s) => s?.name === "bgm_init");
  expect(bgmInit).toBeTruthy();
  expect(bgmInit!.code).toContain("bgm_Init");

  // ad-nauseam-2 has two sprites named sprFace1 (index 52 is sprFace1__2.json)
  const an2Dump = join(decompiled, "ad-nauseam-2/dump");
  const an2Pack = buildPack(an2Dump).pack;
  const face1Indices = an2Pack.sprites
    .map((s, i) => (s?.name === "sprFace1" ? i : -1))
    .filter((i) => i >= 0);
  expect(face1Indices.length).toBe(2);
  // The two sprFace1 sprites have distinct dimensions/frames rather than duplicating the first file
  const [a, b] = face1Indices.map((i) => an2Pack.sprites[i]!);
  expect(a!.frames[0]).not.toEqual(b!.frames[0]);
});

test("buildPack carries both included and loose music files", () => {
  // Included music in dump/included/
  const an2 = buildPack(join(decompiled, "ad-nauseam-2/dump"));
  expect(an2.music.map((m) => m.file)).toContain("trackthepattern.mod");
  expect(an2.pack.music?.map((m) => m.file)).toContain("trackthepattern.mod");

  // Loose per-game music in decompiled/<folder>/music/
  const da = buildPack(join(decompiled, "dear-agent/dump"));
  expect(da.music.map((m) => m.file)).toContain("mentalblock.mod");
  expect(da.pack.music?.map((m) => m.file)).toContain("mentalblock.mod");

  // Loose bundle music in decompiled/cactus-arcade-ii/music/
  const evac = buildPack(join(decompiled, "cactus-arcade-ii/evac/dump"));
  expect(evac.music.map((m) => m.file)).toContain("modnarse.mod");
  expect(evac.pack.music?.map((m) => m.file)).toContain("modnarse.mod");
});
