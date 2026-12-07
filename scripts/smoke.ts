// Browser smoke instrument: loads every app from the built site in headless Chrome,
// runs its key/mouse script (`apps/<folder>/shots.keys.json` or default taps), measures
// game steps per second against the active room's speed over 3 seconds, and reports any
// thrown errors or stopped games.
//
//   bun run smoke                          every app (builds site to scratch)
//   bun run smoke --dist dist              reuse an already-built dist/ folder
//   bun run smoke --out <dir> [folder...]  write smoke.txt + smoke.json to <dir>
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
const SLOW_RATIO = 0.75;

export interface SmokeRow {
  folder: string;
  stepsPerSec: number;
  targetSpeed: number;
  ratio: number;
  threw: boolean;
  errorDialogCount: number;
  firstError: string | null;
  slow: boolean;
}

async function waitForCanvas(cdp: Cdp, sessionId: string, timeoutMs = 10_000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await cdp.send(
      "Runtime.evaluate",
      {
        expression: `Boolean(document.querySelector("canvas") || document.querySelector(".failure, pre"))`,
        returnByValue: true,
      },
      sessionId,
    );
    if (res?.result?.value) return true;
    await sleep(100);
  }
  return false;
}

async function sampleStepRate(cdp: Cdp, sessionId: string, sampleMs: number): Promise<{ stepsPerSec: number; targetSpeed: number }> {
  const res = await cdp.send(
    "Runtime.evaluate",
    {
      expression: `(async () => {
        const pick = () => {
          const cs = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
          return cs[cs.length - 1] ?? null;
        };
        const c0 = pick();
        const gm0 = c0?.__gmGame ?? null;
        const s0 = gm0 ? gm0.steps : (window.__flixelFrames ?? 0);
        const t0 = performance.now();
        await new Promise((r) => setTimeout(r, ${sampleMs}));
        const c1 = pick();
        const gm1 = c1?.__gmGame ?? gm0;
        const s1 = gm1 ? gm1.steps : (window.__flixelFrames ?? 0);
        const dt = Math.max(0.001, (performance.now() - t0) / 1000);
        const steps = gm1 === gm0 ? Math.max(0, s1 - s0) : Math.max(0, s1);
        const target = gm1 ? Math.max(1, gm1.room?.speed ?? 30) : 30;
        return { stepsPerSec: steps / dt, targetSpeed: target };
      })()`,
      awaitPromise: true,
      returnByValue: true,
    },
    sessionId,
  );
  const val = res?.result?.value as { stepsPerSec: number; targetSpeed: number } | undefined;
  return val ?? { stepsPerSec: 0, targetSpeed: 30 };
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

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-smoke-"));
  const dist = distDir ?? join(scratch, "dist");
  if (!distDir) await buildSite(dist, false);

  const allApps = await apps();
  const byFolder = new Map(allApps.map((g) => [g.folder, g]));
  const ordered = catalogue
    .map((c) => byFolder.get(c.folder))
    .filter((g): g is NonNullable<typeof g> => Boolean(g) && (!filters.length || filters.includes(g!.folder)));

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

    const header = `${"game".padEnd(36)} ${"steps/s".padStart(7)} ${"target".padStart(6)} ${"ratio".padStart(6)}  status`;
    const lines: string[] = [header];
    console.log(header);

    // Run sequentially so SwiftShader CPU contention never skews step-rate measurements.
    for (const game of ordered) {
      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Runtime.enable", {}, sessionId);
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.send(
        "Page.addScriptToEvaluateOnNewDocument",
        {
          source: `
            window.__flixelFrames = 0;
            const origPut = CanvasRenderingContext2D.prototype.putImageData;
            CanvasRenderingContext2D.prototype.putImageData = function(...args) {
              window.__flixelFrames++;
              return origPut.apply(this, args);
            };
          `,
        },
        sessionId,
      );

      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/#/${game.folder}` }, sessionId);
      await waitForCanvas(cdp, sessionId);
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

      const { stepsPerSec, targetSpeed } = await sampleStepRate(cdp, sessionId, SAMPLE_MS);

      let threw = false;
      let errorDialogCount = 0;
      let firstError: string | null = null;
      const noteError = (msg: string) => {
        if (!firstError) firstError = msg.replace(/\s+/g, " ").trim().slice(0, 140);
      };
      for (const e of cdp.events) {
        if (e.sessionId !== sessionId) continue;
        if (e.method === "Runtime.exceptionThrown") {
          threw = true;
          noteError(e.params.exceptionDetails?.exception?.description ?? e.params.exceptionDetails?.text ?? "exception");
        }
        if (e.method === "Runtime.consoleAPICalled" && e.params.type === "error") {
          const msg = e.params.args.map((a: any) => a.description ?? a.value).join(" ");
          if (msg.includes(GM_ERROR_DIALOG_PREFIX)) {
            errorDialogCount++;
          } else {
            threw = true;
            noteError(msg);
          }
        }
      }
      const page = await cdp.send(
        "Runtime.evaluate",
        { expression: "[...document.querySelectorAll('pre, .failure')].map((e) => e.textContent).join(' ')", returnByValue: true },
        sessionId,
      );
      if (page?.result?.value) {
        threw = true;
        noteError(String(page.result.value));
      }

      await cdp.send("Target.closeTarget", { targetId });

      const ratio = targetSpeed > 0 ? stepsPerSec / targetSpeed : 0;
      const slow = !threw && ratio < SLOW_RATIO;
      const row: SmokeRow = {
        folder: game.folder,
        stepsPerSec: Math.round(stepsPerSec * 10) / 10,
        targetSpeed,
        ratio: Math.round(ratio * 100) / 100,
        threw,
        errorDialogCount,
        firstError,
        slow,
      };
      rows.push(row);

      const status = threw
        ? `THREW: ${firstError ?? "error"}`
        : slow
          ? `SLOW (${row.stepsPerSec.toFixed(1)}/${targetSpeed})`
          : errorDialogCount > 0
            ? `ok (${errorDialogCount} error dialog)`
            : "ok";
      const line = `${row.folder.padEnd(36)} ${row.stepsPerSec.toFixed(1).padStart(7)} ${String(row.targetSpeed).padStart(6)} ${row.ratio.toFixed(2).padStart(6)}  ${status}`;
      lines.push(line);
      console.log(line);
    }

    const okCount = rows.filter((r) => !r.threw && !r.slow).length;
    const threwCount = rows.filter((r) => r.threw).length;
    const slowCount = rows.filter((r) => r.slow).length;
    const dialogCount = rows.reduce((n, r) => n + r.errorDialogCount, 0);
    const totals = `SMOKE ${rows.length} apps   OK ${okCount}/${rows.length}   THREW ${threwCount}   SLOW (<${SLOW_RATIO}x) ${slowCount}   ERROR DIALOGS ${dialogCount}`;
    lines.push("", totals);
    console.log("");
    console.log(totals);

    if (outDir) {
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, "smoke.txt"), lines.join("\n") + "\n");
      writeFileSync(join(outDir, "smoke.json"), JSON.stringify({ rows, okCount, threwCount, slowCount, dialogCount }, null, 2));
    }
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
