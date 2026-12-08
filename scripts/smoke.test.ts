import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildCaptureTicksExpression,
  classifyRow,
  FAST_RATIO,
  formatRow,
  integrateSampleTicks,
  MIN_ACTIVE_MS,
  SLOW_RATIO,
  summarizeRun,
  type SampleTick,
} from "./smoke.ts";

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
  test("healthy game at room speed is ok and passes", () => {
    // 180 ticks * 16.6667 ms = 3000 ms, 1 step per tick = 60 steps/s at target 60.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: i, targetSpeed: 60 })));
    const row = classifyRow({
      folder: "steady-game",
      sample,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.ratio).toBe(1);
    expect(row.stepsPerSec).toBe(60);
    expect(row.targetSpeed).toBe(60);
    expect(formatRow(row)).toContain("  1.00  ok");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(true);
    expect(summary.exitCode).toBe(0);
    expect(summary.okCount).toBe(1);
  });

  test("slow game below SLOW_RATIO fails with status slow", () => {
    // 30 steps/s against target 60 -> 0.50x < 0.75x.
    const sample = integrateSampleTicks(makeTicks(180, 1000 / 60, (i) => ({ steps: Math.floor(i / 2), targetSpeed: 60 })));
    const row = classifyRow({
      folder: "slow-game",
      sample,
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

  test("boot timeout is a failing status with no fake ratio", () => {
    const row = classifyRow({
      folder: "hung-boot",
      sample: null,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: true,
      timeoutReason: "did not boot within 20s",
    });
    expect(row.status).toBe("timeout");
    expect(row.timedOut).toBe(true);
    expect(row.ratio).toBeNull();
    expect(row.stepsPerSec).toBeNull();
    const formatted = formatRow(row);
    expect(formatted).toContain("TIMEOUT: did not boot within 20s");
    expect(formatted).toContain("      -      -      -");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.timeoutCount).toBe(1);
    expect(summary.exitCode).toBe(1);
  });

  test("fully held sample (music or sleep) fails with status held and no fake ratio", () => {
    const heldTicks = makeTicks(180, 1000 / 60, () => ({
      steps: 42,
      targetSpeed: 60,
      musicWaiting: true,
    }));
    const sample = integrateSampleTicks(heldTicks);
    expect(sample.activeMs).toBeLessThan(MIN_ACTIVE_MS);
    expect(sample.musicHoldMs).toBeGreaterThan(2900);

    const row = classifyRow({
      folder: "stalled-music",
      sample,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("held");
    expect(row.held).toBe(true);
    expect(row.ratio).toBeNull();
    expect(formatRow(row)).toContain("HELD");
    expect(formatRow(row)).toContain("      -      -      -");

    const summary = summarizeRun([row]);
    expect(summary.passed).toBe(false);
    expect(summary.heldCount).toBe(1);
    expect(summary.exitCode).toBe(1);
  });

  test("partial sleep and music holds are subtracted from active time and noted in the row", () => {
    // 90 ticks (1.5 s) held by sleep with 0 steps, then 90 ticks (1.5 s) running at 60 fps (90 steps).
    const ticks = makeTicks(180, 1000 / 60, (i) => {
      if (i <= 90) return { steps: 100, targetSpeed: 60, gfxSleepWaiting: true };
      return { steps: 100 + (i - 90), targetSpeed: 60, gfxSleepWaiting: false };
    });
    const sample = integrateSampleTicks(ticks);
    const row = classifyRow({
      folder: "slept-intro",
      sample,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(row.status).toBe("ok");
    expect(row.ratio).toBeCloseTo(1.0, 1);
    expect(row.gfxHoldMs).toBeGreaterThan(1400);
    expect(row.note).toContain("held");
    expect(formatRow(row)).toContain("ok (held");
  });

  test("host hold counters (__gmHostStats) take precedence over polling flags", () => {
    // 180 ticks * 16.6667 ms = 3000 ms; host reports 1000 ms music hold and 500 ms gfx hold -> 1500 ms active -> 90 steps at 60 fps.
    const ticks = makeTicks(180, 1000 / 60, (i) => {
      const musicHold = Math.min(1000, i * (1000 / 60));
      const gfxHold = i >= 60 ? Math.min(500, (i - 60) * (1000 / 60)) : 0;
      const steps = i <= 90 ? 0 : i - 90;
      return {
        steps,
        targetSpeed: 60,
        hostMusicHoldMs: musicHold,
        hostGfxHoldMs: gfxHold,
        musicWaiting: false,
        gfxSleepWaiting: false,
      };
    });
    const sample = integrateSampleTicks(ticks);
    expect(sample.musicHoldMs).toBeCloseTo(1000, 0);
    expect(sample.gfxHoldMs).toBeCloseTo(500, 0);
    expect(sample.activeMs).toBeCloseTo(1500, 0);
    expect(sample.ratio).toBeCloseTo(1.0, 2);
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
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(rowUnmeasured.status).toBe("not_measured");
    expect(rowUnmeasured.ratio).toBeNull();
    expect(rowUnmeasured.stepsPerSec).toBeNull();
    expect(rowUnmeasured.targetSpeed).toBeNull();
    const formatted = formatRow(rowUnmeasured);
    expect(formatted).toContain("      -      -      -  not measured");

    // When T6's __flxHost is present (preloader 30 fps -> gameplay 60 fps):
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
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(rowFlx.status).toBe("ok");
    expect(rowFlx.ratio).toBeCloseTo(1.0, 2);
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
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(summarizeRun([slowRow]).exitCode).toBe(1);
    expect(summarizeRun([slowRow], { reportOnly: true }).exitCode).toBe(0);
  });

  test("site/index.html declares an inline icon link to suppress /favicon.ico 404s", () => {
    const html = readFileSync(join(ROOT, "site", "index.html"), "utf8");
    expect(html).toMatch(/<link\s+rel=["']icon["']\s+href=["']data:/i);
  });

  test("fallback polling in captureTicks detects MIDI holds via audio.isWaiting() when __gmHostStats is absent", async () => {
    const runCapture = async (
      sampleMs: number,
      onFrameAdvance: (frame: number, gm: { steps: number; midiWaiting: boolean }) => void,
    ): Promise<SampleTick[]> => {
      const state = { steps: 10, midiWaiting: true };
      const canvas = {
        __gmGame: {
          room: { speed: 60 },
          get steps() {
            return state.steps;
          },
          music: { isWaiting: () => false },
          audio: { isWaiting: () => state.midiWaiting },
          gfx: { pendingWaitMs: () => 0, queue: { items: [] } },
          dialogs: { active: null, queue: [] },
          ended: false,
        },
        // Deliberately omit __gmHostStats to exercise the fallback polling path.
      };
      let nowMs = 0;
      let frame = 0;
      const fakeDocument = { querySelectorAll: () => [canvas] };
      const fakeGetComputedStyle = () => ({ display: "block" });
      const fakePerformance = { now: () => nowMs };
      const fakeRaf = (cb: () => void) => {
        frame++;
        nowMs = frame * (1000 / 60);
        onFrameAdvance(frame, state);
        queueMicrotask(cb);
        return frame;
      };
      const expr = buildCaptureTicksExpression(sampleMs);
      const runner = new Function(
        "document",
        "getComputedStyle",
        "performance",
        "requestAnimationFrame",
        `return ${expr};`,
      );
      return (await runner(fakeDocument, fakeGetComputedStyle, fakePerformance, fakeRaf)) as SampleTick[];
    };

    // Case 1: full-window MIDI hold (music.isWaiting() === false, audio.isWaiting() === true) -> HELD.
    const fullHeldTicks = await runCapture(1000, () => {});
    expect(fullHeldTicks.length).toBeGreaterThan(50);
    expect(fullHeldTicks.every((t) => t.hostMusicHoldMs === null && t.musicWaiting === true)).toBe(true);
    const fullSample = integrateSampleTicks(fullHeldTicks);
    expect(fullSample.musicHoldMs).toBeGreaterThan(950);
    expect(fullSample.activeMs).toBeLessThan(MIN_ACTIVE_MS);
    const fullRow = classifyRow({
      folder: "midi-held",
      sample: fullSample,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(fullRow.status).toBe("held");
    expect(fullRow.held).toBe(true);

    // Case 2: partial MIDI hold (first 1.5 s held by MIDI, next 1.5 s running at 60 fps) -> subtracted, row is ok.
    const partialTicks = await runCapture(3000, (f, state) => {
      if (f <= 90) {
        state.midiWaiting = true;
      } else {
        state.midiWaiting = false;
        state.steps++;
      }
    });
    const partialSample = integrateSampleTicks(partialTicks);
    expect(partialSample.musicHoldMs).toBeGreaterThan(1400);
    expect(partialSample.activeMs).toBeGreaterThan(1400);
    expect(partialSample.ratio).toBeCloseTo(1.0, 1);
    const partialRow = classifyRow({
      folder: "midi-partial",
      sample: partialSample,
      threw: false,
      firstError: null,
      errorDialogCount: 0,
      timedOut: false,
    });
    expect(partialRow.status).toBe("ok");
  });
});
