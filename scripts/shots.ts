// Screenshots of every app running in a real browser, next to the game's thumbnail, to compare a
// port with the original by eye.
//
//   bun run shots                          every app, into out/shots/
//   bun run shots --out <dir> [folder...]  one or more apps, or another output folder
//   bun run shots --dumps [text...]        every dump under decompiled/ (or those whose path
//                                          matches any text), app or not, each on a bare page;
//                                          folders are named after the dump, with "__" for "/"
//
// Builds the site into a scratch folder, serves it, and drives headless Chrome over the DevTools
// protocol: per game `<folder>/title.png` (2 s after loading), `<folder>/play.png` (after a fixed
// script of key presses, or `apps/<folder>/shots.keys.json` when present), `<folder>/thumbnail.png`
// (from vendor/, if games.zip is unpacked there) and `<folder>/log.txt` (whether a Game Maker error
// box opened, console errors and the page's error text). `sheets/<n>.png` puts them side by side,
// six games to a sheet (thumbnail, title, play), and `sheets/index.txt` names the rows.
// Chrome is found in $CHROME or on the PATH.
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, relative, resolve, sep } from "node:path";
import { decodePng, encodePng, findDumps, writePack } from "@cactusquid/pack";
import { GM_ERROR_DIALOG_PREFIX } from "@cactusquid/web";
import catalogue from "../games.json";
import { apps, buildSite, ROOT } from "./build.ts";

const WIDTH = 960;
const HEIGHT = 720;
// Windows virtual key, DOM code and key, tapped in order with 400 ms between taps.
export const TAPS: [vk: number, code: string, key: string][] = [
  [13, "Enter", "Enter"], [32, "Space", " "], [90, "KeyZ", "z"], [88, "KeyX", "x"], [65, "KeyA", "a"], [13, "Enter", "Enter"],
  [39, "ArrowRight", "ArrowRight"], [38, "ArrowUp", "ArrowUp"], [32, "Space", " "],
];

export type KeyScriptStep =
  | { wait: number }
  | { key: string; hold?: number; after?: number; repeat?: number }
  | { type: string; after?: number }
  | { move: [number, number]; after?: number }
  | { click: [number, number]; button?: "left" | "right" | "middle"; hold?: number; after?: number };

const NAMED_KEYS: Record<string, [vk: number, code: string, key: string, text?: string]> = {
  Enter: [13, "Enter", "Enter"],
  Space: [32, "Space", " ", " "],
  " ": [32, "Space", " ", " "],
  ArrowLeft: [37, "ArrowLeft", "ArrowLeft"],
  ArrowUp: [38, "ArrowUp", "ArrowUp"],
  ArrowRight: [39, "ArrowRight", "ArrowRight"],
  ArrowDown: [40, "ArrowDown", "ArrowDown"],
  Shift: [16, "ShiftLeft", "Shift"],
  Control: [17, "ControlLeft", "Control"],
  Escape: [27, "Escape", "Escape"],
  Backspace: [8, "Backspace", "Backspace"],
};

function resolveKey(name: string): [vk: number, code: string, key: string, text?: string] {
  const named = NAMED_KEYS[name];
  if (named) return named;
  if (name.length === 1) {
    const ch = name.toUpperCase();
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return [code, `Key${ch}`, name, name];
    if (code >= 48 && code <= 57) return [code, `Digit${ch}`, name, name];
  }
  throw new Error(`Unknown key in shots.keys.json: ${name}`);
}

