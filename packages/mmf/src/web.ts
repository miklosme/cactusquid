// Browser host for `@cactusquid/mmf`: nearest-neighbor Canvas 2D blitter,
// Web Audio channel sample player (WAV & Ogg Vorbis, channels 1..32, loops, channel volumes,
// SamplesOverFrames), Windows virtual-key keyboard mapping, and fixed-step loop at `runtime.frameRate`.

import { mmfVolumeToGain, type MmfAudioPort } from "./audio.ts";
import { computeClosestDirections } from "./loader.ts";
import { MmfRuntime } from "./runtime.ts";
import type {
  MmfAnimDirection,
  MmfAnimation,
  MmfExtensionInfo,
  MmfFrameData,
  MmfGameData,
  MmfImage,
  MmfObjectDef,
  MmfSoundInfo,
} from "./types.ts";

export { mmfVolumeToGain } from "./audio.ts";

// ---- Pack format -------------------------------------------------------------------------------

export interface MmfPackAnimation {
  index: number;
  name: string;
  directions: MmfAnimDirection[];
}

export type MmfPackObjectDef = Omit<MmfObjectDef, "animations"> & {
  animations: MmfPackAnimation[];
};

export interface MmfPackImage {
  handle: number;
  width: number;
  height: number;
  xHotspot: number;
  yHotspot: number;
  actionX: number;
  actionY: number;
  hasAlpha: boolean;
  transparentColor: [number, number, number];
  /** Top-left X coordinate inside `atlas.file`. */
  ax: number;
  /** Top-left Y coordinate inside `atlas.file`. */
  ay: number;
}

export interface MmfPack {
  format: 1;
  name: string;
  windowWidth: number;
  windowHeight: number;
  frameRate: number;
  samplesOverFrames: boolean;
  samplesWhenNotFocused?: boolean;
  extensions: MmfExtensionInfo[];
  objects: MmfPackObjectDef[];
  atlas: { file: string; width: number; height: number };
  images: MmfPackImage[];
  sounds: MmfSoundInfo[];
  frames: MmfFrameData[];
}

export interface AtlasPlacement {
  ax: number;
  ay: number;
}

/**
 * Serializes normalized `MmfGameData` plus atlas placements into the compact browser `MmfPack`.
 * Strips fields never read at runtime (e.g. `closestDirections`, `txtblt.charTable`).
 */
export function serializeMmfPack(
  game: MmfGameData,
  atlas: { file: string; width: number; height: number },
  placements: ReadonlyMap<number, AtlasPlacement>,
): MmfPack {
  const objects: MmfPackObjectDef[] = [];
  for (const obj of game.objects.values()) {
    const animations: MmfPackAnimation[] = [];
    for (const anim of obj.animations.values()) {
      animations.push({
        index: anim.index,
        name: anim.name,
        directions: [...anim.directions.values()],
      });
    }
    const { animations: _dropped, txtblt, ...rest } = obj;
    objects.push({
      ...rest,
      ...(txtblt ? { txtblt: { ...txtblt, charTable: [] } } : {}),
      animations,
    });
  }

  const images: MmfPackImage[] = [];
  for (const img of game.images.values()) {
    const pos = placements.get(img.handle);
    if (!pos) throw new Error(`Missing atlas placement for image handle ${img.handle}`);
    images.push({
      handle: img.handle,
      width: img.width,
      height: img.height,
      xHotspot: img.xHotspot,
      yHotspot: img.yHotspot,
      actionX: img.actionX,
      actionY: img.actionY,
      hasAlpha: img.hasAlpha,
      transparentColor: img.transparentColor,
      ax: pos.ax,
      ay: pos.ay,
    });
  }

  return {
    format: 1,
    name: game.name,
    windowWidth: game.windowWidth,
    windowHeight: game.windowHeight,
    frameRate: game.frameRate,
    samplesOverFrames: game.samplesOverFrames,
    samplesWhenNotFocused: Boolean(game.samplesWhenNotFocused),
    extensions: [...game.extensions.values()],
    objects,
    atlas,
    images,
    sounds: [...game.sounds.values()],
    frames: game.frames,
  };
}

/** Reconstructs `MmfGameData` from a fetched `MmfPack` and its decoded RGBA atlas image. */
export function hydrateMmfPack(
  pack: MmfPack,
  atlas: { width: number; height: number; data: Uint8Array },
): MmfGameData {
  if (pack.format !== 1) throw new Error(`Unknown MMF2 pack format ${String((pack as { format?: unknown }).format)}`);

  const extensions = new Map<number, MmfExtensionInfo>();
  for (const ext of pack.extensions) extensions.set(ext.objectType, ext);

  const objects = new Map<number, MmfObjectDef>();
  for (const rawObj of pack.objects) {
    const animations = new Map<number, MmfAnimation>();
    for (const rawAnim of rawObj.animations) {
      const directions = new Map<number, MmfAnimDirection>();
      for (const dir of rawAnim.directions) directions.set(dir.direction, dir);
      animations.set(rawAnim.index, {
        index: rawAnim.index,
        name: rawAnim.name,
        directions,
        closestDirections: computeClosestDirections(directions),
      });
    }
    const { animations: _rawAnims, ...rest } = rawObj;
    objects.set(rawObj.handle, { ...rest, animations });
  }

  const images = new Map<number, MmfImage>();
  const atlasStride = atlas.width * 4;
  for (const meta of pack.images) {
    const rgba = new Uint8Array(meta.width * meta.height * 4);
    const rowBytes = meta.width * 4;
    for (let y = 0; y < meta.height; y++) {
      const srcOff = (meta.ay + y) * atlasStride + meta.ax * 4;
      rgba.set(atlas.data.subarray(srcOff, srcOff + rowBytes), y * rowBytes);
    }
    images.set(meta.handle, {
      handle: meta.handle,
      width: meta.width,
      height: meta.height,
      xHotspot: meta.xHotspot,
      yHotspot: meta.yHotspot,
      actionX: meta.actionX,
      actionY: meta.actionY,
      hasAlpha: meta.hasAlpha,
      transparentColor: meta.transparentColor,
      rgba,
    });
  }

  const sounds = new Map<number, MmfSoundInfo>();
  for (const s of pack.sounds) sounds.set(s.handle, s);

  return {
    name: pack.name,
    windowWidth: pack.windowWidth,
    windowHeight: pack.windowHeight,
    frameRate: pack.frameRate,
    samplesOverFrames: pack.samplesOverFrames,
    samplesWhenNotFocused: Boolean(pack.samplesWhenNotFocused),
    extensions,
    objects,
    images,
    sounds,
    frames: pack.frames,
  };
}

