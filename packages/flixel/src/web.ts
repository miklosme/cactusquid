// Browser host for `@cactusquid/flixel`: nearest-neighbor scaled Canvas 2D blitter,
// Web Audio MP3 playback, localStorage SharedObject persistence, keyboard/mouse input,
// and fixed-timestep frame loop at the SWF's frame rate.

import type { Sprite } from "./flash/display.ts";
import { FlxHost } from "./host.ts";
import { mp3DurationMs } from "./mp3.ts";
import {
  MemoryAssetStore,
  type AudioChannelHandle,
  type AudioPort,
  type DecodedImage,
  type StoragePort,
} from "./ports.ts";
import { TtfFontRasterizer } from "./ttf.ts";

export interface FlixelPackManifest {
  /** assetId (embed class name) -> relative path under packUrl */
  images: Record<string, string>;
  binaries: Record<string, string>;
  sounds: Record<string, string>;
  fonts: { name: string; path: string; isDefault: boolean }[];
}

export interface BootFlixelOptions {
  canvas: HTMLCanvasElement;
  packUrl: string;
  GameCtor: new () => Sprite;
  width?: number;
  height?: number;
  zoom?: number;
  storagePrefix?: string;
  /** Called when the game stops on a runtime error. Without it the error is shown below the canvas. */
  onError?: (error: unknown) => void;
}

export interface RunningFlixelGame {
  stop(): void;
}

class LocalStoragePort implements StoragePort {
  constructor(private readonly prefix: string) {}