async function gameToClient(cdp: Cdp, sessionId: string, gx: number, gy: number): Promise<[number, number] | null> {
  const res = await cdp.send(
    "Runtime.evaluate",
    {
      expression: `(() => {
        const canvases = [...document.querySelectorAll("canvas")].filter((c) => getComputedStyle(c).display !== "none");
        const c = canvases[canvases.length - 1];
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
      returnByValue: true,
    },
    sessionId,
  );
  return (res?.result?.value as [number, number] | null) ?? null;
}

export async function runKeyScript(cdp: Cdp, sessionId: string, steps: KeyScriptStep[]): Promise<void> {
  for (const step of steps) {
    if ("wait" in step) {
      await sleep(step.wait);
    } else if ("move" in step) {
      const pos = await gameToClient(cdp, sessionId, step.move[0], step.move[1]);
      if (pos) {
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos[0], y: pos[1] }, sessionId);
      }
      await sleep(step.after ?? 150);
    } else if ("click" in step) {
      const pos = await gameToClient(cdp, sessionId, step.click[0], step.click[1]);
      if (pos) {
        const button = step.button ?? "left";
        const hold = step.hold ?? 80;
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pos[0], y: pos[1] }, sessionId);
        await sleep(30);
        await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: pos[0], y: pos[1], button, clickCount: 1 }, sessionId);
        await sleep(hold);
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pos[0], y: pos[1], button, clickCount: 1 }, sessionId);
      }
      await sleep(step.after ?? 320);
    } else if ("type" in step) {
      for (const ch of step.type) {
        const [vk, code, key, text] = resolveKey(ch);
        const event = { windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key, ...(text ? { text } : {}) };
        await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event }, sessionId);
        await sleep(50);
        await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...event }, sessionId);
        await sleep(70);
      }
      if (step.after) await sleep(step.after);
    } else {
      const [vk, code, key, text] = resolveKey(step.key);
      const event = { windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key, ...(text ? { text } : {}) };
      const count = step.repeat ?? 1;
      const hold = step.hold ?? 80;
      const after = step.after ?? 320;
      for (let i = 0; i < count; i++) {
        await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event }, sessionId);
        await sleep(hold);
        await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...event }, sessionId);
        await sleep(after);
      }
    }
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const SHEET_ROWS = 6;
const CELL_W = 320;
const CELL_H = 240;
const SHEET_FILES = ["thumbnail.png", "title.png", "play.png"];

/** Contact sheets of the captures in `outDir`: one row per name, each image fitted into its cell. */
function writeSheets(outDir: string, names: string[]): void {
  const sheets = join(outDir, "sheets");
  rmSync(sheets, { recursive: true, force: true });
  mkdirSync(sheets, { recursive: true });
  const index: string[] = [];
  for (let first = 0; first < names.length; first += SHEET_ROWS) {
    const rows = names.slice(first, first + SHEET_ROWS);
    const width = CELL_W * SHEET_FILES.length;
    const data = new Uint8Array(width * CELL_H * rows.length * 4);
    for (let i = 3; i < data.length; i += 4) data[i] = 255;
    rows.forEach((name, row) => {
      SHEET_FILES.forEach((file, col) => {
        const path = join(outDir, name, file);
        if (!existsSync(path)) return;
        const image = decodePng(readFileSync(path));
        const scale = Math.min(CELL_W / image.width, CELL_H / image.height);
        const w = Math.max(1, Math.floor(image.width * scale));
        const h = Math.max(1, Math.floor(image.height * scale));
        const left = col * CELL_W + ((CELL_W - w) >> 1);
        const top = row * CELL_H + ((CELL_H - h) >> 1);
        // Each cell pixel is the average of the source pixels it covers, so thin strokes survive.
        for (let y = 0; y < h; y++) {
          const y0 = Math.floor(y / scale);
          const y1 = Math.max(y0 + 1, Math.min(image.height, Math.floor((y + 1) / scale)));
          for (let x = 0; x < w; x++) {
            const x0 = Math.floor(x / scale);
            const x1 = Math.max(x0 + 1, Math.min(image.width, Math.floor((x + 1) / scale)));
            let r = 0, g = 0, b = 0;
            for (let sy = y0; sy < y1; sy++) {
              for (let sx = x0; sx < x1; sx++) {
                const from = (sy * image.width + sx) * 4;
                r += image.data[from]!;
                g += image.data[from + 1]!;
                b += image.data[from + 2]!;
              }
            }
            const n = (y1 - y0) * (x1 - x0);
            data.set([Math.round(r / n), Math.round(g / n), Math.round(b / n)], ((top + y) * width + left + x) * 4);
          }
        }
      });
    });
    const file = `${String(first / SHEET_ROWS + 1).padStart(2, "0")}.png`;
    writeFileSync(join(sheets, file), encodePng({ width, height: CELL_H * rows.length, data }));
    index.push(`${file}: ${rows.join(", ")}`);
  }
  writeFileSync(join(sheets, "index.txt"), index.join("\n") + "\n");
}

export class Cdp {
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
  const filters: string[] = [];
  let dumps = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out") outDir = resolve(args[++i]!);
    else if (args[i] === "--dumps") dumps = true;
    else filters.push(args[i]!);
  }

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-shots-"));
  const dist = join(scratch, "dist");
  const thumbnails = new Map(catalogue.map((g) => [g.folder, g.thumbnail]));
  /** What to capture: a name for the output folder, the page to open, and the game's folder in games.json. */
  const targets: { name: string; path: string; folder: string }[] = [];
  if (dumps) {
    const built = await Bun.build({ entrypoints: [join(ROOT, "scripts/shots-page/index.html")], outdir: join(dist, "_dump") });
    if (!built.success) throw new AggregateError(built.logs, "Bundling the dump page failed");
    cpSync(join(ROOT, "packages/web/vendor/libopenmpt"), join(dist, "_dump", "libopenmpt"), { recursive: true });
    cpSync(join(ROOT, "packages/web/vendor/soundfont"), join(dist, "_dump", "soundfont"), { recursive: true });
    cpSync(join(ROOT, "packages/web/vendor/audio-fx"), join(dist, "_dump", "audio-fx"), { recursive: true });
    const decompiled = join(ROOT, "decompiled");
    for (const dump of findDumps(decompiled).sort()) {
      const id = relative(decompiled, dump).replace(/\/dump$/, "");
      if (filters.length && !filters.some((f) => id.includes(f))) continue;
      const name = id.replaceAll("/", "__");
      try {
        writePack(dump, join(dist, "_packs", name));
        targets.push({ name, path: `/_dump/index.html?pack=/_packs/${name}/`, folder: id.split("/")[0]! });
      } catch (error) {
        console.log(`${name}: the pack does not build: ${error instanceof Error ? error.message : error}`);
      }
    }
  } else {
    await buildSite(dist, false);
    for (const game of await apps()) {
      if (!filters.length || filters.includes(game.folder)) targets.push({ name: game.folder, path: `/#/${game.folder}`, folder: game.folder });
    }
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
      // Several games are captured at once, each in its own window; none may be slowed for being in the background.
      "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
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

    // A few windows at a time: each capture is mostly waiting.
    const queue = [...targets];
    const capture = async (target: (typeof targets)[number]) => {
      const dir = join(outDir, target.name);
      mkdirSync(dir, { recursive: true });
      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Runtime.enable", {}, sessionId);
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);
      await cdp.send("Page.navigate", { url: `http://localhost:${server.port}${target.path}` }, sessionId);
      const shot = async (name: string) => {
        const { data } = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
        writeFileSync(join(dir, name), Buffer.from(data, "base64"));
      };
      await sleep(2000);
      await shot("title.png");
      const keyScriptPath = join(ROOT, "apps", target.folder, "shots.keys.json");
      if (existsSync(keyScriptPath)) {
        const steps = JSON.parse(readFileSync(keyScriptPath, "utf8")) as KeyScriptStep[];
        await runKeyScript(cdp, sessionId, steps);
      } else {
        for (const [vk, code, key] of TAPS) {
          const event = { windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, code, key };
          await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event }, sessionId);
          await sleep(80);
          await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...event }, sessionId);
          await sleep(320);
        }
        await sleep(1500);
      }
      await shot("play.png");

      const log: string[] = [];
      let errorDialogCount = 0;
      let threw = false;
      for (const e of cdp.events) {
        if (e.sessionId !== sessionId) continue;
        if (e.method === "Runtime.exceptionThrown") {
          threw = true;
          log.push(`exception: ${e.params.exceptionDetails?.exception?.description ?? e.params.exceptionDetails?.text}`);
        }
        if (e.method === "Runtime.consoleAPICalled" && (e.params.type === "error" || e.params.type === "warning")) {
          const msg = e.params.args.map((a: any) => a.description ?? a.value).join(" ");
          if (e.params.type === "error") {
            if (msg.includes(GM_ERROR_DIALOG_PREFIX)) errorDialogCount++;
            else threw = true;
          }
          log.push(`console.${e.params.type}: ${msg}`);
        }
      }
      const page = await cdp.send("Runtime.evaluate", { expression: "[...document.querySelectorAll('pre, .failure')].map((e) => e.textContent).join('\\n')", returnByValue: true }, sessionId);
      if (page.result?.value) {
        threw = true;
        log.push(`page: ${page.result.value}`);
      }
      const header = `threw: ${threw ? "yes" : "no"}; error dialog: ${errorDialogCount > 0 ? `yes (${errorDialogCount})` : "no"}`;
      writeFileSync(join(dir, "log.txt"), [header, ...log].join("\n") + "\n");
      await cdp.send("Target.closeTarget", { targetId });

      const thumbnail = join(ROOT, "vendor", target.folder, thumbnails.get(target.folder) ?? "");
      if (thumbnails.get(target.folder) && existsSync(thumbnail)) copyFileSync(thumbnail, join(dir, "thumbnail.png"));
      console.log(
        `${target.name}: ${
          threw
            ? `THREW (${log.length} log lines), first: ${log[0]!.split("\n")[0]}`
            : log.length
              ? `${log.length} log lines${errorDialogCount ? ` (${errorDialogCount} error dialog)` : ""}, first: ${log[0]!.split("\n")[0]}`
              : "no errors"
        }`,
      );
    };
    await Promise.all(
      Array.from({ length: Math.min(6, queue.length) }, async () => {
        for (let target = queue.shift(); target; target = queue.shift()) await capture(target);
      }),
    );
    // The sheets cover every capture in the folder, so a run on one game refreshes them instead of replacing them.
    const order = new Map(catalogue.map((game, index) => [game.folder, index]));
    const rank = (name: string) => order.get(name.split("__")[0]!) ?? order.size;
    const captured = readdirSync(outDir).filter((name) => existsSync(join(outDir, name, "title.png")));
    writeSheets(outDir, captured.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)));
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