// ---- Exact browser PNG decoder (avoids Canvas 2D premultiplied-alpha loss) ---------------------

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];

async function inflateZlib(chunks: Uint8Array[]): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate");
  const blob = new Blob(chunks as BlobPart[]);
  const buf = await new Response(blob.stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Browser-safe 8-bit non-interlaced PNG decoder using `DecompressionStream("deflate")`.
 * Preserves exact straight RGBA values even for low-alpha pixels (unlike Canvas 2D `getImageData`).
 */
export async function decodePngRgbaAsync(
  bytes: Uint8Array,
): Promise<{ width: number; height: number; data: Uint8Array }> {
  if (bytes.length < 8) throw new Error("Truncated PNG");
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIG[i]) throw new Error("Not a PNG file");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width = 0;
  let height = 0;
  let colorType = 0;
  let palette: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  for (let at = 8; at < bytes.length; ) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4]!, bytes[at + 5]!, bytes[at + 6]!, bytes[at + 7]!);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = view.getUint32(at + 8);
      height = view.getUint32(at + 12);
      colorType = body[9]!;
      if (body[8] !== 8 || body[12] !== 0) {
        throw new Error("Only 8-bit non-interlaced PNGs are supported");
      }
    } else if (type === "PLTE") {
      palette = body;
    } else if (type === "tRNS") {
      trns = body;
    } else if (type === "IDAT") {
      idat.push(body);
    } else if (type === "IEND") {
      break;
    }
    at += 12 + length;
  }
  const channels = [1, 0, 3, 1, 2, 0, 4][colorType];
  if (!channels) throw new Error(`Unsupported PNG color type ${colorType}`);
  const raw = await inflateZlib(idat);
  const stride = width * channels;
  const pixels = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? pixels[dst + x - channels]! : 0;
      const b = y > 0 ? pixels[dst + x - stride]! : 0;
      const c = x >= channels && y > 0 ? pixels[dst + x - stride - channels]! : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b;
      else if (filter === 3) pred = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      pixels[dst + x] = (raw[src + x]! + pred) & 255;
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let i = 0, n = width * height; i < n; i++) {
    const p = i * channels;
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 255;
    if (colorType === 3) {
      if (!palette) throw new Error("Palette PNG missing PLTE");
      const k = pixels[p]!;
      r = palette[k * 3]!;
      g = palette[k * 3 + 1]!;
      b = palette[k * 3 + 2]!;
      a = trns && k < trns.length ? trns[k]! : 255;
    } else if (colorType === 0 || colorType === 4) {
      r = g = b = pixels[p]!;
      if (colorType === 4) a = pixels[p + 1]!;
    } else {
      r = pixels[p]!;
      g = pixels[p + 1]!;
      b = pixels[p + 2]!;
      if (colorType === 6) a = pixels[p + 3]!;
    }
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = a;
  }
  return { width, height, data };
}

// ---- Keyboard mapping (Windows VK codes as tested by MMF2) -------------------------------------

const BY_CODE: Record<string, number> = {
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
  Pause: 19,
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
  PrintScreen: 44,
  Insert: 45,
  Delete: 46,
  NumpadMultiply: 106,
  NumpadAdd: 107,
  NumpadSubtract: 109,
  NumpadDecimal: 110,
  NumpadDivide: 111,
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
};
for (let n = 0; n < 10; n++) {
  BY_CODE[`Digit${n}`] = 48 + n;
  BY_CODE[`Numpad${n}`] = 96 + n;
}
for (let n = 1; n <= 12; n++) BY_CODE[`F${n}`] = 111 + n;
for (let c = 65; c <= 90; c++) BY_CODE[`Key${String.fromCharCode(c)}`] = c;

const BROWSER_KEYS = new Set(["F12", "Tab"]);
const DEVTOOLS_CTRL_SHIFT = new Set(["KeyI", "KeyJ"]);
const PAGE_CONTROL_SELECTOR = "a, button, input, select, textarea, summary, [contenteditable]";

/** True when `target` is an interactive page control outside the game's canvas. */
export function isPageControlTarget(target: EventTarget | null, canvas: HTMLCanvasElement): boolean {
  if (!target || target === canvas) return false;
  const el = target as { closest?: (selector: string) => unknown };
  if (typeof el.closest !== "function") return false;
  return el.closest(PAGE_CONTROL_SELECTOR) !== null;
}

/**
 * Decides whether a `keydown` event belongs to the MMF2 game rather than the browser or page UI.
 * Keeps `Tab`, `F12`, `Meta`, `Ctrl+Shift+I/J`, and keys aimed at interactive page controls
 * (`a`, `button`, form fields) for the page.
 */
export function shouldHandleMmfKeyEvent(
  event: Pick<KeyboardEvent, "code" | "metaKey" | "ctrlKey" | "shiftKey" | "target">,
  canvas: HTMLCanvasElement,
): boolean {
  if (event.metaKey || BROWSER_KEYS.has(event.code)) return false;
  if (event.ctrlKey && event.shiftKey && DEVTOOLS_CTRL_SHIFT.has(event.code)) return false;
  if (isPageControlTarget(event.target, canvas)) return false;
  return true;
}

/**
 * Maps a DOM `KeyboardEvent` to the Windows virtual-key code tested by MMF2 keyboard conditions.
 * Unlike Game Maker, MMF2 tests unified modifier codes (`VK_SHIFT = 16`, `VK_CONTROL = 17`, `VK_MENU = 18`).
 */
export function eventToMmfVirtualKey(event: Pick<KeyboardEvent, "key" | "code">): number {
  if (/^[a-z]$/i.test(event.key)) return event.key.toUpperCase().charCodeAt(0);
  return BY_CODE[event.code] ?? 0;
}

export interface MmfKeyboardState {
  readonly heldByCode: Map<string, number>;
  readonly pendingPresses: Set<number>;
  /** Consumes pending press edges and returns `{ keys, pressed }` for one runtime step. */
  consumeStepInput(): { keys: number[]; pressed: number[] };
  /** Releases all held keys and clears pending press edges. */
  clear(): void;
  /** Removes all DOM listeners and clears held keys. */
  dispose(): void;
}

export interface AttachMmfKeyboardOptions {
  canvas: HTMLCanvasElement;
  win?: Pick<Window, "addEventListener" | "removeEventListener">;
  doc?: Pick<Document, "addEventListener" | "removeEventListener" | "hidden">;
  onUnlock?: () => void;
  onVisibilityChange?: (hidden: boolean) => void;
}

