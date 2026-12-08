import { expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import catalogue from "../games.json";
import { controls } from "./controls.ts";
import { ported } from "./games.ts";

const root = join(import.meta.dir, "..");

test("the site lists every app in apps/", () => {
  const apps = readdirSync(join(root, "apps")).filter((folder) => existsSync(join(root, "apps", folder, "game.ts")));
  expect(ported.map((g) => g.folder).sort()).toEqual(apps.sort());
});

test("every app is a game from games.json with a dump to run", () => {
  expect(ported.map((g) => g.folder)).toEqual(catalogue.map((g) => g.folder));
  for (const game of ported) {
    expect(catalogue.map((g) => g.folder)).toContain(game.folder);
    if ("engine" in game && game.engine === "flixel") {
      expect(existsSync(join(root, "decompiled", game.decompiled, "symbolClass/symbols.csv"))).toBe(true);
    } else if ("engine" in game && game.engine === "mmf2") {
      expect(existsSync(join(root, "decompiled", game.decompiled, "game.json"))).toBe(true);
    } else {
      expect(existsSync(join(root, "decompiled", game.dump, "game.json"))).toBe(true);
    }
  }
});

test("controls are listed only for ported games", () => {
  const folders = ported.map((g) => g.folder);
  for (const folder of Object.keys(controls)) expect(folders).toContain(folder);
});
