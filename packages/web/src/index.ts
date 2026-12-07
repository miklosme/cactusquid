import { Game, SystemClock, type GamePack, type HostPort } from "@cactusquid/runner";
import { WebAudio } from "./audio.ts";
import { WebGLGfx } from "./gl.ts";
import { listenKeyboard, listenPointer } from "./input.ts";
import { WebMusic } from "./music.ts";
import { BrowserStorage, storageKeyFor } from "./storage.ts";

export { WebAudio } from "./audio.ts";
export { buildEffectChain, createReverbImpulse, DSFX_DEFAULTS, SE_CHORUS, SE_ECHO, SE_FLANGER, SE_GARGLE, SE_REVERB } from "./audio-fx.ts";
export { parseMidi, parseSoundFont, renderMidiToPcm } from "./midi.ts";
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
  /** URL of the General MIDI SoundFont `.sf2` file (defaults to `"./soundfont/gm-subset.sf2"`). */
  soundfontUrl?: string;
  /** Key prefix for persistent per-game browser storage; defaults to the resolved `packUrl` path. */
  storageKey?: string;
  /** Called when the game ends itself. */
  onEnd?: () => void;
  /** Called when the game stops on an error. Without it the error is shown below the canvas. */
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
    WebAudio.load(pack.sounds, base, { soundfontUrl: options.soundfontUrl }),
  ]);
  const music = await WebMusic.load(pack.music, base, {
    context: audio.context,
    libopenmptUrl: options.libopenmptUrl,
  });

  const gfx = new WebGLGfx(canvas, pages);
  audio.setDefer((fn) => gfx.enqueue(fn));
  music.setDefer(
    (fn) => gfx.enqueue(fn),
    () => gfx.pendingWaitMs(),
  );
  const onWait = (stepMs: number) => music.tick(stepMs / 1000);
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
  const clock = new SystemClock();
  let wantsPointerLock = false;
  const host: HostPort = {
    setCursor: (cursor) => {
      canvas.style.cursor = gmCursorToCss(cursor);
    },
    setVisible: (visible) => {
      canvas.style.visibility = visible ? "" : "hidden";
    },
    requestPointerLock: () => {
      wantsPointerLock = true;
    },
    debugMessage: (message) => {
      console.log(message);
    },
  };
  const game = new Game(pack, {
    gfx,
    audio,
    music,
    storage,
    clock,
    host,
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

  cleanup.push(listenKeyboard(game));
  cleanup.push(listenPointer(canvas, game, () => wantsPointerLock));

  try {
    game.start();
    if (!gfx.advancePlayback(0, onWait) && pendingEnd) finishEnd();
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
        clock.consumeWait(dtMs);
        if (!gfx.advancePlayback(dtMs, onWait) && pendingEnd) finishEnd();
      } else {
        game.advance(dtMs / 1000);
        if (!gfx.advancePlayback(0, onWait) && pendingEnd) finishEnd();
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

/** Maps Game Maker `cr_*` cursor constants to CSS cursor values. */
export function gmCursorToCss(cursor: number): string {
  switch (cursor) {
    case -1: return "none";
    case -3: return "crosshair";
    case -4: return "text";
    case -6: return "nesw-resize";
    case -7: return "ns-resize";
    case -8: return "nwse-resize";
    case -9: return "ew-resize";
    case -10: return "n-resize";
    case -11: return "wait";
    case -12: return "grabbing";
    case -13: return "no-drop";
    case -14: return "row-resize";
    case -15: return "col-resize";
    case -16: return "grabbing";
    case -17: return "wait";
    case -18: return "not-allowed";
    case -19: return "progress";
    case -20: return "help";
    case -21: return "pointer";
    case -22: return "move";
    default: return "default";
  }
}

/** Shows an error message below the canvas (never over it), so a game that stops does not just freeze. */
export function showError(canvas: HTMLCanvasElement, error: unknown): void {
  const box = document.createElement("pre");
  box.textContent = `The game stopped.\n\n${error instanceof Error ? error.message : String(error)}`;
  box.style.cssText =
    "flex:0 0 auto;max-height:40%;margin:0;padding:16px 24px;overflow:auto;white-space:pre-wrap;" +
    "border-top:1px solid #444;font:14px/1.5 ui-monospace,monospace;color:#fff;background:#111";
  const parent = canvas.parentElement ?? document.body;
  parent.style.display = "flex";
  parent.style.flexDirection = "column";
  canvas.style.flex = "1 1 0";
  canvas.style.minHeight = "0";
  canvas.style.height = "auto";
  canvas.after(box);
}
