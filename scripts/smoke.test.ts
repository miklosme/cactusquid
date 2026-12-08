import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import arcade1App from "../apps/cactus-arcade/game.ts";
import arcade2App from "../apps/cactus-arcade-ii/game.ts";
import {
  BUNDLE_SPECS,
  formatBundleRow,
  summarizeBundleCheck,
  type BundleChildResult,
} from "./bundle-check.ts";
import {
  buildCaptureTicksExpression,
  classifyRow,
  FAST_RATIO,
  formatRow,
  integrateSampleTicks,
  MIN_ACTIVE_MS,
  parseKeyScript,
  sampleStepRateWith,
  SLOW_RATIO,
  SMOKE_TABLE_HEADER,
  summarizeRun,
  type SampleTick,
} from "./smoke.ts";
import { STATUS_SCOPE_NOTE } from "./status.ts";

const ROOT = resolve(import.meta.dir, "..");

function makeTicks(
  count: number,
  stepMs: number,
  build: (i: number, nowMs: number) => Partial<SampleTick>,
): SampleTick[] {
  const ticks: SampleTick[] = [];
  for (let i = 0; i <= count; i++) {
    const nowMs = i * stepMs;
    ticks.push({
      nowMs,
      engine: "gm",
      instanceId: 1,
      steps: i,
      targetSpeed: 60,
      hostMusicHoldMs: null,
      hostGfxHoldMs: null,
      musicWaiting: false,
      midiWaiting: false,
      gfxSleepWaiting: false,
      errorDialogOpen: false,
      messageDialogOpen: false,
      ended: false,
      ...build(i, nowMs),
    });
  }
  return ticks;
}

