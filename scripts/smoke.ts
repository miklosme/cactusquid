// Browser smoke instrument: loads every app from the built site in headless Chrome,
// runs its key/mouse script (`apps/<folder>/shots.keys.json` or default taps), measures
// game steps per second against the active room/stage speed step-by-step over 3 seconds
// (accounting for music holds, sleep waits, room speed changes and child hand-overs),
// launches three children from each bundle launcher, and fails non-zero if any row is not ok.
//
//   bun run smoke                          every app (builds site to scratch)
//   bun run smoke --dist dist              reuse an already-built dist/ folder
//   bun run smoke --out <dir> [folder...]  write smoke.txt + smoke.json to <dir>
//   bun run smoke --report-only            exit 0 even when rows are not ok (0 rows still fails)
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, resolve, sep } from "node:path";
import { GM_ERROR_DIALOG_PREFIX } from "@cactusquid/web";
import catalogue from "../games.json";
import { apps, buildSite, ROOT } from "./build.ts";
import { Cdp, runKeyScript, sleep, TAPS, type KeyScriptStep } from "./shots.ts";

const WIDTH = 960;
const HEIGHT = 720;
const SAMPLE_MS = 3000;
const BOOT_TIMEOUT_MS = 20_000;
const CHILD_TIMEOUT_MS = 15_000;
const MAX_RESAMPLES = 2;

/** Symmetric step-rate tolerance around 1.00x: [0.75x, 1.25x]. */
export const SLOW_RATIO = 0.75;
export const FAST_RATIO = 1.25;
/** Minimum unheld milliseconds required in a sample to compute a valid step rate. */
export const MIN_ACTIVE_MS = 500;

export type SmokeStatus =
  | "ok"
  | "slow"
  | "fast"
  | "error_dialog"
  | "threw"
  | "timeout"
  | "held"
  | "not_measured";

export interface SampleTick {
  nowMs: number;
  engine: "gm" | "flixel" | "unknown";
  instanceId: number;
  steps: number | null;
  targetSpeed: number | null;
  hostMusicHoldMs: number | null;
  hostGfxHoldMs: number | null;
  musicWaiting: boolean;
  gfxSleepWaiting: boolean;
  errorDialogOpen: boolean;
  messageDialogOpen: boolean;
  ended: boolean;
}

export interface SampleMeasurement {
  engine: "gm" | "flixel" | "unknown";
  measured: boolean;
  steps: number;
  expectedSteps: number;
  stepsPerSec: number | null;
  targetSpeed: number | null;
  ratio: number | null;
  wallMs: number;
  activeMs: number;
  musicHoldMs: number;
  gfxHoldMs: number;
  dialogHoldMs: number;
  handoff: boolean;
  roomSpeeds: number[];
  sawErrorDialog: boolean;
  ended: boolean;
  resampledReason: string | null;
}

export interface SmokeRow {
  folder: string;
  status: SmokeStatus;
  stepsPerSec: number | null;
  targetSpeed: number | null;
  ratio: number | null;
  threw: boolean;
  timedOut: boolean;
  errorDialogCount: number;
  firstError: string | null;
  slow: boolean;
  fast: boolean;
  held: boolean;
  measured: boolean;
  activeMs: number;
  musicHoldMs: number;
  gfxHoldMs: number;
  note: string | null;
}

export interface ClassifyRowInput {
  folder: string;
  sample: SampleMeasurement | null;
  threw: boolean;
  firstError: string | null;
  errorDialogCount: number;
  errorDialogText?: string | null;
  timedOut: boolean;
  timeoutReason?: string | null;
}

export interface SmokeSummary {
  total: number;
  okCount: number;
  threwCount: number;
  timeoutCount: number;
  errorDialogCount: number;
  slowCount: number;
  fastCount: number;
  heldCount: number;
  notMeasuredCount: number;
  passed: boolean;
  exitCode: number;
  line: string;
}

interface BundleChildPlan {
  id: string;
  /** Input script run on the launcher to launch this child. */
  launch: KeyScriptStep[];
  /** Input script run inside the child after it boots. */
  play: KeyScriptStep[];
  /** Input script run inside the child to return to the launcher (omitted for last child). */
  exit?: KeyScriptStep[];
  /** Input/settle script run on the launcher right after the child exits. */
  afterReturn?: KeyScriptStep[];
}