/**
 * Attaches keyboard and focus/visibility listeners for an MMF2 canvas.
 * Releases held keys on every way the game can lose the keyboard: window `blur`,
 * `pagehide`, tab hide (`visibilitychange` with `document.hidden`), and focus moving
 * to an interactive page control (`focusin`).
 */
export function attachMmfKeyboard(options: AttachMmfKeyboardOptions): MmfKeyboardState {
  const { canvas } = options;
  const win = options.win ?? window;
  const doc = options.doc ?? document;
  const heldByCode = new Map<string, number>();
  const pendingPresses = new Set<number>();

  const clear = () => {
    heldByCode.clear();
    pendingPresses.clear();
  };

  const onKeyDown = (e: Event) => {
    const ke = e as KeyboardEvent;
    if (doc.hidden) return;
    if (!shouldHandleMmfKeyEvent(ke, canvas)) return;
    options.onUnlock?.();
    const vk = eventToMmfVirtualKey(ke);
    if (!vk) return;
    ke.preventDefault();
    if (ke.repeat) return;
    heldByCode.set(ke.code, vk);
    pendingPresses.add(vk);
  };

  const onKeyUp = (e: Event) => {
    const ke = e as KeyboardEvent;
    heldByCode.delete(ke.code);
  };

  const onFocusIn = (e: Event) => {
    if (isPageControlTarget(e.target, canvas)) {
      clear();
    }
  };

  const onVisibilityChange = () => {
    if (doc.hidden) {
      clear();
    }
    options.onVisibilityChange?.(Boolean(doc.hidden));
  };

  win.addEventListener("keydown", onKeyDown);
  win.addEventListener("keyup", onKeyUp);
  win.addEventListener("blur", clear);
  win.addEventListener("pagehide", clear);
  doc.addEventListener("focusin", onFocusIn);
  doc.addEventListener("visibilitychange", onVisibilityChange);

  return {
    heldByCode,
    pendingPresses,
    consumeStepInput() {
      const keys = new Set<number>(heldByCode.values());
      const pressed = [...pendingPresses];
      for (const vk of pressed) keys.add(vk);
      pendingPresses.clear();
      return { keys: [...keys], pressed };
    },
    clear,
    dispose() {
      win.removeEventListener("keydown", onKeyDown);
      win.removeEventListener("keyup", onKeyUp);
      win.removeEventListener("blur", clear);
      win.removeEventListener("pagehide", clear);
      doc.removeEventListener("focusin", onFocusIn);
      doc.removeEventListener("visibilitychange", onVisibilityChange);
      clear();
    },
  };
}

export interface MmfAudioPreloadPlan {
  /** All uncompressed effect (`WAV`) handles referenced by any frame, in first-appearance order. */
  effects: number[];
  /** Per-frame required sample handles (`frameRequired[frameIndex]`), in appearance order. */
  frameRequired: number[][];
  /** Handles awaited before Frame 0's first step: all effects plus Frame 0's required samples. */
  bootHandles: number[];
  /** Every sample handle ordered by earliest frame of appearance (for background prefetch). */
  priorityOrder: number[];
}

/**
 * Walks `frames` in execution order and plans audio preloading from the game's own events:
 * - `effects`: every uncompressed (`WAV`) sample referenced by any frame, decoded before step 0
 *   so no sound effect is ever dropped or started late;
 * - `frameRequired`: every sample handle referenced by each frame's events;
 * - `bootHandles`: `effects` union `frameRequired[0]`, so Frame 0's own sounds and all effects
 *   are ready before the first picture while tracks needed only in later frames do not hold boot;
 * - `priorityOrder`: every sample handle ordered by earliest frame of appearance for sequential
 *   background prefetch.
 */
export function planMmfAudioPreload(
  frames: readonly MmfFrameData[],
  sounds: readonly MmfSoundInfo[],
): MmfAudioPreloadPlan {
  const byHandle = new Map<number, MmfSoundInfo>();
  for (const s of sounds) byHandle.set(s.handle, s);

  const priorityOrder: number[] = [];
  const seen = new Set<number>();
  const referenced = new Set<number>();
  const frameRequired: number[][] = [];

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i]!;
    const req: number[] = [];
    const seenInFrame = new Set<number>();
    for (const group of frame.eventGroups) {
      for (const action of group.actions) {
        for (const param of action.parameters) {
          if (param.code === 6 && byHandle.has(param.handle)) {
            referenced.add(param.handle);
            if (!seenInFrame.has(param.handle)) {
              seenInFrame.add(param.handle);
              req.push(param.handle);
            }
            if (!seen.has(param.handle)) {
              seen.add(param.handle);
              priorityOrder.push(param.handle);
            }
          }
        }
      }
    }
    frameRequired.push(req);
  }
  for (const s of sounds) {
    if (!seen.has(s.handle)) {
      seen.add(s.handle);
      priorityOrder.push(s.handle);
    }
  }

  const effects = priorityOrder.filter(
    (h) => referenced.has(h) && byHandle.get(h)!.format.toUpperCase() === "WAV",
  );
  const bootSet = new Set<number>();
  const bootHandles: number[] = [];
  for (const h of effects) {
    if (!bootSet.has(h)) {
      bootSet.add(h);
      bootHandles.push(h);
    }
  }
  for (const h of frameRequired[0] ?? []) {
    if (!bootSet.has(h)) {
      bootSet.add(h);
      bootHandles.push(h);
    }
  }

  return { effects, frameRequired, bootHandles, priorityOrder };
}

// ---- Bounded audio fetch & decode helpers (matching `@cactusquid/web`) -------------------------

/** Default stall timeout (ms) when a sample fetch makes no progress (no headers or body bytes). */
export const DEFAULT_MMF_AUDIO_STALL_TIMEOUT_MS = 5000;
/** Default minimum sustained download throughput (bytes/sec) per stall window once streaming. */
export const DEFAULT_MMF_AUDIO_MIN_BYTES_PER_SEC = 8192;
/** Default retry count for transient sample fetch errors or stalls before settling silent. */
export const DEFAULT_MMF_AUDIO_MAX_RETRIES = 1;
/** Default timeout (ms) for Web Audio `decodeAudioData` before settling silent. */
export const DEFAULT_MMF_AUDIO_DECODE_TIMEOUT_MS = 10_000;

class MmfAudioFetchError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "MmfAudioFetchError";
  }
}