describe("smoke instrument row classification, sampling and summary", () => {
  test("healthy game at room speed reports startup time, wall and active steps/s, held time, and ok", () => {
    // 180 ticks * 16.6667 ms = 3000 ms, 1 step per tick = 60 steps/s at target 60.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: i, targetSpeed: 60 })));
    const row = classifyRow({
      folder: "steady-game",
      sample,
      startupMs: 420,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.startupMs).toBe(420);
    expect(row.wallStepsPerSec).toBe(60);
    expect(row.stepsPerSec).toBe(60);
    expect(row.targetSpeed).toBe(60);
    expect(row.ratio).toBe(1);
    expect(row.heldMs).toBe(0);
    expect(row.resampled).toBe(false);
    expect(SMOKE_TABLE_HEADER).toContain("boot");
    expect(SMOKE_TABLE_HEADER).toContain("wall");
    expect(SMOKE_TABLE_HEADER).toContain("active");
    expect(SMOKE_TABLE_HEADER).toContain("held");
    const formatted = formatRow(row);
    expect(formatted).toContain("420ms");
    expect(formatted).toContain("   60.0    60.0     60   1.00     0ms  ok");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(true);
    expect(summary.exitCode).toBe(0);
    expect(summary.okCount).toBe(1);
    expect(summary.endedCount).toBe(0);
  });

  test("slow game below SLOW_RATIO fails with status slow", () => {
    // 30 steps/s against target 60 -> 0.50x < 0.75x.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: Math.floor(i / 2), targetSpeed: 60 })));
    const row = classifyRow({
      folder: "slow-game",
      sample,
      startupMs: 310,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("slow");
    expect(row.slow).toBe(true);
    expect(row.ratio).toBeLessThan(SLOW_RATIO);
    expect(formatRow(row)).toContain("SLOW");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.slowCount).toBe(1);
    expect(summary.okCount).toBe(0);
    expect(summary.exitCode).toBe(1);
  });

  test("fast game above FAST_RATIO fails with status fast", () => {
    // 120 steps/s against target 60 -> 2.00x > 1.25x.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: i * 2, targetSpeed: 60 })));
    const row = classifyRow({
      folder: "fast-game",
      sample,
      startupMs: 250,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("fast");
    expect(row.fast).toBe(true);
    expect(row.ratio).toBeGreaterThan(FAST_RATIO);
    expect(formatRow(row)).toContain("FAST");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.fastCount).toBe(1);
    expect(summary.okCount).toBe(0);
    expect(summary.exitCode).toBe(1);
  });

  test("thrown error fails with status threw", () => {
    const sample = integrateSampleTicks(makeTicks(60, 1000 / 60, (i) => ({ steps: i, targetSpeed: 60 })));
    const row = classifyRow({
      folder: "broken-game",
      sample,
      startupMs: 500,
      threw: true,
      firstError: "ReferenceError: boom",
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("threw");
    expect(row.threw).toBe(true);
    expect(formatRow(row)).toContain("THREW: ReferenceError: boom");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.threwCount).toBe(1);
    expect(summary.okCount).toBe(0);
    expect(summary.exitCode).toBe(1);
  });

  test("open error dialog is its own failing status, never ok", () => {
    // Case 1: console logged an error dialog.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: i, targetSpeed: 60 })));
    const row1 = classifyRow({
      folder: "dialog-console",
      sample,
      startupMs: 400,
      threw: false,
      firstError: null,
      errorDialogCount: 1,
      errorDialogText: "Unknown variable foo",
      timedOut: false,
    });
    expect(row1.status).toBe("error_dialog");
    expect(row1.errorDialogCount).toBe(1);
    expect(formatRow(row1)).toContain("ERROR DIALOG (1)");
    expect(formatRow(row1)).not.toContain(" ok");

    // Case 2: error dialog observed directly on game.dialogs.active without console message.
    const openSample = integrateSampleTicks(
      makeTicks(60, 1000 / 60, (i) => ({ steps: 10, targetSpeed: 60, errorDialogOpen: i >= 10 })),
    );
    const row2 = classifyRow({
      folder: "dialog-live",
      sample: openSample,
      startupMs: 400,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row2.status).toBe("error_dialog");
    expect(row2.errorDialogCount).toBe(1);

    const summary = summarizeRun([row1, row2]);
    expect(summary.passed).toBe(false);
    expect(summary.errorDialogCount).toBe(2);
    expect(summary.okCount).toBe(0);
    expect(summary.exitCode).toBe(1);
  });

  test("game ending during the sample is ENDED and fails unless the script expects it", () => {
    // Runs at 60 fps for 1.0 s (60 steps), then ends at tick 61.
    const endingTicks = makeTicks(120, 1000 / 60, (i) =>
      i <= 60
        ? { steps: i, targetSpeed: 60, ended: false }
        : { engine: "unknown", steps: null, targetSpeed: null, ended: true },
    );
    const sample = integrateSampleTicks(endingTicks);
    expect(sample.ended).toBe(true);
    expect(sample.measured).toBe(true);
    expect(sample.steps).toBe(60);

    // Unexpected end: status is ended and run fails.
    const unexpected = classifyRow({
      folder: "early-quit",
      sample,
      startupMs: 300,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(unexpected.status).toBe("ended");
    expect(unexpected.ended).toBe(true);
    expect(unexpected.expectedEnd).toBe(false);
    expect(formatRow(unexpected)).toContain("ENDED");
    expect(formatRow(unexpected)).not.toContain("expected");

    const failSummary = summarizeRun([unexpected]);
    expect(failSummary.passed).toBe(false);
    expect(failSummary.exitCode).toBe(1);
    expect(failSummary.endedCount).toBe(1);
    expect(failSummary.expectedEndCount).toBe(0);
    expect(failSummary.line).toContain("ENDED 1");

    // Expected end (script declared expectEnd: true): still status ended, but passes.
    const expected = classifyRow({
      folder: "planned-quit",
      sample,
      startupMs: 300,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
      expectEnd: true,
    });
    expect(expected.status).toBe("ended");
    expect(expected.ended).toBe(true);
    expect(expected.expectedEnd).toBe(true);
    expect(formatRow(expected)).toContain("ENDED (expected)");

    const passSummary = summarizeRun([expected]);
    expect(passSummary.passed).toBe(true);
    expect(passSummary.exitCode).toBe(0);
    expect(passSummary.endedCount).toBe(0);
    expect(passSummary.expectedEndCount).toBe(1);
    expect(passSummary.line).toContain("ENDED 0 (+1 expected)");

    // Ended during boot / before sampling (sample is null): still classified as ended, not not_measured.
    const endedBeforeSample = classifyRow({
      folder: "ended-at-boot",
      sample: null,
      startupMs: 120,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
      ended: true,
    });
    expect(endedBeforeSample.status).toBe("ended");
    expect(summarizeRun([endedBeforeSample]).exitCode).toBe(1);
  });

  test("boot timeout is a failing status with no fake ratio or startup time", () => {
    const row = classifyRow({
      folder: "hung-boot",
      sample: null,
      startupMs: null,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: true,
      timeoutReason: "did not boot within 20s",
    });
    expect(row.status).toBe("timeout");
    expect(row.timedOut).toBe(true);
    expect(row.startupMs).toBeNull();
    expect(row.wallStepsPerSec).toBeNull();
    expect(row.ratio).toBeNull();
    expect(row.stepsPerSec).toBeNull();
    const formatted = formatRow(row);
    expect(formatted).toContain("TIMEOUT: did not boot within 20s");
    expect(formatted).toContain("      -       -       -      -      -       -");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.timeoutCount).toBe(1);
    expect(summary.exitCode).toBe(1);
  });

  test("fully held sample (music or sleep) fails with status held and shows 0.0 wall-clock steps/s", () => {
    const heldTicks = makeTicks(180, 1000 / 60, () => ({
      steps: 42,
      targetSpeed: 60,
      musicWaiting: true,
    }));
    const sample = integrateSampleTicks(heldTicks);
    expect(sample.activeMs).toBeLessThan(MIN_ACTIVE_MS);
    expect(sample.musicHoldMs).toBeGreaterThan(2900);
    expect(sample.wallStepsPerSec).toBe(0);

    const row = classifyRow({
      folder: "stalled-music",
      sample,
      startupMs: 410,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("held");
    expect(row.held).toBe(true);
    expect(row.wallStepsPerSec).toBe(0);
    expect(row.stepsPerSec).toBeNull();
    expect(row.ratio).toBeNull();
    expect(row.heldMs).toBeGreaterThan(2900);
    expect(formatRow(row)).toContain("HELD");
    expect(formatRow(row)).toContain("    0.0       -      -      -");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.heldCount).toBe(1);
    expect(summary.exitCode).toBe(1);
  });

  test("partial sleep, music and MIDI holds report wall-clock rate next to hold-corrected rate and hold breakdown", () => {
    // 180 ticks * 16.6667 ms = 3000 ms:
    //   0..30  (500ms): music hold, 0 steps
    //   31..60 (500ms): MIDI hold, 0 steps
    //   61..90 (500ms): sleep hold, 0 steps
    //   91..180 (1500ms): running at 60 fps -> 90 steps
    // Wall-clock rate = 90 / 3.0s = 30.0 steps/s; active rate = 90 / 1.5s = 60.0 steps/s; held = 1500ms.
    const ticks = makeTicks(180, 1000 / 60, (i) => {
      if (i <= 30) return { steps: 100, targetSpeed: 60, musicWaiting: true };
      if (i <= 60) return { steps: 100, targetSpeed: 60, midiWaiting: true };
      if (i <= 90) return { steps: 100, targetSpeed: 60, gfxSleepWaiting: true };
      return { steps: 100 + (i - 90), targetSpeed: 60 };
    });
    const sample = integrateSampleTicks(ticks);
    const row = classifyRow({
      folder: "mixed-holds",
      sample,
      startupMs: 520,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.wallStepsPerSec).toBeCloseTo(30.0, 0);
    expect(row.stepsPerSec).toBeCloseTo(60.0, 0);
    expect(row.ratio).toBeCloseTo(1.0, 1);
    expect(row.musicHoldMs).toBeGreaterThan(450);
    expect(row.midiHoldMs).toBeGreaterThan(450);
    expect(row.gfxHoldMs).toBeGreaterThan(450);
    expect(row.heldMs).toBeGreaterThan(1450);
    expect(row.note).toContain("music 0.5s");
    expect(row.note).toContain("midi 0.5s");
    expect(row.note).toContain("sleep 0.5s");
    const formatted = formatRow(row);
    expect(formatted).toContain("520ms");
    expect(formatted).toContain("30.0");
    expect(formatted).toContain("60.0");
    expect(formatted).toContain("1500ms");
    expect(formatted).toContain("ok (held music 0.5s, midi 0.5s, sleep 0.5s)");
  });

  test("host hold counters (__gmHostStats) take precedence over polling flags and separate MIDI holds", () => {
    // 180 ticks = 3000 ms; 600ms music + 400ms MIDI + 500ms sleep -> 1500ms active -> 90 steps at 60 fps.
    const ticks = makeTicks(180, 1000 / 60, (i) => {
      const t = i * (1000 / 60);
      const musicHold = Math.min(1000, t);
      const gfxHold = t >= 1000 ? Math.min(500, t - 1000) : 0;
      const steps = i <= 90 ? 0 : i - 90;
      return {
        steps,
        targetSpeed: 60,
        hostMusicHoldMs: musicHold,
        hostGfxHoldMs: gfxHold,
        musicWaiting: t < 600,
        midiWaiting: t >= 600 && t < 1000,
        gfxSleepWaiting: false,
      };
    });
    const sample = integrateSampleTicks(ticks);
    expect(sample.musicHoldMs).toBeCloseTo(600, -1);
    expect(sample.midiHoldMs).toBeCloseTo(400, -1);
    expect(sample.gfxHoldMs).toBeCloseTo(500, -1);
    expect(sample.heldMs).toBeCloseTo(1500, -1);
    expect(sample.activeMs).toBeCloseTo(1500, -1);
    expect(sample.wallStepsPerSec).toBeCloseTo(30.0, 1);
    expect(sample.stepsPerSec).toBeCloseTo(60.0, 1);
    expect(sample.ratio).toBeCloseTo(1.0, 2);
  });

  test("resampled row explicitly reports resample count and reason, and early end is never resampled", async () => {
    // Attempt 0: heavily held by MIDI (2.2s held, 0.8s active < 1.5s threshold).
    // Attempt 1: clean 60 fps.
    let calls = 0;
    const sample = await sampleStepRateWith(
      async () => {
        calls++;
        if (calls === 1) {
          return makeTicks(180, 1000 / 60, (i) =>
            i <= 132 ? { steps: 10, targetSpeed: 60, midiWaiting: true } : { steps: 10 + (i - 132), targetSpeed: 60 },
          );
        }
        return makeTicks(180, 1000 / 60, (i) => ({ steps: 58 + i, targetSpeed: 60 }));
      },
      3000,
      async () => {},
    );
    expect(calls).toBe(2);
    expect(sample.resampled).toBe(true);
    expect(sample.resampleCount).toBe(1);
    expect(sample.resampledReason).toBe("midi hold");

    const row = classifyRow({
      folder: "resampled-midi",
      sample,
      startupMs: 600,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.resampled).toBe(true);
    expect(row.resampleCount).toBe(1);
    expect(row.resampledReason).toBe("midi hold");
    expect(row.note).toContain("resampled 1x (midi hold)");
    expect(formatRow(row)).toContain("ok (resampled 1x (midi hold))");

    // Early end on attempt 0 must return immediately without resampling.
    let endCalls = 0;
    const endedSample = await sampleStepRateWith(
      async () => {
        endCalls++;
        return makeTicks(60, 1000 / 60, (i) => ({ steps: i, targetSpeed: 60, ended: i >= 30 }));
      },
      3000,
      async () => {},
    );
    expect(endCalls).toBe(1);
    expect(endedSample.ended).toBe(true);
    expect(endedSample.resampled).toBe(false);
  });

  test("room speed change mid-sample integrates expected steps step by step", () => {
    // First 90 ticks (1.5 s) at 30 fps (45 steps), next 90 ticks (1.5 s) at 60 fps (90 steps) -> 135/135 = 1.00x.
    let steps = 0;
    const ticks = makeTicks(180, 1000 / 60, (i) => {
      if (i > 0) steps += i <= 90 ? (i % 2 === 0 ? 1 : 0) : 1;
      return { steps, targetSpeed: i <= 90 ? 30 : 60 };
    });
    const sample = integrateSampleTicks(ticks);
    expect(sample.roomSpeeds).toEqual([30, 60]);
    expect(sample.ratio).toBeCloseTo(1.0, 2);
    const row = classifyRow({
      folder: "speed-change",
      sample,
      startupMs: 350,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.note).toContain("speeds 30->60");
  });

  test("child handoff mid-sample is flagged so the sampler retries", () => {
    const ticks = makeTicks(60, 1000 / 60, (i) => ({
      instanceId: i < 30 ? 1 : 2,
      steps: i < 30 ? i : i - 30,
      targetSpeed: 60,
    }));
    const sample = integrateSampleTicks(ticks);
    expect(sample.handoff).toBe(true);
  });

  test("unmeasured engine reports not measured with no ratio, while Flixel __flxHost measures against stage.frameRate", () => {
    const unmeasured = integrateSampleTicks(
      makeTicks(60, 1000 / 60, () => ({ engine: "unknown", steps: null, targetSpeed: null })),
    );
    const rowUnmeasured = classifyRow({
      folder: "hot-throttle",
      sample: unmeasured,
      startupMs: null,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(rowUnmeasured.status).toBe("not_measured");
    expect(rowUnmeasured.ratio).toBeNull();
    expect(rowUnmeasured.stepsPerSec).toBeNull();
    expect(rowUnmeasured.wallStepsPerSec).toBeNull();
    expect(rowUnmeasured.targetSpeed).toBeNull();
    const formatted = formatRow(rowUnmeasured);
    expect(formatted).toContain("      -       -       -      -      -       -  not measured");

    // When __flxHost is present (preloader 30 fps -> gameplay 60 fps):
    let flxSteps = 0;
    const flxSample = integrateSampleTicks(
      makeTicks(180, 1000 / 60, (i) => {
        if (i > 0) flxSteps += i <= 60 ? (i % 2 === 0 ? 1 : 0) : 1;
        return { engine: "flixel", steps: flxSteps, targetSpeed: i <= 60 ? 30 : 60 };
      }),
    );
    const rowFlx = classifyRow({
      folder: "hot-throttle",
      sample: flxSample,
      startupMs: 900,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(rowFlx.status).toBe("ok");
    expect(rowFlx.ratio).toBeCloseTo(1.0, 2);

    // When __mmfHost is present (60 fps normal gameplay):
    const mmfSample = integrateSampleTicks(
      makeTicks(180, 1000 / 60, (i) => ({ engine: "mmf2", steps: i, targetSpeed: 60 })),
    );
    const rowMmf = classifyRow({
      folder: "dungeon",
      sample: mmfSample,
      startupMs: 300,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(rowMmf.status).toBe("ok");
    expect(rowMmf.ratio).toBeCloseTo(1.0, 2);
  });

  test("zero rows always fails the run, and --report-only suppresses non-zero exit for non-ok rows", () => {
    const empty = summarizeRun([]);
    expect(empty.passed).toBe(false);
    expect(empty.exitCode).toBe(1);
    expect(empty.line).toContain("0 rows");

    const emptyReportOnly = summarizeRun([], { reportOnly: true });
    expect(emptyReportOnly.passed).toBe(false);
    expect(emptyReportOnly.exitCode).toBe(1);

    const slowRow = classifyRow({
      folder: "slow",
      sample: integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: Math.floor(i / 2), targetSpeed: 60 }))),
      startupMs: 300,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(summarizeRun([slowRow]).exitCode).toBe(1);
    expect(summarizeRun([slowRow], { reportOnly: true }).exitCode).toBe(0);
  });

  test("parseKeyScript supports both plain step arrays and { steps, expectEnd } objects", () => {
    expect(parseKeyScript([{ wait: 500 }])).toEqual({ steps: [{ wait: 500 }], expectEnd: false });
    expect(parseKeyScript({ steps: [{ key: "Escape" }], expectEnd: true })).toEqual({
      steps: [{ key: "Escape" }],
      expectEnd: true,
    });
    expect(() => parseKeyScript({ bad: true })).toThrow();
  });

  test("site/index.html declares an inline icon link to suppress /favicon.ico 404s", () => {
    const html = readFileSync(join(ROOT, "site", "index.html"), "utf8");
    expect(html).toMatch(/<link\s+rel=["']icon["']\s+href=["']data:/i);
  });

  test("fallback polling in captureTicks detects MIDI holds via audio.isWaiting() and early game end", async () => {
    const runCapture = async (
      sampleMs: number,
      options: { expectChild?: boolean },
      onFrameAdvance: (
        frame: number,
        state: { steps: number; midiWaiting: boolean; ended: boolean; canvases: number; hash: string },
      ) => void,
    ): Promise<SampleTick[]> => {
      const state = { steps: 10, midiWaiting: true, ended: false, canvases: options.expectChild ? 2 : 1, hash: "#/demo" };
      const makeCanvas = () => ({
        __gmGame: {
          room: { speed: 60 },
          get steps() {
            return state.steps;
          },
          music: { isWaiting: () => false },
          audio: { isWaiting: () => state.midiWaiting },
          gfx: { pendingWaitMs: () => 0, queue: { items: [] } },
          dialogs: { active: null, queue: [] },
          get ended() {
            return state.ended;
          },
        },
        // Deliberately omit __gmHostStats to exercise the fallback polling path.
      });
      const canvasA = makeCanvas();
      const canvasB = makeCanvas();
      let nowMs = 0;
      let frame = 0;
      const fakeDocument = {
        querySelectorAll: () => (state.canvases === 2 ? [canvasA, canvasB] : state.canvases === 1 ? [canvasA] : []),
        querySelector: (sel: string) => (sel === "#list" ? { hidden: state.canvases > 0 } : null),
      };
      const fakeLocation = {
        get hash() {
          return state.hash;
        },
      };
      const fakeGetComputedStyle = () => ({ display: "block" });
      const fakePerformance = { now: () => nowMs };
      const fakeRaf = (cb: () => void) => {
        frame++;
        nowMs = frame * (1000 / 60);
        onFrameAdvance(frame, state);
        queueMicrotask(cb);
        return frame;
      };
      const expr = buildCaptureTicksExpression(sampleMs, options);
      const runner = new Function(
        "document",
        "location",
        "getComputedStyle",
        "performance",
        "requestAnimationFrame",
        `return ${expr};`,
      );
      return (await runner(fakeDocument, fakeLocation, fakeGetComputedStyle, fakePerformance, fakeRaf)) as SampleTick[];
    };

    // Case 1: full-window MIDI hold -> HELD with midiHoldMs populated.
    const fullHeldTicks = await runCapture(1000, {}, () => {});
    expect(fullHeldTicks.length).toBeGreaterThan(50);
    expect(fullHeldTicks.every((t) => t.hostMusicHoldMs === null && t.midiWaiting === true)).toBe(true);
    const fullSample = integrateSampleTicks(fullHeldTicks);
    expect(fullSample.midiHoldMs).toBeGreaterThan(950);
    expect(fullSample.activeMs).toBeLessThan(MIN_ACTIVE_MS);
    const fullRow = classifyRow({
      folder: "midi-held",
      sample: fullSample,
      startupMs: 300,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(fullRow.status).toBe("held");
    expect(fullRow.held).toBe(true);
    expect(fullRow.midiHoldMs).toBeGreaterThan(950);

    // Case 2: partial MIDI hold (first 1.5 s held by MIDI, next 1.5 s running at 60 fps) -> subtracted, row is ok, wall < active.
    const partialTicks = await runCapture(3000, {}, (f, state) => {
      if (f <= 90) {
        state.midiWaiting = true;
      } else {
        state.midiWaiting = false;
        state.steps++;
      }
    });
    const partialSample = integrateSampleTicks(partialTicks);
    expect(partialSample.midiHoldMs).toBeGreaterThan(1400);
    expect(partialSample.activeMs).toBeGreaterThan(1400);
    expect(partialSample.wallStepsPerSec).toBeCloseTo(30.0, 0);
    expect(partialSample.stepsPerSec).toBeCloseTo(60.0, 0);
    expect(partialSample.ratio).toBeCloseTo(1.0, 1);

    // Case 3: top-level site game ends mid-sample (canvas removed, hash cleared) -> stops sampling and marks ended.
    const siteEndTicks = await runCapture(3000, {}, (f, state) => {
      state.midiWaiting = false;
      if (f < 40) {
        state.steps++;
      } else {
        state.canvases = 0;
        state.hash = "";
      }
    });
    expect(siteEndTicks.length).toBe(41);
    const siteEndSample = integrateSampleTicks(siteEndTicks);
    expect(siteEndSample.ended).toBe(true);
    expect(
      classifyRow({
        folder: "site-ended",
        sample: siteEndSample,
        startupMs: 250,
        threw: false,
        firstError: null,
        errorDialogCount: 0,
        timedOut: false,
      }).status,
    ).toBe("ended");

    // Case 4: bundle child closes mid-sample (canvas count drops 2 -> 1) -> marks ended rather than sampling launcher.
    const childEndTicks = await runCapture(3000, { expectChild: true }, (f, state) => {
      state.midiWaiting = false;
      if (f < 30) {
        state.steps++;
      } else {
        state.canvases = 1;
      }
    });
    expect(childEndTicks.length).toBe(31);
    expect(integrateSampleTicks(childEndTicks).ended).toBe(true);
  });
});

describe("bundle-check specification and status scope note", () => {
  test("BUNDLE_SPECS covers every child of both bundles with exact gameIds matching decompiled dumps", () => {
    const a1 = BUNDLE_SPECS.find((b) => b.id === "cactus-arcade")!;
    const a2 = BUNDLE_SPECS.find((b) => b.id === "cactus-arcade-ii")!;
    expect(a1.children.length).toBe(17);
    expect(a2.children.length).toBe(18);
    expect(new Set(a1.children.map((c) => c.id))).toEqual(new Set(Object.keys(arcade1App.programs ?? {})));
    expect(new Set(a2.children.map((c) => c.id))).toEqual(new Set(Object.keys(arcade2App.programs ?? {})));

    for (const bundle of BUNDLE_SPECS) {
      const appPrograms = bundle.id === "cactus-arcade" ? arcade1App.programs! : arcade2App.programs!;
      for (const child of bundle.children) {
        const dumpPath = join(ROOT, "decompiled", appPrograms[child.id]!.dump);
        const { pack } = buildPack(dumpPath);
        expect(pack.settings.gameId).toBe(child.gameId);
        const firstRoomName = pack.rooms[pack.roomOrder[0]!]?.name;
        expect(firstRoomName).toBeDefined();
        expect(child.firstRooms).toContain(firstRoomName!);
      }
    }
  });

  test("summarizeBundleCheck fails non-zero when any child fails to launch or return", () => {
    const okRow: BundleChildResult = {
      bundle: "cactus-arcade",
      index: 0,
      id: "trash",
      passed: true,
      bootMs: 400,
      firstRoom: "room2",
      playRoom: "room0",
      playSteps: 180,
      returnedToLauncher: true,
      launcherRoomAfter: "room0",
      error: null,
      note: null,
    };
    const failRow: BundleChildResult = {
      bundle: "cactus-arcade",
      index: 1,
      id: "clean",
      passed: false,
      bootMs: null,
      firstRoom: null,
      playRoom: null,
      playSteps: 0,
      returnedToLauncher: false,
      launcherRoomAfter: null,
      error: "child did not launch into a running child canvas within 20s",
      note: null,
    };
    expect(formatBundleRow(okRow)).toContain("ok");
    expect(formatBundleRow(failRow)).toContain("FAIL:");
    expect(summarizeBundleCheck([okRow]).exitCode).toBe(0);
    expect(summarizeBundleCheck([okRow, failRow]).exitCode).toBe(1);
    expect(summarizeBundleCheck([okRow, failRow]).failedCount).toBe(1);
    expect(summarizeBundleCheck([]).exitCode).toBe(1);
  });

  test("STATUS_SCOPE_NOTE plainly states what a status row does not show", () => {
    expect(STATUS_SCOPE_NOTE).toContain("late room");
    expect(STATUS_SCOPE_NOTE).toContain("shared files between bundle children");
    expect(STATUS_SCOPE_NOTE).toContain("sound");
  });
});
