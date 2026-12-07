import { Game, type GamePack } from "@cactusquid/runner";
import { WebAudio } from "./audio.ts";
import { WebGLGfx } from "./gl.ts";
import { listenKeyboard, listenPointer } from "./input.ts";
import { WebMusic } from "./music.ts";
import { BrowserStorage, storageKeyFor } from "./storage.ts";

export { WebAudio } from "./audio.ts";
export { WebGLGfx } from "./gl.ts";
export { listenKeyboard, listenPointer, virtualKey } from "./input.ts";
export { initLibOpenMpt, LibOpenMpt, OpenMptModule, WebMusic } from "./music.ts";
export { BrowserStorage } from "./storage.ts";

export interface BootOptions {
  /** The canvas to draw on. Its CSS size is the host's business; its pixel size is managed here. */
  canvas: HTMLCanvasElement;
  /** URL of the folder that holds the pack: `game.json`, the atlas pages, `sounds/` and `music/`. */
  packUrl: string;
  /** URL of the folder holding `libopenmpt.js` and `libopenmpt.wasm` (defaults to `"./libopenmpt/"`). */
  libopenmptUrl?: string;
  /** Key prefix for persistent per-game browser storage; defaults to the resolved `packUrl` path. */
  storageKey?: string;
  /** Called when the game ends itself. */
  onEnd?: () => void;
  /** Called when the game stops on an error. Without it the error is shown over the canvas. */
  onError?: (error: unknown) => void;
}

export interface RunningGame {
  readonly game: Game;
  /** Stops the game and releases the keyboard, the audio device and the GPU resources. */
  stop(): void;
}

/** Loads a game pack and runs it on a canvas until it ends or `stop` is called. */
export async function boot(options: BootOptions): Promise<RunningGame> {
  const { canvas } = options;
  const base = options.packUrl.endsWith("/") ? options.packUrl : `${options.packUrl}/`;
  const pack = (await fetchOk(`${base}game.json`).then((r) => r.json())) as GamePack;
  if (pack.format !== 1) throw new Error(`Unknown pack format ${pack.format}`);
  const [pages, audio] = await Promise.all([
    Promise.all(
      pack.atlas.map(async (page) => {
        const blob = await fetchOk(base + page.file).then((r) => r.blob());
        // The pixels must reach the GPU exactly as stored.
        return createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      }),
    ),
    WebAudio.load(pack.sounds, base),
  ]);
  const music = await WebMusic.load(pack.music, base, {
    context: audio.context,
    libopenmptUrl: options.libopenmptUrl,
  });

  const gfx = new WebGLGfx(canvas, pages);
  audio.setDefer((fn) => gfx.enqueue(fn));
  let stopped = false;
  let pendingEnd = false;
  let frame = 0;
  const cleanup: (() => void)[] = [];
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    for (const f of cleanup) f();
    music.close();
    audio.close();
    gfx.dispose();
  };
  const finishEnd = () => {
    stop();
    options.onEnd?.();
  };
  const fail = (error: unknown) => {
    stop();
    console.error(error);
    if (options.onError) options.onError(error);
    else showError(canvas, error);
  };
  const storage = new BrowserStorage(options.storageKey ?? storageKeyFor(base));
  const game = new Game(pack, {
    gfx,
    audio,
    music,
    storage,
    onEnd: () => {
      if (gfx.isWaiting()) pendingEnd = true;
      else finishEnd();
    },
  });

  // Keep the canvas at the screen's own resolution, so game pixels scale without blur.
  const resize = (width: number, height: number) => {
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    gfx.redraw();
  };
  const observer = new ResizeObserver((entries) => {
    const entry = entries[entries.length - 1]!;
    const device = entry.devicePixelContentBoxSize?.[0];
    if (device) resize(device.inlineSize, device.blockSize);
    else resize(Math.round(entry.contentRect.width * devicePixelRatio), Math.round(entry.contentRect.height * devicePixelRatio));
  });
  try {
    observer.observe(canvas, { box: "device-pixel-content-box" });
  } catch {
    observer.observe(canvas);
  }
  cleanup.push(() => observer.disconnect());
  const box = canvas.getBoundingClientRect();
  resize(Math.max(1, Math.round(box.width * devicePixelRatio)), Math.max(1, Math.round(box.height * devicePixelRatio)));

  if (!pack.settings.showCursor) canvas.style.cursor = "none";
  cleanup.push(listenKeyboard(game));
  cleanup.push(listenPointer(canvas, game));

  try {
    game.start();
    if (!gfx.advancePlayback(0) && pendingEnd) finishEnd();
  } catch (error) {
    fail(error);
    return { game, stop };
  }
  let last = performance.now();
  const tick = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(tick);
    const dtMs = now - last;
    last = now;
    try {
      if (gfx.isWaiting()) {
        if (!gfx.advancePlayback(dtMs) && pendingEnd) finishEnd();
      } else {
        game.advance(dtMs / 1000);
        if (!gfx.advancePlayback(0) && pendingEnd) finishEnd();
      }
    } catch (error) {
      fail(error);
    }
  };
  frame = requestAnimationFrame(tick);
  return { game, stop };
}

async function fetchOk(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

/** Puts an error message over the canvas, so a game that stops does not just freeze. */
export function showError(canvas: HTMLCanvasElement, error: unknown): void {
  const box = document.createElement("pre");
  box.textContent = `The game stopped.\n\n${error instanceof Error ? error.message : String(error)}`;
  box.style.cssText =
    "position:absolute;inset:0;margin:0;padding:24px;overflow:auto;white-space:pre-wrap;" +
    "font:14px/1.5 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.85)";
  const parent = canvas.parentElement ?? document.body;
  if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
  parent.append(box);
}
