// Real-browser timing regression check for un-slept screen_refresh pacing at 60 Hz and 144 Hz.
// Requires `dist/` (run `bun run build` first).
// Usage: bun scripts/refresh-timing-check.ts
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, sep } from "node:path";
import { ROOT } from "./build.ts";

const DIST = join(ROOT, "dist");

const HARNESS_SRC = `
import { boot, UNSLEPT_REFRESH_MS } from ${JSON.stringify(join(ROOT, "packages/web/src/index.ts"))};

const scheduled = new Map<number, FrameRequestCallback>();
let nextId = 0;
let simNow = performance.now();
window.requestAnimationFrame = (cb) => {
  const id = ++nextId;
  scheduled.set(id, cb);
  return id;
};
window.cancelAnimationFrame = (id) => {
  scheduled.delete(id);
};

function stepDelta(dtMs: number): void {
  simNow += dtMs;
  const cbs = [...scheduled.values()];
  scheduled.clear();
  for (const cb of cbs) cb(simNow);
}

function stepFrames(fps: number, count: number): void {
  const dt = 1000 / fps;
  for (let i = 0; i < count; i++) stepDelta(dt);
}

// The host holds the game while a music track it has played is still arriving. That hold lasts real
// time, which the simulated frames above do not pass: wait it out before simulated frames count.
async function stepDeltaHeld(game: any, dtMs: number): Promise<void> {
  for (let waited = 0; (game.music.isWaiting?.() || game.audio.isWaiting?.()) && waited < 20000; waited += 20) {
    await new Promise((r) => setTimeout(r, 20));
  }
  stepDelta(dtMs);
}

async function stepFramesHeld(game: any, fps: number, count: number): Promise<void> {
  const dt = 1000 / fps;
  for (let i = 0; i < count; i++) {
    await stepDeltaHeld(game, dt);
  }
}

/**
 * Instruments the game's step + WebGL playback queue to tag each \`screen_refresh()\` in a step
 * with its 1-based burst index (1..5 for This Is Infinity) and track which tagged frame was last
 * presented to the canvas at each display frame.
 */
function instrumentBurstFrames(game: any): { getShown: () => number; reset: () => void } {
  const gfx = game.gfx;
  let burstIdx = 0;
  let shownFrame = 0;
  const origStep = game.step.bind(game);
  game.step = function () {
    burstIdx = 0;
    return origStep();
  };
  const origRefresh = gfx.screenRefresh.bind(gfx);
  gfx.screenRefresh = function () {
    origRefresh();
    const items = gfx.queue.items;
    const last = items[items.length - 1];
    if (last && last.data) last.data.__burstIdx = ++burstIdx;
  };
  const origAdvance = gfx.queue.advance.bind(gfx.queue);
  gfx.queue.advance = function (dt: number, handlers: any) {
    return origAdvance(dt, {
      ...handlers,
      onOps: (data: any, present: boolean) => {
        handlers.onOps(data, present);
        if (present && typeof data.__burstIdx === "number") shownFrame = data.__burstIdx;
      },
      onSnapshot: (snap: any) => {
        handlers.onSnapshot(snap);
        if (typeof snap.__burstIdx === "number") shownFrame = snap.__burstIdx;
      },
    });
  };
  return {
    getShown: () => shownFrame,
    reset: () => {
      shownFrame = 0;
    },
  };
}

/** Walks objCamera in rmForest by pure input into objPortal2 (80, 192) to enter 60 Hz rmLevel2. */
async function walkIntoPortal2(game: any): Promise<void> {
  const VK_W = 87;
  const VK_D = 68;
  const roomName = () => game.pack.rooms[game.room.index]?.name ?? "";
  const findObj = (name: string) => game.room.all.find((i: any) => game.pack.objects[i.object]?.name === name);
  for (let i = 0; i < 900 && roomName() === "rmForest"; i++) {
    const cam = findObj("objCamera");
    const portal = findObj("objPortal2");
    if (!cam) break;
    if (portal && Math.hypot(portal.x - cam.x, portal.y - cam.y) >= 2) {
      const px = cam.x;
      const py = cam.y;
      const desired = ((Math.atan2(cam.y - portal.y, portal.x - cam.x) * 180) / Math.PI + 360) % 360;
      const cur = ((Number(cam.vars.dir) % 360) + 360) % 360;
      let diff = desired - cur;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      const dx = Math.max(-100, Math.min(100, -diff * 20));
      game.mouseMoveDelta(dx, 0);
      game.keyDown(VK_W);
      await stepFramesHeld(game, 40, 1);
      game.keyUp(VK_W);
      if (Math.abs(diff) < 10 && Math.hypot(cam.x - px, cam.y - py) < 0.2) {
        game.keyDown(VK_D);
        for (let k = 0; k < 12 && roomName() === "rmForest"; k++) await stepFramesHeld(game, 40, 1);
        game.keyUp(VK_D);
      }
    } else {
      await stepFramesHeld(game, 40, 1);
    }
  }
  game.keyUp(VK_W);
  game.keyUp(VK_D);
  // Let the portal fade-out finish transitioning into rmLevel2.
  for (let i = 0; i < 120 && roomName() === "rmForest"; i++) {
    await stepFramesHeld(game, 40, 1);
  }
}

const params = new URLSearchParams(location.search);
const mode = params.get("mode");
const canvas = document.querySelector("canvas")!;

if (mode === "infinity" || mode === "infinity60") {
  const running = await boot({
    canvas,
    packUrl: "/games/this-is-infinity/",
    libopenmptUrl: "/libopenmpt/",
  });
  simNow = performance.now();
  const tracker = instrumentBurstFrames(running.game);
  (window as any).__run = async (fps: number) => {
    const g = running.game;
    // Advance 3 s to get past rmInit into rmForest.
    await stepFramesHeld(g, fps, 3 * fps);
    if (mode === "infinity60") {
      await walkIntoPortal2(g);
      // Settle for 1 s at the test display rate in rmLevel2 (60 Hz) before sampling.
      await stepFramesHeld(g, fps, fps);
    }
    const roomBefore = g.pack.rooms[g.room.index]?.name ?? "";
    const stepsBefore = g.steps;
    const hist: Record<number, number> = {};
    const totalFrames = 4 * fps;
    for (let i = 0; i < totalFrames; i++) {
      await stepFramesHeld(g, fps, 1);
      const idx = tracker.getShown();
      hist[idx] = (hist[idx] ?? 0) + 1;
    }
    const stepTimeMs = 1000 / Math.max(1, g.room.speed);
    const share5 = (hist[5] ?? 0) / totalFrames;
    const share1 = (hist[1] ?? 0) / totalFrames;
    return {
      roomBefore,
      roomAfter: g.pack.rooms[g.room.index]?.name ?? "",
      roomSpeed: g.room.speed,
      steps: g.steps - stepsBefore,
      expected: g.room.speed * 4,
      ignored: g.ignoredErrorCount,
      refreshMs: UNSLEPT_REFRESH_MS,
      totalFrames,
      hist,
      share1: Math.round(share1 * 1000) / 1000,
      share5: Math.round(share5 * 1000) / 1000,
      idleShare: Math.round(((stepTimeMs - 5 * UNSLEPT_REFRESH_MS) / stepTimeMs) * 1000) / 1000,
      expectedShare5: Math.round(((stepTimeMs - 4 * UNSLEPT_REFRESH_MS) / stepTimeMs) * 1000) / 1000,
    };
  };
} else if (mode === "arcade") {
  const running = await boot({
    canvas,
    packUrl: "/games/cactus-arcade/",
    libopenmptUrl: "/libopenmpt/",
  });
  simNow = performance.now();
  (window as any).__run = async (fps: number) => {
    const g = running.game;
    // Settle launcher past informer.reload countdown (~2 s).
    await stepFramesHeld(g, fps, 2 * fps);
    // Move mouse over a shelf game and click it to trigger the 100-refresh launch fade.
    const [w, h] = g.windowSize();
    g.mouseMove(Math.round(w * 0.5), Math.round(h * 0.36));
    stepFrames(fps, Math.ceil(fps * 0.2));
    g.mouseDown(1);
    const dt = 1000 / fps;
    let frames = 0;
    let fadeMs = -1;
    // Run up to 3 simulated seconds waiting for the child canvas to be created.
    // Hold the mouse button for ~33 ms (2 launcher steps at 60 Hz) since Cactus Arcade uses the
    // continuous left_button event rather than left_pressed.
    const releaseAt = Math.ceil(fps / 30);
    for (let i = 0; i < 3 * fps; i++) {
      stepFrames(fps, 1);
      if (i === releaseAt) g.mouseUp(1);
      frames++;
      if (document.querySelectorAll("canvas").length >= 2) {
        fadeMs = Math.round(frames * dt * 10) / 10;
        break;
      }
    }
    return {
      fadeMs,
      frames,
      expectedMs: 100 * UNSLEPT_REFRESH_MS,
      childCanvases: document.querySelectorAll("canvas").length,
      ignored: g.ignoredErrorCount,
    };
  };
} else if (mode === "jitter60") {
  const running = await boot({
    canvas,
    packUrl: "/games/gamma-iv/",
    libopenmptUrl: "/libopenmpt/",
  });
  simNow = performance.now();
  (window as any).__run = async (_fps: number) => {
    const g = running.game;
    // Settle 1 s at 60 Hz so rmTitle is running steadily with no startup holds.
    await stepFramesHeld(g, 60, 60);

    const measureDeltas = async (deltas: number[]) => {
      const roomBefore = g.pack.rooms[g.room.index]?.name ?? "";
      const stepsBefore = g.steps;
      let elapsedMs = 0;
      let zeroStepFrames = 0;
      let multiStepFrames = 0;
      for (const dt of deltas) {
        const before = g.steps;
        await stepDeltaHeld(g, dt);
        const ran = g.steps - before;
        if (ran === 0) zeroStepFrames++;
        if (ran >= 2) multiStepFrames++;
        elapsedMs += dt;
      }
      const steps = g.steps - stepsBefore;
      const expected = (elapsedMs * g.room.speed) / 1000;
      return {
        roomBefore,
        roomAfter: g.pack.rooms[g.room.index]?.name ?? "",
        roomSpeed: g.room.speed,
        frames: deltas.length,
        elapsedMs: Math.round(elapsedMs * 100) / 100,
        steps,
        expected: Math.round(expected * 100) / 100,
        stepsPerSec: Math.round(((steps * 1000) / elapsedMs) * 100) / 100,
        zeroStepFrames,
        multiStepFrames,
        ignored: g.ignoredErrorCount,
      };
    };

    const makeTimestampJitter = (frames: number, jitterFrac: number, seed: number): number[] => {
      let s = seed >>> 0;
      const rand = () => {
        s ^= s << 13;
        s ^= s >>> 17;
        s ^= s << 5;
        return ((s >>> 0) / 0x100000000) * 2 - 1;
      };
      const nominal = 1000 / 60;
      const out: number[] = [];
      let prev = 0;
      for (let i = 1; i <= frames; i++) {
        const t = i * nominal + rand() * (jitterFrac * 0.5) * nominal;
        out.push(Math.max(0.1, t - prev));
        prev = t;
      }
      return out;
    };

    const neonPattern = [1000 / 60, 17.6, 1000 / 60, 2000 / 60 - 17.6];
    const neonDeltas = Array.from({ length: 240 }, (_, i) => neonPattern[i % neonPattern.length]!);
    const neon = await measureDeltas(neonDeltas);
    // Reset to a clean 16-frame 60 Hz window between jitter patterns.
    await stepFramesHeld(g, 60, 16);
    const jitter4 = await measureDeltas(makeTimestampJitter(240, 0.04, 0x12345678));
    await stepFramesHeld(g, 60, 16);
    const jitter5 = await measureDeltas(makeTimestampJitter(240, 0.05, 0x23456789));
    await stepFramesHeld(g, 60, 16);
    const jitter10 = await measureDeltas(makeTimestampJitter(240, 0.1, 0x87654321));
    await stepFramesHeld(g, 60, 16);
    const jitter25 = await measureDeltas(makeTimestampJitter(240, 0.25, 0x3456789a));
    return { neon, jitter4, jitter5, jitter10, jitter25 };
  };
}
`;

