// Browser smoke instrument: loads every app from the built site in headless Chrome,
// runs its key/mouse script (`apps/<folder>/shots.keys.json` or default taps), measures
// startup time (navigation to first step), held time (music, MIDI, sleep), wall-clock and
// hold-corrected game steps per second against the active room/stage speed over 3 seconds,
// flags early game endings (`ENDED`), launches three children from each bundle launcher,
// and fails non-zero if any row fails.
//
//   bun run smoke                          every app (builds site to scratch)
//   bun run smoke --dist dist              reuse an already-built dist/ folder
//   bun run smoke --out <dir> [folder...]  write smoke.txt + smoke.json to <dir>
//   bun run smoke --script <path>          override key script JSON for filtered app(s)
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
  | "ended"
  | "slow"
  | "fast"
  | "error_dialog"
  | "threw"
  | "timeout"
  | "held"
  | "not_measured";

export interface SampleTick {
  nowMs: number;
  engine: "gm" | "flixel" | "mmf2" | "unknown";
  instanceId: number;
  steps: number | null;
  targetSpeed: number | null;
  hostMusicHoldMs: number | null;
  hostGfxHoldMs: number | null;
  musicWaiting: boolean;
  /** True while `audio.isWaiting()` (MIDI soundfont/synth hold). */
  midiWaiting?: boolean;
  gfxSleepWaiting: boolean;
  errorDialogOpen: boolean;
  messageDialogOpen: boolean;
  ended: boolean;
}

export interface SampleMeasurement {
  engine: "gm" | "flixel" | "mmf2" | "unknown";
  measured: boolean;
  steps: number;
  expectedSteps: number;
  /** Hold-corrected steps/s (`steps / (activeMs / 1000)`). */
  stepsPerSec: number | null;
  /** Unadjusted wall-clock steps/s (`steps / (wallMs / 1000)`). */
  wallStepsPerSec: number | null;
  targetSpeed: number | null;
  ratio: number | null;
  wallMs: number;
  activeMs: number;
  heldMs: number;
  musicHoldMs: number;
  midiHoldMs: number;
  gfxHoldMs: number;
  dialogHoldMs: number;
  handoff: boolean;
  roomSpeeds: number[];
  sawErrorDialog: boolean;
  ended: boolean;
  resampled: boolean;
  resampleCount: number;
  resampledReason: string | null;
}

export interface SmokeRow {
  folder: string;
  status: SmokeStatus;
  /** Milliseconds from navigation (or child canvas creation) to the first game step (`steps > 0`). */
  startupMs: number | null;
  /** Wall-clock steps/s over the sample window (includes held time). */
  wallStepsPerSec: number | null;
  /** Hold-corrected steps/s over active (unheld) time. */
  stepsPerSec: number | null;
  targetSpeed: number | null;
  ratio: number | null;
  threw: boolean;
  timedOut: boolean;
  ended: boolean;
  expectedEnd: boolean;
  errorDialogCount: number;
  firstError: string | null;
  slow: boolean;
  fast: boolean;
  held: boolean;
  measured: boolean;
  wallMs: number;
  activeMs: number;
  heldMs: number;
  musicHoldMs: number;
  midiHoldMs: number;
  gfxHoldMs: number;
  dialogHoldMs: number;
  resampled: boolean;
  resampleCount: number;
  resampledReason: string | null;
  note: string | null;
}

export interface ClassifyRowInput {
  folder: string;
  sample: SampleMeasurement | null;
  startupMs?: number | null;
  threw: boolean;
  firstError: string | null;
  errorDialogCount: number;
  errorDialogText?: string | null;
  timedOut: boolean;
  timeoutReason?: string | null;
  ended?: boolean;
  expectEnd?: boolean;
}

