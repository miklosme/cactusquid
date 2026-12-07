// Pixel-level regression tests for WebGLGfx, run in headless Chrome via CDP.
// Usage: bun run check:gl
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, sep } from "node:path";
import { ROOT } from "./build.ts";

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

async function main(): Promise<void> {
  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-gl-check-"));
  const dist = join(scratch, "dist");
  const built = await Bun.build({
    entrypoints: [join(ROOT, "scripts/gl-check-scenes.ts")],
    outdir: dist,
    naming: "scenes.js",
  });
  if (!built.success) throw new AggregateError(built.logs, "Bundling gl-check scenes failed");
  writeFileSync(
    join(dist, "index.html"),
    `<!doctype html><html><body><script type="module" src="./scenes.js"></script></body></html>`,
  );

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
      chromePath,
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${join(scratch, "profile")}`,
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--no-first-run",
      "--hide-scrollbars",
      "--window-size=256,256",
      "about:blank",
    ],
    { stdout: "ignore", stderr: "pipe" },
  );

  let failed = 0;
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
    await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/index.html` }, sessionId);

    const evalRes = await cdp.send(
      "Runtime.evaluate",
      {
        expression: `new Promise((resolve, reject) => {
          const check = () => {
            if (window.__glCheckDone) window.__glCheckDone.then(resolve, reject);
            else setTimeout(check, 20);
          };
          check();
        })`,
        awaitPromise: true,
        returnByValue: true,
      },
      sessionId,
    );
    if (evalRes.exceptionDetails) {
      throw new Error(evalRes.exceptionDetails.exception?.description ?? evalRes.exceptionDetails.text ?? "Page error");
    }
    const results: { name: string; ok: boolean; detail: string }[] = evalRes.result.value;
    for (const r of results) {
      console.log(`${r.ok ? "PASS" : "FAIL"} ${r.name}: ${r.detail}`);
      if (!r.ok) failed++;
    }
    await cdp.send("Target.closeTarget", { targetId });
  } finally {
    chrome.kill();
    server.stop(true);
    await chrome.exited;
    rmSync(scratch, { recursive: true, force: true });
  }

  if (failed > 0) process.exit(1);
}

await main();