class Cdp {
  private next = 1;
  private readonly waiting = new Map<number, (result: any) => void>();
  private constructor(private readonly socket: WebSocket) {
    socket.onmessage = (message) => {
      const data = JSON.parse(String(message.data));
      if (data.id) this.waiting.get(data.id)?.(data.result ?? data.error);
    };
  }
  static async open(url: string): Promise<Cdp> {
    const socket = new WebSocket(url);
    await new Promise((ok, fail) => ((socket.onopen = ok), (socket.onerror = fail)));
    return new Cdp(socket);
  }
  send(method: string, params: object = {}, sessionId?: string): Promise<any> {
    const id = this.next++;
    this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((r) => this.waiting.set(id, r));
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

async function main(): Promise<void> {
  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-refresh-timing-"));
  const entry = join(scratch, "harness.ts");
  writeFileSync(entry, HARNESS_SRC);
  const built = await Bun.build({ entrypoints: [entry], target: "browser" });
  if (!built.success) throw new AggregateError(built.logs, "Bundling refresh timing harness failed");
  const js = await built.outputs[0]!.text();

  const server = Bun.serve({
    hostname: "localhost",
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname === "/harness.js") {
        return new Response(js, { headers: { "Content-Type": "application/javascript" } });
      }
      if (url.pathname === "/run") {
        return new Response(
          `<!doctype html><html><body style="margin:0"><canvas style="width:640px;height:480px;display:block"></canvas><script type="module" src="/harness.js"></script></body></html>`,
          { headers: { "Content-Type": "text/html" } },
        );
      }
      const path = normalize(join(DIST, decodeURIComponent(url.pathname)));
      if (path !== DIST && !path.startsWith(DIST + sep)) return new Response("Not found", { status: 404 });
      const file = Bun.file(path);
      if ((await file.exists()) && (await file.stat()).isFile()) return new Response(file);
      return new Response("Not found", { status: 404 });
    },
  });