  get(name: string): Record<string, any> | null {
    try {
      const raw = window.localStorage.getItem(`${this.prefix}:${name}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  set(name: string, data: Record<string, any>): void {
    try {
      window.localStorage.setItem(`${this.prefix}:${name}`, JSON.stringify(data));
    } catch {
      // Ignore quota / private-mode storage failures.
    }
  }
}

export interface BrowserAudioOptions {
  /** Override AudioContext creation (used by unit tests). */
  createContext?: () => AudioContext | null;
  /** Override fetch (used by unit tests). */
  fetchFn?: (url: string) => Promise<Response>;
  /** Called when an audio asset fails to fetch or decode (in addition to `console.error`). */
  onAudioError?: (error: Error) => void;
}

export class BrowserAudioPort implements AudioPort {
  private ctx: AudioContext | null = null;
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly durationsMs = new Map<string, number>();
  private readonly pending = new Map<string, Promise<AudioBuffer | null>>();
  private readonly active = new Set<{ stop(): void }>();
  private disposed = false;
  private warnedNoContext = false;
  private readonly createContext: () => AudioContext | null;
  private readonly fetchFn: (url: string) => Promise<Response>;
  private readonly onAudioError?: (error: Error) => void;

  constructor(
    private readonly packUrl: string,
    private readonly soundPaths: Record<string, string>,
    opts: BrowserAudioOptions = {},
  ) {
    this.createContext =
      opts.createContext ??
      (() => {
        const Ctor = window.AudioContext ?? (window as any).webkitAudioContext;
        return Ctor ? new Ctor() : null;
      });
    this.fetchFn = opts.fetchFn ?? ((url) => fetch(url));
    this.onAudioError = opts.onAudioError;
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (!this.ctx) {
      this.ctx = this.createContext();
      if (!this.ctx && !this.warnedNoContext) {
        this.warnedNoContext = true;
        const err = new Error("Web Audio API is unavailable; sound playback disabled.");
        console.error(err);
        this.onAudioError?.(err);
      }
    }
    return this.ctx;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch((err) => {
        console.error("Failed to resume AudioContext:", err);
      });
    }
  }

  hasActivePlayback(): boolean {
    return this.active.size > 0;
  }

  private reportAudioError(path: string, reason: unknown): void {
    const msg = reason instanceof Error ? reason.message : String(reason);
    const err = new Error(`Audio asset ${path} failed to load/decode: ${msg}`);
    console.error(err, reason);
    this.onAudioError?.(err);
  }

  /** Pre-fetches and decodes every unique sound file so `Sound.length` is ready from frame 0. */
  async preload(): Promise<void> {
    const paths = [...new Set(Object.values(this.soundPaths))];
    await Promise.all(paths.map((p) => this.loadBuffer(p)));
  }

  private loadBuffer(path: string): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(path);
    if (cached) return Promise.resolve(cached);
    const inflight = this.pending.get(path);
    if (inflight) return inflight;
    const p = (async () => {
      const ctx = this.ensureContext();
      if (!ctx) return null;
      try {
        const res = await this.fetchFn(`${this.packUrl}${path}`);
        if (!res.ok) {
          this.reportAudioError(path, `HTTP ${res.status}`);
          return null;
        }
        const arr = await res.arrayBuffer();
        if (this.disposed) return null;
        const estMs = mp3DurationMs(new Uint8Array(arr));
        if (estMs > 0) this.durationsMs.set(path, estMs);
        const buf = await ctx.decodeAudioData(arr);
        if (this.disposed) return null;
        this.buffers.set(path, buf);
        this.durationsMs.set(path, buf.duration * 1000);
        return buf;
      } catch (err) {
        if (!this.disposed) this.reportAudioError(path, err);
        return null;
      } finally {
        this.pending.delete(path);
      }
    })();
    this.pending.set(path, p);
    return p;
  }

  getLengthMs(assetId: string): number {
    const path = this.soundPaths[assetId];
    if (!path) return 0;
    const buf = this.buffers.get(path);
    if (buf) return buf.duration * 1000;
    return this.durationsMs.get(path) ?? 0;
  }

  play(assetId: string, volume: number, pan: number, loops: number, startTimeMs: number): AudioChannelHandle | null {
    const path = this.soundPaths[assetId];
    const ctx = this.ensureContext();
    if (!path || !ctx || this.disposed) return null;

    // Flash `Sound.play(startTime, loops)` semantics: loops <= 1 plays once; loops = N (> 1)
    // plays N total iterations, looping back to `startTime` each time, then fires SOUND_COMPLETE.
    const playCount = loops > 1 ? Math.trunc(loops) : 1;
    let stopped = false;
    let curVol = volume;
    let curPan = pan;
    let source: AudioBufferSourceNode | null = null;
    let gainNode: GainNode | null = null;
    let pannerNode: StereoPannerNode | null = null;
    let startedAtCtxSec = 0;
    let offsetSec = Math.max(0, startTimeMs / 1000);
    let bufDurationSec = 0;
    let iterSec = 0;
    let totalDurationSec = 0;
    let lastPosMs = Math.max(0, startTimeMs);

    const computePosMs = (): number => {
      if (stopped || !source || !this.ctx || bufDurationSec <= 0) return lastPosMs;
      const elapsedSec = Math.max(0, this.ctx.currentTime - startedAtCtxSec);
      if (playCount === 1) {
        return Math.min(bufDurationSec * 1000, (offsetSec + elapsedSec) * 1000);
      }
      if (iterSec <= 0) return bufDurationSec * 1000;
      const clamped = Math.min(elapsedSec, totalDurationSec);
      const inLoopSec = clamped >= totalDurationSec ? iterSec : clamped % iterSec;
      return Math.min(bufDurationSec * 1000, (offsetSec + inLoopSec) * 1000);
    };

    const handle: AudioChannelHandle = {
      stop: () => {
        if (stopped) return;
        lastPosMs = computePosMs();
        stopped = true;
        this.active.delete(handle);
        if (source) {
          source.onended = null;
          try {
            source.stop();
          } catch {
            // Already stopped.
          }
          source.disconnect();
          source = null;
        }
        gainNode?.disconnect();
        pannerNode?.disconnect();
      },
      setTransform: (v: number, p: number) => {
        curVol = v;
        curPan = p;
        if (gainNode) gainNode.gain.value = Math.max(0, v);
        if (pannerNode) pannerNode.pan.value = Math.max(-1, Math.min(1, p));
      },
      get positionMs(): number {
        return computePosMs();
      },
    };

    this.active.add(handle);

    const startWithBuffer = (buf: AudioBuffer | null) => {
      if (stopped || this.disposed || !buf || !this.ctx) {
        this.active.delete(handle);
        return;
      }
      bufDurationSec = buf.duration;
      offsetSec = bufDurationSec > 0 ? Math.min(Math.max(0, startTimeMs / 1000), bufDurationSec) : 0;
      iterSec = Math.max(0, bufDurationSec - offsetSec);
      if (iterSec <= 0) {
        lastPosMs = bufDurationSec * 1000;
        stopped = true;
        this.active.delete(handle);
        queueMicrotask(() => handle.onComplete?.());
        return;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = Math.max(0, curVol);
      if (typeof this.ctx.createStereoPanner === "function") {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, curPan));
        src.connect(panner);
        panner.connect(gain);
        pannerNode = panner;
      } else {
        src.connect(gain);
      }
      gain.connect(this.ctx.destination);
      source = src;
      gainNode = gain;
      src.onended = () => {
        if (!stopped) {
          lastPosMs = bufDurationSec * 1000;
          stopped = true;
          this.active.delete(handle);
          handle.onComplete?.();
        }
      };
      startedAtCtxSec = this.ctx.currentTime;
      try {
        if (playCount > 1) {
          src.loop = true;
          src.loopStart = offsetSec;
          src.loopEnd = bufDurationSec;
          totalDurationSec = iterSec * playCount;
          src.start(0, offsetSec, totalDurationSec);
        } else {
          src.loop = false;
          totalDurationSec = iterSec;
          src.start(0, offsetSec);
        }
      } catch (err) {
        this.active.delete(handle);
        this.reportAudioError(path, err);
      }
    };

    const cached = this.buffers.get(path);
    if (cached) {
      startWithBuffer(cached);
    } else {
      void this.loadBuffer(path).then(startWithBuffer);
    }

    return handle;
  }

  stopAll(): void {
    for (const ch of [...this.active]) ch.stop();
    this.active.clear();
  }

  dispose(): void {
    this.disposed = true;
    this.stopAll();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

async function decodeImageUrl(url: string): Promise<DecodedImage> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch image ${url} (${res.status})`);
  const blob = await res.blob();
  const bmp = await createImageBitmap(blob);
  const w = bmp.width;
  const h = bmp.height;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  const data = ctx.getImageData(0, 0, w, h).data;
  return { width: w, height: h, rgba: data };
}

const CODE_TO_FLASH_KEYCODE: Record<string, number> = {
  Backspace: 8,
  Tab: 9,
  Enter: 13,
  NumpadEnter: 13,
  ShiftLeft: 16,
  ShiftRight: 16,
  ControlLeft: 17,
  ControlRight: 17,
  AltLeft: 18,
  AltRight: 18,
  Escape: 27,
  Space: 32,
  PageUp: 33,
  PageDown: 34,
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowUp: 38,
  ArrowRight: 39,
  ArrowDown: 40,
  Insert: 45,
  Delete: 46,
  Semicolon: 186,
  Equal: 187,
  Comma: 188,
  Minus: 189,
  Period: 190,
  Slash: 191,
  Backquote: 192,
  BracketLeft: 219,
  Backslash: 220,
  BracketRight: 221,
  Quote: 222,
  NumpadSubtract: 109,
  NumpadAdd: 107,
};

function eventToFlashKeyCode(e: KeyboardEvent): number {
  const mapped = CODE_TO_FLASH_KEYCODE[e.code];
  if (mapped !== undefined) return mapped;
  if (e.code.startsWith("Key") && e.code.length === 4) return e.code.charCodeAt(3);
  if (e.code.startsWith("Digit") && e.code.length === 6) return e.code.charCodeAt(5);
  if (e.code.startsWith("F") && e.code.length <= 3) {
    const n = Number(e.code.slice(1));
    if (n >= 1 && n <= 12) return 111 + n;
  }
  return e.keyCode || 0;
}

const PREVENT_SCROLL_CODES = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"]);

export async function bootFlixel(opts: BootFlixelOptions): Promise<RunningFlixelGame> {
  const width = opts.width ?? 400;
  const height = opts.height ?? 300;
  const zoom = opts.zoom ?? 2;
  const packUrl = opts.packUrl.endsWith("/") ? opts.packUrl : `${opts.packUrl}/`;

  const manifestRes = await fetch(`${packUrl}manifest.json`);
  if (!manifestRes.ok) throw new Error(`Failed to fetch ${packUrl}manifest.json (${manifestRes.status})`);
  const manifest = (await manifestRes.json()) as FlixelPackManifest;

  const store = new MemoryAssetStore();
  const fonts = new TtfFontRasterizer();

  // Deduplicate fetches by relative path so shared assets are fetched and decoded once.
  const imageByPath = new Map<string, Promise<DecodedImage>>();
  for (const path of new Set(Object.values(manifest.images))) {
    imageByPath.set(path, decodeImageUrl(`${packUrl}${path}`));
  }
  const binaryByPath = new Map<string, Promise<Uint8Array>>();
  for (const path of new Set(Object.values(manifest.binaries))) {
    binaryByPath.set(
      path,
      fetch(`${packUrl}${path}`).then(async (r) => {
        if (!r.ok) throw new Error(`Failed to fetch binary ${path} (${r.status})`);
        return new Uint8Array(await r.arrayBuffer());
      }),
    );
  }
  const fontPromises = manifest.fonts.map(async (f) => {
    const r = await fetch(`${packUrl}${f.path}`);
    if (!r.ok) throw new Error(`Failed to fetch font ${f.path} (${r.status})`);
    fonts.registerFont(f.name, new Uint8Array(await r.arrayBuffer()), f.isDefault);
  });

  const [resolvedImages, resolvedBinaries] = await Promise.all([
    Promise.all([...imageByPath.entries()].map(async ([p, pr]) => [p, await pr] as const)),
    Promise.all([...binaryByPath.entries()].map(async ([p, pr]) => [p, await pr] as const)),
    Promise.all(fontPromises),
  ]);

  const decodedImageMap = new Map(resolvedImages);
  for (const [assetId, path] of Object.entries(manifest.images)) {
    const img = decodedImageMap.get(path);
    if (img) store.images.set(assetId, img);
  }
  const decodedBinaryMap = new Map(resolvedBinaries);
  for (const [assetId, path] of Object.entries(manifest.binaries)) {
    const bin = decodedBinaryMap.get(path);
    if (bin) store.binaries.set(assetId, bin);
  }
  for (const assetId of Object.keys(manifest.sounds)) {
    store.sounds.add(assetId);
  }

  const audio = new BrowserAudioPort(packUrl, manifest.sounds);
  await audio.preload();
  const storage = new LocalStoragePort(opts.storagePrefix ?? "cactusquid:flixel");

  const canvas = opts.canvas;
  canvas.width = width;
  canvas.height = height;
  canvas.tabIndex = 0;
  canvas.style.objectFit = "contain";
  canvas.style.imageRendering = "pixelated";
  canvas.style.background = "#000";
  const ctx = canvas.getContext("2d", { alpha: false })!;
  ctx.imageSmoothingEnabled = false;
  const imageData = ctx.createImageData(width, height);

  const host = new FlxHost(opts.GameCtor, {
    width,
    height,
    zoom,
    assets: store,
    audio,
    storage,
    fonts,
    openUrl: (url, target) => {
      try {
        window.open(url, target ?? "_blank", "noopener,noreferrer");
      } catch {
        // Ignore popup-blocked external links.
      }
    },
  });

  let stopped = false;
  let rafId = 0;
  let hiddenTimerId: ReturnType<typeof setTimeout> | null = null;
  const heldKeys = new Set<number>();
  let pointerDown = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    if (hiddenTimerId !== null) {
      clearTimeout(hiddenTimerId);
      hiddenTimerId = null;
    }
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerCancel);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    audio.dispose();
  };