/**
 * Three representative children per bundle, launched sequentially from the live launcher via
 * real mouse/keyboard input scripts and returned to the launcher between launches.
 */
const BUNDLE_CHILDREN: Record<string, BundleChildPlan[]> = {
  "cactus-arcade": [
    {
      id: "trash",
      launch: [{ move: [192, 320], after: 150 }, { click: [192, 320], after: 200 }],
      play: [{ wait: 2200 }, { key: "Enter", after: 500 }],
      exit: [{ key: "Escape", after: 500 }],
      afterReturn: [{ move: [50, 320], after: 3200 }],
    },
    {
      id: "fract",
      launch: [{ click: [792, 320], after: 200 }],
      play: [{ wait: 800 }],
      exit: [{ key: "ArrowDown", repeat: 2, after: 150 }, { key: "Enter", after: 500 }],
      afterReturn: [{ move: [50, 320], after: 3200 }],
    },
    {
      id: "clean",
      launch: [{ move: [492, 320], after: 150 }, { click: [492, 320], after: 200 }],
      play: [{ wait: 1000 }],
    },
  ],
  "cactus-arcade-ii": [
    {
      id: "adnauseam2",
      launch: [{ key: "Enter", after: 600 }],
      play: [{ wait: 600 }, { type: "abc", after: 200 }, { key: "Enter", after: 400 }],
      exit: [{ key: "Escape", after: 600 }],
      afterReturn: [{ wait: 1200 }],
    },
    {
      id: "blockon",
      launch: [{ key: "ArrowRight", after: 1400 }, { key: "Enter", after: 600 }],
      play: [{ wait: 600 }, { key: "Enter", after: 400 }],
      exit: [{ key: "Escape", after: 600 }],
      afterReturn: [{ wait: 1200 }],
    },
    {
      id: "evac",
      launch: [{ key: "ArrowRight", after: 1400 }, { key: "Enter", after: 600 }],
      play: [{ wait: 600 }, { key: "Enter", after: 400 }],
    },
  ],
};

/**
 * Integrates rAF-sampled ticks into step rate and expected steps, subtracting host hold time
 * (music loading, explicit `sleep` waits, modal message dialogs) and integrating room/stage
 * speed step by step across transitions.
 */