function invokeSafe<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return fn();
  } catch (err) {
    return Promise.reject(err);
  }
}

function raceWithAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) {
    promise.catch(() => {});
    return Promise.reject(signal.reason ?? new MmfAudioFetchError("Aborted", false));
  }
  return new Promise<T>((resolve, reject) => {
    const cleanup = () => {
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      reject(signal.reason ?? new MmfAudioFetchError("Aborted", false));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (err) => {
        cleanup();
        reject(err);
      },
    );
  });
}

function raceWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string,
  signal?: AbortSignal,
): Promise<T> {
  if (signal?.aborted) {
    promise.catch(() => {});
    return Promise.reject(signal.reason ?? new MmfAudioFetchError("Aborted", false));
  }
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const cleanup = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      signal?.removeEventListener("abort", onAbort);
    };
    const finishResolve = (value: T) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(value);
    };
    const finishReject = (err: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };
    const onAbort = () => {
      finishReject(signal?.reason ?? new MmfAudioFetchError("Aborted", false));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    if (timeoutMs > 0 && Number.isFinite(timeoutMs)) {
      timer = setTimeout(() => {
        finishReject(new MmfAudioFetchError(timeoutMessage, false));
      }, timeoutMs);
    }
    promise.then(finishResolve, finishReject);
  });
}

async function fetchSampleBytesOnce(
  url: string,
  fetchFn: (url: string, init?: RequestInit) => Promise<Response>,
  stallTimeoutMs: number,
  minBytesPerSec: number,
  externalSignal?: AbortSignal,
): Promise<Uint8Array> {
  if (externalSignal?.aborted) {
    throw new MmfAudioFetchError("Aborted", false);
  }
  const controller = new AbortController();
  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason ?? new MmfAudioFetchError("Aborted", false));
  };
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  let timer: ReturnType<typeof setTimeout> | null = null;
  let progressTimer: ReturnType<typeof setInterval> | null = null;
  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
  const clearProgressTimer = () => {
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
  };
  const armTimer = () => {
    clearTimer();
    if (stallTimeoutMs > 0 && Number.isFinite(stallTimeoutMs)) {
      timer = setTimeout(() => {
        controller.abort(new MmfAudioFetchError(`Stalled after ${stallTimeoutMs}ms`, true));
      }, stallTimeoutMs);
    }
  };

  try {
    armTimer();
    const res = await raceWithAbort(invokeSafe(() => fetchFn(url, { signal: controller.signal })), controller.signal);
    if (!res.ok) {
      clearTimer();
      void res.body?.cancel?.().catch(() => {});
      const retryable = res.status === 408 || res.status === 429 || res.status >= 500;
      throw new MmfAudioFetchError(`HTTP ${res.status}`, retryable);
    }

    armTimer();
    if (res.body && typeof res.body.getReader === "function") {
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      let windowBytes = 0;
      if (
        stallTimeoutMs > 0 &&
        Number.isFinite(stallTimeoutMs) &&
        minBytesPerSec > 0 &&
        Number.isFinite(minBytesPerSec)
      ) {
        const minBytesPerWindow = Math.max(1, Math.ceil((minBytesPerSec * stallTimeoutMs) / 1000));
        progressTimer = setInterval(() => {
          if (windowBytes < minBytesPerWindow) {
            controller.abort(
              new MmfAudioFetchError(
                `Transfer too slow: ${windowBytes} bytes in ${stallTimeoutMs}ms (min ${minBytesPerWindow})`,
                true,
              ),
            );
          } else {
            windowBytes = 0;
          }
        }, stallTimeoutMs);
      }
      try {
        while (true) {
          const { done, value } = await raceWithAbort(reader.read(), controller.signal);
          if (done) break;
          if (value && value.byteLength > 0) {
            armTimer();
            windowBytes += value.byteLength;
            chunks.push(value);
            total += value.byteLength;
          }
        }
      } catch (err) {
        void reader.cancel().catch(() => {});
        throw err;
      } finally {
        clearProgressTimer();
        reader.releaseLock();
      }
      if (chunks.length === 1) return chunks[0]!;
      const out = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        out.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return out;
    }

    const buf = await raceWithAbort(invokeSafe(() => res.arrayBuffer()), controller.signal);
    return new Uint8Array(buf);
  } finally {
    clearTimer();
    clearProgressTimer();
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

async function fetchSampleBytesWithRetry(
  url: string,
  fetchFn: (url: string, init?: RequestInit) => Promise<Response>,
  stallTimeoutMs: number,
  minBytesPerSec: number,
  maxRetries: number,
  externalSignal?: AbortSignal,
): Promise<Uint8Array> {
  let lastError: unknown;
  const attempts = 1 + Math.max(0, Math.trunc(maxRetries));
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (externalSignal?.aborted) throw new MmfAudioFetchError("Aborted", false);
    try {
      return await fetchSampleBytesOnce(url, fetchFn, stallTimeoutMs, minBytesPerSec, externalSignal);
    } catch (err) {
      lastError = err;
      if (externalSignal?.aborted) throw err;
      const retryable = err instanceof MmfAudioFetchError ? err.retryable : true;
      if (!retryable || attempt + 1 >= attempts) throw err;
    }
  }
  throw lastError;
}

// ---- Web Audio channel player ------------------------------------------------------------------

export interface MmfWebAudioOptions {
  /** Override AudioContext creation (for unit tests). */
  createContext?: () => AudioContext | null;
  /** Override fetch (for unit tests). */
  fetchFn?: (url: string, init?: RequestInit) => Promise<Response>;
  /** MMF2 `SamplesWhenNotFocused` flag: when true, do not suspend audio when the tab is hidden. */
  samplesWhenNotFocused?: boolean;
  /** Stall timeout (ms) with no fetch progress before aborting an attempt (default 5000). */
  stallTimeoutMs?: number;
  /** Minimum sustained download rate (bytes/sec) per stall window (default 8192). */
  minBytesPerSec?: number;
  /** Retry count for transient fetch errors or stalls before settling silent (default 1). */
  maxRetries?: number;
  /** Timeout (ms) for `decodeAudioData` before settling silent (default 10000). */
  decodeTimeoutMs?: number;
}

interface ChannelPlayback {
  volume: number;
  gainNode: GainNode | null;
  source: AudioBufferSourceNode | null;
  generation: number;
  armedLoop: { handle: number; loops: number; generation: number } | null;
}

