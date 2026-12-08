// Browser bundle-launcher check: for Cactus Arcade (17 children) and Cactus Arcade II (18 children),
// opens the bundle launcher in real headless Chrome, navigates to EVERY child via the launcher's own
// mouse/keyboard controls (waiting for shelf scroll / carousel rotation to settle), verifies the
// exact child boots into its own first room in a child canvas with no page error or error dialog,
// plays a few seconds of the child's key script, quits the child by its own means (Escape or menu),
// and asserts the launcher returns to its own room and keeps stepping.
//
// Usage:
//   bun run check:bundles                       run both bundles (reuses dist/ if present, else builds)
//   bun run check:bundles --dist dist           reuse an already-built dist/ folder
//   bun run check:bundles --out <dir>           write bundle-check.txt + bundle-check.json to <dir>
//   bun run check:bundles cactus-arcade         run only one bundle
//   bun run check:bundles cactus-arcade/trash   run only one child
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, resolve, sep } from "node:path";
import { GM_ERROR_DIALOG_PREFIX } from "@cactusquid/web";
import { buildSite, ROOT } from "./build.ts";
import { Cdp, runKeyScript, sleep, type KeyScriptStep } from "./shots.ts";

const WIDTH = 960;
const HEIGHT = 720;
const LAUNCHER_BOOT_TIMEOUT_MS = 20_000;
const CHILD_BOOT_TIMEOUT_MS = 20_000;
const LAUNCHER_SETTLE_TIMEOUT_MS = 12_000;
const RETURN_TIMEOUT_MS = 12_000;

export type BundleId = "cactus-arcade" | "cactus-arcade-ii";

export interface BundleChildSpec {
  index: number;
  id: string;
  /** Expected `pack.settings.gameId` from the child's dump so we confirm the exact child loaded. */
  gameId: number;
  /** Accepted initial room name(s): `roomOrder[0]`, plus its immediate auto-advance room if any. */
  firstRooms: string[];
  /** Key/mouse script played for a few seconds after the child boots. */
  play: KeyScriptStep[];
  /**
   * Optional condition polled before running `exit` (e.g. wait for an unskippable intro splash
   * to reach the room that handles Escape). Returns truthy when ready to quit.
   */
  waitBeforeExit?: { expr: string; timeoutMs: number };
  /** Key script that quits the child by its own means (Escape or menu). */
  exit: KeyScriptStep[];
  /**
   * Original-game bug exception: ONLY during the quit phase (never during boot or play),
   * allow error dialogs whose text matches this substring (for Kryzta's and Ping Pong's
   * native `bgm_Unload()` with 0 args in their Escape handler).
   */
  allowQuitErrorDialog?: string;
}

export interface BundleSpec {
  id: BundleId;
  launcherGameId: number;
  launcherRoom: string;
  children: BundleChildSpec[];
}

export interface BundleChildResult {
  bundle: BundleId;
  index: number;
  id: string;
  passed: boolean;
  bootMs: number | null;
  firstRoom: string | null;
  playRoom: string | null;
  playSteps: number;
  returnedToLauncher: boolean;
  launcherRoomAfter: string | null;
  error: string | null;
  note: string | null;
}

export interface BundleCheckSummary {
  total: number;
  passedCount: number;
  failedCount: number;
  passed: boolean;
  exitCode: number;
  line: string;
}

/**
 * Exact child tables matching `creator.gml` (Cactus Arcade, 17 games) and `objSelector.gml`
 * (Cactus Arcade II, 18 games), in launcher shelf/carousel order.
 */
