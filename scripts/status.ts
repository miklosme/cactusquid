// Port status of every game in games.json: what each dump still lacks in the runner, how far it
// runs headlessly, and whether the game has an app and a test.
//
//   bun run status                 the table, and out/status/status.json
//   bun run status --out <dir>     the same, written to <dir>
//   bun run status <folder>        only the dumps under decompiled/<folder>
//
// A dump is "clean" when its pack leaves nothing out and the game plays SMOKE_STEPS steps under a
// fixed seed and a fixed script of key presses and mouse clicks without an error and without ending. A game is
// "ported" when it has an app with a test, the site lists it, and every dump under its folder is
// clean. Games without a Game Maker dump (Hot Throttle, Dungeon) have no dump to run here: for them
// the flag only says that an app, a test and the site entry exist.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { buildPack, findDumps } from "@cactusquid/pack";
import { Game, NullGfx } from "@cactusquid/runner";
import catalogue from "../games.json";
import { auditDump } from "./audit.ts";

const ROOT = resolve(import.meta.dir, "..");
const DECOMPILED = join(ROOT, "decompiled");
const SMOKE_STEPS = 3000;
const DUMP_TIMEOUT_MS = 120_000;
const PARALLEL = 8;

export interface DumpStatus {
  dump: string;
  missingFunctions: string[];
  missingNames: string[];
  syntaxErrors: number;
  unsupported: string[];
  /** Steps played before the first error, the end of the game or SMOKE_STEPS. */
  steps: number;
  error: string | null;
  ended: boolean;
  /** Whether this dump's settings ignore runtime GML errors (`!displayErrors && !abortOnError`). */
  ignoresErrors: boolean;
  /** Runtime GML errors silently ignored because displayErrors and abortOnError were both false. */
  ignoredErrors: number;
  /** First ignored runtime GML error message, compacted to a single line, or null. */
  firstIgnoredError: string | null;
  clean: boolean;
}

export interface FlixelSmokeResult {
  clean: boolean;
  frames: number;
  error: string | null;
}

export interface MmfSmokeResult {
  clean: boolean;
  frames: number;
  error: string | null;
}

export interface StatusTotals {
  ported: number;
  games: number;
  cleanDumps: number;
  dumps: number;
  steps: number;
  maxSteps: number;
  missing: number;
  ignoredErrors: number;
}

// Keys a player would try, tapped and held in a fixed rotation. Escape is left out: it quits.
const KEYS = [13, 32, 39, 90, 38, 88, 37, 40, 16, 17, 65, 83, 68, 87, 67, 39, 39, 32, 13];

export function compactError(text: string | null): string | null {
  if (!text) return null;
  const cleaned = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^_+$/.test(line))
    .join(" ");
  return (cleaned || text.trim()).slice(0, 300);
}

export function isDumpClean(d: Pick<DumpStatus, "error" | "ended" | "unsupported" | "syntaxErrors">): boolean {
  return !d.error && !d.ended && d.unsupported.length === 0 && d.syntaxErrors === 0;
}

/**
 * Checks whether `apps/<folder>/game.ts` names a real dump in `decompiledDir` (or declares a
 * non-Game-Maker engine such as Flixel with an existing decompiled source directory).
 */
export function hasAppSource(appDir: string, decompiledDir: string, dumpCount: number): boolean {
  const gameTs = join(appDir, "game.ts");
  if (!existsSync(gameTs)) return false;
  const src = readFileSync(gameTs, "utf8");
  const dumpMatch = /\bdump\s*:\s*["']([^"']+)["']/.exec(src);
  if (dumpMatch) {
    return dumpCount > 0 && existsSync(join(decompiledDir, dumpMatch[1]!));
  }
  const engineMatch = /\bengine\s*:\s*["']([^"']+)["']/.exec(src);
  const decompMatch = /\bdecompiled\s*:\s*["']([^"']+)["']/.exec(src);
  if (engineMatch && decompMatch) {
    return existsSync(join(decompiledDir, decompMatch[1]!));
  }
  return false;
}