export function integrateSampleTicks(ticks: readonly SampleTick[], resampledReason: string | null = null): SampleMeasurement {
  if (ticks.length === 0) {
    return {
      engine: "unknown",
      measured: false,
      steps: 0,
      expectedSteps: 0,
      stepsPerSec: null,
      targetSpeed: null,
      ratio: null,
      wallMs: 0,
      activeMs: 0,
      musicHoldMs: 0,
      gfxHoldMs: 0,
      dialogHoldMs: 0,
      handoff: false,
      roomSpeeds: [],
      sawErrorDialog: false,
      ended: false,
      resampledReason,
    };
  }

  const first = ticks[0]!;
  let unmeasured = first.engine === "unknown" || first.steps === null || first.targetSpeed === null || first.targetSpeed <= 0;
  let handoff = false;
  let sawErrorDialog = first.errorDialogOpen;
  let ended = first.ended;
  let wallMs = 0;
  let activeMs = 0;
  let musicHoldMs = 0;
  let gfxHoldMs = 0;
  let dialogHoldMs = 0;
  let totalSteps = 0;
  let expectedSteps = 0;
  const roomSpeeds: number[] = [];
  if (first.targetSpeed !== null && first.targetSpeed > 0) roomSpeeds.push(first.targetSpeed);

  for (let i = 1; i < ticks.length; i++) {
    const prev = ticks[i - 1]!;
    const cur = ticks[i]!;
    const dt = Math.max(0, cur.nowMs - prev.nowMs);
    wallMs += dt;
    if (cur.errorDialogOpen) sawErrorDialog = true;
    if (cur.ended) ended = true;

    if (cur.engine !== first.engine || cur.instanceId !== first.instanceId) {
      handoff = true;
      continue;
    }
    if (cur.steps === null || prev.steps === null || cur.targetSpeed === null || cur.targetSpeed <= 0) {
      unmeasured = true;
      continue;
    }
    if (roomSpeeds[roomSpeeds.length - 1] !== cur.targetSpeed) {
      roomSpeeds.push(cur.targetSpeed);
    }

    const dSteps = Math.max(0, cur.steps - prev.steps);
    const dMusicHold =
      cur.hostMusicHoldMs !== null && prev.hostMusicHoldMs !== null
        ? Math.max(0, cur.hostMusicHoldMs - prev.hostMusicHoldMs)
        : (cur.musicWaiting || prev.musicWaiting) && dSteps === 0
          ? dt
          : 0;
    const dGfxHold =
      cur.hostGfxHoldMs !== null && prev.hostGfxHoldMs !== null
        ? Math.max(0, cur.hostGfxHoldMs - prev.hostGfxHoldMs)
        : (cur.gfxSleepWaiting || prev.gfxSleepWaiting) && dSteps === 0
          ? dt
          : 0;
    const dDialogHold = cur.messageDialogOpen && !cur.errorDialogOpen && dSteps === 0 ? dt : 0;

    const effMusic = Math.min(dt, dMusicHold);
    const effGfx = Math.min(Math.max(0, dt - effMusic), dGfxHold);
    const effDialog = Math.min(Math.max(0, dt - effMusic - effGfx), dDialogHold);
    const activeDt = Math.max(0, dt - effMusic - effGfx - effDialog);

    musicHoldMs += effMusic;
    gfxHoldMs += effGfx;
    dialogHoldMs += effDialog;
    activeMs += activeDt;
    totalSteps += dSteps;
    expectedSteps += (activeDt / 1000) * cur.targetSpeed;
  }

  const measured = !unmeasured && ticks.length >= 2 && first.engine !== "unknown";
  if (!measured) {
    return {
      engine: first.engine,
      measured: false,
      steps: 0,
      expectedSteps: 0,
      stepsPerSec: null,
      targetSpeed: null,
      ratio: null,
      wallMs,
      activeMs,
      musicHoldMs,
      gfxHoldMs,
      dialogHoldMs,
      handoff,
      roomSpeeds,
      sawErrorDialog,
      ended,
      resampledReason,
    };
  }

  if (activeMs <= 0 || expectedSteps <= 0) {
    return {
      engine: first.engine,
      measured: true,
      steps: totalSteps,
      expectedSteps,
      stepsPerSec: null,
      targetSpeed: roomSpeeds.length > 0 ? roomSpeeds[roomSpeeds.length - 1]! : first.targetSpeed,
      ratio: null,
      wallMs,
      activeMs,
      musicHoldMs,
      gfxHoldMs,
      dialogHoldMs,
      handoff,
      roomSpeeds,
      sawErrorDialog,
      ended,
      resampledReason,
    };
  }

  const activeSec = activeMs / 1000;
  return {
    engine: first.engine,
    measured: true,
    steps: totalSteps,
    expectedSteps,
    stepsPerSec: totalSteps / activeSec,
    targetSpeed: expectedSteps / activeSec,
    ratio: totalSteps / expectedSteps,
    wallMs,
    activeMs,
    musicHoldMs,
    gfxHoldMs,
    dialogHoldMs,
    handoff,
    roomSpeeds,
    sawErrorDialog,
    ended,
    resampledReason,
  };
}

