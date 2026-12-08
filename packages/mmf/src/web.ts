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

/**
 * Walks `frames` in execution order and plans audio preloading:
 * - `initialSfx`: uncompressed (`WAV`) samples referenced by Frame 0, which boot awaits alongside
 *   `atlas.png` (matching `packages/web` awaiting short SFX while never blocking boot on music),
 * - `priorityOrder`: every sample handle ordered by earliest frame of appearance so background
 *   preload fetches Frame 0's music first and later frames' tracks after.
 */
export function planMmfAudioPreload(
  frames: readonly MmfFrameData[],
  sounds: readonly MmfSoundInfo[],
): { initialSfx: number[]; priorityOrder: number[] } {
  const byHandle = new Map<number, MmfSoundInfo>();
  for (const s of sounds) byHandle.set(s.handle, s);

  const priorityOrder: number[] = [];
  const seen = new Set<number>();
  const frame0Handles = new Set<number>();

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i]!;
    for (const group of frame.eventGroups) {
      for (const action of group.actions) {
        for (const param of action.parameters) {
          if (param.code === 6 && byHandle.has(param.handle)) {
            if (i === 0) frame0Handles.add(param.handle);
            if (!seen.has(param.handle)) {
              seen.add(param.handle);
              priorityOrder.push(param.handle);
            }
          }
        }
      }
    }
  }
  for (const s of sounds) {
    if (!seen.has(s.handle)) {
      seen.add(s.handle);
      priorityOrder.push(s.handle);
    }
  }

  const initialSfx = priorityOrder.filter(
    (h) => frame0Handles.has(h) && byHandle.get(h)!.format.toUpperCase() === "WAV",
  );
  return { initialSfx, priorityOrder };
}

// ---- Web Audio channel player ------------------------------------------------------------------

