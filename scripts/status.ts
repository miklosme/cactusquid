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
import { collectNames, parse } from "@cactusquid/gml";
import { buildPack, findDumps, readCode } from "@cactusquid/pack";
import { builtinConstants, functions, Game, globalVars, instVars, NullGfx } from "@cactusquid/runner";
import catalogue from "../games.json";

const ROOT = resolve(import.meta.dir, "..");
const DECOMPILED = join(ROOT, "decompiled");
const SMOKE_STEPS = 3000;
const DUMP_TIMEOUT_MS = 120_000;
const PARALLEL = 8;

interface DumpStatus {
  dump: string;
  missingFunctions: string[];
  missingNames: string[];
  syntaxErrors: number;
  unsupported: string[];
  /** Steps played before the first error, the end of the game or SMOKE_STEPS. */
  steps: number;
  error: string | null;
  ended: boolean;
  clean: boolean;
}

// Keys a player would try, tapped and held in a fixed rotation. Escape is left out: it quits.
const KEYS = [13, 32, 39, 90, 38, 88, 37, 40, 16, 17, 65, 83, 68, 87, 67, 39, 39, 32, 13];

function audit(dump: string): Pick<DumpStatus, "missingFunctions" | "missingNames" | "syntaxErrors"> {
  const known = new Set([...builtinConstants].map(([name]) => name));
  const code = readCode(dump);
  const scripts = new Set(code.scripts);
  const names = { called: new Set(code.actionFunctions), read: new Set<string>(), assigned: new Set(code.resources) };
  let syntaxErrors = 0;
  for (const block of code.blocks) {
    try {
      collectNames(parse(block.code), names);
    } catch {
      syntaxErrors++;
    }
  }
  return {
    missingFunctions: [...names.called].filter((name) => !scripts.has(name) && !(name in functions)).sort(),
    missingNames: [...names.read]
      .filter((name) => !names.assigned.has(name) && !known.has(name) && !(name in instVars) && !(name in globalVars))
      .sort(),
    syntaxErrors,
  };
}

function smoke(dump: string): Pick<DumpStatus, "unsupported" | "steps" | "error" | "ended"> {
  let steps = 0;
  let unsupported: string[] = [];
  let ended = false;
  try {
    const { pack } = buildPack(dump);
    unsupported = pack.unsupported;
    const game = new Game(pack, { gfx: new NullGfx(), seed: 1, onEnd: () => (ended = true) });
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
    return { unsupported, steps, error: null, ended };
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { unsupported, steps, error: message.split("\n")[0]!.slice(0, 300), ended };
  }
}

function inspect(dump: string): DumpStatus {
  const a = audit(dump);
  const s = smoke(dump);
  return { dump: relative(DECOMPILED, dump), ...a, ...s, clean: !s.error && !s.ended && s.unsupported.length === 0 };
}

async function inspectInChild(dump: string): Promise<DumpStatus> {
  const child = Bun.spawn(["bun", import.meta.path, "--dump", dump], { stdout: "pipe", stderr: "pipe", timeout: DUMP_TIMEOUT_MS });
  const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
  const line = out.split("\n").find((l) => l.startsWith("{"));
  if (code === 0 && line) return JSON.parse(line) as DumpStatus;
  const why = code === 0 ? "no result" : child.signalCode ? `timed out after ${DUMP_TIMEOUT_MS / 1000} s (hung?)` : `crashed: ${err.trim().split("\n").pop()}`;
  return {
    dump: relative(DECOMPILED, dump), missingFunctions: [], missingNames: [], syntaxErrors: 0, unsupported: [],
    steps: 0, error: `the status run ${why}`.slice(0, 300), ended: false, clean: false,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === "--dump") {
    console.log(JSON.stringify(inspect(args[1]!)));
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

  const lines: string[] = [];
  const site = readFileSync(join(ROOT, "site", "games.ts"), "utf8");
  const rows = games.map((g) => {
    const dumps = dumpsOf.get(g.folder)!.map((d) => results.get(d)!);
    const app = existsSync(join(ROOT, "apps", g.folder, "index.html")) && site.includes(`"@cactusquid/${g.folder}"`);
    const test = existsSync(join(ROOT, "apps", g.folder, "game.test.ts"));
    const runs = dumps.every((d) => d.clean);
    return { folder: g.folder, name: g.name, app, test, runs: dumps.length ? runs : null, ported: app && test && runs, dumps };
  });

  lines.push("ported app test  missing  steps  game / dump: first error");
  for (const r of rows) {
    const missing = r.dumps.reduce((n, d) => n + d.missingFunctions.length + d.missingNames.length, 0);
    const steps = r.dumps.reduce((n, d) => n + d.steps, 0);
    const flag = (b: boolean) => (b ? "yes" : " no");
    lines.push(`${flag(r.ported).padStart(6)} ${flag(r.app)} ${flag(r.test).padStart(4)} ${String(missing).padStart(8)} ${String(steps).padStart(6)}  ${r.folder}${r.dumps.length ? "" : "  (no Game Maker dump)"}`);
    for (const d of r.dumps) {
      const state = d.clean ? "clean" : (d.error ?? (d.ended ? "the game ended itself" : "")) + (d.unsupported.length ? ` [pack leaves out ${d.unsupported.join(", ")}]` : "");
      lines.push(`${"".padStart(20)} ${String(d.missingFunctions.length + d.missingNames.length).padStart(4)} ${String(d.steps).padStart(6)}    ${d.dump}: ${state}`);
    }
  }

  const all = rows.flatMap((r) => r.dumps);
  const totals = {
    ported: rows.filter((r) => r.ported).length,
    games: rows.length,
    cleanDumps: all.filter((d) => d.clean).length,
    dumps: all.length,
    steps: all.reduce((n, d) => n + d.steps, 0),
    maxSteps: all.length * SMOKE_STEPS,
    missing: all.reduce((n, d) => n + d.missingFunctions.length + d.missingNames.length, 0),
  };
  const wanted = new Map<string, number>();
  for (const d of all) {
    for (const name of d.missingFunctions) wanted.set(`${name}()`, (wanted.get(`${name}()`) ?? 0) + 1);
    for (const name of d.missingNames) wanted.set(name, (wanted.get(name) ?? 0) + 1);
  }
  const top = [...wanted].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  lines.push("", `Most wanted (dumps that use them): ${top.slice(0, 80).map(([name, n]) => `${name} ${n}`).join(", ")}`);
  lines.push(
    "",
    `PORTED ${totals.ported}/${totals.games}   CLEAN DUMPS ${totals.cleanDumps}/${totals.dumps}   STEPS ${totals.steps}/${totals.maxSteps}   MISSING ${totals.missing}`,
  );

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "status.txt"), lines.join("\n") + "\n");
  writeFileSync(join(outDir, "status.json"), JSON.stringify({ totals, games: rows, wanted: top }, null, 1));
  console.log(lines.join("\n"));
}

await main();
