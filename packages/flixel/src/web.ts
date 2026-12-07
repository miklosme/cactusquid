// Browser host for `@cactusquid/flixel`: nearest-neighbor scaled Canvas 2D blitter,
// Web Audio MP3 playback, localStorage SharedObject persistence, keyboard/mouse input,
// and fixed-timestep frame loop at the SWF's frame rate.

import type { Sprite } from "./flash/display.ts";
import { FlxHost } from "./host.ts";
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

class BrowserAudioPort implements AudioPort {
  private ctx: AudioContext | null = null;
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly pending = new Map<string, Promise<AudioBuffer | null>>();
  private readonly active = new Set<{ stop(): void }>();
  private disposed = false;

  constructor(
    private readonly packUrl: string,
    private readonly soundPaths: Record<string, string>,
  ) {}

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as any).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    return this.ctx;
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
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
        const res = await fetch(`${this.packUrl}${path}`);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        if (this.disposed) return null;
        const buf = await ctx.decodeAudioData(arr);
        this.buffers.set(path, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.pending.delete(path);
      }
    })();
    this.pending.set(path, p);
    return p;
  }

  play(assetId: string, volume: number, pan: number, loops: number, startTimeMs: number): AudioChannelHandle {
    const path = this.soundPaths[assetId];
    let stopped = false;
    let curVol = volume;
    let curPan = pan;
    let source: AudioBufferSourceNode | null = null;
    let gainNode: GainNode | null = null;
    let pannerNode: StereoPannerNode | null = null;
    let startedAtCtxSec = 0;

    const handle: AudioChannelHandle = {
      stop: () => {
        if (stopped) return;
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
        if (!source || !ctx) return startTimeMs;
        return Math.max(0, (ctx.currentTime - startedAtCtxSec) * 1000) + startTimeMs;
      },
    };

    const ctx = this.ensureContext();
    if (!path || !ctx || this.disposed) return handle;
    this.active.add(handle);

    const startWithBuffer = (buf: AudioBuffer | null) => {
      if (stopped || this.disposed || !buf || !this.ctx) {
        this.active.delete(handle);
        return;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = loops > 1;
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
          stopped = true;
          this.active.delete(handle);
          handle.onComplete?.();
        }
      };
      const offsetSec = buf.duration > 0 ? Math.min(Math.max(0, startTimeMs / 1000), Math.max(0, buf.duration - 0.001)) : 0;
      startedAtCtxSec = this.ctx.currentTime;
      try {
        src.start(0, offsetSec);
      } catch {
        this.active.delete(handle);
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

  const heldKeys = new Set<number>();

  const onKeyDown = (e: KeyboardEvent) => {
    if (PREVENT_SCROLL_CODES.has(e.code)) e.preventDefault();
    audio.unlock();
    const code = eventToFlashKeyCode(e);
    if (!code) return;
    heldKeys.add(code);
    host.keyDown(code);
  };

  const onKeyUp = (e: KeyboardEvent) => {
    const code = eventToFlashKeyCode(e);
    if (!code) return;
    heldKeys.delete(code);
    host.keyUp(code);
  };

  const onBlur = () => {
    for (const code of heldKeys) host.keyUp(code);
    heldKeys.clear();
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
    host.mouseMove(gx, gy);
  };

  const onPointerDown = (e: PointerEvent) => {
    canvas.focus({ preventScroll: true });
    audio.unlock();
    const [gx, gy] = clientToGame(e.clientX, e.clientY);
    host.mouseMove(gx, gy);
    host.mouseDown();
  };

  const onPointerUp = (e: PointerEvent) => {
    const [gx, gy] = clientToGame(e.clientX, e.clientY);
    host.mouseMove(gx, gy);
    host.mouseUp();
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  canvas.focus({ preventScroll: true });

  // Render initial frame immediately.
  const present = () => {
    const frame = host.getFrame();
    if (frame.width === width && frame.height === height) {
      imageData.data.set(frame.rgba);
      ctx.putImageData(imageData, 0, 0);
    }
  };

  let stopped = false;
  let rafId = 0;
  let lastTime = performance.now();
  let accMs = 0;

  host.step(1 / (host.stage.frameRate || 60));
  present();

  const tick = (now: number) => {
    if (stopped) return;
    const dtMs = Math.min(100, Math.max(0, now - lastTime));
    lastTime = now;
    accMs += dtMs;
    const fps = host.stage.frameRate || 60;
    const stepMs = 1000 / fps;
    let stepped = false;
    while (accMs >= stepMs) {
      host.step(1 / fps);
      accMs -= stepMs;
      stepped = true;
    }
    if (stepped) present();
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      audio.dispose();
    },
  };
}