export interface MmfWebAudioOptions {
  /** Override AudioContext creation (for unit tests). */
  createContext?: () => AudioContext | null;
  /** Override fetch (for unit tests). */
  fetchFn?: (url: string) => Promise<Response>;
  /** MMF2 `SamplesWhenNotFocused` flag: when true, do not suspend audio when the tab is hidden. */
  samplesWhenNotFocused?: boolean;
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
  private readonly pending = new Map<number, Promise<AudioBuffer | null>>();
  private readonly channels = new Map<number, ChannelPlayback>();
  private readonly soundByHandle = new Map<number, MmfSoundInfo>();
  private readonly createContext: () => AudioContext | null;
  private readonly fetchFn: (url: string) => Promise<Response>;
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
    this.fetchFn = opts.fetchFn ?? ((url) => fetch(url));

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
    const cached = this.buffers.get(handle);
    if (cached) return Promise.resolve(cached);
    const inflight = this.pending.get(handle);
    if (inflight) return inflight;
    const info = this.soundByHandle.get(handle);
    if (!info || !info.file) return Promise.resolve(null);
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const url = `${this.packUrl}${info.file}`;
    const p = (async () => {
      try {
        const res = await this.fetchFn(url);
        if (this.disposed) return null;
        if (!res.ok) {
          console.warn(`MMF2 sound ${info.name} (${url}) failed: HTTP ${res.status}`);
          return null;
        }
        const arr = await res.arrayBuffer();
        if (this.disposed || !this.ctx || this.ctx.state === "closed") return null;
        const decoded = await this.ctx.decodeAudioData(arr);
        if (this.disposed) return null;
        this.buffers.set(handle, decoded);
        return decoded;
      } catch (err) {
        if (!this.disposed) console.warn(`MMF2 sound ${info.name} (${url}) failed to decode:`, err);
        return null;
      } finally {
        this.pending.delete(handle);
      }
    })();
    this.pending.set(handle, p);
    return p;
  }

  /** Kicks off fetch + decode for the given sample handles in order. */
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
    const ctxAtRequest = this.ensureContext();
    const requestedAtCtxSec =
      ctxAtRequest && typeof ctxAtRequest.currentTime === "number" && Number.isFinite(ctxAtRequest.currentTime)
        ? ctxAtRequest.currentTime
        : 0;

    const startWithBuffer = (buf: AudioBuffer | null, isLate: boolean) => {
      if (this.disposed || !buf || ch.generation !== generation) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state === "closed") return;

      const nowCtxSec =
        typeof ctx.currentTime === "number" && Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
      const catchUpSec = isLate ? Math.max(0, nowCtxSec - requestedAtCtxSec) : 0;

      // Skip late-arriving finite samples whose entire duration has already elapsed.
      if (loops === 1 && catchUpSec > 0 && buf.duration > 0 && catchUpSec >= buf.duration) {
        return;
      }
      if (loops > 1 && catchUpSec > 0 && buf.duration > 0 && catchUpSec >= buf.duration * Math.trunc(loops)) {
        return;
      }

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
          if (catchUpSec > 0 && buf.duration > 0) {
            src.start(0, catchUpSec % buf.duration);
          } else {
            src.start(0);
          }
        } else if (loops === 1) {
          src.loop = false;
          if (catchUpSec > 0) {
            src.start(0, catchUpSec);
          } else {
            src.start(0);
          }
        } else {
          const totalDuration = buf.duration * Math.trunc(loops);
          src.loop = true;
          if (catchUpSec > 0 && buf.duration > 0) {
            src.start(0, catchUpSec % buf.duration, totalDuration - catchUpSec);
          } else {
            src.start(0, 0, totalDuration);
          }
        }
      } catch (err) {
        if (ch.source === src) ch.source = null;
        console.warn(`MMF2 audio start failed on channel ${channel}:`, err);
      }
    };

    const cached = this.buffers.get(handle);
    if (cached) {
      startWithBuffer(cached, false);
    } else {
      void this.loadBuffer(handle).then((buf) => startWithBuffer(buf, true));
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
      // so they start immediately on unlock, without bursting stale pre-gesture one-shot SFX.
      if (loops <= 0) {
        ch.armedLoop = { handle, loops, generation };
        void this.loadBuffer(handle);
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

// ---- Fixed-step frame pacer --------------------------------------------------------------------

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
}

/** Loads a built MMF2 pack and runs it on `canvas` until it ends or `stop()` is called. */
export async function bootMmf(options: BootMmfOptions): Promise<RunningMmfGame> {
  const { canvas } = options;
  const packUrl = options.packUrl.endsWith("/") ? options.packUrl : `${options.packUrl}/`;

  const packRes = await fetch(`${packUrl}game.json`);
  if (!packRes.ok) throw new Error(`${packUrl}game.json: HTTP ${packRes.status}`);
  const pack = (await packRes.json()) as MmfPack;

  const { initialSfx, priorityOrder } = planMmfAudioPreload(pack.frames, pack.sounds);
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
      audio.preloadHandles(initialSfx),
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
  const pacer = new MmfFramePacer();

  const keyboard = attachMmfKeyboard({
    canvas,
    onUnlock: () => audio.unlock(),
    onVisibilityChange: (hidden) => {
      pacer.reset();
      if (!hidden) lastNow = -1;
    },
  });

  const onPointerDown = () => {
    canvas.focus({ preventScroll: true });
    audio.unlock();
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    rafId = 0;
    keyboard.dispose();
    canvas.removeEventListener("pointerdown", onPointerDown);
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
  };

  canvas.addEventListener("pointerdown", onPointerDown);

  // Run and present the initial frame immediately (with keyboard already listening),
  // then preload remaining samples (music & later-frame SFX) in frame order without blocking.
  try {
    stepOnce();
    if (!stopped) {
      present();
      void audio.preloadHandles(priorityOrder);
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
    if (document.hidden) {
      pacer.reset();
      return;
    }
    try {
      const ran = pacer.tick(
        dtMs,
        () => runtime.frameRate,
        () => !stopped && !runtime.ended,
        stepOnce,
      );
      if (ran > 0 && !stopped) present();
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
