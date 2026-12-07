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
  /** Relative sound path (or assetId) -> duration in ms computed from MP3 frame headers at build time. */
  soundDurations?: Record<string, number>;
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
  /** Precomputed durations in milliseconds keyed by sound path (or assetId). */
  soundDurations?: Record<string, number>;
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
    if (opts.soundDurations) {
      for (const [key, ms] of Object.entries(opts.soundDurations)) {
        if (ms > 0) {
          const path = this.soundPaths[key] ?? key;
          this.durationsMs.set(path, ms);
        }
      }
    }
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

    // Flash `Sound.play(startTime, loops)` semantics: loops <= 1 plays 1 total iteration;
    // loops = N (> 1) plays N total iterations, looping back to `startTime` each time, then fires
    // SOUND_COMPLETE. Matches Adobe's AS3 Developer Guide and Ruffle (`loops.max(1)`). In Hot
    // Throttle, every call goes through `FlxSound.as`, which only ever passes `loops = 0` (one-shot
    // SFX and paused-sound resume) or `loops = 9999` (looped music); `loops = 1` is never used.
    const playCount = loops > 1 ? Math.trunc(loops) : 1;
    let stopped = false;
    let curVol = volume;
    let curPan = pan;
    let source: AudioBufferSourceNode | null = null;
    let gainNode: GainNode | null = null;
    let pannerNode: StereoPannerNode | null = null;
    const requestedAtCtxSec = ctx.currentTime;
    const estDurationSec = this.getLengthMs(assetId) / 1000;
    let startedAtCtxSec = 0;
    let catchUpSec = 0;
    let baseOffsetSec = Math.max(0, startTimeMs / 1000);
    let bufDurationSec = 0;
    let iterSec = 0;
    let totalDurationSec = 0;
    let lastPosMs = Math.max(0, startTimeMs);

    const computePosMs = (): number => {
      if (stopped || !this.ctx) return lastPosMs;
      if (!source) {
        if (estDurationSec <= 0) return lastPosMs;
        const baseOff = Math.min(Math.max(0, startTimeMs / 1000), estDurationSec);
        const elapsed = Math.max(0, this.ctx.currentTime - requestedAtCtxSec);
        if (playCount === 1) {
          return Math.min(estDurationSec * 1000, (baseOff + elapsed) * 1000);
        }
        const iter = Math.max(0, estDurationSec - baseOff);
        if (iter <= 0) return estDurationSec * 1000;
        const total = iter * playCount;
        const clamped = Math.min(elapsed, total);
        const inLoop = clamped >= total ? iter : clamped % iter;
        return Math.min(estDurationSec * 1000, (baseOff + inLoop) * 1000);
      }
      if (bufDurationSec <= 0) return lastPosMs;
      const totalElapsedSec = catchUpSec + Math.max(0, this.ctx.currentTime - startedAtCtxSec);
      if (playCount === 1) {
        return Math.min(bufDurationSec * 1000, (baseOffsetSec + totalElapsedSec) * 1000);
      }
      if (iterSec <= 0) return bufDurationSec * 1000;
      const clamped = Math.min(totalElapsedSec, totalDurationSec);
      const inLoopSec = clamped >= totalDurationSec ? iterSec : clamped % iterSec;
      return Math.min(bufDurationSec * 1000, (baseOffsetSec + inLoopSec) * 1000);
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
      if (stopped || this.disposed) {
        this.active.delete(handle);
        return;
      }
      if (!buf || !this.ctx) {
        // Fetch/decode failed (already reported via reportAudioError -> onAudioError).
        // Complete the handle so no caller is left waiting for SOUND_COMPLETE.
        stopped = true;
        this.active.delete(handle);
        queueMicrotask(() => handle.onComplete?.());
        return;
      }
      bufDurationSec = buf.duration;
      baseOffsetSec = bufDurationSec > 0 ? Math.min(Math.max(0, startTimeMs / 1000), bufDurationSec) : 0;
      iterSec = Math.max(0, bufDurationSec - baseOffsetSec);
      totalDurationSec = playCount > 1 ? iterSec * playCount : iterSec;
      catchUpSec = Math.max(0, this.ctx.currentTime - requestedAtCtxSec);

      if (iterSec <= 0 || catchUpSec >= totalDurationSec) {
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
          src.loopStart = baseOffsetSec;
          src.loopEnd = bufDurationSec;
          const actualOffsetSec = baseOffsetSec + (catchUpSec % iterSec);
          const remainingSec = totalDurationSec - catchUpSec;
          src.start(0, actualOffsetSec, remainingSec);
        } else {
          src.loop = false;
          const actualOffsetSec = baseOffsetSec + catchUpSec;
          src.start(0, actualOffsetSec);
        }
      } catch (err) {
        stopped = true;
        this.active.delete(handle);
        this.reportAudioError(path, err);
        queueMicrotask(() => handle.onComplete?.());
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

  // Separate frame-1 preloader images (29.9 KB in Hot Throttle) from the rest of the pack so
  // the game's own Preloader renders at once while remaining images, binaries, and fonts stream
  // in the background and drive `loaderInfo.bytesLoaded / bytesTotal`.
  const preloaderImageEntries: [string, string][] = [];
  const deferredImageEntries: [string, string][] = [];
  for (const entry of Object.entries(manifest.images)) {
    if (entry[0].startsWith("Preloader_")) preloaderImageEntries.push(entry);
    else deferredImageEntries.push(entry);
  }
  const hasStagedPreload = preloaderImageEntries.length > 0;
  const initialImageEntries = hasStagedPreload ? preloaderImageEntries : deferredImageEntries;

  // Deduplicate fetches by relative path so shared assets are fetched and decoded once.
  const loadImageEntries = async (entries: [string, string][], onItem?: () => void): Promise<void> => {
    const byPath = new Map<string, string[]>();
    for (const [assetId, path] of entries) {
      let list = byPath.get(path);
      if (!list) {
        list = [];
        byPath.set(path, list);
      }
      list.push(assetId);
    }
    await Promise.all(
      [...byPath.entries()].map(async ([path, ids]) => {
        const img = await decodeImageUrl(`${packUrl}${path}`);
        for (const id of ids) store.images.set(id, img);
        onItem?.();
      }),
    );
  };

  const loadBinariesAndFonts = async (onItem?: () => void): Promise<void> => {
    const binByPath = new Map<string, string[]>();
    for (const [assetId, path] of Object.entries(manifest.binaries)) {
      let list = binByPath.get(path);
      if (!list) {
        list = [];
        binByPath.set(path, list);
      }
      list.push(assetId);
    }
    await Promise.all([
      ...[...binByPath.entries()].map(async ([path, ids]) => {
        const r = await fetch(`${packUrl}${path}`);
        if (!r.ok) throw new Error(`Failed to fetch binary ${path} (${r.status})`);
        const bytes = new Uint8Array(await r.arrayBuffer());
        for (const id of ids) store.binaries.set(id, bytes);
        onItem?.();
      }),
      ...manifest.fonts.map(async (f) => {
        const r = await fetch(`${packUrl}${f.path}`);
        if (!r.ok) throw new Error(`Failed to fetch font ${f.path} (${r.status})`);
        fonts.registerFont(f.name, new Uint8Array(await r.arrayBuffer()), f.isDefault);
        onItem?.();
      }),
    ]);
  };

  await loadImageEntries(initialImageEntries);
  if (!hasStagedPreload) {
    await loadBinariesAndFonts();
  }

  for (const assetId of Object.keys(manifest.sounds)) {
    store.sounds.add(assetId);
    const path = manifest.sounds[assetId]!;
    const ms = manifest.soundDurations?.[path] ?? manifest.soundDurations?.[assetId] ?? 0;
    if (ms > 0) store.soundDurations.set(assetId, ms);
  }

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

  let stopped = false;
  let rafId = 0;
  let hiddenTimerId: ReturnType<typeof setTimeout> | null = null;
  const heldKeys = new Set<number>();
  let pointerDown = false;
  let cleanupListeners = () => {};

  // Sounds are fetched and decoded lazily on first use (deduplicated by content path in the
  // manifest), while build-time `soundDurations` keep `Sound.length` accurate from frame 0.
  // Any fetch/decode failure stops the game with the error shown below the canvas.
  const audio = new BrowserAudioPort(packUrl, manifest.sounds, {
    soundDurations: manifest.soundDurations,
    onAudioError: (err) => fail(err),
  });
  const storage = new LocalStoragePort(opts.storagePrefix ?? "cactusquid:flixel");

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    if (hiddenTimerId !== null) {
      clearTimeout(hiddenTimerId);
      hiddenTimerId = null;
    }
    cleanupListeners();
    audio.dispose();
  };

  const fail = (error: unknown) => {
    stop();
    console.error(error);
    if (opts.onError) opts.onError(error);
    else showFlixelError(canvas, error);
  };

  const host = new FlxHost(opts.GameCtor, {
    width,
    height,
    zoom,
    assets: store,
    audio,
    storage,
    fonts,
    clock: () => performance.now(),
    openUrl: (url, target) => {
      try {
        window.open(url, target ?? "_blank", "noopener,noreferrer");
      } catch {
        // Ignore popup-blocked external links.
      }
    },
  });

  if (hasStagedPreload) {
    const uniqueDeferredImages = new Set(deferredImageEntries.map(([, p]) => p)).size;
    const uniqueBinaries = new Set(Object.values(manifest.binaries)).size;
    const totalDeferred = Math.max(1, uniqueDeferredImages + uniqueBinaries + manifest.fonts.length);
    const mc = host.game as any;
    mc.framesLoaded = 1;
    if (mc.root?.loaderInfo) {
      mc.root.loaderInfo.bytesLoaded = 0;
      mc.root.loaderInfo.bytesTotal = totalDeferred;
    }
    let loadedItems = 0;
    const bumpProgress = () => {
      loadedItems++;
      if (!stopped && mc.root?.loaderInfo) {
        mc.root.loaderInfo.bytesLoaded = Math.min(totalDeferred, loadedItems);
      }
    };
    void Promise.all([loadImageEntries(deferredImageEntries, bumpProgress), loadBinariesAndFonts(bumpProgress)])
      .then(() => {
        if (stopped) return;
        if (mc.root?.loaderInfo) mc.root.loaderInfo.bytesLoaded = totalDeferred;
        mc.framesLoaded = mc.totalFrames ?? 2;
      })
      .catch((error) => {
        if (!stopped) fail(error);
      });
  }

  const guarded = (fn: () => void) => {
    if (stopped) return;
    try {
      fn();
    } catch (error) {
      fail(error);
    }
  };

  const releaseInputs = () => {
    for (const code of heldKeys) host.keyUp(code);
    heldKeys.clear();
    if (pointerDown) {
      pointerDown = false;
      host.mouseUp();
    }
  };

  let isActive = !document.hidden;
  const setActive = (next: boolean) => {
    if (next === isActive) return;
    isActive = next;
    guarded(() => {
      if (next) host.activate();
      else host.deactivate();
    });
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
    guarded(releaseInputs);
    setActive(false);
  };

  const onFocus = () => {
    if (!document.hidden) setActive(true);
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

  let lastStepTime = performance.now();

  // Flash Player 10.1+ throttles hidden tabs to 8 fps while audio is active and 2 fps when
  // silent, and dispatches Event.DEACTIVATE (which causes FlxGame to pause gameplay and sounds).
  // Each tick advances getTimer() and TweenLite by real elapsed wall time, while FlxGame clamps
  // gameplay FlxG.elapsed to MAX_ELAPSED (0.0333 s).
  const scheduleHiddenTick = () => {
    if (stopped || !document.hidden) return;
    const delayMs = audio.hasActivePlayback() ? 125 : 500;
    hiddenTimerId = setTimeout(() => {
      hiddenTimerId = null;
      if (stopped || !document.hidden) return;
      lastStepTime = performance.now();
      guarded(() => host.step());
      scheduleHiddenTick();
    }, delayMs);
  };

  const tick = (now: number) => {
    if (stopped || document.hidden) return;
    const fps = host.stage.frameRate || 60;
    const stepMs = 1000 / fps;
    // Dispatch at most one ENTER_FRAME per display refresh (as Flash Player does), with a 1 ms
    // tolerance so 60 Hz displays don't skip frames on minor vblank jitter. Slow frames pass real
    // elapsed time to getTimer()/TweenLite and FlxGame clamps FlxG.elapsed to MAX_ELAPSED.
    if (now - lastStepTime >= stepMs - 1) {
      lastStepTime = now;
      try {
        host.step();
        present();
      } catch (error) {
        fail(error);
        return;
      }
    }
    if (!stopped) rafId = requestAnimationFrame(tick);
  };

  const onVisibilityChange = () => {
    if (stopped) return;
    if (document.hidden) {
      guarded(releaseInputs);
      setActive(false);
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (hiddenTimerId === null) scheduleHiddenTick();
    } else {
      if (hiddenTimerId !== null) {
        clearTimeout(hiddenTimerId);
        hiddenTimerId = null;
      }
      setActive(true);
      rafId = requestAnimationFrame(tick);
    }
  };

  cleanupListeners = () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
    window.removeEventListener("focus", onFocus);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerCancel);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  window.addEventListener("focus", onFocus);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.focus({ preventScroll: true });

  try {
    lastStepTime = performance.now();
    host.step();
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