/**
 * Web Audio implementation of `MmfAudioPort`:
 * 1-based numbered channels (1..32), WAV and Ogg Vorbis samples, looping music (`loops <= 0`),
 * finite repetitions (`loops >= 1`), per-channel volume (`0..100`), persistence across frames
 * (`SamplesOverFrames`), and first-gesture unlock matching the other browser ports.
 */
export class MmfWebAudio implements MmfAudioPort {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private readonly buffers = new Map<number, AudioBuffer>();
  private readonly failed = new Set<number>();
  private readonly pending = new Map<number, Promise<AudioBuffer | null>>();
  private readonly channels = new Map<number, ChannelPlayback>();
  private readonly soundByHandle = new Map<number, MmfSoundInfo>();
  private readonly createContext: () => AudioContext | null;
  private readonly fetchFn: (url: string, init?: RequestInit) => Promise<Response>;
  private readonly stallTimeoutMs: number;
  private readonly minBytesPerSec: number;
  private readonly maxRetries: number;
  private readonly decodeTimeoutMs: number;
  private readonly closeController = new AbortController();
  private readonly bgQueue: number[] = [];
  private bgRunning = false;
  private unlocked = false;
  private disposed = false;
  private readonly detachVisibility: () => void;

  constructor(
    private readonly packUrl: string,
    sounds: Iterable<MmfSoundInfo>,
    opts: MmfWebAudioOptions = {},
  ) {
    for (const s of sounds) this.soundByHandle.set(s.handle, s);
    this.createContext =
      opts.createContext ??
      (() => {
        const Ctor =
          typeof window !== "undefined"
            ? (window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
            : undefined;
        return Ctor ? new Ctor({ latencyHint: "interactive" }) : null;
      });
    this.fetchFn = opts.fetchFn ?? ((url, init) => fetch(url, init));
    this.stallTimeoutMs = opts.stallTimeoutMs ?? DEFAULT_MMF_AUDIO_STALL_TIMEOUT_MS;
    this.minBytesPerSec = opts.minBytesPerSec ?? DEFAULT_MMF_AUDIO_MIN_BYTES_PER_SEC;
    this.maxRetries = opts.maxRetries ?? DEFAULT_MMF_AUDIO_MAX_RETRIES;
    this.decodeTimeoutMs = opts.decodeTimeoutMs ?? DEFAULT_MMF_AUDIO_DECODE_TIMEOUT_MS;

    if (typeof document !== "undefined" && !opts.samplesWhenNotFocused) {
      const onVisibility = () => {
        if (this.disposed || !this.ctx || this.ctx.state === "closed") return;
        if (document.hidden) {
          void this.ctx.suspend().catch(() => {});
        } else if (this.unlocked) {
          void this.ctx.resume().catch(() => {});
        }
      };
      document.addEventListener("visibilitychange", onVisibility);
      this.detachVisibility = () => document.removeEventListener("visibilitychange", onVisibility);
    } else {
      this.detachVisibility = () => {};
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (!this.ctx) {
      this.ctx = this.createContext();
      if (this.ctx) {
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        if (this.ctx.state === "running") {
          this.unlocked = true;
        }
        if ("onstatechange" in this.ctx) {
          this.ctx.onstatechange = () => {
            if (!this.disposed && this.ctx && this.ctx.state === "running") {
              this.unlocked = true;
              this.flushArmedLoops();
            }
          };
        }
      }
    }
    return this.ctx;
  }

  private getChannel(channel: number): ChannelPlayback {
    let ch = this.channels.get(channel);
    if (!ch) {
      ch = { volume: 100, gainNode: null, source: null, generation: 0, armedLoop: null };
      this.channels.set(channel, ch);
    }
    return ch;
  }

  private ensureChannelGain(ctx: AudioContext, ch: ChannelPlayback): GainNode {
    if (!ch.gainNode) {
      const g = ctx.createGain();
      g.gain.value = mmfVolumeToGain(ch.volume);
      g.connect(this.master ?? ctx.destination);
      ch.gainNode = g;
    }
    return ch.gainNode;
  }

  private stopChannelSource(ch: ChannelPlayback): void {
    if (ch.source) {
      const src = ch.source;
      ch.source = null;
      src.onended = null;
      try {
        src.stop();
      } catch {
        // Already stopped.
      }
      try {
        src.disconnect();
      } catch {
        // Already disconnected.
      }
    }
  }

  private loadBuffer(handle: number): Promise<AudioBuffer | null> {
    if (this.disposed) return Promise.resolve(null);
    const cached = this.buffers.get(handle);
    if (cached) return Promise.resolve(cached);
    if (this.failed.has(handle)) return Promise.resolve(null);
    const inflight = this.pending.get(handle);
    if (inflight) return inflight;
    const info = this.soundByHandle.get(handle);
    if (!info || !info.file) {
      this.failed.add(handle);
      return Promise.resolve(null);
    }
    const ctx = this.ensureContext();
    if (!ctx) {
      this.failed.add(handle);
      return Promise.resolve(null);
    }

    const url = `${this.packUrl}${info.file}`;
    const p = (async () => {
      try {
        const bytes = await fetchSampleBytesWithRetry(
          url,
          this.fetchFn,
          this.stallTimeoutMs,
          this.minBytesPerSec,
          this.maxRetries,
          this.closeController.signal,
        );
        if (this.disposed || !this.ctx || this.ctx.state === "closed") return null;
        const arr =
          bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
            ? (bytes.buffer as ArrayBuffer)
            : bytes.slice().buffer;
        const decoded = await raceWithTimeout(
          invokeSafe(() => this.ctx!.decodeAudioData(arr)),
          this.decodeTimeoutMs,
          `Decoding ${info.name} timed out after ${this.decodeTimeoutMs}ms`,
          this.closeController.signal,
        );
        if (this.disposed) return null;
        this.buffers.set(handle, decoded);
        return decoded;
      } catch (err) {
        if (!this.disposed) {
          this.failed.add(handle);
          console.warn(`MMF2 sound ${info.name} (${url}) could not be loaded:`, err);
        }
        return null;
      } finally {
        this.pending.delete(handle);
      }
    })();
    this.pending.set(handle, p);
    return p;
  }

  /** True once `handle` is decoded, failed, unmapped, or disposed (will not hold the game). */
  isHandleSettled(handle: number): boolean {
    if (this.disposed) return true;
    const info = this.soundByHandle.get(handle);
    if (!info || !info.file) return true;
    return this.buffers.has(handle) || this.failed.has(handle);
  }

  /** True once every handle in `handles` is settled (decoded or failed). */
  areHandlesSettled(handles: readonly number[]): boolean {
    for (const h of handles) {
      if (!this.isHandleSettled(h)) return false;
    }
    return true;
  }

  /** Forgets that these handles failed to load, so the next request for them fetches again. */
  retryFailedHandles(handles: readonly number[]): void {
    for (const h of handles) this.failed.delete(h);
  }

  /** Kicks off fetch + decode for the given sample handles in parallel and resolves when settled. */
  preloadHandles(handles: readonly number[]): Promise<void> {
    if (this.disposed || handles.length === 0) return Promise.resolve();
    this.ensureContext();
    const list: number[] = [];
    const seen = new Set<number>();
    for (const h of handles) {
      if (!seen.has(h) && this.soundByHandle.has(h)) {
        seen.add(h);
        list.push(h);
      }
    }
    return Promise.all(list.map((h) => this.loadBuffer(h))).then(() => {});
  }

  /**
   * Queues remaining unsettled sample handles for sequential background prefetch in frame order,
   * so the next frame's music gets full bandwidth before later frames' tracks.
   */
  startBackgroundPreload(handles: readonly number[]): void {
    if (this.disposed || handles.length === 0) return;
    this.ensureContext();
    const queued = new Set(this.bgQueue);
    for (const h of handles) {
      if (this.isHandleSettled(h) || this.pending.has(h) || queued.has(h)) continue;
      this.bgQueue.push(h);
      queued.add(h);
    }
    this.drainBackgroundPreload();
  }

  private drainBackgroundPreload(): void {
    if (this.disposed || this.bgRunning) return;
    while (this.bgQueue.length > 0) {
      const h = this.bgQueue.shift()!;
      if (this.isHandleSettled(h) || this.pending.has(h)) continue;
      this.bgRunning = true;
      void this.loadBuffer(h).finally(() => {
        this.bgRunning = false;
        this.drainBackgroundPreload();
      });
      return;
    }
  }

  /** Immediately starts loading any unsettled handles, bypassing the sequential background queue. */
  prioritizeHandles(handles: readonly number[]): Promise<void> {
    if (this.disposed || handles.length === 0) return Promise.resolve();
    this.ensureContext();
    const urgent: Promise<AudioBuffer | null>[] = [];
    const seen = new Set<number>();
    for (const h of handles) {
      if (seen.has(h) || this.isHandleSettled(h)) continue;
      seen.add(h);
      const idx = this.bgQueue.indexOf(h);
      if (idx >= 0) this.bgQueue.splice(idx, 1);
      urgent.push(this.loadBuffer(h));
    }
    return Promise.all(urgent).then(() => {});
  }

  /** Kicks off background fetch + decode for all samples (WAV first, then OGG music). */
  preload(): Promise<void> {
    if (this.disposed) return Promise.resolve();
    this.ensureContext();
    const list = [...this.soundByHandle.values()].sort((a, b) => {
      const aWav = a.format.toUpperCase() === "WAV" ? 0 : 1;
      const bWav = b.format.toUpperCase() === "WAV" ? 0 : 1;
      return aWav - bWav || a.handle - b.handle;
    });
    return Promise.all(list.map((s) => this.loadBuffer(s.handle))).then(() => {});
  }

  /** Unlocks Web Audio on the first user gesture and starts any looping channels armed before unlock. */
  unlock(): void {
    if (this.disposed) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === "closed") return;
    this.unlocked = true;
    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => {
          if (!this.disposed) this.flushArmedLoops();
        })
        .catch(() => {});
    }
    this.flushArmedLoops();
  }

  private flushArmedLoops(): void {
    for (const [channel, ch] of this.channels) {
      if (!ch.armedLoop) continue;
      const armed = ch.armedLoop;
      ch.armedLoop = null;
      if (ch.generation !== armed.generation) continue;
      this.startOnChannel(channel, ch, armed.handle, armed.loops, armed.generation);
    }
  }

  private startOnChannel(
    channel: number,
    ch: ChannelPlayback,
    handle: number,
    loops: number,
    generation: number,
  ): void {
    const startWithBuffer = (buf: AudioBuffer | null) => {
      if (this.disposed || !buf || ch.generation !== generation) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state === "closed") return;

      this.stopChannelSource(ch);
      const gain = this.ensureChannelGain(ctx, ch);
      gain.gain.value = mmfVolumeToGain(ch.volume);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(gain);
      ch.source = src;
      src.onended = () => {
        if (ch.source === src) ch.source = null;
        try {
          src.disconnect();
        } catch {
          // Already disconnected.
        }
      };

      try {
        if (loops <= 0) {
          src.loop = true;
          src.start(0);
        } else if (loops === 1) {
          src.loop = false;
          src.start(0);
        } else {
          const totalDuration = buf.duration * Math.trunc(loops);
          src.loop = true;
          src.start(0, 0, totalDuration);
        }
      } catch (err) {
        if (ch.source === src) ch.source = null;
        console.warn(`MMF2 audio start failed on channel ${channel}:`, err);
      }
    };

    const cached = this.buffers.get(handle);
    if (cached) {
      startWithBuffer(cached);
    } else if (!this.failed.has(handle)) {
      void this.loadBuffer(handle).then((buf) => startWithBuffer(buf));
    }
  }

  playChannelSample(handle: number, channel: number, loops: number): void {
    if (this.disposed) return;
    const ctx = this.ensureContext();
    const ch = this.getChannel(channel);
    const generation = ++ch.generation;
    ch.armedLoop = null;
    this.stopChannelSource(ch);

    if (!this.soundByHandle.has(handle) || !ctx) return;

    const readyToPlay = this.unlocked || ctx.state === "running";
    if (!readyToPlay) {
      // Before the first user gesture, arm looping channels (e.g. title music on channel 32)
      // so they start immediately at offset 0 on unlock, without bursting stale pre-gesture SFX.
      if (loops <= 0) {
        ch.armedLoop = { handle, loops, generation };
        if (!this.isHandleSettled(handle)) void this.loadBuffer(handle);
      }
      return;
    }

    this.startOnChannel(channel, ch, handle, loops, generation);
  }

  setChannelVolume(channel: number, volume: number): void {
    if (this.disposed) return;
    const clamped = Math.max(0, Math.min(100, Math.trunc(volume)));
    const ch = this.getChannel(channel);
    if (ch.volume === clamped && ch.gainNode) return;
    ch.volume = clamped;
    if (ch.gainNode) {
      ch.gainNode.gain.value = mmfVolumeToGain(clamped);
    }
  }

  stopAll(): void {
    for (const ch of this.channels.values()) {
      ch.generation++;
      ch.armedLoop = null;
      this.stopChannelSource(ch);
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.bgQueue.length = 0;
    this.closeController.abort();
    this.detachVisibility();
    this.stopAll();
    for (const ch of this.channels.values()) {
      try {
        ch.gainNode?.disconnect();
      } catch {
        // Already disconnected.
      }
      ch.gainNode = null;
    }
    this.channels.clear();
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      this.master = null;
      if (ctx.state !== "closed") {
        void ctx.close().catch(() => {});
      }
    }
  }
}

