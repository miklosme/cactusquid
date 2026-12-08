import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import { auditDump } from "./audit.ts";
import { compactError, evaluateGamePorted, formatTotalsLine, hasAppSource, isDumpClean, smokeFlixel, smokeMmf, STATUS_SCOPE_NOTE } from "./status.ts";

const ROOT = resolve(import.meta.dir, "..");

function makePack(code: string, settings: Partial<GamePack["settings"]> = {}): GamePack {
  return {
    format: 1,
    gmVersion: "7.0",
    settings: { startFullscreen: false, interpolate: false, showCursor: true, displayErrors: false, abortOnError: false, raw: [], ...settings },
    atlas: [],
    sprites: [],
    backgrounds: [],
    sounds: [],
    fonts: [],
    paths: [],
    timelines: [],
    scripts: [],
    objects: [
      {
        name: "objTest",
        sprite: -1,
        solid: false,
        visible: true,
        depth: 0,
        persistent: false,
        parent: -1,
        mask: -1,
        events: [
          {
            type: 0,
            subtype: 0,
            actions: [{
              libId: 1, id: 603, kind: 7, execType: 2, question: false, not: false, relative: false, appliesTo: -1,
              function: "", code: "", args: [code], argKinds: [],
            }],
          },
        ],
      },
    ],
    rooms: [
      {
        name: "rm0",
        caption: "",
        width: 320,
        height: 240,
        speed: 30,
        persistent: false,
        bgColor: 0,
        drawBgColor: true,
        enableViews: false,
        creationCode: "",
        backgrounds: [],
        views: [],
        instances: [{ id: 100001, object: 0, x: 0, y: 0, creationCode: "" }],
        tileCount: 0,
        tiles: [],
      },
    ],
    roomOrder: [0],
    constants: [],
    includedFiles: [],
    music: [],
    unsupported: [],
  };
}