export interface SmokeSummary {
  total: number;
  okCount: number;
  endedCount: number;
  expectedEndCount: number;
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

export interface ParsedKeyScript {
  steps: KeyScriptStep[];
  expectEnd: boolean;
}

/** Parses either a plain `KeyScriptStep[]` array or `{ steps, expectEnd }` script JSON. */
export function parseKeyScript(raw: unknown): ParsedKeyScript {
  if (Array.isArray(raw)) {
    return { steps: raw as KeyScriptStep[], expectEnd: false };
  }
  if (raw && typeof raw === "object" && Array.isArray((raw as { steps?: unknown }).steps)) {
    const obj = raw as { steps: KeyScriptStep[]; expectEnd?: unknown };
    return { steps: obj.steps, expectEnd: Boolean(obj.expectEnd) };
  }
  throw new Error("Invalid key script JSON: expected array of steps or { steps, expectEnd }");
}

interface BundleChildPlan {
  id: string;
  /** Input script run on the launcher to launch this child. */
  launch: KeyScriptStep[];
  /** Input script run inside the child after it boots. */
  play: KeyScriptStep[];
  /** True if the play script intentionally ends the child during the sample window. */
  expectEnd?: boolean;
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
 * Integrates rAF-sampled ticks into both wall-clock and hold-corrected step rates and expected
 * steps, tracking music, MIDI, sleep and message-dialog holds separately and integrating
 * room/stage speed step by step across transitions.
 */
export function integrateSampleTicks(
  ticks: readonly SampleTick[],
  resampledReason: string | null = null,
  resampleCount = resampledReason ? 1 : 0,
): SampleMeasurement {
  const resampled = resampleCount > 0;
  if (ticks.length === 0) {
    return {
      engine: "unknown",
      measured: false,
      steps: 0,
      expectedSteps: 0,
      stepsPerSec: null,
      wallStepsPerSec: null,
      targetSpeed: null,
      ratio: null,
      wallMs: 0,
      activeMs: 0,
      heldMs: 0,
      musicHoldMs: 0,
      midiHoldMs: 0,
      gfxHoldMs: 0,
      dialogHoldMs: 0,
      handoff: false,
      roomSpeeds: [],
      sawErrorDialog: false,
      ended: false,
      resampled,
      resampleCount,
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
  let midiHoldMs = 0;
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
    if (cur.ended) {
      ended = true;
      // If the game ended on this tick while still reporting valid step counts on the same instance,
      // account for any steps taken before ending, then stop integrating.
      if (
        cur.engine === first.engine &&
        cur.instanceId === first.instanceId &&
        cur.steps !== null &&
        prev.steps !== null &&
        cur.targetSpeed !== null &&
        cur.targetSpeed > 0
      ) {
        totalSteps += Math.max(0, cur.steps - prev.steps);
        activeMs += dt;
        expectedSteps += (dt / 1000) * cur.targetSpeed;
      }
      break;
    }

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
    const curMidi = Boolean(cur.midiWaiting);
    const prevMidi = Boolean(prev.midiWaiting);
    const curMusic = Boolean(cur.musicWaiting);
    const prevMusic = Boolean(prev.musicWaiting);

    let effMusic = 0;
    let effMidi = 0;
    if (cur.hostMusicHoldMs !== null && prev.hostMusicHoldMs !== null) {
      const dHostMusic = Math.min(dt, Math.max(0, cur.hostMusicHoldMs - prev.hostMusicHoldMs));
      if ((curMidi || prevMidi) && !(curMusic || prevMusic)) {
        effMidi = dHostMusic;
      } else {
        effMusic = dHostMusic;
      }
    } else if (dSteps === 0) {
      if (curMusic || prevMusic) effMusic = dt;
      else if (curMidi || prevMidi) effMidi = dt;
    }

    const dGfxHold =
      cur.hostGfxHoldMs !== null && prev.hostGfxHoldMs !== null
        ? Math.max(0, cur.hostGfxHoldMs - prev.hostGfxHoldMs)
        : (cur.gfxSleepWaiting || prev.gfxSleepWaiting) && dSteps === 0
          ? dt
          : 0;
    const dDialogHold = cur.messageDialogOpen && !cur.errorDialogOpen && dSteps === 0 ? dt : 0;

    const effGfx = Math.min(Math.max(0, dt - effMusic - effMidi), dGfxHold);
    const effDialog = Math.min(Math.max(0, dt - effMusic - effMidi - effGfx), dDialogHold);
    const activeDt = Math.max(0, dt - effMusic - effMidi - effGfx - effDialog);

    musicHoldMs += effMusic;
    midiHoldMs += effMidi;
    gfxHoldMs += effGfx;
    dialogHoldMs += effDialog;
    activeMs += activeDt;
    totalSteps += dSteps;
    expectedSteps += (activeDt / 1000) * cur.targetSpeed;
  }

  const heldMs = musicHoldMs + midiHoldMs + gfxHoldMs + dialogHoldMs;
  const measured = !unmeasured && ticks.length >= 2 && first.engine !== "unknown";
  if (!measured) {
    return {
      engine: first.engine,
      measured: false,
      steps: 0,
      expectedSteps: 0,
      stepsPerSec: null,
      wallStepsPerSec: null,
      targetSpeed: null,
      ratio: null,
      wallMs,
      activeMs,
      heldMs,
      musicHoldMs,
      midiHoldMs,
      gfxHoldMs,
      dialogHoldMs,
      handoff,
      roomSpeeds,
      sawErrorDialog,
      ended,
      resampled,
      resampleCount,
      resampledReason,
    };
  }

  const wallStepsPerSec = wallMs > 0 ? totalSteps / (wallMs / 1000) : null;
  if (activeMs <= 0 || expectedSteps <= 0) {
    return {
      engine: first.engine,
      measured: true,
      steps: totalSteps,
      expectedSteps,
      stepsPerSec: null,
      wallStepsPerSec,
      targetSpeed: roomSpeeds.length > 0 ? roomSpeeds[roomSpeeds.length - 1]! : first.targetSpeed,
      ratio: null,
      wallMs,
      activeMs,
      heldMs,
      musicHoldMs,
      midiHoldMs,
      gfxHoldMs,
      dialogHoldMs,
      handoff,
      roomSpeeds,
      sawErrorDialog,
      ended,
      resampled,
      resampleCount,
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
    wallStepsPerSec,
    targetSpeed: expectedSteps / activeSec,
    ratio: totalSteps / expectedSteps,
    wallMs,
    activeMs,
    heldMs,
    musicHoldMs,
    midiHoldMs,
    gfxHoldMs,
    dialogHoldMs,
    handoff,
    roomSpeeds,
    sawErrorDialog,
    ended,
    resampled,
    resampleCount,
    resampledReason,
  };
}

export function classifyRow(input: ClassifyRowInput): SmokeRow {
  const sample = input.sample;
  const totalErrorDialogs =
    input.errorDialogCount > 0 ? input.errorDialogCount : sample?.sawErrorDialog ? 1 : 0;
  const ended = Boolean(input.ended || sample?.ended);
  const expectedEnd = Boolean(input.expectEnd);

  const notes: string[] = [];
  if (sample?.resampled) {
    notes.push(`resampled ${sample.resampleCount}x (${sample.resampledReason ?? "disturbed"})`);
  }
  const holdParts: string[] = [];
  if (sample && sample.musicHoldMs >= 50) holdParts.push(`music ${(sample.musicHoldMs / 1000).toFixed(1)}s`);
  if (sample && sample.midiHoldMs >= 50) holdParts.push(`midi ${(sample.midiHoldMs / 1000).toFixed(1)}s`);
  if (sample && sample.gfxHoldMs >= 50) holdParts.push(`sleep ${(sample.gfxHoldMs / 1000).toFixed(1)}s`);
  if (sample && sample.dialogHoldMs >= 50) holdParts.push(`dialog ${(sample.dialogHoldMs / 1000).toFixed(1)}s`);
  if (holdParts.length > 0) notes.push(`held ${holdParts.join(", ")}`);
  if (sample && sample.roomSpeeds.length > 1) notes.push(`speeds ${sample.roomSpeeds.join("->")}`);
  const note = notes.length > 0 ? notes.join("; ") : null;

  const hasRate = Boolean(
    sample &&
      sample.measured &&
      sample.activeMs >= MIN_ACTIVE_MS &&
      sample.ratio !== null &&
      sample.stepsPerSec !== null &&
      sample.targetSpeed !== null,
  );
  const stepsPerSec = hasRate ? Math.round(sample!.stepsPerSec! * 10) / 10 : null;
  const wallStepsPerSec =
    sample && sample.measured && sample.wallStepsPerSec !== null
      ? Math.round(sample.wallStepsPerSec * 10) / 10
      : null;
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
  } else if (ended) {
    status = "ended";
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

  const suppressActiveRate = status === "not_measured" || status === "timeout" || status === "held";
  const suppressWallRate = status === "not_measured" || status === "timeout";

  return {
    folder: input.folder,
    status,
    startupMs: input.startupMs ?? null,
    wallStepsPerSec: suppressWallRate ? null : wallStepsPerSec,
    stepsPerSec: suppressActiveRate ? null : stepsPerSec,
    targetSpeed: suppressActiveRate ? null : targetSpeed,
    ratio: suppressActiveRate ? null : ratio,
    threw: input.threw,
    timedOut: input.timedOut,
    ended,
    expectedEnd,
    errorDialogCount: totalErrorDialogs,
    firstError,
    slow: status === "slow",
    fast: status === "fast",
    held: status === "held",
    measured: Boolean(sample?.measured),
    wallMs: Math.round(sample?.wallMs ?? 0),
    activeMs: Math.round(sample?.activeMs ?? 0),
    heldMs: Math.round(sample?.heldMs ?? 0),
    musicHoldMs: Math.round(sample?.musicHoldMs ?? 0),
    midiHoldMs: Math.round(sample?.midiHoldMs ?? 0),
    gfxHoldMs: Math.round(sample?.gfxHoldMs ?? 0),
    dialogHoldMs: Math.round(sample?.dialogHoldMs ?? 0),
    resampled: Boolean(sample?.resampled),
    resampleCount: sample?.resampleCount ?? 0,
    resampledReason: sample?.resampledReason ?? null,
    note,
  };
}

export const SMOKE_TABLE_HEADER =
  `${"game".padEnd(36)} ${"boot".padStart(7)} ${"wall".padStart(7)} ${"active".padStart(7)} ${"target".padStart(6)} ${"ratio".padStart(6)} ${"held".padStart(7)}  status`;

export function formatRow(row: SmokeRow): string {
  const bootStr = (row.startupMs === null ? "-" : `${row.startupMs}ms`).padStart(7);
  const wallStr = (row.wallStepsPerSec === null ? "-" : row.wallStepsPerSec.toFixed(1)).padStart(7);
  const stepsStr = (row.stepsPerSec === null ? "-" : row.stepsPerSec.toFixed(1)).padStart(7);
  const targetStr = (
    row.targetSpeed === null ? "-" : Number.isInteger(row.targetSpeed) ? String(row.targetSpeed) : row.targetSpeed.toFixed(1)
  ).padStart(6);
  const ratioStr = (row.ratio === null ? "-" : row.ratio.toFixed(2)).padStart(6);
  const heldStr = (row.measured ? `${row.heldMs}ms` : "-").padStart(7);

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
    case "ended":
      statusText = row.expectedEnd
        ? `ENDED (expected${row.note ? `; ${row.note}` : ""})`
        : `ENDED${row.note ? ` (${row.note})` : ""}`;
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
  return `${row.folder.padEnd(36)} ${bootStr} ${wallStr} ${stepsStr} ${targetStr} ${ratioStr} ${heldStr}  ${statusText}`;
}

export function summarizeRun(rows: readonly SmokeRow[], options: { reportOnly?: boolean } = {}): SmokeSummary {
  const total = rows.length;
  const okCount = rows.filter((r) => r.status === "ok").length;
  const endedCount = rows.filter((r) => r.status === "ended" && !r.expectedEnd).length;
  const expectedEndCount = rows.filter((r) => r.status === "ended" && r.expectedEnd).length;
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
      endedCount: 0,
      expectedEndCount: 0,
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

  const passed = okCount + expectedEndCount === total;
  const exitCode = passed || options.reportOnly ? 0 : 1;
  const endedLabel = expectedEndCount > 0 ? `ENDED ${endedCount} (+${expectedEndCount} expected)` : `ENDED ${endedCount}`;
  const line =
    `SMOKE ${total} rows   OK ${okCount}/${total}   ${endedLabel}   THREW ${threwCount}   TIMEOUT ${timeoutCount}` +
    `   ERROR DIALOG ${errorDialogCount}   SLOW (<${SLOW_RATIO}x) ${slowCount}   FAST (>${FAST_RATIO}x) ${fastCount}` +
    `   HELD ${heldCount}   NOT MEASURED ${notMeasuredCount}`;
  return {
    total,
    okCount,
    endedCount,
    expectedEndCount,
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

type BootOutcome =
  | { state: "ready"; startupMs: number }
  | { state: "ended"; startupMs: number | null }
  | { state: "error_dialog"; startupMs: number | null }
  | { state: "failure"; startupMs: null }
  | { state: "timeout"; startupMs: null };

/**
 * Waits until the top-level game has booted and completed its first game step (`steps > 0`),
 * returning the elapsed milliseconds from `navStartMs` to the first step.
 */
async function waitForGame(
  cdp: Cdp,
  sessionId: string,
  expectEngine: "gm" | "flixel" | "mmf2",
  fromEventIndex: number,
  navStartMs: number,
  timeoutMs = BOOT_TIMEOUT_MS,
): Promise<BootOutcome> {
  const deadline = Date.now() + timeoutMs;
  const expr =
    expectEngine === "flixel"
      ? `(() => {
          if (document.querySelector(".failure, pre")) return "failure";
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          const c = cs[cs.length - 1];
          if (!c) return "waiting";
          if (c.__flxHost && typeof c.__flxHost.steps === "number" && c.__flxHost.steps > 0) return "ready";
          return "waiting";
        })()`
      : expectEngine === "mmf2"
        ? `(() => {
            if (document.querySelector(".failure, pre")) return "failure";
            const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
            const c = cs[cs.length - 1];
            if (!c) {
              const list = document.querySelector("#list");
              if (list && !list.hidden && (location.hash === "" || location.hash === "#")) return "ended";
              return "waiting";
            }
            const mmf = c.__mmfHost;
            if (!mmf) return "waiting";
            if (mmf.ended) return "ended";
            if (typeof mmf.steps === "number" && mmf.steps > 0) return "ready";
            return "waiting";
          })()`
        : `(() => {
          if (document.querySelector(".failure, pre")) return "failure";
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          const c = cs[cs.length - 1];
          if (!c) {
            const list = document.querySelector("#list");
            if (list && !list.hidden && (location.hash === "" || location.hash === "#")) return "ended";
            return "waiting";
          }
          const gm = c.__gmGame;
          if (!gm) return "waiting";
          const activeDialog = gm.dialogs?.active ?? null;
          const anyErrorQueued = Boolean(gm.dialogs?.queue?.some?.((d) => d && d.kind === "error"));
          if (activeDialog?.kind === "error" || anyErrorQueued) return "error_dialog";
          if (gm.ended) return "ended";
          if (gm.room && typeof gm.steps === "number" && gm.steps > 0) return "ready";
          return "waiting";
        })()`;
  while (Date.now() < deadline) {
    const errs = collectSessionErrors(cdp, sessionId, fromEventIndex);
    if (errs.threw) return { state: "failure", startupMs: null };
    if (errs.errorDialogCount > 0) return { state: "error_dialog", startupMs: null };
    const res = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
    const state = res?.result?.value;
    if (state === "ready") return { state: "ready", startupMs: Math.round(performance.now() - navStartMs) };
    if (state === "ended") return { state: "ended", startupMs: Math.round(performance.now() - navStartMs) };
    if (state === "error_dialog") return { state: "error_dialog", startupMs: null };
    if (state === "failure") return { state: "failure", startupMs: null };
    await sleep(25);
  }
  return { state: "timeout", startupMs: null };
}

async function armChildTimer(cdp: Cdp, sessionId: string): Promise<void> {
  await cdp.send(
    "Runtime.evaluate",
    {
      expression: `(() => {
        if (window.__smokeChildObs) window.__smokeChildObs.disconnect();
        window.__smokeChildCreatedAt = null;
        const obs = new MutationObserver(() => {
          if (document.querySelectorAll("canvas").length >= 2 && window.__smokeChildCreatedAt === null) {
            window.__smokeChildCreatedAt = performance.now();
            obs.disconnect();
          }
        });
        obs.observe(document.body, { childList: true, subtree: true });
        window.__smokeChildObs = obs;
      })()`,
      returnByValue: true,
    },
    sessionId,
  );
}

async function waitForChildGame(
  cdp: Cdp,
  sessionId: string,
  fromEventIndex: number,
  timeoutMs = CHILD_TIMEOUT_MS,
): Promise<BootOutcome> {
  const fallbackStart = performance.now();
  const deadline = Date.now() + timeoutMs;
  const expr = `(() => {
    if (document.querySelector(".failure, pre")) return { state: "failure", elapsed: null };
    const all = [...document.querySelectorAll("canvas")];
    if (all.length < 2) return { state: "waiting", elapsed: null };
    const visible = all.filter((c) => getComputedStyle(c).display !== "none");
    const c = visible[visible.length - 1];
    const gm = c && c !== all[0] ? c.__gmGame : null;
    if (!gm) return { state: "waiting", elapsed: null };
    const elapsed = window.__smokeChildCreatedAt !== null ? Math.round(performance.now() - window.__smokeChildCreatedAt) : null;
    const activeDialog = gm.dialogs?.active ?? null;
    const anyErrorQueued = Boolean(gm.dialogs?.queue?.some?.((d) => d && d.kind === "error"));
    if (activeDialog?.kind === "error" || anyErrorQueued) return { state: "error_dialog", elapsed };
    if (gm.ended) return { state: "ended", elapsed };
    if (gm.room && typeof gm.steps === "number" && gm.steps > 0) return { state: "ready", elapsed };
    return { state: "waiting", elapsed: null };
  })()`;
  while (Date.now() < deadline) {
    const errs = collectSessionErrors(cdp, sessionId, fromEventIndex);
    if (errs.threw) return { state: "failure", startupMs: null };
    if (errs.errorDialogCount > 0) return { state: "error_dialog", startupMs: null };
    const res = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
    const val = res?.result?.value as { state: string; elapsed: number | null } | undefined;
    if (val?.state === "ready") {
      return { state: "ready", startupMs: val.elapsed ?? Math.round(performance.now() - fallbackStart) };
    }
    if (val?.state === "ended") {
      return { state: "ended", startupMs: val.elapsed ?? Math.round(performance.now() - fallbackStart) };
    }
    if (val?.state === "error_dialog") return { state: "error_dialog", startupMs: null };
    if (val?.state === "failure") return { state: "failure", startupMs: null };
    await sleep(25);
  }
  return { state: "timeout", startupMs: null };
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
export function buildCaptureTicksExpression(sampleMs: number, options: { expectChild?: boolean } = {}): string {
  const expectChild = Boolean(options.expectChild);
  return `(async () => {
        const expectChild = ${expectChild};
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
          const all = [...document.querySelectorAll("canvas")];
          const cs = all.filter((c) => getComputedStyle(c).display !== "none");
          return { allCount: all.length, canvas: cs[cs.length - 1] ?? null };
        };
        const snap = (nowMs) => {
          const { allCount, canvas: c } = pick();
          if (expectChild && allCount < 2) {
            return {
              nowMs,
              engine: "gm",
              instanceId: 0,
              steps: null,
              targetSpeed: null,
              hostMusicHoldMs: null,
              hostGfxHoldMs: null,
              musicWaiting: false,
              midiWaiting: false,
              gfxSleepWaiting: false,
              errorDialogOpen: false,
              messageDialogOpen: false,
              ended: true,
            };
          }
          const gm = c?.__gmGame ?? null;
          const flx = c?.__flxHost ?? null;
          const mmf = c?.__mmfHost ?? null;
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
              musicWaiting: Boolean(gm.music?.isWaiting?.()),
              midiWaiting: Boolean(gm.audio?.isWaiting?.()),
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
              midiWaiting: false,
              gfxSleepWaiting: false,
              errorDialogOpen: false,
              messageDialogOpen: false,
              ended: false,
            };
          }
          if (mmf && typeof mmf.steps === "number") {
            const rate = Number(mmf.frameRate ?? 0);
            return {
              nowMs,
              engine: "mmf2",
              instanceId: idOf(mmf),
              steps: mmf.steps,
              targetSpeed: rate > 0 ? rate : null,
              hostMusicHoldMs: null,
              hostGfxHoldMs: null,
              musicWaiting: false,
              midiWaiting: false,
              gfxSleepWaiting: false,
              errorDialogOpen: false,
              messageDialogOpen: false,
              ended: Boolean(mmf.ended),
            };
          }
          const list = typeof document !== "undefined" ? document.querySelector?.("#list") : null;
          const returnedToSiteList = Boolean(
            !expectChild &&
              !c &&
              ((list && !list.hidden) ||
                (typeof location !== "undefined" && (location.hash === "" || location.hash === "#"))),
          );
          return {
            nowMs,
            engine: "unknown",
            instanceId: idOf(c),
            steps: null,
            targetSpeed: null,
            hostMusicHoldMs: null,
            hostGfxHoldMs: null,
            musicWaiting: false,
            midiWaiting: false,
            gfxSleepWaiting: false,
            errorDialogOpen: false,
            messageDialogOpen: false,
            ended: returnedToSiteList,
          };
        };
        const ticks = [];
        const start = performance.now();
        const firstTick = snap(start);
        ticks.push(firstTick);
        if (firstTick.ended) return ticks;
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
            const tick = snap(now);
            ticks.push(tick);
            if (tick.ended || now - start >= ${sampleMs}) {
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

async function captureTicks(
  cdp: Cdp,
  sessionId: string,
  sampleMs: number,
  options: { expectChild?: boolean } = {},
): Promise<SampleTick[]> {
  const res = await cdp.send(
    "Runtime.evaluate",
    {
      expression: buildCaptureTicksExpression(sampleMs, options),
      awaitPromise: true,
      returnByValue: true,
    },
    sessionId,
  );
  return Array.isArray(res?.result?.value) ? (res.result.value as SampleTick[]) : [];
}

/**
 * Samples ticks with up to `MAX_RESAMPLES` retries when disturbed by a child handoff or heavy
 * hold (`activeMs < sampleMs * 0.5`), recording resample count and reason(s) on the result.
 */
export async function sampleStepRateWith(
  capture: () => Promise<SampleTick[]>,
  sampleMs: number,
  waitAfterHandoff: () => Promise<void> = async () => {
    await sleep(500);
  },
): Promise<SampleMeasurement> {
  const reasons: string[] = [];
  let last: SampleMeasurement = integrateSampleTicks([]);
  for (let attempt = 0; attempt <= MAX_RESAMPLES; attempt++) {
    const ticks = await capture();
    const resampledReason = reasons.length > 0 ? reasons.join(", ") : null;
    last = integrateSampleTicks(ticks, resampledReason, reasons.length);
    if (!last.measured || last.sawErrorDialog || last.ended) return last;

    const disturbedByHandoff = last.handoff;
    const heavilyHeld = last.activeMs < sampleMs * 0.5;
    if (!disturbedByHandoff && !heavilyHeld) return last;

    if (attempt < MAX_RESAMPLES) {
      const reason = disturbedByHandoff
        ? "handoff"
        : last.midiHoldMs > 0 && last.midiHoldMs >= last.musicHoldMs && last.midiHoldMs >= last.gfxHoldMs
          ? "midi hold"
          : last.musicHoldMs >= last.gfxHoldMs
            ? "music hold"
            : "sleep";
      reasons.push(reason);
      if (disturbedByHandoff) await waitAfterHandoff();
    }
  }
  return last;
}

async function sampleStepRate(
  cdp: Cdp,
  sessionId: string,
  sampleMs: number,
  options: { expectChild?: boolean } = {},
): Promise<SampleMeasurement> {
  return await sampleStepRateWith(() => captureTicks(cdp, sessionId, sampleMs, options), sampleMs);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let outDir: string | null = null;
  let distDir: string | null = null;
  let scriptOverridePath: string | null = null;
  let reportOnly = false;
  const filters: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else if (args[i] === "--dist") distDir = resolve(args[++i]!);
    else if (args[i] === "--script") scriptOverridePath = resolve(args[++i]!);
    else if (args[i] === "--report-only") reportOnly = true;
    else filters.push(args[i]!);
  }

  const scriptOverride = scriptOverridePath ? parseKeyScript(JSON.parse(readFileSync(scriptOverridePath, "utf8"))) : null;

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
  const lines: string[] = [SMOKE_TABLE_HEADER];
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
    console.log(SMOKE_TABLE_HEADER);

    // Run sequentially so SwiftShader CPU contention never skews step-rate measurements.
    for (const game of ordered) {
      const expectEngine: "gm" | "flixel" | "mmf2" =
        "engine" in game && game.engine === "flixel"
          ? "flixel"
          : "engine" in game && game.engine === "mmf2"
            ? "mmf2"
            : "gm";
      const bundleChildren = BUNDLE_CHILDREN[game.folder] ?? null;

      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Runtime.enable", {}, sessionId);
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);

      const eventStart = cdp.events.length;
      const navStartMs = performance.now();
      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/#/${game.folder}` }, sessionId);
      const boot = await waitForGame(cdp, sessionId, expectEngine, eventStart, navStartMs, BOOT_TIMEOUT_MS);

      if (boot.state !== "ready") {
        const errs = collectSessionErrors(cdp, sessionId, eventStart);
        const pageErr = await readPageFailure(cdp, sessionId);
        const threw = errs.threw || Boolean(pageErr);
        recordRow(
          classifyRow({
            folder: game.folder,
            sample: null,
            startupMs: boot.startupMs,
            threw,
            firstError: errs.firstError ?? pageErr,
            errorDialogCount: errs.errorDialogCount + (boot.state === "error_dialog" && errs.errorDialogCount === 0 ? 1 : 0),
            errorDialogText: errs.errorDialogText,
            timedOut: !threw && boot.state === "timeout",
            timeoutReason: `did not boot within ${BOOT_TIMEOUT_MS / 1000}s`,
            ended: boot.state === "ended",
            expectEnd: scriptOverride?.expectEnd ?? false,
          }),
        );
        await cdp.send("Target.closeTarget", { targetId });
        continue;
      }

      let expectEnd = false;
      if (bundleChildren && !scriptOverride) {
        // For bundles, sample the launcher itself first before launching children from it.
        await sleep(game.folder === "cactus-arcade-ii" ? 1800 : 1000);
      } else {
        await sleep(1000);
        if (scriptOverride) {
          expectEnd = scriptOverride.expectEnd;
          await runKeyScript(cdp, sessionId, scriptOverride.steps);
        } else {
          const keyScriptPath = join(ROOT, "apps", game.folder, "shots.keys.json");
          if (existsSync(keyScriptPath)) {
            const parsed = parseKeyScript(JSON.parse(readFileSync(keyScriptPath, "utf8")));
            expectEnd = parsed.expectEnd;
            await runKeyScript(cdp, sessionId, parsed.steps);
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
      }

      const sample = await sampleStepRate(cdp, sessionId, SAMPLE_MS);
      const errs = collectSessionErrors(cdp, sessionId, eventStart);
      const pageErr = await readPageFailure(cdp, sessionId);
      const threw = errs.threw || Boolean(pageErr);
      const launcherRow = classifyRow({
        folder: game.folder,
        sample,
        startupMs: boot.startupMs,
        threw,
        firstError: errs.firstError ?? pageErr,
        errorDialogCount: errs.errorDialogCount,
        errorDialogText: errs.errorDialogText,
        timedOut: false,
        expectEnd,
      });
      recordRow(launcherRow);

      // Launch three children from the launcher by key/mouse script, one row per child.
      if (bundleChildren && !scriptOverride && !launcherRow.threw && !launcherRow.timedOut && !launcherRow.ended) {
        for (let ci = 0; ci < bundleChildren.length; ci++) {
          const child = bundleChildren[ci]!;
          const childLabel = `${game.folder}/${child.id}`;
          const childEventStart = cdp.events.length;
          await armChildTimer(cdp, sessionId);
          await runKeyScript(cdp, sessionId, child.launch);
          const childBoot = await waitForChildGame(cdp, sessionId, childEventStart, CHILD_TIMEOUT_MS);
          if (childBoot.state !== "ready") {
            const cErrs = collectSessionErrors(cdp, sessionId, childEventStart);
            const cPageErr = await readPageFailure(cdp, sessionId);
            const cThrew = cErrs.threw || Boolean(cPageErr);
            recordRow(
              classifyRow({
                folder: childLabel,
                sample: null,
                startupMs: childBoot.startupMs,
                threw: cThrew,
                firstError: cErrs.firstError ?? cPageErr,
                errorDialogCount: cErrs.errorDialogCount + (childBoot.state === "error_dialog" && cErrs.errorDialogCount === 0 ? 1 : 0),
                errorDialogText: cErrs.errorDialogText,
                timedOut: !cThrew && childBoot.state === "timeout",
                timeoutReason: `child did not launch within ${CHILD_TIMEOUT_MS / 1000}s`,
                ended: childBoot.state === "ended",
                expectEnd: child.expectEnd,
              }),
            );
            // If a child failed to launch, remaining sequential launches on this launcher may be off.
            break;
          }

          await runKeyScript(cdp, sessionId, child.play);
          const childSample = await sampleStepRate(cdp, sessionId, SAMPLE_MS, { expectChild: true });
          const cErrs = collectSessionErrors(cdp, sessionId, childEventStart);
          const cPageErr = await readPageFailure(cdp, sessionId);
          const cThrew = cErrs.threw || Boolean(cPageErr);
          const childRow = classifyRow({
            folder: childLabel,
            sample: childSample,
            startupMs: childBoot.startupMs,
            threw: cThrew,
            firstError: cErrs.firstError ?? cPageErr,
            errorDialogCount: cErrs.errorDialogCount,
            errorDialogText: cErrs.errorDialogText,
            timedOut: false,
            expectEnd: child.expectEnd,
          });
          recordRow(childRow);

          if (child.exit && ci < bundleChildren.length - 1) {
            const returned = await waitForLauncherReturn(cdp, sessionId, child.exit);
            if (!returned) {
              const nextChild = bundleChildren[ci + 1]!;
              recordRow(
                classifyRow({
                  folder: `${game.folder}/${nextChild.id}`,
                  sample: null,
                  startupMs: null,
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