  const fail = (error: unknown) => {
    stop();
    console.error(error);
    if (opts.onError) opts.onError(error);
    else showFlixelError(canvas, error);
  };

  const guarded = (fn: () => void) => {
    if (stopped) return;
    try {
      fn();
    } catch (error) {
      fail(error);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (PREVENT_SCROLL_CODES.has(e.code)) e.preventDefault();
    audio.unlock();
    const code = eventToFlashKeyCode(e);
    if (!code) return;
    heldKeys.add(code);
    guarded(() => host.keyDown(code));
  };

  const onKeyUp = (e: KeyboardEvent) => {
    const code = eventToFlashKeyCode(e);
    if (!code) return;
    heldKeys.delete(code);
    guarded(() => host.keyUp(code));
  };

  const onBlur = () => {
    guarded(() => {
      for (const code of heldKeys) host.keyUp(code);
      heldKeys.clear();
      if (pointerDown) {
        pointerDown = false;
        host.mouseUp();
      }
    });
  };

  const clientToGame = (clientX: number, clientY: number): [number, number] => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return [0, 0];
    const scale = Math.min(rect.width / width, rect.height / height);
    const drawW = width * scale;
    const drawH = height * scale;
    const offX = (rect.width - drawW) * 0.5;
    const offY = (rect.height - drawH) * 0.5;
    const gx = Math.max(0, Math.min(width, (clientX - rect.left - offX) / scale));
    const gy = Math.max(0, Math.min(height, (clientY - rect.top - offY) / scale));
    return [gx, gy];
  };