export function evaluateGamePorted(params: {
  app: boolean;
  test: boolean;
  hasSource: boolean;
  dumps: readonly Pick<DumpStatus, "clean">[];
  /** Result of running a non-Game-Maker app's smoke path (e.g. Flixel). */
  nonGmRuns?: boolean | null;
}): { runs: boolean | null; ported: boolean } {
  const runs = params.dumps.length > 0 ? params.dumps.every((d) => d.clean) : (params.nonGmRuns ?? null);
  const ported = params.app && params.test && params.hasSource && runs === true;
  return { runs, ported };
}

export const STATUS_SCOPE_NOTE =
  `Scope: each dump runs ${SMOKE_STEPS} headless steps (seed 1) with a fixed blind key/mouse rotation — ` +
  `no game-specific input; a clean row does not verify reaching a late room, shared files between bundle children, sound, or browser behaviour.`;

export function formatTotalsLine(totals: StatusTotals): string {
  return (
    `PORTED ${totals.ported}/${totals.games}` +
    `   CLEAN DUMPS ${totals.cleanDumps}/${totals.dumps}` +
    `   STEPS ${totals.steps}/${totals.maxSteps}` +
    `   MISSING ${totals.missing}` +
    `   IGNORED ERRORS ${totals.ignoredErrors}`
  );
}

function smoke(dump: string): Pick<DumpStatus, "unsupported" | "steps" | "error" | "ended" | "ignoresErrors" | "ignoredErrors" | "firstIgnoredError"> {
  let steps = 0;
  let unsupported: string[] = [];
  let ended = false;
  let ignoresErrors = false;
  let game: Game | null = null;
  try {
    const { pack } = buildPack(dump);
    unsupported = pack.unsupported;
    ignoresErrors = !pack.settings.displayErrors && !pack.settings.abortOnError;
    game = new Game(pack, { gfx: new NullGfx(), seed: 1, onEnd: () => (ended = true) });
    game.start();
    let held = -1;
    for (; steps < SMOKE_STEPS && !ended; steps++) {
      if (steps % 23 === 0) {
        if (held >= 0) game.keyUp(held);
        held = KEYS[(steps / 23) % KEYS.length]!;
        // Letters and the space bar also type their character, as a keyboard does (name entry reads keyboard_string).
        game.keyDown(held, held === 32 ? " " : held >= 65 && held <= 90 ? String.fromCharCode(held + 32) : undefined);
      }
      // Most presses are taps; every third one is held until the next.
      if (steps % 23 === 4 && (steps / 23) % 3 !== 2 && held >= 0) {
        game.keyUp(held);
        held = -1;
      }
      // The pointer visits a 4 x 3 grid of the window and clicks: left mostly, right now and then.
      if (steps % 31 === 0) {
        const [w, h] = game.windowSize();
        const cell = steps / 31;
        game.mouseMove(Math.floor(((cell % 4) + 0.5) * (w / 4)), Math.floor(((Math.floor(cell / 4) % 3) + 0.5) * (h / 3)));
      }
      if (steps % 31 === 10) game.mouseDown(Math.floor(steps / 31) % 5 === 4 ? 2 : 1);
      if (steps % 31 === 13) {
        game.mouseUp(1);
        game.mouseUp(2);
      }
      game.step();
    }
    return {
      unsupported,
      steps,
      error: null,
      ended,
      ignoresErrors,
      ignoredErrors: game.ignoredErrorCount,
      firstIgnoredError: compactError(game.firstIgnoredError),
    };
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return {
      unsupported,
      steps,
      error: message.split("\n")[0]!.slice(0, 300),
      ended,
      ignoresErrors,
      ignoredErrors: game?.ignoredErrorCount ?? 0,
      firstIgnoredError: compactError(game?.firstIgnoredError ?? null),
    };
  }
}