export function classifyRow(input: ClassifyRowInput): SmokeRow {
  const sample = input.sample;
  const totalErrorDialogs =
    input.errorDialogCount > 0 ? input.errorDialogCount : sample?.sawErrorDialog ? 1 : 0;

  const notes: string[] = [];
  if (sample?.resampledReason) notes.push(`resampled after ${sample.resampledReason}`);
  if (sample && sample.musicHoldMs >= 50) notes.push(`held ${(sample.musicHoldMs / 1000).toFixed(1)}s music`);
  if (sample && sample.gfxHoldMs >= 50) notes.push(`held ${(sample.gfxHoldMs / 1000).toFixed(1)}s sleep`);
  if (sample && sample.dialogHoldMs >= 50) notes.push(`held ${(sample.dialogHoldMs / 1000).toFixed(1)}s dialog`);
  if (sample && sample.roomSpeeds.length > 1) notes.push(`speeds ${sample.roomSpeeds.join("->")}`);
  const note = notes.length > 0 ? notes.join("; ") : null;

  const hasRate = Boolean(sample && sample.measured && sample.activeMs >= MIN_ACTIVE_MS && sample.ratio !== null && sample.stepsPerSec !== null && sample.targetSpeed !== null);
  const stepsPerSec = hasRate ? Math.round(sample!.stepsPerSec! * 10) / 10 : null;
  const targetSpeed = hasRate ? Math.round(sample!.targetSpeed! * 10) / 10 : null;
  const ratio = hasRate ? Math.round(sample!.ratio! * 100) / 100 : null;

  let status: SmokeStatus;
  let firstError = input.firstError;
  if (input.threw) {
    status = "threw";
  } else if (input.timedOut) {
    status = "timeout";
    firstError = firstError ?? input.timeoutReason ?? "game did not boot";
  } else if (totalErrorDialogs > 0) {
    status = "error_dialog";
    firstError = firstError ?? input.errorDialogText ?? null;
  } else if (!sample || !sample.measured) {
    status = "not_measured";
  } else if (!hasRate || ratio === null) {
    status = "held";
  } else if (sample.ratio! < SLOW_RATIO) {
    status = "slow";
  } else if (sample.ratio! > FAST_RATIO) {
    status = "fast";
  } else {
    status = "ok";
  }

  return {
    folder: input.folder,
    status,
    stepsPerSec: status === "not_measured" || status === "timeout" || status === "held" ? null : stepsPerSec,
    targetSpeed: status === "not_measured" || status === "timeout" || status === "held" ? null : targetSpeed,
    ratio: status === "not_measured" || status === "timeout" || status === "held" ? null : ratio,
    threw: input.threw,
    timedOut: input.timedOut,
    errorDialogCount: totalErrorDialogs,
    firstError,
    slow: status === "slow",
    fast: status === "fast",
    held: status === "held",
    measured: Boolean(sample?.measured),
    activeMs: Math.round(sample?.activeMs ?? 0),
    musicHoldMs: Math.round(sample?.musicHoldMs ?? 0),
    gfxHoldMs: Math.round(sample?.gfxHoldMs ?? 0),
    note,
  };
}

export function formatRow(row: SmokeRow): string {
  const stepsStr = (row.stepsPerSec === null ? "-" : row.stepsPerSec.toFixed(1)).padStart(7);
  const targetStr = (
    row.targetSpeed === null ? "-" : Number.isInteger(row.targetSpeed) ? String(row.targetSpeed) : row.targetSpeed.toFixed(1)
  ).padStart(6);
  const ratioStr = (row.ratio === null ? "-" : row.ratio.toFixed(2)).padStart(6);

  let statusText: string;
  switch (row.status) {
    case "threw":
      statusText = `THREW: ${row.firstError ?? "error"}`;
      break;
    case "timeout":
      statusText = `TIMEOUT: ${row.firstError ?? "game did not boot"}`;
      break;
    case "error_dialog":
      statusText = `ERROR DIALOG (${row.errorDialogCount})${row.firstError ? `: ${row.firstError}` : ""}`;
      break;
    case "not_measured":
      statusText = "not measured";
      break;
    case "held":
      statusText = `HELD${row.note ? ` (${row.note})` : ""}`;
      break;
    case "slow":
      statusText = `SLOW (${row.stepsPerSec?.toFixed(1)}/${row.targetSpeed})${row.note ? ` [${row.note}]` : ""}`;
      break;
    case "fast":
      statusText = `FAST (${row.stepsPerSec?.toFixed(1)}/${row.targetSpeed})${row.note ? ` [${row.note}]` : ""}`;
      break;
    case "ok":
      statusText = row.note ? `ok (${row.note})` : "ok";
      break;
  }
  return `${row.folder.padEnd(36)} ${stepsStr} ${targetStr} ${ratioStr}  ${statusText}`;
}