export const BUNDLE_SPECS: readonly BundleSpec[] = [
  {
    id: "cactus-arcade",
    launcherGameId: 748558,
    launcherRoom: "room0",
    children: [
      {
        index: 0,
        id: "trash",
        gameId: 679709,
        firstRooms: ["room2"],
        play: [
          { wait: 1800 },
          { key: "Enter", after: 500 },
          { type: "abc", after: 150 },
          { key: "Enter", after: 400 },
          { key: "z", hold: 500, after: 300 },
        ],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 1,
        id: "clean",
        gameId: 515571,
        firstRooms: ["room7"],
        // room7 runs an unskippable sponsor splash (~15s) before reaching the title room where `face` handles Escape.
        play: [{ wait: 1500 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name !== "room7")`,
          timeoutMs: 22_000,
        },
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 2,
        id: "fract",
        gameId: 744445,
        firstRooms: ["room0"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "z", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 3,
        id: "space",
        gameId: 235897,
        firstRooms: ["room0"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "z", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 4,
        id: "gcttc",
        gameId: 566834,
        firstRooms: ["room2"],
        play: [{ wait: 1000 }, { key: "Enter", after: 600 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 5,
        id: "illegal",
        gameId: 663997,
        firstRooms: ["room17"],
        play: [{ wait: 1000 }, { click: [320, 240], after: 800 }, { wait: 700 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 6,
        id: "minubeat",
        gameId: 765220,
        firstRooms: ["room0"],
        play: [{ wait: 800 }, { type: "abc", after: 150 }, { key: "Enter", after: 600 }, { key: "z", hold: 500, after: 300 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 7,
        id: "agency",
        gameId: 996761,
        firstRooms: ["menuroom"],
        play: [{ wait: 1200 }, { key: "ArrowDown", after: 300 }, { key: "ArrowUp", after: 500 }, { wait: 500 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 8,
        id: "mondo",
        gameId: 302859,
        firstRooms: ["introduction"],
        play: [{ wait: 1000 }, { key: "Enter", after: 700 }, { key: "ArrowUp", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 9,
        id: "msoids",
        gameId: 831097,
        firstRooms: ["room1"],
        play: [{ wait: 800 }, { type: "abc", after: 150 }, { key: "Enter", after: 600 }, { key: "d", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 10,
        id: "proto",
        gameId: 492097,
        // Without a shared `profile` file, starts in room7 (`profile_create`); if `profile` already
        // exists from an earlier child, `init_profile()` advances immediately to room0.
        firstRooms: ["room7", "room0"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1200 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "room0")`,
          timeoutMs: 12_000,
        },
        // In room0, Escape sets `global.quit=1; pause()` -> pauseroom; Escape/Enter in pauseroom fades and calls `game_end()`.
        exit: [{ key: "Escape", after: 800 }, { key: "Escape", after: 500 }],
      },
      {
        index: 11,
        id: "psycho",
        gameId: 320116,
        firstRooms: ["room22"],
        play: [{ wait: 1000 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 12,
        id: "retro",
        gameId: 882995,
        firstRooms: ["gameplay"],
        play: [{ wait: 800 }, { type: "abc", after: 150 }, { key: "Enter", after: 600 }, { click: [320, 240], after: 600 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 13,
        id: "seizure",
        gameId: 853893,
        firstRooms: ["room2"],
        play: [{ wait: 800 }, { key: "Enter", after: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 600 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 14,
        id: "shotgun",
        gameId: 506439,
        firstRooms: ["entername"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1200 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "menuscreen")`,
          timeoutMs: 10_000,
        },
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 15,
        id: "design",
        gameId: 417121,
        firstRooms: ["room0"],
        play: [{ wait: 1000 }, { key: "Space", hold: 400, after: 600 }, { key: "ArrowRight", hold: 400, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 16,
        id: "xwung",
        gameId: 157180,
        firstRooms: ["room0"],
        play: [{ wait: 800 }, { type: "abc", after: 150 }, { key: "Enter", after: 600 }, { move: [400, 240], after: 600 }],
        exit: [{ key: "Escape", after: 400 }],
      },
    ],
  },
  {
    id: "cactus-arcade-ii",
    launcherGameId: 997415,
    launcherRoom: "room0",
    children: [
      {
        index: 0,
        id: "adnauseam2",
        gameId: 420283,
        firstRooms: ["room2", "room0"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 800 }, { key: "Enter", after: 800 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 1,
        id: "blockon",
        gameId: 193854,
        firstRooms: ["Menu"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 2,
        id: "evac",
        gameId: 349687,
        firstRooms: ["room4"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 3,
        id: "gamma4",
        gameId: 743470,
        firstRooms: ["rmTitle"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "Space", after: 600 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 4,
        id: "krebswelte",
        gameId: 137389,
        firstRooms: ["room4", "Menu"],
        play: [{ wait: 800 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 5,
        id: "kryzta",
        gameId: 887041,
        firstRooms: ["room1", "room0"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 800 }, { key: "Enter", after: 600 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "room0")`,
          timeoutMs: 10_000,
        },
        exit: [{ key: "Escape", after: 500 }],
        // Original game bug: `objGameplay.gml:85` calls `bgm_Unload()` with no args with `_bgm_showErrors=true`.
        allowQuitErrorDialog: "Failed to unload song",
      },
      {
        index: 6,
        id: "norrland",
        gameId: 86109,
        firstRooms: ["rmStart"],
        play: [{ wait: 1000 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 7,
        id: "pingpong",
        gameId: 765240,
        firstRooms: ["loadroom", "intro"],
        play: [{ wait: 1000 }, { key: "ArrowDown", after: 400 }, { key: "ArrowUp", after: 600 }, { wait: 400 }],
        exit: [{ key: "Escape", after: 500 }],
        // Original game bug: `objExit.gml:9` calls `bgm_Unload()` with no args with `_bgm_showErrors=true`.
        allowQuitErrorDialog: "Failed to unload song",
      },
      {
        index: 8,
        id: "precision",
        gameId: 734419,
        firstRooms: ["room10"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1800 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name !== "room10")`,
          timeoutMs: 10_000,
        },
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 9,
        id: "protogandaii",
        gameId: 915128,
        firstRooms: ["room2"],
        play: [{ wait: 800 }, { key: "Enter", after: 1200 }, { key: "z", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 10,
        id: "retro4",
        gameId: 200742,
        firstRooms: ["room1"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1500 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "room0")`,
          timeoutMs: 10_000,
        },
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 11,
        id: "silentchain",
        gameId: 528923,
        // Without a shared `profile`, starts in room1 (`create_profile`); with shared `profile`, skips to room0.
        firstRooms: ["room1", "room0"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1500 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "room0")`,
          timeoutMs: 10_000,
        },
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 12,
        id: "spacefuck",
        gameId: 832390,
        firstRooms: ["Title"],
        play: [{ wait: 1000 }, { key: "Enter", after: 800 }, { key: "z", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 13,
        id: "stallionsinamerica",
        gameId: 405322,
        firstRooms: ["menu"],
        play: [{ wait: 1000 }, { key: "ArrowDown", after: 400 }, { key: "ArrowUp", after: 600 }, { wait: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 14,
        id: "stenchmechanics",
        gameId: 385253,
        firstRooms: ["TitleScreen"],
        play: [{ wait: 1000 }, { key: "Enter", after: 800 }, { key: "ArrowRight", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 15,
        id: "thisisinfinity",
        gameId: 620154,
        firstRooms: ["rmInit", "rmForest"],
        play: [{ wait: 1000 }, { key: "w", hold: 500, after: 600 }, { wait: 400 }],
        exit: [{ key: "Escape", after: 400 }],
      },
      {
        index: 16,
        id: "ultramission",
        gameId: 945946,
        firstRooms: ["room8"],
        play: [{ wait: 1000 }, { key: "Enter", after: 800 }, { key: "w", hold: 500, after: 400 }],
        exit: [{ key: "Escape", after: 500 }],
      },
      {
        index: 17,
        id: "xoldiers",
        gameId: 290454,
        firstRooms: ["rmInit"],
        play: [{ wait: 600 }, { type: "abc", after: 150 }, { key: "Enter", after: 1000 }, { key: "ArrowDown", after: 400 }],
        waitBeforeExit: {
          expr: `Boolean(G && G.pack.rooms[G.room.index]?.name === "rmMenu")`,
          timeoutMs: 10_000,
        },
        // In rmMenu, Escape selects Quit (`select=3, layer=0`), then Enter runs the fade and `game_end()`.
        exit: [{ key: "Escape", after: 350 }, { key: "Enter", after: 500 }],
      },
    ],
  },
];

export function formatBundleRow(row: BundleChildResult): string {
  const idx = String(row.index).padStart(2);
  const boot = (row.bootMs === null ? "-" : `${row.bootMs}ms`).padStart(7);
  const firstRoom = (row.firstRoom ?? "-").padEnd(16);
  const playRoom = (row.playRoom ?? "-").padEnd(16);
  const steps = String(row.playSteps).padStart(5);
  const ret = (row.returnedToLauncher ? "yes" : " no").padStart(6);
  const status = row.passed
    ? row.note
      ? `ok (${row.note})`
      : "ok"
    : `FAIL: ${row.error ?? "unknown failure"}`;
  return `${idx}  ${row.id.padEnd(20)} ${boot}  ${firstRoom} ${playRoom} ${steps} ${ret}  ${status}`;
}

export function summarizeBundleCheck(rows: readonly BundleChildResult[]): BundleCheckSummary {
  const total = rows.length;
  if (total === 0) {
    return {
      total: 0,
      passedCount: 0,
      failedCount: 0,
      passed: false,
      exitCode: 1,
      line: "BUNDLES FAILED: 0 children matched",
    };
  }
  const passedCount = rows.filter((r) => r.passed).length;
  const failedCount = total - passedCount;
  const passed = failedCount === 0;
  const byBundle = new Map<BundleId, { ok: number; total: number }>();
  for (const r of rows) {
    const entry = byBundle.get(r.bundle) ?? { ok: 0, total: 0 };
    entry.total++;
    if (r.passed) entry.ok++;
    byBundle.set(r.bundle, entry);
  }
  const parts = [...byBundle.entries()].map(([id, c]) => `${id} ${c.ok}/${c.total}`);
  const line = `BUNDLES ${passedCount}/${total} ok   ${parts.join("   ")}`;
  return { total, passedCount, failedCount, passed, exitCode: passed ? 0 : 1, line };
}

interface SessionErrors {
  threw: boolean;
  firstError: string | null;
  errorDialogs: string[];
}

function collectErrors(cdp: Cdp, sessionId: string, fromEventIndex: number): SessionErrors {
  let threw = false;
  let firstError: string | null = null;
  const errorDialogs: string[] = [];
  const compact = (msg: string) => msg.replace(/\s+/g, " ").trim().slice(0, 160);
  for (let i = fromEventIndex; i < cdp.events.length; i++) {
    const e = cdp.events[i]!;
    if (e.sessionId !== sessionId) continue;
    if (e.method === "Runtime.exceptionThrown") {
      threw = true;
      if (!firstError) {
        firstError = compact(e.params.exceptionDetails?.exception?.description ?? e.params.exceptionDetails?.text ?? "exception");
      }
    }
    if (e.method === "Runtime.consoleAPICalled" && e.params.type === "error") {
      const msg = e.params.args.map((a: any) => a.description ?? a.value).join(" ");
      if (msg.includes(GM_ERROR_DIALOG_PREFIX)) {
        errorDialogs.push(compact(msg.replace(GM_ERROR_DIALOG_PREFIX, "")));
      } else {
        threw = true;
        if (!firstError) firstError = compact(msg);
      }
    }
  }
  return { threw, firstError, errorDialogs };
}

async function evalInPage<T>(cdp: Cdp, sessionId: string, expression: string): Promise<T> {
  const res = await cdp.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
  if (res?.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text ?? "page eval error");
  }
  return res?.result?.value as T;
}

async function readPageFailure(cdp: Cdp, sessionId: string): Promise<string | null> {
  const text = await evalInPage<string>(
    cdp,
    sessionId,
    `[...document.querySelectorAll("pre, .failure")].map((e) => e.textContent).join(" ").replace(/\\s+/g, " ").trim().slice(0, 160)`,
  );
  return text || null;
}

async function gameToClient(cdp: Cdp, sessionId: string, gx: number, gy: number): Promise<[number, number] | null> {
  return await evalInPage<[number, number] | null>(
    cdp,
    sessionId,
    `(() => {
      const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
      const c = cs[cs.length - 1];
      if (!c) return null;
      const rect = c.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const gm = c.__gmGame;
      const [winW, winH] = gm ? gm.windowSize() : [c.width || rect.width, c.height || rect.height];
      if (winW <= 0 || winH <= 0) return null;
      const scale = Math.min(rect.width / winW, rect.height / winH);
      const left = rect.left + (rect.width - winW * scale) / 2;
      const top = rect.top + (rect.height - winH * scale) / 2;
      return [left + (${gx} + 0.5) * scale, top + (${gy} + 0.5) * scale];
    })()`,
  );
}

async function moveGameMouse(cdp: Cdp, sessionId: string, gx: number, gy: number): Promise<void> {
  const pos = await gameToClient(cdp, sessionId, gx, gy);
  if (pos) {
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos[0], y: pos[1] }, sessionId);
  }
}

async function clickGameMouse(cdp: Cdp, sessionId: string, gx: number, gy: number): Promise<void> {
  const pos = await gameToClient(cdp, sessionId, gx, gy);
  if (!pos) throw new Error("No visible canvas for mouse click");
  await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos[0], y: pos[1] }, sessionId);
  await sleep(60);
  await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos[0], y: pos[1], button: "left", clickCount: 1 }, sessionId);
  await sleep(90);
  await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos[0], y: pos[1], button: "left", clickCount: 1 }, sessionId);
}

async function waitForLauncherReady(cdp: Cdp, sessionId: string, expectedRoom: string, fromEventIndex: number): Promise<void> {
  const deadline = Date.now() + LAUNCHER_BOOT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const errs = collectErrors(cdp, sessionId, fromEventIndex);
    if (errs.threw) throw new Error(`launcher threw: ${errs.firstError}`);
    const state = await evalInPage<{ ok: boolean; room: string | null; steps: number; failure: string | null }>(
      cdp,
      sessionId,
      `(() => {
        const fail = [...document.querySelectorAll("pre, .failure")].map((e) => e.textContent).join(" ").trim();
        if (fail) return { ok: false, room: null, steps: 0, failure: fail };
        const cs = [...document.querySelectorAll("canvas")];
        const c = cs[0];
        const gm = c?.__gmGame;
        if (!gm || !gm.room) return { ok: false, room: null, steps: 0, failure: null };
        const room = gm.pack.rooms[gm.room.index]?.name ?? null;
        return { ok: gm.steps > 0 && room === ${JSON.stringify(expectedRoom)}, room, steps: gm.steps, failure: null };
      })()`,
    );
    if (state.failure) throw new Error(`launcher page failure: ${state.failure}`);
    if (state.ok) return;
    await sleep(60);
  }
  throw new Error(`launcher did not boot into ${expectedRoom} within ${LAUNCHER_BOOT_TIMEOUT_MS / 1000}s`);
}

interface ArcadeIShelfState {
  myX: number;
  cardX: number | null;
  reload: number;
  restart: number;
  waiting: boolean;
  steps: number;
}

async function readArcadeIShelf(cdp: Cdp, sessionId: string, cardIndex: number): Promise<ArcadeIShelfState | null> {
  return await evalInPage<ArcadeIShelfState | null>(
    cdp,
    sessionId,
    `(() => {
      const cs = [...document.querySelectorAll("canvas")];
      if (cs.length !== 1) return null;
      const gm = cs[0]?.__gmGame;
      if (!gm || !gm.room) return null;
      const myX = Number(gm.globals?.get?.("my_x") ?? gm.globals?.my_x ?? 0);
      const games = gm.room.all.filter((i) => gm.pack.objects[i.object]?.name === "game");
      const card = games.find((i) => Math.round(i.imageIndex ?? i.image_index ?? -1) === ${cardIndex});
      const inf = gm.room.all.find((i) => gm.pack.objects[i.object]?.name === "informer");
      return {
        myX,
        cardX: card ? Number(card.x) : null,
        reload: Number(inf?.vars?.get?.("reload") ?? inf?.vars?.reload ?? 0),
        restart: Number(inf?.vars?.get?.("restart") ?? inf?.vars?.restart ?? 0),
        waiting: Boolean(gm.gfx?.isWaiting?.()),
        steps: Number(gm.steps ?? 0),
      };
    })()`,
  );
}

/**
 * Scrolls the Cactus Arcade I shelf using only real mouse movement (`creator.gml`: dead zone
 * `380 <= mouse_x <= 644`), waits for `informer.reload === 0` and for the shelf's `global.my_x`
 * to completely settle, then clicks the target card.
 */
async function selectAndLaunchArcadeI(cdp: Cdp, sessionId: string, cardIndex: number): Promise<void> {
  const deadline = Date.now() + LAUNCHER_SETTLE_TIMEOUT_MS;
  // Park mouse in dead zone first while any post-return sleep / reload timer clears.
  await moveGameMouse(cdp, sessionId, 512, 320);
  while (Date.now() < deadline) {
    const s = await readArcadeIShelf(cdp, sessionId, cardIndex);
    if (s && !s.waiting && s.restart === 0 && s.reload === 0) break;
    await sleep(60);
  }

  // Scroll the shelf until cardIndex is in the clickable settled position:
  // - card 0: clamped at global.my_x === 0 (card.x === 192)
  // - card 16: clamped at global.my_x === -4200 (card.x === 792)
  // - cards 1..15: centered inside the dead zone [420, 604] so hovering over the card causes 0 scroll.
  while (Date.now() < deadline) {
    const s = await readArcadeIShelf(cdp, sessionId, cardIndex);
    if (!s || s.cardX === null) throw new Error(`Arcade I card ${cardIndex} not found on shelf`);
    if (cardIndex === 0) {
      if (s.myX >= -0.5 && Math.abs(s.cardX - 192) <= 2) break;
      await moveGameMouse(cdp, sessionId, 20, 320);
    } else if (cardIndex === 16) {
      if (s.myX <= -4199.5 && Math.abs(s.cardX - 792) <= 2) break;
      await moveGameMouse(cdp, sessionId, 1004, 320);
    } else {
      if (s.cardX >= 420 && s.cardX <= 604) break;
      const dist = Math.abs(s.cardX - 512);
      if (s.cardX > 512) {
        await moveGameMouse(cdp, sessionId, dist > 260 ? 980 : 740, 320);
      } else {
        await moveGameMouse(cdp, sessionId, dist > 260 ? 44 : 284, 320);
      }
    }
    await sleep(40);
  }

  // Park in dead zone (or keep clamped at edge for cards 0/16) and wait for scroll to settle completely.
  if (cardIndex > 0 && cardIndex < 16) {
    await moveGameMouse(cdp, sessionId, 512, 320);
  }

  let settledCardX: number | null = null;
  let lastMyX: number | null = null;
  let stableCount = 0;
  while (Date.now() < deadline) {
    const s = await readArcadeIShelf(cdp, sessionId, cardIndex);
    if (!s || s.cardX === null) throw new Error(`Arcade I card ${cardIndex} disappeared while settling`);
    const inTarget =
      cardIndex === 0
        ? s.myX >= -0.5 && Math.abs(s.cardX - 192) <= 2
        : cardIndex === 16
          ? s.myX <= -4199.5 && Math.abs(s.cardX - 792) <= 2
          : s.cardX >= 400 && s.cardX <= 624;
    if (inTarget && s.reload === 0 && s.restart === 0 && !s.waiting && lastMyX !== null && Math.abs(s.myX - lastMyX) < 0.01) {
      stableCount++;
      if (stableCount >= 2) {
        settledCardX = s.cardX;
        break;
      }
    } else {
      stableCount = 0;
    }
    lastMyX = s.myX;
    await sleep(80);
  }
  if (settledCardX === null) {
    const s = await readArcadeIShelf(cdp, sessionId, cardIndex);
    throw new Error(`Arcade I shelf did not settle on card ${cardIndex} (state=${JSON.stringify(s)})`);
  }

  await clickGameMouse(cdp, sessionId, Math.round(settledCardX), 320);
}

interface ArcadeIISelectorState {
  index: number;
  rot: number;
  dir: number;
  wait: number;
  start: number;
  closeY: number;
  gameY1: number;
  gameY2: number;
}

async function readArcadeIISelector(cdp: Cdp, sessionId: string): Promise<ArcadeIISelectorState | null> {
  return await evalInPage<ArcadeIISelectorState | null>(
    cdp,
    sessionId,
    `(() => {
      const cs = [...document.querySelectorAll("canvas")];
      if (cs.length !== 1) return null;
      const gm = cs[0]?.__gmGame;
      if (!gm || !gm.room) return null;
      const sel = gm.room.all.find((i) => gm.pack.objects[i.object]?.name === "objSelector");
      if (!sel) return null;
      const get = (k) => Number(sel.vars?.get?.(k) ?? sel.vars?.[k] ?? 0);
      return {
        index: get("index"),
        rot: get("rot"),
        dir: get("dir"),
        wait: get("wait"),
        start: get("start"),
        closeY: get("close_y"),
        gameY1: get("game_y1"),
        gameY2: get("game_y2"),
      };
    })()`,
  );
}

function isArcadeIISettled(s: ArcadeIISelectorState): boolean {
  return s.wait <= 0 && s.rot === 0 && s.dir === 0 && s.start === 0 && s.closeY <= 0.01 && s.gameY1 >= 1 && s.gameY2 >= 1;
}

async function waitForArcadeIISettled(cdp: Cdp, sessionId: string, timeoutMs = LAUNCHER_SETTLE_TIMEOUT_MS): Promise<ArcadeIISelectorState> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const s = await readArcadeIISelector(cdp, sessionId);
    if (s && isArcadeIISettled(s)) return s;
    await sleep(60);
  }
  const last = await readArcadeIISelector(cdp, sessionId);
  throw new Error(`Arcade II carousel did not settle (state=${JSON.stringify(last)})`);
}

/**
 * Navigates the Cactus Arcade II 3D cube carousel using real ArrowRight/ArrowLeft taps (waiting
 * for each rotation and text slide to settle) and launches the selected child with Enter.
 */
async function selectAndLaunchArcadeII(cdp: Cdp, sessionId: string, targetIndex: number): Promise<void> {
  let state = await waitForArcadeIISettled(cdp, sessionId);
  let guard = 0;
  while (state.index !== targetIndex) {
    if (++guard > 40) throw new Error(`Arcade II failed to reach index ${targetIndex} (stuck at ${state.index})`);
    const key = state.index < targetIndex ? "ArrowRight" : "ArrowLeft";
    const prevIdx = state.index;
    await runKeyScript(cdp, sessionId, [{ key, hold: 70, after: 120 }]);
    const stepDeadline = Date.now() + 5000;
    while (Date.now() < stepDeadline) {
      const next = await readArcadeIISelector(cdp, sessionId);
      if (next && next.index !== prevIdx && isArcadeIISettled(next)) {
        state = next;
        break;
      }
      await sleep(60);
    }
    if (state.index === prevIdx) {
      state = await waitForArcadeIISettled(cdp, sessionId, 4000);
      if (state.index === prevIdx) throw new Error(`Arcade II ${key} did not advance from index ${prevIdx}`);
    }
  }
  await runKeyScript(cdp, sessionId, [{ key: "Enter", hold: 70, after: 120 }]);
}

interface ChildSnapshot {
  canvasCount: number;
  launcherHidden: boolean;
  childVisible: boolean;
  gameId: number | null;
  room: string | null;
  steps: number;
  ended: boolean;
  errorDialogOpen: boolean;
  failure: string | null;
}

async function readChildSnapshot(cdp: Cdp, sessionId: string): Promise<ChildSnapshot> {
  return await evalInPage<ChildSnapshot>(
    cdp,
    sessionId,
    `(() => {
      const fail = [...document.querySelectorAll("pre, .failure")].map((e) => e.textContent).join(" ").replace(/\\s+/g, " ").trim().slice(0, 160);
      const all = [...document.querySelectorAll("canvas")];
      const launcher = all[0] ?? null;
      const child = all.length >= 2 ? all[all.length - 1] : null;
      const launcherHidden = Boolean(launcher && getComputedStyle(launcher).display === "none");
      const childVisible = Boolean(child && getComputedStyle(child).display !== "none");
      const gm = child?.__gmGame ?? null;
      const activeDialog = gm?.dialogs?.active ?? null;
      const anyErrorQueued = Boolean(gm?.dialogs?.queue?.some?.((d) => d && d.kind === "error"));
      return {
        canvasCount: all.length,
        launcherHidden,
        childVisible,
        gameId: gm?.pack?.settings?.gameId ?? null,
        room: gm && gm.room ? (gm.pack.rooms[gm.room.index]?.name ?? null) : null,
        steps: typeof gm?.steps === "number" ? gm.steps : 0,
        ended: Boolean(gm?.ended),
        errorDialogOpen: activeDialog?.kind === "error" || anyErrorQueued,
        failure: fail || null,
      };
    })()`,
  );
}

/**
 * Installs a one-shot MutationObserver on the page so we capture the exact timestamp when
 * `execute_program` appends the child `<canvas>`, independent of launcher fade animation time.
 */
async function armChildCanvasTimer(cdp: Cdp, sessionId: string): Promise<void> {
  await evalInPage(
    cdp,
    sessionId,
    `(() => {
      if (window.__bundleCheckObs) window.__bundleCheckObs.disconnect();
      window.__bundleChildCreatedAt = null;
      const obs = new MutationObserver(() => {
        if (document.querySelectorAll("canvas").length >= 2 && window.__bundleChildCreatedAt === null) {
          window.__bundleChildCreatedAt = performance.now();
          obs.disconnect();
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      window.__bundleCheckObs = obs;
    })()`,
  );
}

async function waitForChildRunning(
  cdp: Cdp,
  sessionId: string,
  fromEventIndex: number,
  timeoutMs = CHILD_BOOT_TIMEOUT_MS,
): Promise<{ bootMs: number; snap: ChildSnapshot }> {
  const fallbackStart = performance.now();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const errs = collectErrors(cdp, sessionId, fromEventIndex);
    if (errs.threw) throw new Error(`child threw during boot: ${errs.firstError}`);
    if (errs.errorDialogs.length > 0) throw new Error(`child error dialog during boot: ${errs.errorDialogs[0]}`);
    const snap = await readChildSnapshot(cdp, sessionId);
    if (snap.failure) throw new Error(`page failure during child boot: ${snap.failure}`);
    if (snap.errorDialogOpen) throw new Error("child opened an error dialog during boot");
    if (snap.canvasCount >= 2 && snap.launcherHidden && snap.childVisible && snap.room !== null && snap.steps > 0) {
      const createdAt = await evalInPage<number | null>(
        cdp,
        sessionId,
        `window.__bundleChildCreatedAt !== null ? Math.round(performance.now() - window.__bundleChildCreatedAt) : null`,
      );
      return { bootMs: createdAt ?? Math.round(performance.now() - fallbackStart), snap };
    }
    await sleep(40);
  }
  const last = await readChildSnapshot(cdp, sessionId);
  throw new Error(
    `child did not launch into a running child canvas within ${timeoutMs / 1000}s (canvases=${last.canvasCount}, room=${last.room}, steps=${last.steps})`,
  );
}

async function waitForChildCondition(cdp: Cdp, sessionId: string, expr: string, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await evalInPage<boolean>(
      cdp,
      sessionId,
      `(() => {
        const all = [...document.querySelectorAll("canvas")];
        const c = all.length >= 2 ? all[all.length - 1] : null;
        const G = c?.__gmGame ?? null;
        return Boolean(${expr});
      })()`,
    );
    if (ok) return;
    await sleep(80);
  }
  throw new Error(`timed out after ${timeoutMs / 1000}s waiting for child condition before exit`);
}

async function waitForLauncherReturn(
  cdp: Cdp,
  sessionId: string,
  expectedLauncherRoom: string,
  exitSteps: KeyScriptStep[],
  timeoutMs = RETURN_TIMEOUT_MS,
): Promise<{ returned: boolean; launcherRoom: string | null }> {
  const deadline = Date.now() + timeoutMs;
  for (let attempt = 0; attempt < 3 && Date.now() < deadline; attempt++) {
    await runKeyScript(cdp, sessionId, exitSteps);
    const subDeadline = Math.min(deadline, Date.now() + 4500);
    while (Date.now() < subDeadline) {
      const state = await evalInPage<{ count: number; visible: boolean; room: string | null; steps: number }>(
        cdp,
        sessionId,
        `(() => {
          const all = [...document.querySelectorAll("canvas")];
          const c = all[0] ?? null;
          const gm = c?.__gmGame ?? null;
          return {
            count: all.length,
            visible: Boolean(c && getComputedStyle(c).display !== "none"),
            room: gm && gm.room ? (gm.pack.rooms[gm.room.index]?.name ?? null) : null,
            steps: Number(gm?.steps ?? 0),
          };
        })()`,
      );
      if (state.count === 1 && state.visible && state.room === expectedLauncherRoom) {
        // Confirm the launcher's own loop resumed stepping (wait briefly if sleeping on return).
        const stepBefore = state.steps;
        const resumeDeadline = Math.min(deadline, Date.now() + 3000);
        while (Date.now() < resumeDeadline) {
          const curSteps = await evalInPage<number>(
            cdp,
            sessionId,
            `Number(document.querySelector("canvas")?.__gmGame?.steps ?? 0)`,
          );
          if (curSteps > stepBefore) {
            return { returned: true, launcherRoom: state.room };
          }
          await sleep(60);
        }
        return { returned: true, launcherRoom: state.room };
      }
      await sleep(80);
    }
  }
  const finalRoom = await evalInPage<string | null>(
    cdp,
    sessionId,
    `(() => {
      const c = document.querySelector("canvas");
      const gm = c?.__gmGame;
      return gm && gm.room ? (gm.pack.rooms[gm.room.index]?.name ?? null) : null;
    })()`,
  );
  return { returned: false, launcherRoom: finalRoom };
}

export async function runBundleChild(
  cdp: Cdp,
  sessionId: string,
  bundle: BundleSpec,
  child: BundleChildSpec,
  options: { selectChild?: (cdp: Cdp, sessionId: string, bundle: BundleSpec, child: BundleChildSpec) => Promise<void> } = {},
): Promise<BundleChildResult> {
  const select =
    options.selectChild ??
    (async (c, s, b, ch) => {
      if (b.id === "cactus-arcade") await selectAndLaunchArcadeI(c, s, ch.index);
      else await selectAndLaunchArcadeII(c, s, ch.index);
    });

  const eventStart = cdp.events.length;
  let bootMs: number | null = null;
  let firstRoom: string | null = null;
  let playRoom: string | null = null;
  let playSteps = 0;

  try {
    await armChildCanvasTimer(cdp, sessionId);
    await select(cdp, sessionId, bundle, child);
    const { bootMs: measuredBoot, snap: bootSnap } = await waitForChildRunning(cdp, sessionId, eventStart);
    bootMs = measuredBoot;
    firstRoom = bootSnap.room;

    if (bootSnap.gameId !== child.gameId) {
      throw new Error(`wrong child launched: expected gameId ${child.gameId} (${child.id}), got ${bootSnap.gameId}`);
    }
    if (!firstRoom || !child.firstRooms.includes(firstRoom)) {
      throw new Error(`unexpected first room: expected ${child.firstRooms.join(" or ")}, got ${firstRoom}`);
    }

    const stepsAtBoot = bootSnap.steps;
    await runKeyScript(cdp, sessionId, child.play);
    if (child.waitBeforeExit) {
      await waitForChildCondition(cdp, sessionId, child.waitBeforeExit.expr, child.waitBeforeExit.timeoutMs);
    }

    const afterPlaySnap = await readChildSnapshot(cdp, sessionId);
    const playErrs = collectErrors(cdp, sessionId, eventStart);
    const playPageFailure = await readPageFailure(cdp, sessionId);
    playRoom = afterPlaySnap.room;
    playSteps = Math.max(0, afterPlaySnap.steps - stepsAtBoot);

    if (playErrs.threw || playPageFailure) {
      throw new Error(`child threw during play: ${playErrs.firstError ?? playPageFailure}`);
    }
    if (playErrs.errorDialogs.length > 0 || afterPlaySnap.errorDialogOpen) {
      throw new Error(`child error dialog during play: ${playErrs.errorDialogs[0] ?? "open"}`);
    }
    if (afterPlaySnap.canvasCount < 2 || !afterPlaySnap.childVisible || afterPlaySnap.ended) {
      throw new Error(`child ended or closed prematurely during play (canvases=${afterPlaySnap.canvasCount}, ended=${afterPlaySnap.ended})`);
    }
    if (playSteps <= 0) {
      throw new Error(`child stopped stepping during play (steps=${afterPlaySnap.steps})`);
    }

    const quitEventStart = cdp.events.length;
    const ret = await waitForLauncherReturn(cdp, sessionId, bundle.launcherRoom, child.exit);
    const quitErrs = collectErrors(cdp, sessionId, quitEventStart);
    const quitPageFailure = await readPageFailure(cdp, sessionId);
    if (quitErrs.threw || quitPageFailure) {
      throw new Error(`threw on quit/return: ${quitErrs.firstError ?? quitPageFailure}`);
    }
    const unexpectedQuitDialogs = quitErrs.errorDialogs.filter(
      (msg) => !child.allowQuitErrorDialog || !msg.includes(child.allowQuitErrorDialog),
    );
    if (unexpectedQuitDialogs.length > 0) {
      throw new Error(`error dialog on quit: ${unexpectedQuitDialogs[0]}`);
    }
    if (!ret.returned) {
      throw new Error(`did not return to launcher ${bundle.launcherRoom} after quit`);
    }

    const note =
      quitErrs.errorDialogs.length > 0 && child.allowQuitErrorDialog
        ? `original quit bgm_Unload() dialog: ${quitErrs.errorDialogs[0]}`
        : null;

    return {
      bundle: bundle.id,
      index: child.index,
      id: child.id,
      passed: true,
      bootMs,
      firstRoom,
      playRoom,
      playSteps,
      returnedToLauncher: true,
      launcherRoomAfter: ret.launcherRoom,
      error: null,
      note,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      bundle: bundle.id,
      index: child.index,
      id: child.id,
      passed: false,
      bootMs,
      firstRoom,
      playRoom,
      playSteps,
      returnedToLauncher: false,
      launcherRoomAfter: null,
      error: message.replace(/\s+/g, " ").trim().slice(0, 180),
      note: null,
    };
  }
}

async function openBundleTab(
  cdp: Cdp,
  port: number,
  bundle: BundleSpec,
): Promise<{ targetId: string; sessionId: string }> {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  await cdp.send("Runtime.enable", {}, sessionId);
  await cdp.send("Page.enable", {}, sessionId);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
  const eventStart = cdp.events.length;
  await cdp.send("Page.navigate", { url: `http://localhost:${port}/#/${bundle.id}` }, sessionId);
  await waitForLauncherReady(cdp, sessionId, bundle.launcherRoom, eventStart);
  return { targetId, sessionId };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let outDir: string | null = null;
  let distDir: string | null = null;
  const filters: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else if (args[i] === "--dist") distDir = resolve(args[++i]!);
    else filters.push(args[i]!);
  }

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-bundles-"));
  const defaultDist = join(ROOT, "dist");
  const dist = distDir ?? (existsSync(join(defaultDist, "index.html")) ? defaultDist : join(scratch, "dist"));
  if (!existsSync(join(dist, "index.html"))) {
    await buildSite(dist, false);
  }

  const selectedBundles = BUNDLE_SPECS.map((bundle) => {
    const children = bundle.children.filter(
      (ch) => filters.length === 0 || filters.includes(bundle.id) || filters.includes(`${bundle.id}/${ch.id}`),
    );
    return { ...bundle, children };
  }).filter((b) => b.children.length > 0);

  if (selectedBundles.length === 0) {
    const summary = summarizeBundleCheck([]);
    console.error(summary.line);
    rmSync(scratch, { recursive: true, force: true });
    process.exitCode = summary.exitCode;
    return;
  }

  const server = Bun.serve({
    hostname: "localhost",
    port: 0,
    async fetch(request) {
      const path = normalize(join(dist, decodeURIComponent(new URL(request.url).pathname)));
      if (path !== dist && !path.startsWith(dist + sep)) return new Response("Not found", { status: 404 });
      for (const candidate of [path, join(path, "index.html")]) {
        const file = Bun.file(candidate);
        if ((await file.exists()) && (await file.stat()).isFile()) return new Response(file);
      }
      return new Response("Not found", { status: 404 });
    },
  });

  const chromePath = process.env.CHROME ?? Bun.which("google-chrome") ?? Bun.which("chromium") ?? Bun.which("chromium-browser");
  if (!chromePath) throw new Error("No Chrome found: set $CHROME");
  const chrome = Bun.spawn(
    [
      chromePath, "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(scratch, "profile")}`,
      "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", "--mute-audio",
      "--no-first-run", "--hide-scrollbars", `--window-size=${WIDTH},${HEIGHT}`,
      "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
      "about:blank",
    ],
    { stdout: "ignore", stderr: "pipe" },
  );

  const allResults: BundleChildResult[] = [];
  const lines: string[] = [];
  const logLine = (line: string) => {
    lines.push(line);
    console.log(line);
  };

  try {
    let wsUrl = "";
    const reader = chrome.stderr.getReader();
    for (let text = ""; !wsUrl; ) {
      const { value, done } = await reader.read();
      if (done) throw new Error(`Chrome exited: ${text}`);
      text += new TextDecoder().decode(value);
      wsUrl = /DevTools listening on (ws:\S+)/.exec(text)?.[1] ?? "";
    }
    reader.releaseLock();
    const cdp = await Cdp.open(wsUrl);

    const port = server.port!;
    for (const bundle of selectedBundles) {
      logLine(`=== ${bundle.id} (${bundle.children.length} children) ===`);
      logLine(` #  ${"child".padEnd(20)} ${"boot".padStart(7)}  ${"first room".padEnd(16)} ${"play room".padEnd(16)} ${"steps".padStart(5)} ${"return".padStart(6)}  status`);

      let tab = await openBundleTab(cdp, port, bundle);
      const bundleRows: BundleChildResult[] = [];

      for (const child of bundle.children) {
        const res = await runBundleChild(cdp, tab.sessionId, bundle, child);
        bundleRows.push(res);
        allResults.push(res);
        logLine(formatBundleRow(res));

        // If a child failed to return cleanly, reload a fresh launcher tab so subsequent children
        // still get checked independently rather than cascading into false failures.
        if (!res.returnedToLauncher) {
          await cdp.send("Target.closeTarget", { targetId: tab.targetId });
          tab = await openBundleTab(cdp, port, bundle);
        }
      }

      await cdp.send("Target.closeTarget", { targetId: tab.targetId });
      const okCount = bundleRows.filter((r) => r.passed).length;
      logLine(`${bundle.id}: ${okCount}/${bundleRows.length} ok\n`);
    }

    const summary = summarizeBundleCheck(allResults);
    logLine(summary.line);
    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, "bundle-check.txt"), lines.join("\n") + "\n");
      writeFileSync(join(outDir, "bundle-check.json"), JSON.stringify({ rows: allResults, ...summary }, null, 2));
    }
    process.exitCode = summary.exitCode;
  } finally {
    chrome.kill();
    server.stop(true);
    await chrome.exited;
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  await main();
}