// ---- Fixed-step frame pacer & audio-gated frame loop -------------------------------------------

/**
 * Fixed-step accumulator for MMF2's variable frame rate (`SetFrameRate`).
 * Preserves fractional step debt across frame-rate changes and supports arbitrarily low rates
 * (including prank mode 11's 5..14 fps where `stepMs` is 71.4..200 ms).
 */
export class MmfFramePacer {
  accumMs = 0;

  reset(): void {
    this.accumMs = 0;
  }

  tick(
    dtMs: number,
    getFrameRate: () => number,
    canStep: () => boolean,
    stepOnce: () => void,
    maxSteps = 8,
  ): number {
    const clampedDt = Math.min(250, Math.max(0, dtMs));
    this.accumMs += clampedDt;
    let ran = 0;
    while (canStep() && ran < maxSteps) {
      const rawFps = getFrameRate();
      const fps = rawFps > 0 ? rawFps : 60;
      const stepMs = 1000 / fps;
      // 1 ms tolerance on the first step of a display frame avoids skipping beats on 60 Hz jitter;
      // keeping the resulting negative debt in `accumMs` keeps the long-term rate exact across changes.
      const threshold = ran > 0 ? stepMs : Math.max(0, stepMs - 1);
      if (this.accumMs < threshold) break;
      this.accumMs -= stepMs;
      stepOnce();
      ran++;
    }
    // Cap backlog only when `maxSteps` was exhausted (slow host unable to keep up with a high fps);
    // never clear `accumMs` while waiting for a low-fps step (e.g. 5..9 fps -> 111..200 ms).
    if (ran >= maxSteps && canStep()) {
      const rawFps = getFrameRate();
      const stepMs = 1000 / (rawFps > 0 ? rawFps : 60);
      if (this.accumMs > stepMs) this.accumMs = stepMs;
    }
    return ran;
  }
}