export function summarizeRun(rows: readonly SmokeRow[], options: { reportOnly?: boolean } = {}): SmokeSummary {
  const total = rows.length;
  const okCount = rows.filter((r) => r.status === "ok").length;
  const threwCount = rows.filter((r) => r.status === "threw").length;
  const timeoutCount = rows.filter((r) => r.status === "timeout").length;
  const errorDialogCount = rows.filter((r) => r.status === "error_dialog").length;
  const slowCount = rows.filter((r) => r.status === "slow").length;
  const fastCount = rows.filter((r) => r.status === "fast").length;
  const heldCount = rows.filter((r) => r.status === "held").length;
  const notMeasuredCount = rows.filter((r) => r.status === "not_measured").length;

  if (total === 0) {
    return {
      total: 0,
      okCount: 0,
      threwCount: 0,
      timeoutCount: 0,
      errorDialogCount: 0,
      slowCount: 0,
      fastCount: 0,
      heldCount: 0,
      notMeasuredCount: 0,
      passed: false,
      exitCode: 1,
      line: "SMOKE FAILED: 0 rows (no apps matched)",
    };
  }

  const passed = okCount === total;
  const exitCode = passed || options.reportOnly ? 0 : 1;
  const line =
    `SMOKE ${total} rows   OK ${okCount}/${total}   THREW ${threwCount}   TIMEOUT ${timeoutCount}` +
    `   ERROR DIALOG ${errorDialogCount}   SLOW (<${SLOW_RATIO}x) ${slowCount}   FAST (>${FAST_RATIO}x) ${fastCount}` +
    `   HELD ${heldCount}   NOT MEASURED ${notMeasuredCount}`;
  return {
    total,
    okCount,
    threwCount,
    timeoutCount,
    errorDialogCount,
    slowCount,
    fastCount,
    heldCount,
    notMeasuredCount,
    passed,
    exitCode,
    line,
  };
}

function collectSessionErrors(
  cdp: Cdp,
  sessionId: string,
  fromEventIndex: number,
): { threw: boolean; errorDialogCount: number; firstError: string | null; errorDialogText: string | null } {
  let threw = false;
  let errorDialogCount = 0;
  let firstError: string | null = null;
  let errorDialogText: string | null = null;
  const compact = (msg: string) => msg.replace(/\s+/g, " ").trim().slice(0, 140);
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
        errorDialogCount++;
        if (!errorDialogText) errorDialogText = compact(msg.replace(GM_ERROR_DIALOG_PREFIX, ""));
      } else {
        threw = true;
        if (!firstError) firstError = compact(msg);
      }
    }
  }
  return { threw, errorDialogCount, firstError, errorDialogText };
}

async function readPageFailure(cdp: Cdp, sessionId: string): Promise<string | null> {
  const page = await cdp.send(
    "Runtime.evaluate",
    { expression: "[...document.querySelectorAll('pre, .failure')].map((e) => e.textContent).join(' ').trim()", returnByValue: true },
    sessionId,
  );
  const text = page?.result?.value ? String(page.result.value).replace(/\s+/g, " ").trim() : "";
  return text ? text.slice(0, 140) : null;
}

async function waitForGame(
  cdp: Cdp,
  sessionId: string,
  expectEngine: "gm" | "flixel",
  fromEventIndex: number,
  timeoutMs = BOOT_TIMEOUT_MS,
): Promise<"ready" | "failure" | "timeout"> {
  const deadline = Date.now() + timeoutMs;
  const expr =
    expectEngine === "flixel"
      ? `(() => {
          if (document.querySelector(".failure, pre")) return "failure";
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          const c = cs[cs.length - 1];
          if (!c) return "waiting";
          if (c.__flxHost || (c.tabIndex === 0 && c.style.imageRendering === "pixelated")) return "ready";
          return "waiting";
        })()`
      : `(() => {
          if (document.querySelector(".failure, pre")) return "failure";
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          const c = cs[cs.length - 1];
          if (!c) return "waiting";
          if (c.__gmGame && c.__gmGame.room) return "ready";
          return "waiting";
        })()`;
  while (Date.now() < deadline) {
    if (collectSessionErrors(cdp, sessionId, fromEventIndex).threw) return "failure";
    const res = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
    const state = res?.result?.value;
    if (state === "ready" || state === "failure") return state;
    await sleep(100);
  }
  return "timeout";
}

async function waitForChildGame(
  cdp: Cdp,
  sessionId: string,
  fromEventIndex: number,
  timeoutMs = CHILD_TIMEOUT_MS,
): Promise<"ready" | "failure" | "timeout"> {
  const deadline = Date.now() + timeoutMs;
  const expr = `(() => {
    if (document.querySelector(".failure, pre")) return "failure";
    const all = [...document.querySelectorAll("canvas")];
    if (all.length < 2) return "waiting";
    const visible = all.filter((c) => getComputedStyle(c).display !== "none");
    const c = visible[visible.length - 1];
    if (c && c !== all[0] && c.__gmGame && c.__gmGame.room) return "ready";
    return "waiting";
  })()`;
  while (Date.now() < deadline) {
    if (collectSessionErrors(cdp, sessionId, fromEventIndex).threw) return "failure";
    const res = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
    const state = res?.result?.value;
    if (state === "ready" || state === "failure") return state;
    await sleep(100);
  }
  return "timeout";
}

