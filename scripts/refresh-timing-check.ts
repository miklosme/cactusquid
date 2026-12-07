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

function stepFrames(fps: number, count: number): void {
  const dt = 1000 / fps;
  for (let i = 0; i < count; i++) {
    simNow += dt;
    const cbs = [...scheduled.values()];
    scheduled.clear();
    for (const cb of cbs) cb(simNow);
  }
}

// The host holds the game while a music track it has played is still arriving. That hold lasts real
// time, which the simulated frames above do not pass: wait it out before simulated frames count.
async function stepFramesHeld(game: any, fps: number, count: number): Promise<void> {
  for (let i = 0; i < count; i++) {
    for (let waited = 0; game.music.isWaiting?.() && waited < 20000; waited += 20) {
      await new Promise((r) => setTimeout(r, 20));
    }
    stepFrames(fps, 1);
  }
}

const params = new URLSearchParams(location.search);
const mode = params.get("mode");
const canvas = document.querySelector("canvas")!;

if (mode === "infinity") {
  const running = await boot({
    canvas,
    packUrl: "/games/this-is-infinity/",
    libopenmptUrl: "/libopenmpt/",
  });
  simNow = performance.now();
  (window as any).__run = async (fps: number) => {
    const g = running.game;
    // Advance 3 s to get past rmInit into rmForest.
    await stepFramesHeld(g, fps, 3 * fps);
    const roomBefore = g.pack.rooms[g.room.index]?.name ?? "";
    const stepsBefore = g.steps;
    // Measure 4 simulated seconds in rmForest.
    await stepFramesHeld(g, fps, 4 * fps);
    return {
      roomBefore,
      roomAfter: g.pack.rooms[g.room.index]?.name ?? "",
      roomSpeed: g.room.speed,
      steps: g.steps - stepsBefore,
      expected: g.room.speed * 4,
      ignored: g.ignoredErrorCount,
      refreshMs: UNSLEPT_REFRESH_MS,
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
    for (let i = 0; i < 3 * fps; i++) {
      stepFrames(fps, 1);
      if (i === 1) g.mouseUp(1);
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

    const runCase = async (mode: "infinity" | "arcade", fps: number) => {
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

    // 1. This Is Infinity at 60 Hz and 144 Hz
    for (const fps of [60, 144]) {
      const r = await runCase("infinity", fps);
      console.log(`infinity @ ${fps} Hz:`, JSON.stringify(r));
      assert(r.roomBefore === "rmForest" && r.roomAfter === "rmForest", `expected rmForest, got ${r.roomBefore}->${r.roomAfter}`);
      assert(Math.abs(r.steps - r.expected) <= 4, `infinity @ ${fps} Hz: got ${r.steps} steps, expected ${r.expected} (±4)`);
      assert(r.ignored === 0, `infinity @ ${fps} Hz: ignored errors = ${r.ignored}`);
    }

    // 2. Cactus Arcade I hand-over fade at 60 Hz and 144 Hz
    const arcade60 = await runCase("arcade", 60);
    const arcade144 = await runCase("arcade", 144);
    console.log("arcade @ 60 Hz:", JSON.stringify(arcade60));
    console.log("arcade @ 144 Hz:", JSON.stringify(arcade144));
    assert(arcade60.childCanvases >= 2 && arcade60.fadeMs > 0, `arcade @ 60 Hz did not launch child: ${JSON.stringify(arcade60)}`);
    assert(arcade144.childCanvases >= 2 && arcade144.fadeMs > 0, `arcade @ 144 Hz did not launch child: ${JSON.stringify(arcade144)}`);
    // Both should match 100 * UNSLEPT_REFRESH_MS within ~2 frames (~40 ms), and agree with each other.
    assert(Math.abs(arcade60.fadeMs - arcade60.expectedMs) <= 40, `arcade @ 60 Hz fade ${arcade60.fadeMs}ms vs expected ${arcade60.expectedMs}ms`);
    assert(Math.abs(arcade144.fadeMs - arcade144.expectedMs) <= 40, `arcade @ 144 Hz fade ${arcade144.fadeMs}ms vs expected ${arcade144.expectedMs}ms`);
    assert(Math.abs(arcade60.fadeMs - arcade144.fadeMs) <= 35, `arcade fade differed by rate: 60Hz=${arcade60.fadeMs}ms, 144Hz=${arcade144.fadeMs}ms`);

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
