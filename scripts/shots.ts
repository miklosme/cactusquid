// Screenshots of every app running in a real browser, next to the game's thumbnail, to compare a
// port with the original by eye.
//
//   bun run shots                       every app, into out/shots/
//   bun run shots --out <dir> [folder]  one app, or another output folder
//
// Builds the site into a scratch folder, serves it, and drives headless Chrome over the DevTools
// protocol: per game `<folder>/title.png` (2 s after loading), `<folder>/play.png` (after a fixed
// script of key presses), `<folder>/thumbnail.png` (from vendor/, if games.zip is unpacked there)
// and `<folder>/log.txt` (console errors and the page's error text). Chrome is found in $CHROME or
// on the PATH.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, resolve, sep } from "node:path";
import catalogue from "../games.json";
import { apps, buildSite, ROOT } from "./build.ts";

const WIDTH = 960;
const HEIGHT = 720;
// Windows virtual key, DOM code and key, tapped in order with 400 ms between taps.
const TAPS: [vk: number, code: string, key: string][] = [
  [13, "Enter", "Enter"], [32, "Space", " "], [90, "KeyZ", "z"], [88, "KeyX", "x"], [13, "Enter", "Enter"],
  [39, "ArrowRight", "ArrowRight"], [38, "ArrowUp", "ArrowUp"], [32, "Space", " "],
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

class Cdp {
  private next = 1;
  private readonly waiting = new Map<number, (result: any) => void>();
  readonly events: { method: string; params: any; sessionId?: string }[] = [];
  private constructor(private readonly socket: WebSocket) {
    socket.onmessage = (message) => {
      const data = JSON.parse(String(message.data));
      if (data.id) this.waiting.get(data.id)?.(data.result ?? data.error);
      else this.events.push(data);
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
  const args = process.argv.slice(2);
  let outDir = join(ROOT, "out", "shots");
  let only: string | undefined;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else only = args[i];
  }

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-shots-"));
  const dist = join(scratch, "dist");
  await buildSite(dist, false);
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
      "--no-first-run", "--hide-scrollbars", `--window-size=${WIDTH},${HEIGHT}`, "about:blank",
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

    const thumbnails = new Map(catalogue.map((g) => [g.folder, g.thumbnail]));
    for (const game of await apps()) {
      if (only && game.folder !== only) continue;
      const dir = join(outDir, game.folder);
      mkdirSync(dir, { recursive: true });
      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Runtime.enable", {}, sessionId);
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/#/${game.folder}` }, sessionId);
      const shot = async (name: string) => {
        const { data } = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
        writeFileSync(join(dir, name), Buffer.from(data, "base64"));
      };
      await sleep(2000);
      await shot("title.png");
      for (const [vk, code, key] of TAPS) {
        const event = { windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key };
        await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event }, sessionId);
        await sleep(80);
        await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...event }, sessionId);
        await sleep(320);
      }
      await sleep(1500);
      await shot("play.png");

      const log: string[] = [];
      for (const e of cdp.events) {
        if (e.sessionId !== sessionId) continue;
        if (e.method === "Runtime.exceptionThrown") log.push(`exception: ${e.params.exceptionDetails?.exception?.description ?? e.params.exceptionDetails?.text}`);
        if (e.method === "Runtime.consoleAPICalled" && (e.params.type === "error" || e.params.type === "warning")) {
          log.push(`console.${e.params.type}: ${e.params.args.map((a: any) => a.description ?? a.value).join(" ")}`);
        }
      }
      const page = await cdp.send("Runtime.evaluate", { expression: "[...document.querySelectorAll('pre, .failure')].map((e) => e.textContent).join('\\n')", returnByValue: true }, sessionId);
      if (page.result?.value) log.push(`page: ${page.result.value}`);
      writeFileSync(join(dir, "log.txt"), log.join("\n") + (log.length ? "\n" : ""));
      await cdp.send("Target.closeTarget", { targetId });

      const thumbnail = join(ROOT, "vendor", game.folder, thumbnails.get(game.folder) ?? "");
      if (thumbnails.get(game.folder) && existsSync(thumbnail)) copyFileSync(thumbnail, join(dir, "thumbnail.png"));
      console.log(`${game.folder}: ${log.length ? `${log.length} log lines, first: ${log[0]!.split("\n")[0]}` : "no errors"}`);
    }
  } finally {
    chrome.kill();
    server.stop(true);
    await chrome.exited;
    rmSync(scratch, { recursive: true, force: true });
  }
}

await main();