/** Runs a Flixel app's headless boot and menu smoke path (as its test boots it). */
export async function smokeFlixel(folder: string): Promise<FlixelSmokeResult> {
  if (folder !== "hot-throttle") {
    return { clean: false, frames: 0, error: `no Flixel smoke path for ${folder}` };
  }
  try {
    const { FlxHost, MemoryStorage } = await import("../packages/flixel/src/index.ts");
    const { loadHotThrottleAssets } = await import("../apps/hot-throttle/src/assets.ts");
    const { BurningEnthusiasm, FlxG, GameData, MenuState, registerAllClasses } = await import(
      "../apps/hot-throttle/src/generated/index.ts"
    );
    registerAllClasses();
    GameData.fromPreloader = true;
    GameData.skipCutscenes = false;
    GameData.Tracks = null;
    GameData.currentLevel = 1;
    GameData.upgradePoints = 0;
    GameData.legState = 0;
    GameData.shouldersState = 0;
    GameData.headState = 0;
    const { assets, fonts } = loadHotThrottleAssets();
    const host = new FlxHost(BurningEnthusiasm, {
      width: 400,
      height: 300,
      zoom: 2,
      assets,
      fonts,
      storage: new MemoryStorage(),
    });
    const tap = (vk: number) => {
      host.keyDown(vk);
      host.step();
      host.keyUp(vk);
    };
    host.stepFrames(30);
    if (!(FlxG.state instanceof MenuState)) {
      return { clean: false, frames: 30, error: `expected MenuState after boot, got ${FlxG.state?.constructor?.name ?? "none"}` };
    }
    tap(88);
    host.stepFrames(45);
    tap(88);
    host.stepFrames(35);
    const frame = host.getFrame();
    let nonBlack = 0;
    for (let i = 0; i < frame.rgba.length; i += 4) {
      if (frame.rgba[i]! | frame.rgba[i + 1]! | frame.rgba[i + 2]!) nonBlack++;
    }
    if (nonBlack === 0) return { clean: false, frames: 112, error: "blank frame after menu boot" };
    return { clean: true, frames: 112, error: null };
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { clean: false, frames: 0, error: message.split("\n")[0]!.slice(0, 300) };
  }
}

async function smokeFlixelInChild(folder: string): Promise<FlixelSmokeResult> {
  const child = Bun.spawn(["bun", import.meta.path, "--flixel", folder], { stdout: "pipe", stderr: "pipe", timeout: DUMP_TIMEOUT_MS });
  const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  const line = out.split("\n").find((l) => l.startsWith("{"));
  if (code === 0 && line) return JSON.parse(line) as FlixelSmokeResult;
  const why = code === 0 ? "no result" : child.signalCode ? `timed out after ${DUMP_TIMEOUT_MS / 1000} s` : `crashed: ${err.trim().split("\n").pop()}`;
  return { clean: false, frames: 0, error: `Flixel smoke ${why}`.slice(0, 300) };
}

/** Runs an MMF2 app's headless boot and gameplay smoke path. */
export async function smokeMmf(folder: string): Promise<MmfSmokeResult> {
  if (folder !== "dungeon") {
    return { clean: false, frames: 0, error: `no MMF2 smoke path for ${folder}` };
  }
  try {
    const { createHeadless } = await import("../apps/dungeon/headless.ts");
    const h = createHeadless({ seed: 1 });
    let frames = 0;
    const step = (keys: readonly number[]) => {
      h.step(keys);
      frames++;
    };
    const currentFrame = (): number => h.frame;
    for (let i = 0; i < 30; i++) step([]);
    if (currentFrame() !== 0 || h.ended) {
      return { clean: false, frames, error: `unexpected title state frame=${currentFrame()} ended=${h.ended}` };
    }
    // Press Return to leave title -> 26-step flash -> Frame 2 gameplay.
    step([13]);
    for (let i = 0; i < 40 && currentFrame() !== 2; i++) step([]);
    if (currentFrame() !== 2) {
      return { clean: false, frames, error: `expected gameplay frame 2 after title, got ${currentFrame()}` };
    }
    // Land, jump, and walk right.
    for (let i = 0; i < 30; i++) step([]);
    step([90]);
    for (let i = 0; i < 30; i++) step([]);
    for (let i = 0; i < 40; i++) step([39]);
    if (h.ended) return { clean: false, frames, error: "game ended unexpectedly during smoke" };
    const shot = h.screenshot();
    let nonBlack = 0;
    for (let i = 0; i < shot.data.length; i += 4) {
      if (shot.data[i]! | shot.data[i + 1]! | shot.data[i + 2]!) nonBlack++;
    }
    if (nonBlack === 0) return { clean: false, frames, error: "blank frame after gameplay smoke" };
    return { clean: true, frames, error: null };
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { clean: false, frames: 0, error: message.split("\n")[0]!.slice(0, 300) };
  }
}