export interface MmfFrameLoopHooks {
  getFrameRate: () => number;
  getPendingFrame: () => number | null;
  /**
   * Whether the last step queued any change for the next one, including `NextFrame` on the last
   * frame, which ends the application and has no frame to report. Defaults to `getPendingFrame() !== null`.
   */
  isTransitionPending?: () => boolean;
  isStopped: () => boolean;
  isEnded: () => boolean;
  isHidden: () => boolean;
  isFrameAudioReady: (frameIndex: number) => boolean;
  prioritizeFrameAudio: (frameIndex: number) => void;
  /** Called once when a frame change is first seen pending: lets failed samples of that frame load again. */
  retryFrameAudio?: (frameIndex: number) => void;
  /** Called while a hold lasts: key presses made on a held picture reach no frame. */
  discardPressEdges?: () => void;
  stepOnce: () => void;
  present: () => void;
}

/**
 * Coordinates fixed-step pacing with pre-frame audio gating:
 * when a step queues a transition into a frame whose required audio has not settled yet,
 * the departing frame's last picture stays presented and game time pauses without catching up
 * in a burst when the track becomes ready (keeping already-playing `SamplesOverFrames` audio alive).
 */
export class MmfFrameLoop {
  readonly pacer = new MmfFramePacer();
  holding = false;
  holdMs = 0;
  private retriedPending = false;

  reset(): void {
    this.pacer.reset();
  }

  tick(dtMs: number, hooks: MmfFrameLoopHooks): number {
    if (hooks.isStopped()) return 0;
    if (hooks.isHidden()) {
      this.pacer.reset();
      return 0;
    }

    const checkHold = (): boolean => {
      const nextFrame = hooks.getPendingFrame();
      if (nextFrame === null) {
        this.retriedPending = false;
        return false;
      }
      if (!this.retriedPending) {
        this.retriedPending = true;
        hooks.retryFrameAudio?.(nextFrame);
      }
      if (hooks.isFrameAudioReady(nextFrame)) return false;
      hooks.prioritizeFrameAudio(nextFrame);
      return true;
    };

    if (checkHold()) {
      this.holding = true;
      this.holdMs += Math.max(0, dtMs);
      this.pacer.reset();
      hooks.discardPressEdges?.();
      return 0;
    }

    // A step consumes the pending frame change it starts with, so the next one seen pending (even
    // one queued by that very step) is a new frame entry and asks for its failed audio again.
    const stepOnce = (): void => {
      const entering = hooks.getPendingFrame() !== null;
      hooks.stepOnce();
      if (entering) this.retriedPending = false;
    };

    if (this.holding) {
      this.holding = false;
      this.pacer.reset();
      hooks.discardPressEdges?.();
      if (!hooks.isStopped() && !hooks.isEnded()) {
        stepOnce();
        if (!hooks.isStopped()) hooks.present();
        if (!hooks.isStopped() && !hooks.isEnded() && checkHold()) {
          this.holding = true;
          this.pacer.reset();
        }
        return 1;
      }
      return 0;
    }

    // A step that queues a frame change ends the batch: the original draws the departing picture
    // before it takes the change, so a catch-up step must not enter the next frame over it. The
    // step owed stays in the pacer and runs on the next tick.
    let batch = 0;
    const ran = this.pacer.tick(
      dtMs,
      hooks.getFrameRate,
      () =>
        !hooks.isStopped() &&
        !hooks.isEnded() &&
        !(batch > 0 && (hooks.isTransitionPending?.() ?? hooks.getPendingFrame() !== null)) &&
        !checkHold(),
      () => {
        batch++;
        stepOnce();
      },
    );
    if (ran > 0 && !hooks.isStopped()) {
      hooks.present();
    }
    if (!hooks.isStopped() && !hooks.isEnded() && checkHold()) {
      this.holding = true;
      this.pacer.reset();
    }
    return ran;
  }
}

// ---- Browser host ------------------------------------------------------------------------------