async function waitForLauncherReturn(cdp: Cdp, sessionId: string, exitSteps: KeyScriptStep[], timeoutMs = 8000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  for (let attempt = 0; attempt < 3 && Date.now() < deadline; attempt++) {
    await runKeyScript(cdp, sessionId, exitSteps);
    const subDeadline = Math.min(deadline, Date.now() + 2500);
    while (Date.now() < subDeadline) {
      const res = await cdp.send(
        "Runtime.evaluate",
        { expression: `document.querySelectorAll("canvas").length`, returnByValue: true },
        sessionId,
      );
      if (Number(res?.result?.value ?? 0) === 1) return true;
      await sleep(100);
    }
  }
  const res = await cdp.send(
    "Runtime.evaluate",
    { expression: `document.querySelectorAll("canvas").length`, returnByValue: true },
    sessionId,
  );
  return Number(res?.result?.value ?? 0) === 1;
}

/** Builds the in-page expression evaluated by `captureTicks` to sample rAF ticks. */
export function buildCaptureTicksExpression(sampleMs: number): string {
  return `(async () => {
        const seen = new WeakMap();
        let nextId = 1;
        const idOf = (obj) => {
          if (!obj) return 0;
          let id = seen.get(obj);
          if (!id) {
            id = nextId++;
            seen.set(obj, id);
          }
          return id;
        };
        const pick = () => {
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          return cs[cs.length - 1] ?? null;
        };
        const snap = (nowMs) => {
          const c = pick();
          const gm = c?.__gmGame ?? null;
          const flx = c?.__flxHost ?? null;
          if (gm) {
            const stats = c?.__gmHostStats ?? null;
            const speed = Math.max(1, Number(gm.room?.speed ?? 30));
            const stepBudgetMs = 1000 / speed;
            const pendingWait = Number(gm.gfx?.pendingWaitMs?.() ?? 0);
            const hasWaitItem = Boolean(gm.gfx?.queue?.items?.some?.((it) => it && it.kind === "wait"));
            const activeDialog = gm.dialogs?.active ?? null;
            const anyErrorQueued = Boolean(gm.dialogs?.queue?.some?.((d) => d && d.kind === "error"));
            return {
              nowMs,
              engine: "gm",
              instanceId: idOf(gm),
              steps: typeof gm.steps === "number" ? gm.steps : null,
              targetSpeed: speed,
              hostMusicHoldMs: typeof stats?.musicHoldMs === "number" ? stats.musicHoldMs : null,
              hostGfxHoldMs: typeof stats?.gfxHoldMs === "number" ? stats.gfxHoldMs : null,
              musicWaiting: Boolean(gm.music?.isWaiting?.() || gm.audio?.isWaiting?.()),
              gfxSleepWaiting: hasWaitItem || pendingWait > stepBudgetMs + 1,
              errorDialogOpen: activeDialog?.kind === "error" || anyErrorQueued,
              messageDialogOpen: activeDialog?.kind === "message",
              ended: Boolean(gm.ended),
            };
          }
          if (flx && typeof flx.steps === "number") {
            const rate = Number(flx.stage?.frameRate ?? 0);
            return {
              nowMs,
              engine: "flixel",
              instanceId: idOf(flx),
              steps: flx.steps,
              targetSpeed: rate > 0 ? rate : null,
              hostMusicHoldMs: null,
              hostGfxHoldMs: null,
              musicWaiting: false,
              gfxSleepWaiting: false,
              errorDialogOpen: false,
              messageDialogOpen: false,
              ended: false,
            };
          }
          return {
            nowMs,
            engine: "unknown",
            instanceId: idOf(c),
            steps: null,
            targetSpeed: null,
            hostMusicHoldMs: null,
            hostGfxHoldMs: null,
            musicWaiting: false,
            gfxSleepWaiting: false,
            errorDialogOpen: false,
            messageDialogOpen: false,
            ended: false,
          };
        };
        const ticks = [];
        const start = performance.now();
        ticks.push(snap(start));
        await new Promise((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          const timer = setTimeout(() => {
            ticks.push(snap(performance.now()));
            finish();
          }, ${sampleMs + 2000});
          const onFrame = () => {
            if (done) return;
            const now = performance.now();
            ticks.push(snap(now));
            if (now - start >= ${sampleMs}) {
              clearTimeout(timer);
              finish();
            } else {
              requestAnimationFrame(onFrame);
            }
          };
          requestAnimationFrame(onFrame);
        });
        return ticks;
      })()`;
}