  const chromePath = process.env.CHROME ?? Bun.which("google-chrome") ?? Bun.which("chromium") ?? Bun.which("chromium-browser");
  if (!chromePath) throw new Error("No Chrome found: set $CHROME");
  const chrome = Bun.spawn(
    [
      chromePath,
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${join(scratch, "profile")}`,
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--autoplay-policy=no-user-gesture-required",
      "--no-first-run",
      "--hide-scrollbars",
      "--window-size=640,480",
      "about:blank",
    ],
    { stdout: "ignore", stderr: "pipe" },
  );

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
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Page.enable", {}, sessionId);

    const runCase = async (mode: "infinity" | "infinity60" | "arcade" | "jitter60", fps: number) => {
      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/run?mode=${mode}` }, sessionId);
      for (let i = 0; i < 200; i++) {
        await Bun.sleep(50);
        const ready = await cdp.send("Runtime.evaluate", { expression: "typeof window.__run", returnByValue: true }, sessionId);
        if (ready.result?.value === "function") break;
      }
      const res = await cdp.send("Runtime.evaluate", { expression: `window.__run(${fps})`, returnByValue: true, awaitPromise: true }, sessionId);
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text ?? "Page error");
      }
      return res.result.value;
    };

    const checkFrameMix = (label: string, fps: number, r: any) => {
      // In a 5-refresh un-slept burst, frames 1..4 each occupy UNSLEPT_REFRESH_MS (2.5 ms) and
      // frame 5 occupies its own UNSLEPT_REFRESH_MS plus the remaining (stepTime - 5 * cost) idle
      // until the next step, giving continuous share expectedShare5 = (stepTime - 4 * cost) / stepTime
      // (and strict post-burst idle floor idleShare = (stepTime - 5 * cost) / stepTime).
      // - At 1:1 display/room rate (60 Hz in a 60 Hz room), every display frame samples one
      //   completed step, so frame 5 is shown on >= 95% of frames (100% in lockstep) and frame 1 never locks.
      // - At asynchronous rates (60 Hz @ 40 Hz: 3-frame beat; 144 Hz @ 40/60 Hz: 18/12 phase bins),
      //   frame 5 must meet the (stepTime - 5 * cost) / stepTime floor and match expectedShare5 within ±0.10.
      if (fps === r.roomSpeed) {
        assert(
          r.share5 >= 0.95 && r.share1 === 0,
          `${label}: 1:1 rate should show frame 5 on completed steps (got share5=${r.share5}, share1=${r.share1}, hist=${JSON.stringify(r.hist)})`,
        );
      } else {
        assert(
          r.share5 >= r.idleShare && Math.abs(r.share5 - r.expectedShare5) <= 0.1,
          `${label}: frame 5 share ${r.share5} must be >= ${r.idleShare} and within ±0.10 of ${r.expectedShare5} (hist=${JSON.stringify(r.hist)})`,
        );
      }
    };

    const failures: string[] = [];
    const check = (fn: () => void) => {
      try {
        fn();
      } catch (err) {
        failures.push(err instanceof Error ? err.message : String(err));
      }
    };

    // 1. This Is Infinity (40 Hz rmForest) at 60 Hz and 144 Hz
    for (const fps of [60, 144]) {
      const r = await runCase("infinity", fps);
      console.log(`infinity (40 Hz) @ ${fps} Hz:`, JSON.stringify(r));
      check(() => {
        assert(r.roomBefore === "rmForest" && r.roomAfter === "rmForest", `expected rmForest, got ${r.roomBefore}->${r.roomAfter}`);
        assert(Math.abs(r.steps - r.expected) <= 4, `infinity @ ${fps} Hz: got ${r.steps} steps, expected ${r.expected} (±4)`);
        assert(r.ignored === 0, `infinity @ ${fps} Hz: ignored errors = ${r.ignored}`);
        checkFrameMix(`infinity rmForest @ ${fps} Hz`, fps, r);
      });
    }

    // 2. This Is Infinity (60 Hz rmLevel2 via objPortal2) at 60 Hz and 144 Hz
    for (const fps of [60, 144]) {
      const r = await runCase("infinity60", fps);
      console.log(`infinity60 (60 Hz) @ ${fps} Hz:`, JSON.stringify(r));
      check(() => {
        assert(r.roomBefore === "rmLevel2" && r.roomAfter === "rmLevel2", `expected rmLevel2, got ${r.roomBefore}->${r.roomAfter}`);
        assert(r.roomSpeed === 60, `expected rmLevel2 speed 60, got ${r.roomSpeed}`);
        assert(Math.abs(r.steps - r.expected) <= 4, `infinity60 @ ${fps} Hz: got ${r.steps} steps, expected ${r.expected} (±4)`);
        assert(r.ignored === 0, `infinity60 @ ${fps} Hz: ignored errors = ${r.ignored}`);
        checkFrameMix(`infinity rmLevel2 @ ${fps} Hz`, fps, r);
      });
    }

    // 3. Cactus Arcade I hand-over fade at 60 Hz and 144 Hz
    const arcade60 = await runCase("arcade", 60);
    const arcade144 = await runCase("arcade", 144);
    console.log("arcade @ 60 Hz:", JSON.stringify(arcade60));
    console.log("arcade @ 144 Hz:", JSON.stringify(arcade144));
    check(() => {
      assert(arcade60.childCanvases >= 2 && arcade60.fadeMs > 0, `arcade @ 60 Hz did not launch child: ${JSON.stringify(arcade60)}`);
      assert(arcade144.childCanvases >= 2 && arcade144.fadeMs > 0, `arcade @ 144 Hz did not launch child: ${JSON.stringify(arcade144)}`);
      // Both should match 100 * UNSLEPT_REFRESH_MS within ~2 frames (~40 ms), and agree with each other.
      assert(Math.abs(arcade60.fadeMs - arcade60.expectedMs) <= 40, `arcade @ 60 Hz fade ${arcade60.fadeMs}ms vs expected ${arcade60.expectedMs}ms`);
      assert(Math.abs(arcade144.fadeMs - arcade144.expectedMs) <= 40, `arcade @ 144 Hz fade ${arcade144.fadeMs}ms vs expected ${arcade144.expectedMs}ms`);
      assert(Math.abs(arcade60.fadeMs - arcade144.fadeMs) <= 35, `arcade fade differed by rate: 60Hz=${arcade60.fadeMs}ms, 144Hz=${arcade144.fadeMs}ms`);
    });

    // 4. Jittered 60 Hz simulated display on a 60-step game (Gamma IV rmTitle)
    const jitter = await runCase("jitter60", 60);
    console.log("gamma-iv jitter60 (neon):", JSON.stringify(jitter.neon));
    console.log("gamma-iv jitter60 (±4%):", JSON.stringify(jitter.jitter4));
    console.log("gamma-iv jitter60 (±5%):", JSON.stringify(jitter.jitter5));
    console.log("gamma-iv jitter60 (±10%):", JSON.stringify(jitter.jitter10));
    console.log("gamma-iv jitter60 (±25%):", JSON.stringify(jitter.jitter25));
    check(() => {
      for (const [label, r] of [
        ["neon", jitter.neon],
        ["±4%", jitter.jitter4],
        ["±5%", jitter.jitter5],
        ["±10%", jitter.jitter10],
        ["±25%", jitter.jitter25],
      ] as const) {
        assert(r.roomSpeed === 60, `gamma-iv ${label}: expected roomSpeed 60, got ${r.roomSpeed}`);
        assert(r.ignored === 0, `gamma-iv ${label}: ignored errors = ${r.ignored}`);
        assert(
          Math.abs(r.steps - r.expected) <= 1.01,
          `gamma-iv ${label}: got ${r.steps} steps (${r.stepsPerSec}/s), expected ${r.expected}`,
        );
        assert(
          r.zeroStepFrames === 0 && r.multiStepFrames === 0,
          `gamma-iv ${label}: expected strictly 1 step/frame once phase-locked, got zero=${r.zeroStepFrames}, multi=${r.multiStepFrames}`,
        );
      }
    });

    if (failures.length > 0) {
      throw new Error(`refresh-timing-check failed (${failures.length}):\n- ${failures.join("\n- ")}`);
    }

    console.log("PASS refresh-timing-check");
    await cdp.send("Target.closeTarget", { targetId });
  } finally {
    chrome.kill();
    server.stop(true);
    await chrome.exited;
    rmSync(scratch, { recursive: true, force: true });
  }
}

await main();