export interface BootMmfOptions {
  /** The canvas to draw on. Its pixel size is set to the game's native window size (e.g. 320x240). */
  canvas: HTMLCanvasElement;
  /** URL of the folder holding the built MMF2 pack (`game.json`, `atlas.png`, `sounds/`). */
  packUrl: string;
  /** Optional deterministic RNG seed; omitted, seeded from the clock as in the other ports. */
  seed?: number;
  /** Called when the game ends itself (`EndApplication` or `NextFrame` past the last frame). */
  onEnd?: () => void;
  /** Called when the game stops on an error. Without it the error is shown below the canvas. */
  onError?: (error: unknown) => void;
}

export interface RunningMmfGame {
  readonly runtime: MmfRuntime;
  /** Stops the game and releases listeners and audio resources. */
  stop(): void;
}

/** Diagnostic hook attached to the game's canvas (`canvas.__mmfHost`) for smoke instrumentation. */
export interface MmfHostHandle {
  readonly runtime: MmfRuntime;
  readonly steps: number;
  readonly frameRate: number;
  readonly ended: boolean;
  readonly holding: boolean;
  readonly holdMs: number;
}

/** Loads a built MMF2 pack and runs it on `canvas` until it ends or `stop()` is called. */
export async function bootMmf(options: BootMmfOptions): Promise<RunningMmfGame> {
  const { canvas } = options;
  const packUrl = options.packUrl.endsWith("/") ? options.packUrl : `${options.packUrl}/`;

  const packRes = await fetch(`${packUrl}game.json`);
  if (!packRes.ok) throw new Error(`${packUrl}game.json: HTTP ${packRes.status}`);
  const pack = (await packRes.json()) as MmfPack;

  const plan = planMmfAudioPreload(pack.frames, pack.sounds);
  const audio = new MmfWebAudio(packUrl, pack.sounds, {
    samplesWhenNotFocused: pack.samplesWhenNotFocused,
  });
  let atlas: { width: number; height: number; data: Uint8Array };
  try {
    [atlas] = await Promise.all([
      fetch(`${packUrl}${pack.atlas.file}`).then(async (res) => {
        if (!res.ok) throw new Error(`${packUrl}${pack.atlas.file}: HTTP ${res.status}`);
        return decodePngRgbaAsync(new Uint8Array(await res.arrayBuffer()));
      }),
      audio.preloadHandles(plan.bootHandles),
    ]);
  } catch (error) {
    audio.dispose();
    throw error;
  }

  const gameData = hydrateMmfPack(pack, atlas);
  const width = gameData.windowWidth;
  const height = gameData.windowHeight;

  canvas.width = width;
  canvas.height = height;
  canvas.tabIndex = 0;
  canvas.style.objectFit = "contain";
  canvas.style.imageRendering = "pixelated";
  canvas.style.background = "#000";
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    audio.dispose();
    throw new Error("Canvas 2D context is unavailable");
  }
  ctx.imageSmoothingEnabled = false;
  const imageData = ctx.createImageData(width, height);

  const seed = options.seed ?? ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const runtime = new MmfRuntime(gameData, { seed, audio });

  let stopped = false;
  let rafId = 0;
  let steps = 0;
  let lastNow = -1;
  const frameLoop = new MmfFrameLoop();

  const keyboard = attachMmfKeyboard({
    canvas,
    onUnlock: () => audio.unlock(),
    onVisibilityChange: (hidden) => {
      frameLoop.reset();
      if (!hidden) lastNow = -1;
    },
  });

  const onPointerDown = () => {
    canvas.focus({ preventScroll: true });
    audio.unlock();
  };
  // A touch or pen press gives the page its user activation on release, not on contact, so the
  // audio context can only resume from `pointerup` there.
  const onPointerUp = () => audio.unlock();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    rafId = 0;
    keyboard.dispose();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    audio.dispose();
  };

  const fail = (error: unknown) => {
    stop();
    console.error(error);
    if (options.onError) options.onError(error);
    else showMmfError(canvas, error);
  };

  const present = () => {
    const frame = runtime.screenshot();
    if (frame.width === width && frame.height === height) {
      imageData.data.set(frame.data);
      ctx.putImageData(imageData, 0, 0);
    }
  };

  const stepOnce = () => {
    const { keys, pressed } = keyboard.consumeStepInput();
    runtime.step(keys, pressed);
    steps++;
    if (runtime.ended) {
      present();
      stop();
      options.onEnd?.();
    }
  };

  const loopHooks: MmfFrameLoopHooks = {
    getFrameRate: () => runtime.frameRate,
    getPendingFrame: () => runtime.pendingFrame,
    isTransitionPending: () => runtime.transitionPending,
    isStopped: () => stopped,
    isEnded: () => runtime.ended,
    isHidden: () => document.hidden,
    isFrameAudioReady: (frameIndex) => audio.areHandlesSettled(plan.frameRequired[frameIndex] ?? []),
    prioritizeFrameAudio: (frameIndex) => {
      void audio.prioritizeHandles(plan.frameRequired[frameIndex] ?? []);
    },
    retryFrameAudio: (frameIndex) => audio.retryFailedHandles(plan.frameRequired[frameIndex] ?? []),
    discardPressEdges: () => keyboard.pendingPresses.clear(),
    stepOnce,
    present,
  };

  (canvas as HTMLCanvasElement & { __mmfHost?: MmfHostHandle }).__mmfHost = {
    runtime,
    get steps() {
      return steps;
    },
    get frameRate() {
      return runtime.frameRate;
    },
    get ended() {
      return runtime.ended;
    },
    get holding() {
      return frameLoop.holding;
    },
    get holdMs() {
      return frameLoop.holdMs;
    },
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);

  // Run and present Frame 0 now that all effects and Frame 0's own sounds are settled,
  // then prefetch later frames' music sequentially in execution order.
  try {
    stepOnce();
    if (!stopped) {
      present();
      audio.startBackgroundPreload(plan.priorityOrder);
    }
  } catch (error) {
    fail(error);
    return { runtime, stop };
  }

  const tick = (now: number) => {
    if (stopped) return;
    rafId = requestAnimationFrame(tick);
    if (lastNow < 0) {
      lastNow = now;
      return;
    }
    const dtMs = Math.max(0, now - lastNow);
    lastNow = now;
    try {
      frameLoop.tick(dtMs, loopHooks);
    } catch (error) {
      fail(error);
    }
  };

  if (!stopped) rafId = requestAnimationFrame(tick);
  return { runtime, stop };
}

/** Shows an error message below the canvas (never over it), matching the other browser hosts. */
export function showMmfError(canvas: HTMLCanvasElement, error: unknown): void {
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
