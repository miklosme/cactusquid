import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildPack } from "./pack.ts";

const DECOMPILED = join(import.meta.dir, "../../../decompiled");

function dumpSettings(rel: string) {
  return buildPack(join(DECOMPILED, rel)).pack.settings;
}

describe("Global Game Settings key flag decoding (GM 6.x and GM 7.0)", () => {
  test("decodes GM 7.0 key flags and gameId on The Design, xWUNG, and Clean Asia", () => {
    const design = dumpSettings("the-design/dump");
    expect(design.f4FullscreenToggle).toBe(false);
    expect(design.f1HelpMenu).toBe(false);
    expect(design.escCloseGame).toBe(true);
    expect(design.f5SaveF6Load).toBe(true);
    expect(design.f9Screenshot).toBe(true);
    expect(design.gameId).toBe(417121);

    const arcadeDesign = dumpSettings("cactus-arcade/design/dump");
    expect(arcadeDesign.f5SaveF6Load).toBe(true);
    expect(arcadeDesign.f9Screenshot).toBe(true);
    expect(arcadeDesign.gameId).toBe(417121);

    const xwung = dumpSettings("xwung/dump");
    expect(xwung.f4FullscreenToggle).toBe(true);
    expect(xwung.f1HelpMenu).toBe(false);
    expect(xwung.escCloseGame).toBe(false);
    expect(xwung.f5SaveF6Load).toBe(false);
    expect(xwung.f9Screenshot).toBe(false);
    expect(xwung.gameId).toBe(157180);

    const cleanAsia = dumpSettings("clean-asia/dump");
    expect(cleanAsia.f4FullscreenToggle).toBe(false);
    expect(cleanAsia.f1HelpMenu).toBe(false);
    expect(cleanAsia.escCloseGame).toBe(false);
    expect(cleanAsia.f5SaveF6Load).toBe(false);
    expect(cleanAsia.f9Screenshot).toBe(true);
    expect(cleanAsia.gameId).toBe(515571);
  });

  test("decodes GM 6.x key flags without misreading raw[19] (priority) as F9 screenshot", () => {
    const decontro = dumpSettings("decontrologic/dump");
    expect(decontro.raw[0]).toBe(600);
    expect(decontro.raw.length).toBe(21);
    expect(decontro.f4FullscreenToggle).toBe(false);
    expect(decontro.f1HelpMenu).toBe(false);
    expect(decontro.escCloseGame).toBe(true);
    expect(decontro.f5SaveF6Load).toBe(false);
    expect(decontro.f9Screenshot).toBe(false);
    expect(decontro.gameId).toBe(616708);

    // Shotgun Ninja exists as both a GM 6.x standalone and a GM 7.0 Cactus Arcade recompile:
    // GM 7.0 inserted F9 screenshot at raw[19] (defaulting on) and treat-close-as-Esc at raw[20].
    const sn6 = dumpSettings("shotgun-ninja/dump");
    const sn7 = dumpSettings("cactus-arcade/shotgun/dump");
    expect(sn6.raw[0]).toBe(600);
    expect(sn6.f9Screenshot).toBe(false);
    expect(sn7.raw[0]).toBe(702);
    expect(sn7.f9Screenshot).toBe(true);
  });

  test("confirms F1 game information is disabled in all 72 dumps", () => {
    const walk = (dir: string): string[] => {
      const out: string[] = [];
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) out.push(...walk(p));
        else if (e.name === "game.json") out.push(p);
      }
      return out;
    };
    let count = 0;
    for (const file of walk(DECOMPILED)) {
      const json = JSON.parse(readFileSync(file, "latin1"));
      if (!json.gm_version) continue;
      count++;
      expect(Boolean(json.settings?.raw_ints?.[16])).toBe(false);
    }
    expect(count).toBe(72);
  });
});