async function smokeMmfInChild(folder: string): Promise<MmfSmokeResult> {
  const child = Bun.spawn(["bun", import.meta.path, "--mmf", folder], { stdout: "pipe", stderr: "pipe", timeout: DUMP_TIMEOUT_MS });
  const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  const line = out.split("\n").find((l) => l.startsWith("{"));
  if (code === 0 && line) return JSON.parse(line) as MmfSmokeResult;
  const why = code === 0 ? "no result" : child.signalCode ? `timed out after ${DUMP_TIMEOUT_MS / 1000} s` : `crashed: ${err.trim().split("\n").pop()}`;
  return { clean: false, frames: 0, error: `MMF2 smoke ${why}`.slice(0, 300) };
}

function inspect(dump: string): DumpStatus {
  const a = auditDump(dump);
  const s = smoke(dump);
  const status = { dump: relative(DECOMPILED, dump), ...a, ...s };
  return { ...status, clean: isDumpClean(status) };
}

async function inspectInChild(dump: string): Promise<DumpStatus> {
  const child = Bun.spawn(["bun", import.meta.path, "--dump", dump], { stdout: "pipe", stderr: "pipe", timeout: DUMP_TIMEOUT_MS });
  const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  const line = out.split("\n").find((l) => l.startsWith("{"));
  if (code === 0 && line) return JSON.parse(line) as DumpStatus;
  const why = code === 0 ? "no result" : child.signalCode ? `timed out after ${DUMP_TIMEOUT_MS / 1000} s (hung?)` : `crashed: ${err.trim().split("\n").pop()}`;
  return {
    dump: relative(DECOMPILED, dump), missingFunctions: [], missingNames: [], syntaxErrors: 0, unsupported: [],
    steps: 0, error: `the status run ${why}`.slice(0, 300), ended: false, ignoresErrors: false, ignoredErrors: 0, firstIgnoredError: null, clean: false,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === "--dump") {
    console.log(JSON.stringify(inspect(args[1]!)));
    return;
  }
  if (args[0] === "--flixel") {
    console.log(JSON.stringify(await smokeFlixel(args[1]!)));
    return;
  }
  if (args[0] === "--mmf") {
    console.log(JSON.stringify(await smokeMmf(args[1]!)));
    return;
  }
  let outDir = join(ROOT, "out", "status");
  let only: string | undefined;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else only = args[i];
  }

  const games = catalogue.filter((g) => !only || g.folder === only);
  const dumpsOf = new Map(games.map((g) => [g.folder, existsSync(join(DECOMPILED, g.folder)) ? findDumps(join(DECOMPILED, g.folder)).sort() : []]));
  const queue = [...dumpsOf.values()].flat();
  const results = new Map<string, DumpStatus>();
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let dump = queue.shift(); dump; dump = queue.shift()) results.set(dump, await inspectInChild(dump));
    }),
  );

  const flixelResults = new Map<string, FlixelSmokeResult>();
  const mmfResults = new Map<string, MmfSmokeResult>();
  for (const g of games) {
    if ((dumpsOf.get(g.folder)?.length ?? 0) > 0) continue;
    const gameTs = join(ROOT, "apps", g.folder, "game.ts");
    if (!existsSync(gameTs)) continue;
    const src = readFileSync(gameTs, "utf8");
    if (/\bengine\s*:\s*["']flixel["']/.test(src)) {
      flixelResults.set(g.folder, await smokeFlixelInChild(g.folder));
    } else if (/\bengine\s*:\s*["']mmf2["']/.test(src)) {
      mmfResults.set(g.folder, await smokeMmfInChild(g.folder));
    }
  }

  const lines: string[] = [];
  const site = readFileSync(join(ROOT, "site", "games.ts"), "utf8");
  const rows = games.map((g) => {
    const dumps = dumpsOf.get(g.folder)!.map((d) => results.get(d)!);
    const appDir = join(ROOT, "apps", g.folder);
    const app = existsSync(join(appDir, "index.html")) && site.includes(`"@cactusquid/${g.folder}"`);
    const test = existsSync(join(appDir, "game.test.ts"));
    const hasSource = hasAppSource(appDir, DECOMPILED, dumps.length);
    const flixel = flixelResults.get(g.folder) ?? null;
    const mmf = mmfResults.get(g.folder) ?? null;
    const { runs, ported } = evaluateGamePorted({
      app,
      test,
      hasSource,
      dumps,
      nonGmRuns: flixel ? flixel.clean : mmf ? mmf.clean : null,
    });
    return { folder: g.folder, name: g.name, app, test, runs, ported, dumps, ...(flixel ? { flixel } : {}), ...(mmf ? { mmf } : {}) };
  });

  lines.push("ported app test  missing  steps  game / dump: first error");
  for (const r of rows) {
    const missing = r.dumps.reduce((n, d) => n + d.missingFunctions.length + d.missingNames.length, 0);
    const steps = r.dumps.reduce((n, d) => n + d.steps, 0);
    const flag = (b: boolean) => (b ? "yes" : " no");
    const nonGmNote = r.dumps.length
      ? ""
      : r.flixel
        ? `  (Flixel smoke: ${r.flixel.clean ? `clean, ${r.flixel.frames} frames` : r.flixel.error})`
        : r.mmf
          ? `  (MMF2 smoke: ${r.mmf.clean ? `clean, ${r.mmf.frames} frames` : r.mmf.error})`
          : "  (no Game Maker dump)";
    lines.push(`${flag(r.ported).padStart(6)} ${flag(r.app)} ${flag(r.test).padStart(4)} ${String(missing).padStart(8)} ${String(steps).padStart(6)}  ${r.folder}${nonGmNote}`);
    for (const d of r.dumps) {
      const notes: string[] = [];
      if (d.unsupported.length) notes.push(`pack leaves out ${d.unsupported.join(", ")}`);
      if (d.syntaxErrors > 0) notes.push(`${d.syntaxErrors} syntax ${d.syntaxErrors === 1 ? "error" : "errors"}`);
      if (!d.ignoresErrors) {
        notes.push("errors throw");
      } else if (d.ignoredErrors > 0) {
        notes.push(`${d.ignoredErrors} ignored ${d.ignoredErrors === 1 ? "error" : "errors"}: ${d.firstIgnoredError ?? ""}`);
      } else {
        notes.push("ignores errors");
      }
      const baseState = d.clean ? "clean" : (d.error ?? (d.ended ? "the game ended itself" : ""));
      const suffix = notes.length ? `${baseState ? " " : ""}[${notes.join("; ")}]` : "";
      lines.push(`${"".padStart(20)} ${String(d.missingFunctions.length + d.missingNames.length).padStart(4)} ${String(d.steps).padStart(6)}    ${d.dump}: ${baseState}${suffix}`);
    }
  }

  const all = rows.flatMap((r) => r.dumps);
  const totals: StatusTotals = {
    ported: rows.filter((r) => r.ported).length,
    games: rows.length,
    cleanDumps: all.filter((d) => d.clean).length,
    dumps: all.length,
    steps: all.reduce((n, d) => n + d.steps, 0),
    maxSteps: all.length * SMOKE_STEPS,
    missing: all.reduce((n, d) => n + d.missingFunctions.length + d.missingNames.length, 0),
    ignoredErrors: all.reduce((n, d) => n + d.ignoredErrors, 0),
  };
  const wanted = new Map<string, number>();
  for (const d of all) {
    for (const name of d.missingFunctions) wanted.set(`${name}()`, (wanted.get(`${name}()`) ?? 0) + 1);
    for (const name of d.missingNames) wanted.set(name, (wanted.get(name) ?? 0) + 1);
  }
  const top = [...wanted].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const ignoreDumps = all.filter((d) => d.ignoresErrors).map((d) => d.dump);
  lines.push("", `Most wanted (dumps that use them): ${top.slice(0, 80).map(([name, n]) => `${name} ${n}`).join(", ")}`);
  lines.push(
    `Ignored-error policy: ${ignoreDumps.length}/${all.length} dumps ignore runtime errors` +
      (ignoreDumps.length ? ` (${ignoreDumps.join(", ")})` : "") +
      "; the rest throw.",
  );
  lines.push(STATUS_SCOPE_NOTE);
  lines.push("", formatTotalsLine(totals));

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "status.txt"), lines.join("\n") + "\n");
  writeFileSync(join(outDir, "status.json"), JSON.stringify({ totals, games: rows, wanted: top }, null, 1));
  console.log(lines.join("\n"));
}

if (import.meta.main) {
  await main();
}