describe("status and audit instruments", () => {
  test("ignored runtime GML errors are counted irreversibly even if GML clears error_occurred", () => {
    const pack = makePack('x = 1 + "bad"');
    pack.objects[0]!.events[0]!.actions.push({
      libId: 1,
      id: 603,
      kind: 7,
      execType: 2,
      question: false,
      not: false,
      relative: false,
      appliesTo: -1,
      function: "",
      code: "",
      args: ['error_occurred = false; y = 2 + "also_bad"'],
      argKinds: [],
    });
    const game = new Game(pack, { gfx: new NullGfx() });
    game.start();
    expect(game.ignoredErrorCount).toBe(2);
    expect(compactError(game.firstIgnoredError)).toContain("ERROR in");
  });

  test("isDumpClean rejects syntax errors, runtime errors, early exits, and unsupported pack items", () => {
    expect(isDumpClean({ error: null, ended: false, unsupported: [], syntaxErrors: 0 })).toBe(true);
    expect(isDumpClean({ error: null, ended: false, unsupported: [], syntaxErrors: 1 })).toBe(false);
    expect(isDumpClean({ error: "boom", ended: false, unsupported: [], syntaxErrors: 0 })).toBe(false);
    expect(isDumpClean({ error: null, ended: true, unsupported: [], syntaxErrors: 0 })).toBe(false);
    expect(isDumpClean({ error: null, ended: false, unsupported: ["foo"], syntaxErrors: 0 })).toBe(false);
  });

  test("evaluateGamePorted and hasAppSource reject apps that name no dump", () => {
    const dir = mkdtempSync(join(tmpdir(), "cactusquid-status-test-"));
    try {
      const appDir = join(dir, "app");
      const decompDir = join(dir, "decompiled");
      mkdirSync(appDir, { recursive: true });
      mkdirSync(join(decompDir, "demo", "dump"), { recursive: true });

      // Missing game.ts -> false.
      expect(hasAppSource(appDir, decompDir, 0)).toBe(false);

      // game.ts without dump or engine -> false.
      writeFileSync(join(appDir, "game.ts"), "export default { folder: 'empty' };\n");
      expect(hasAppSource(appDir, decompDir, 0)).toBe(false);
      expect(evaluateGamePorted({ app: true, test: true, hasSource: false, dumps: [] }).ported).toBe(false);

      // game.ts naming a dump that does not exist -> false.
      writeFileSync(join(appDir, "game.ts"), "export default { folder: 'demo', dump: 'missing/dump' };\n");
      expect(hasAppSource(appDir, decompDir, 1)).toBe(false);

      // game.ts naming an existing dump with dumps present -> true.
      writeFileSync(join(appDir, "game.ts"), "export default { folder: 'demo', dump: 'demo/dump' };\n");
      expect(hasAppSource(appDir, decompDir, 1)).toBe(true);
      expect(evaluateGamePorted({ app: true, test: true, hasSource: true, dumps: [{ clean: true }] }).ported).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("formatTotalsLine keeps the four existing totals and appends IGNORED ERRORS", () => {
    const line = formatTotalsLine({
      ported: 35,
      games: 39,
      cleanDumps: 72,
      dumps: 72,
      steps: 216000,
      maxSteps: 216000,
      missing: 12,
      ignoredErrors: 3,
    });
    expect(line).toBe("PORTED 35/39   CLEAN DUMPS 72/72   STEPS 216000/216000   MISSING 12   IGNORED ERRORS 3");
    expect(STATUS_SCOPE_NOTE).toContain("3000");
    expect(STATUS_SCOPE_NOTE).toContain("headless");
  });

  test("auditDump counts real missing built-ins and ignores game variables read without assignment", () => {
    const aku = auditDump(join(ROOT, "decompiled", "akuchizoku", "dump"));
    expect(aku.missingFunctions).toEqual([]);
    expect(aku.missingNames).toEqual([]);
    expect(aku.syntaxErrors).toBe(0);

    const trash = auditDump(join(ROOT, "decompiled", "burn-the-trash", "dump"));
    expect(trash.missingFunctions).toEqual([]);
    expect(trash.missingNames).toEqual([]);
  });

  test("auditDump does not match inherited Object.prototype names as implemented built-ins", () => {
    const dir = mkdtempSync(join(tmpdir(), "cactusquid-audit-proto-"));
    try {
      mkdirSync(join(dir, "scripts"), { recursive: true });
      writeFileSync(
        join(dir, "game.json"),
        JSON.stringify({
          gm_version: "7.0",
          resources: {
            scripts: [{ index: 0, name: "scr_test" }],
            objects: [],
            rooms: [],
            timelines: [],
          },
        }),
      );
      writeFileSync(join(dir, "scripts", "scr_test.gml"), "x = toString(1); y = valueOf(2); z = constructor();\n");
      const result = auditDump(dir);
      expect(result.missingFunctions).toEqual(["constructor", "toString", "valueOf"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test("evaluateGamePorted requires nonGmRuns for non-Game-Maker apps and smokeFlixel runs Hot Throttle", async () => {
    expect(evaluateGamePorted({ app: true, test: true, hasSource: true, dumps: [], nonGmRuns: null }).ported).toBe(false);
    expect(evaluateGamePorted({ app: true, test: true, hasSource: true, dumps: [], nonGmRuns: false }).ported).toBe(false);
    expect(evaluateGamePorted({ app: true, test: true, hasSource: true, dumps: [], nonGmRuns: true }).ported).toBe(true);

    const res = await smokeFlixel("hot-throttle");
    expect(res.clean).toBe(true);
    expect(res.error).toBeNull();
    expect(res.frames).toBeGreaterThan(0);

    const mmfRes = await smokeMmf("dungeon");
    expect(mmfRes.clean).toBe(true);
    expect(mmfRes.error).toBeNull();
    expect(mmfRes.frames).toBeGreaterThan(0);
  });
});