async function captureTicks(cdp: Cdp, sessionId: string, sampleMs: number): Promise<SampleTick[]> {
  const res = await cdp.send(
    "Runtime.evaluate",
    {
      expression: buildCaptureTicksExpression(sampleMs),
      awaitPromise: true,
      returnByValue: true,
    },
    sessionId,
  );
  return Array.isArray(res?.result?.value) ? (res.result.value as SampleTick[]) : [];
}

async function sampleStepRate(cdp: Cdp, sessionId: string, sampleMs: number): Promise<SampleMeasurement> {
  let resampledReason: string | null = null;
  let last: SampleMeasurement = integrateSampleTicks([]);
  for (let attempt = 0; attempt <= MAX_RESAMPLES; attempt++) {
    const ticks = await captureTicks(cdp, sessionId, sampleMs);
    last = integrateSampleTicks(ticks, resampledReason);
    if (!last.measured || last.sawErrorDialog || last.ended) return last;

    const disturbedByHandoff = last.handoff;
    const heavilyHeld = last.activeMs < sampleMs * 0.5;
    if (!disturbedByHandoff && !heavilyHeld) return last;

    if (attempt < MAX_RESAMPLES) {
      resampledReason = disturbedByHandoff
        ? "handoff"
        : last.musicHoldMs >= last.gfxHoldMs
          ? "music hold"
          : "sleep";
      if (disturbedByHandoff) await sleep(500);
    }
  }
  return last;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let outDir: string | null = null;
  let distDir: string | null = null;
  let reportOnly = false;
  const filters: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else if (args[i] === "--dist") distDir = resolve(args[++i]!);
    else if (args[i] === "--report-only") reportOnly = true;
    else filters.push(args[i]!);
  }

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-smoke-"));
  const dist = distDir ?? join(scratch, "dist");
  if (!distDir) await buildSite(dist, false);

  const allApps = await apps();
  const byFolder = new Map(allApps.map((g) => [g.folder, g]));
  const ordered = catalogue
    .map((c) => byFolder.get(c.folder))
    .filter((g): g is NonNullable<typeof g> => Boolean(g) && (!filters.length || filters.includes(g!.folder)));

  if (ordered.length === 0) {
    const summary = summarizeRun([], { reportOnly });
    console.error(summary.line);
    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, "smoke.txt"), summary.line + "\n");
      writeFileSync(join(outDir, "smoke.json"), JSON.stringify({ rows: [], ...summary }, null, 2));
    }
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

  const rows: SmokeRow[] = [];
  const header = `${"game".padEnd(36)} ${"steps/s".padStart(7)} ${"target".padStart(6)} ${"ratio".padStart(6)}  status`;
  const lines: string[] = [header];
  const recordRow = (row: SmokeRow) => {
    rows.push(row);
    const line = formatRow(row);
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
    console.log(header);

    // Run sequentially so SwiftShader CPU contention never skews step-rate measurements.
    for (const game of ordered) {
      const expectEngine: "gm" | "flixel" = "engine" in game && game.engine === "flixel" ? "flixel" : "gm";
      const bundleChildren = BUNDLE_CHILDREN[game.folder] ?? null;

      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Runtime.enable", {}, sessionId);
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);

      const eventStart = cdp.events.length;
      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/#/${game.folder}` }, sessionId);
      const bootState = await waitForGame(cdp, sessionId, expectEngine, eventStart, BOOT_TIMEOUT_MS);

      if (bootState !== "ready") {
        const errs = collectSessionErrors(cdp, sessionId, eventStart);
        const pageErr = await readPageFailure(cdp, sessionId);
        const threw = errs.threw || Boolean(pageErr);
        recordRow(
          classifyRow({
            folder: game.folder,
            sample: null,
            threw,
            firstError: errs.firstError ?? pageErr,
            errorDialogCount: errs.errorDialogCount,
            errorDialogText: errs.errorDialogText,
            timedOut: !threw && bootState === "timeout",
            timeoutReason: `did not boot within ${BOOT_TIMEOUT_MS / 1000}s`,
          }),
        );
        await cdp.send("Target.closeTarget", { targetId });
        continue;
      }

      if (bundleChildren) {
        // For bundles, sample the launcher itself first before launching children from it.
        await sleep(game.folder === "cactus-arcade-ii" ? 1800 : 1000);
      } else {
        await sleep(1000);
        const keyScriptPath = join(ROOT, "apps", game.folder, "shots.keys.json");
        if (existsSync(keyScriptPath)) {
          const steps = JSON.parse(readFileSync(keyScriptPath, "utf8")) as KeyScriptStep[];
          await runKeyScript(cdp, sessionId, steps);
        } else {
          for (const [vk, code, key] of TAPS) {
            const event = { windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key };
            await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event }, sessionId);
            await sleep(80);
            await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...event }, sessionId);
            await sleep(180);
          }
          await sleep(500);
        }
      }

      const sample = await sampleStepRate(cdp, sessionId, SAMPLE_MS);
      const errs = collectSessionErrors(cdp, sessionId, eventStart);
      const pageErr = await readPageFailure(cdp, sessionId);
      const threw = errs.threw || Boolean(pageErr);
      const launcherRow = classifyRow({
        folder: game.folder,
        sample,
        threw,
        firstError: errs.firstError ?? pageErr,
        errorDialogCount: errs.errorDialogCount,
        errorDialogText: errs.errorDialogText,
        timedOut: false,
      });
      recordRow(launcherRow);

      // Launch three children from the launcher by key/mouse script, one row per child.
      if (bundleChildren && !launcherRow.threw && !launcherRow.timedOut) {
        for (let ci = 0; ci < bundleChildren.length; ci++) {
          const child = bundleChildren[ci]!;
          const childLabel = `${game.folder}/${child.id}`;
          const childEventStart = cdp.events.length;
          await runKeyScript(cdp, sessionId, child.launch);
          const childBoot = await waitForChildGame(cdp, sessionId, childEventStart, CHILD_TIMEOUT_MS);
          if (childBoot !== "ready") {
            const cErrs = collectSessionErrors(cdp, sessionId, childEventStart);
            const cPageErr = await readPageFailure(cdp, sessionId);
            const cThrew = cErrs.threw || Boolean(cPageErr);
            recordRow(
              classifyRow({
                folder: childLabel,
                sample: null,
                threw: cThrew,
                firstError: cErrs.firstError ?? cPageErr,
                errorDialogCount: cErrs.errorDialogCount,
                errorDialogText: cErrs.errorDialogText,
                timedOut: !cThrew && childBoot === "timeout",
                timeoutReason: `child did not launch within ${CHILD_TIMEOUT_MS / 1000}s`,
              }),
            );
            // If a child failed to launch, remaining sequential launches on this launcher may be off.
            break;
          }

          await runKeyScript(cdp, sessionId, child.play);
          const childSample = await sampleStepRate(cdp, sessionId, SAMPLE_MS);
          const cErrs = collectSessionErrors(cdp, sessionId, childEventStart);
          const cPageErr = await readPageFailure(cdp, sessionId);
          const cThrew = cErrs.threw || Boolean(cPageErr);
          recordRow(
            classifyRow({
              folder: childLabel,
              sample: childSample,
              threw: cThrew,
              firstError: cErrs.firstError ?? cPageErr,
              errorDialogCount: cErrs.errorDialogCount,
              errorDialogText: cErrs.errorDialogText,
              timedOut: false,
            }),
          );

          if (child.exit && ci < bundleChildren.length - 1) {
            const returned = await waitForLauncherReturn(cdp, sessionId, child.exit);
            if (!returned) {
              const nextChild = bundleChildren[ci + 1]!;
              recordRow(
                classifyRow({
                  folder: `${game.folder}/${nextChild.id}`,
                  sample: null,
                  threw: false,
                  firstError: null,
                  errorDialogCount: 0,
                  timedOut: true,
                  timeoutReason: `${childLabel} did not return to launcher`,
                }),
              );
              break;
            }
            if (child.afterReturn) await runKeyScript(cdp, sessionId, child.afterReturn);
          }
        }
      }

      await cdp.send("Target.closeTarget", { targetId });
    }

    const summary = summarizeRun(rows, { reportOnly });
    lines.push("", summary.line);
    console.log("");
    console.log(summary.line);

    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, "smoke.txt"), lines.join("\n") + "\n");
      writeFileSync(join(outDir, "smoke.json"), JSON.stringify({ rows, ...summary }, null, 2));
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