  const onPointerMove = (e: PointerEvent) => {
    const [gx, gy] = clientToGame(e.clientX, e.clientY);
    guarded(() => host.mouseMove(gx, gy));
  };

  const onPointerDown = (e: PointerEvent) => {
    canvas.focus({ preventScroll: true });
    audio.unlock();
    const [gx, gy] = clientToGame(e.clientX, e.clientY);
    pointerDown = true;
    guarded(() => {
      host.mouseMove(gx, gy);
      host.mouseDown();
    });
  };

  const onPointerUp = (e: PointerEvent) => {
    const [gx, gy] = clientToGame(e.clientX, e.clientY);
    pointerDown = false;
    guarded(() => {
      host.mouseMove(gx, gy);
      host.mouseUp();
    });
  };

  const onPointerCancel = () => {
    if (!pointerDown) return;
    pointerDown = false;
    guarded(() => host.mouseUp());
  };

  // Render initial frame immediately.
  const present = () => {
    const frame = host.getFrame();
    if (frame.width === width && frame.height === height) {
      imageData.data.set(frame.rgba);
      ctx.putImageData(imageData, 0, 0);
    }
  };

  let lastTime = performance.now();
  let accMs = 0;

  // Flash Player 10.1+ throttles hidden tabs to a reduced frame rate (8 fps while
  // audio is active, 2 fps when silent) rather than freezing like requestAnimationFrame.
  const scheduleHiddenTick = () => {
    if (stopped || !document.hidden) return;
    const delayMs = audio.hasActivePlayback() ? 125 : 500;
    hiddenTimerId = setTimeout(() => {
      hiddenTimerId = null;
      if (stopped || !document.hidden) return;
      const fps = host.stage.frameRate || 60;
      guarded(() => host.step(1 / fps));
      scheduleHiddenTick();
    }, delayMs);
  };

  const tick = (now: number) => {
    if (stopped || document.hidden) return;
    const dtMs = Math.min(100, Math.max(0, now - lastTime));
    lastTime = now;
    accMs += dtMs;
    const fps = host.stage.frameRate || 60;
    const stepMs = 1000 / fps;
    let stepped = false;
    try {
      while (accMs >= stepMs) {
        host.step(1 / fps);
        accMs -= stepMs;
        stepped = true;
      }
      if (stepped) present();
    } catch (error) {
      fail(error);
      return;
    }
    if (!stopped) rafId = requestAnimationFrame(tick);
  };

  const onVisibilityChange = () => {
    if (stopped) return;
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (hiddenTimerId === null) scheduleHiddenTick();
    } else {
      if (hiddenTimerId !== null) {
        clearTimeout(hiddenTimerId);
        hiddenTimerId = null;
      }
      lastTime = performance.now();
      accMs = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.focus({ preventScroll: true });

  try {
    host.step(1 / (host.stage.frameRate || 60));
    present();
  } catch (error) {
    fail(error);
    return { stop };
  }

  if (document.hidden) scheduleHiddenTick();
  else rafId = requestAnimationFrame(tick);

  return { stop };
}

/** Shows an error message below the canvas (never over it), matching the Game Maker browser host. */
export function showFlixelError(canvas: HTMLCanvasElement, error: unknown): void {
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
