import { musicBaseKey, type MusicPort } from "@cactusquid/runner";

const MODULE_EXTS = new Set([".xm", ".mod", ".it", ".s3m", ".mtm", ".umx", ".mo3"]);
const STREAM_EXTS = new Set([".mp3", ".ogg", ".wav"]);

const OPENMPT_RENDER_STEREOSEPARATION_PERCENT = 2;
const SCRIPT_BUFFER_FRAMES = 2048;
const SPECTRUM_BINS = 512;
// W3C Web Audio AnalyserNode applies a Blackman window (coherent gain 0.42) and normalizes its
// FFT by 1/N (not 2/N), so a full-scale 0 dBFS sine reads 0.5 * 0.42 = 0.21 (-13.56 dB).
// FMOD 3's FSOUND_DSP_GetSpectrum returns 512 linear amplitudes in [0, 1] up to Nyquist;
// dividing by 0.21 calibrates a full-scale sine wave to 1.0.
const ANALYSER_AMP_SCALE = 1 / (0.5 * 0.42);

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8");

function extOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function isModuleFile(name: string): boolean {
  return MODULE_EXTS.has(extOf(name));
}

export function isStreamFile(name: string): boolean {
  return STREAM_EXTS.has(extOf(name));
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

// ---- libopenmpt WASM bindings ------------------------------------------------------------------

interface RawOpenMpt {
  _malloc(bytes: number): number;
  _free(ptr: number): void;
  _openmpt_get_library_version(): number;
  _openmpt_module_create_from_memory(data: number, size: number, logFunc: number, user: number, ctls: number): number;
  _openmpt_module_destroy(mod: number): void;
  _openmpt_module_read_float_stereo(mod: number, sampleRate: number, count: number, left: number, right: number): number;
  _openmpt_module_set_repeat_count(mod: number, repeatCount: number): number;
  _openmpt_module_set_render_param(mod: number, param: number, value: number): number;
  _openmpt_module_get_duration_seconds(mod: number): number;
  _openmpt_module_get_position_seconds(mod: number): number;
  _openmpt_module_set_position_seconds(mod: number, seconds: number): number;
  _openmpt_module_set_position_order_row(mod: number, order: number, row: number): number;
  _openmpt_module_get_current_order(mod: number): number;
  _openmpt_module_get_current_pattern(mod: number): number;
  _openmpt_module_get_current_row(mod: number): number;
  _openmpt_module_get_current_tempo(mod: number): number;
  _openmpt_module_get_current_tempo2(mod: number): number;
  _openmpt_module_get_current_speed(mod: number): number;
  _openmpt_module_get_current_playing_channels(mod: number): number;
  _openmpt_module_get_num_orders(mod: number): number;
  _openmpt_module_get_num_patterns(mod: number): number;
  _openmpt_module_get_num_channels(mod: number): number;
  _openmpt_module_get_num_instruments(mod: number): number;
  _openmpt_module_get_num_samples(mod: number): number;
  _openmpt_module_get_pattern_num_rows(mod: number, pattern: number): number;
  _openmpt_module_get_metadata(mod: number, keyPtr: number): number;
  _openmpt_free_string(strPtr: number): void;
}

/** A decoded tracker module backed by libopenmpt WASM. */
export class OpenMptModule {
  private destroyed = false;
  private scratchFrames = 0;
  private leftPtr = 0;
  private rightPtr = 0;

  constructor(
    private readonly raw: RawOpenMpt,
    private readonly memory: WebAssembly.Memory,
    private readonly ptr: number,
  ) {}

  renderFloatStereo(sampleRate: number, frames: number, leftOut: Float32Array, rightOut: Float32Array): number {
    if (this.destroyed || frames <= 0) return 0;
    if (frames > this.scratchFrames) {
      if (this.leftPtr) this.raw._free(this.leftPtr);
      if (this.rightPtr) this.raw._free(this.rightPtr);
      this.leftPtr = this.raw._malloc(frames * 4);
      this.rightPtr = this.raw._malloc(frames * 4);
      this.scratchFrames = frames;
    }
    const rendered = this.raw._openmpt_module_read_float_stereo(this.ptr, sampleRate, frames, this.leftPtr, this.rightPtr);
    if (rendered > 0) {
      const f32 = new Float32Array(this.memory.buffer);
      leftOut.set(f32.subarray(this.leftPtr >>> 2, (this.leftPtr >>> 2) + rendered));
      rightOut.set(f32.subarray(this.rightPtr >>> 2, (this.rightPtr >>> 2) + rendered));
    }
    return rendered;
  }

  setRepeatCount(count: number): void {
    if (!this.destroyed) this.raw._openmpt_module_set_repeat_count(this.ptr, count);
  }

  setStereoSeparation(percent: number): void {
    if (!this.destroyed) {
      this.raw._openmpt_module_set_render_param(
        this.ptr,
        OPENMPT_RENDER_STEREOSEPARATION_PERCENT,
        Math.round(clamp(percent, 0, 200)),
      );
    }
  }

  getDurationSeconds(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_duration_seconds(this.ptr);
  }

  getPositionSeconds(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_position_seconds(this.ptr);
  }

  setPositionSeconds(seconds: number): void {
    if (!this.destroyed) this.raw._openmpt_module_set_position_seconds(this.ptr, Math.max(0, seconds));
  }

  setPositionOrderRow(order: number, row: number): void {
    if (!this.destroyed) this.raw._openmpt_module_set_position_order_row(this.ptr, Math.max(0, Math.trunc(order)), Math.max(0, Math.trunc(row)));
  }

  getCurrentOrder(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_current_order(this.ptr);
  }

  getCurrentPattern(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_current_pattern(this.ptr);
  }

  getCurrentRow(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_current_row(this.ptr);
  }

  getCurrentBpm(): number {
    if (this.destroyed) return 125;
    const t2 = this.raw._openmpt_module_get_current_tempo2(this.ptr);
    if (t2 > 0) return t2;
    const t1 = this.raw._openmpt_module_get_current_tempo(this.ptr);
    return t1 > 0 ? t1 : 125;
  }

  getCurrentSpeed(): number {
    if (this.destroyed) return 6;
    const s = this.raw._openmpt_module_get_current_speed(this.ptr);
    return s > 0 ? s : 6;
  }

  getCurrentPlayingChannels(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_current_playing_channels(this.ptr);
  }

  getNumOrders(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_num_orders(this.ptr);
  }

  getNumPatterns(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_num_patterns(this.ptr);
  }

  getNumChannels(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_num_channels(this.ptr);
  }

  getNumInstruments(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_num_instruments(this.ptr);
  }

  getNumSamples(): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_num_samples(this.ptr);
  }

  getPatternNumRows(pattern: number): number {
    return this.destroyed ? 0 : this.raw._openmpt_module_get_pattern_num_rows(this.ptr, pattern);
  }

  getMetadata(key: string): string {
    if (this.destroyed) return "";
    const encoded = textEncoder.encode(key);
    const keyPtr = this.raw._malloc(encoded.length + 1);
    const u8 = new Uint8Array(this.memory.buffer);
    u8.set(encoded, keyPtr);
    u8[keyPtr + encoded.length] = 0;
    const valPtr = this.raw._openmpt_module_get_metadata(this.ptr, keyPtr);
    this.raw._free(keyPtr);
    if (!valPtr) return "";
    const mem = new Uint8Array(this.memory.buffer);
    let end = valPtr;
    while (end < mem.length && mem[end] !== 0) end++;
    const result = textDecoder.decode(mem.subarray(valPtr, end));
    this.raw._openmpt_free_string(valPtr);
    return result;
  }

  /** Maps libopenmpt's module type string to FMOD's FMUSIC_TYPES enum. */
  getType(): number {
    switch (this.getMetadata("type").toLowerCase()) {
      case "mod":
        return 1;
      case "s3m":
        return 2;
      case "xm":
        return 3;
      case "it":
        return 4;
      case "mid":
      case "midi":
        return 5;
      default:
        return 0;
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.leftPtr) {
      this.raw._free(this.leftPtr);
      this.leftPtr = 0;
    }
    if (this.rightPtr) {
      this.raw._free(this.rightPtr);
      this.rightPtr = 0;
    }
    this.scratchFrames = 0;
    this.raw._openmpt_module_destroy(this.ptr);
  }
}

/** An initialized libopenmpt WebAssembly runtime. */
export class LibOpenMpt {
  constructor(
    private readonly raw: RawOpenMpt,
    private readonly memory: WebAssembly.Memory,
  ) {}

  get version(): number {
    return this.raw._openmpt_get_library_version();
  }

  createModule(bytes: Uint8Array): OpenMptModule | null {
    if (bytes.length === 0) return null;
    const ptr = this.raw._malloc(bytes.length);
    if (!ptr) return null;
    new Uint8Array(this.memory.buffer, ptr, bytes.length).set(bytes);
    const modPtr = this.raw._openmpt_module_create_from_memory(ptr, bytes.length, 0, 0, 0);
    this.raw._free(ptr);
    if (!modPtr) return null;
    return new OpenMptModule(this.raw, this.memory, modPtr);
  }
}

/** Instantiates the vendored libopenmpt Emscripten JS + WASM without relying on globals or Node fs. */
export async function initLibOpenMpt(jsText: string, wasmBytes: ArrayBuffer | Uint8Array): Promise<LibOpenMpt> {
  let wasmMem: WebAssembly.Memory | null = null;
  const bytes = wasmBytes instanceof Uint8Array ? wasmBytes : new Uint8Array(wasmBytes);
  const mod: Record<string, unknown> = {};
  await new Promise<void>((resolve, reject) => {
    mod.instantiateWasm = (imports: WebAssembly.Imports, receive: (inst: WebAssembly.Instance) => void) => {
      WebAssembly.instantiate(bytes, imports).then(
        (res) => {
          for (const v of Object.values(res.instance.exports)) {
            if (v instanceof WebAssembly.Memory) {
              wasmMem = v;
              break;
            }
          }
          receive(res.instance);
        },
        (err) => reject(err),
      );
      return {};
    };
    mod.onRuntimeInitialized = resolve;
    mod.onAbort = (reason: unknown) => reject(new Error(`libopenmpt abort: ${String(reason)}`));
    const dummyRequire = (id: string) =>
      id === "crypto" || id === "node:crypto"
        ? { randomFillSync: (view: Uint8Array) => crypto.getRandomValues(view) }
        : {};
    try {
      new Function("libopenmpt", "require", "__dirname", jsText)(mod, dummyRequire, "/");
    } catch (err) {
      reject(err);
    }
  });
  if (!wasmMem) throw new Error("libopenmpt WASM did not export linear memory");
  return new LibOpenMpt(mod as unknown as RawOpenMpt, wasmMem);
}

// Cache the initialized libopenmpt runtime per URL so switching games on the site reuses it.
const openmptCache = new Map<string, Promise<LibOpenMpt>>();

async function loadLibOpenMptFromUrl(baseUrl: string): Promise<LibOpenMpt> {
  const norm = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  let pending = openmptCache.get(norm);
  if (!pending) {
    pending = (async () => {
      const [jsRes, wasmRes] = await Promise.all([
        fetch(`${norm}libopenmpt.js`),
        fetch(`${norm}libopenmpt.wasm`),
      ]);
      if (!jsRes.ok) throw new Error(`${norm}libopenmpt.js: HTTP ${jsRes.status}`);
      if (!wasmRes.ok) throw new Error(`${norm}libopenmpt.wasm: HTTP ${wasmRes.status}`);
      const [jsText, wasmBuf] = await Promise.all([jsRes.text(), wasmRes.arrayBuffer()]);
      return initLibOpenMpt(jsText, wasmBuf);
    })();
    pending.catch(() => openmptCache.delete(norm));
    openmptCache.set(norm, pending);
  }
  return pending;
}

// ---- WebMusic (browser + headless testable MusicPort) ------------------------------------------

export type PreloadedMusicAsset =
  | { kind: "module"; bytes: Uint8Array; file: string }
  | { kind: "stream"; buffer: AudioBuffer; file: string };

interface LogicalTrack {
  unloaded: boolean;
  playing: boolean;
  paused: boolean;
  loop: boolean;
  volume: number;
  fadeStart: number;
  fadeTarget: number;
  fadeDuration: number;
  fadeElapsed: number;
  fading: boolean;
  pan: number;
  panSeparation: number;
  frequency: number;
  position: number;
  order: number;
}

interface ActiveTrack {
  asset: PreloadedMusicAsset;
  mod: OpenMptModule | null;
  source: AudioBufferSourceNode | null;
  processor: ScriptProcessorNode | null;
  gain: GainNode | null;
  panNode: StereoPannerNode | null;
  playing: boolean;
  paused: boolean;
  loop: boolean;
  volume: number;
  fadeStart: number;
  fadeTarget: number;
  fadeDuration: number;
  fadeElapsed: number;
  fading: boolean;
  pan: number;
  panSeparation: number;
  frequency: number;
  // Stream playback position tracking (in seconds)
  streamStartTime: number;
  streamOffset: number;
  /** Event-time shadow state when a `sleep` wait is ahead of this event's calls. */
  logical: LogicalTrack | null;
}

export interface WebMusicLoadOptions {
  /** Shared AudioContext (typically from `WebAudio`). */
  context: AudioContext;
  /** Base URL where `libopenmpt.js` and `libopenmpt.wasm` are hosted (default `"./libopenmpt/"`). */
  libopenmptUrl?: string;
}

/**
 * Browser `MusicPort`: plays tracker modules (`.xm`, `.mod`, `.it`, `.s3m`, ...) via vendored
 * libopenmpt WASM and stream formats (`.mp3`, `.ogg`, `.wav`) via Web Audio `AudioBufferSourceNode`,
 * routed through per-track Gain + StereoPanner into a shared Master Gain and 512-bin AnalyserNode.
 */
export class WebMusic implements MusicPort {
  private nextHandle = 1;
  private readonly tracks = new Map<number, ActiveTrack>();
  private readonly masterGain: GainNode | null;
  private readonly analyser: AnalyserNode | null;
  private readonly freqDb = new Float32Array(SPECTRUM_BINS);
  private readonly headlessLeft = new Float32Array(SCRIPT_BUFFER_FRAMES);
  private readonly headlessRight = new Float32Array(SCRIPT_BUFFER_FRAMES);
  private masterVolume = 1;
  private spectrumDirty = true;
  private spectrumTime = -1;
  private defer: ((action: () => void) => boolean) | null = null;
  private pendingWaitMsFn: (() => number) | null = null;
  private pendingActions = 0;
  private logicalWaitSeenMs = 0;
  private logicalMasterVolume: number | null = null;

  constructor(
    private readonly assets: Map<string, PreloadedMusicAsset>,
    private readonly openmpt: LibOpenMpt | null,
    private readonly context: AudioContext | null,
  ) {
    if (context) {
      this.masterGain = context.createGain();
      this.masterGain.gain.value = 1;
      this.analyser = context.createAnalyser();
      this.analyser.fftSize = SPECTRUM_BINS * 2;
      this.analyser.smoothingTimeConstant = 0.5;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(context.destination);
    } else {
      this.masterGain = null;
      this.analyser = null;
    }
  }

  /** Preloads every music file declared in `pack.music` so synchronous `MusicPort.load()` works. */
  static async load(
    entries: readonly { name: string; file: string }[] | undefined,
    packBaseUrl: string,
    options: WebMusicLoadOptions,
  ): Promise<WebMusic> {
    const list = entries ?? [];
    const assets = new Map<string, PreloadedMusicAsset>();
    if (list.length === 0) {
      return new WebMusic(assets, null, options.context);
    }

    const base = packBaseUrl.endsWith("/") ? packBaseUrl : `${packBaseUrl}/`;
    const needsOpenMpt = list.some((e) => isModuleFile(e.file));
    const libPromise = needsOpenMpt
      ? loadLibOpenMptFromUrl(options.libopenmptUrl ?? "./libopenmpt/")
      : Promise.resolve(null);

    const [openmpt] = await Promise.all([
      libPromise,
      Promise.all(
        list.map(async (entry) => {
          const url = `${base}music/${encodeURIComponent(entry.file)}`;
          try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const buf = await res.arrayBuffer();
            let asset: PreloadedMusicAsset | null = null;
            if (isModuleFile(entry.file)) {
              asset = { kind: "module", bytes: new Uint8Array(buf), file: entry.file };
            } else if (isStreamFile(entry.file)) {
              const decoded = await options.context.decodeAudioData(buf.slice(0));
              asset = { kind: "stream", buffer: decoded, file: entry.file };
            }
            if (asset) {
              assets.set(musicBaseKey(entry.file), asset);
              assets.set(musicBaseKey(entry.name), asset);
            }
          } catch (error) {
            console.warn(`Music ${entry.file} could not be loaded:`, error);
          }
        }),
      ),
    ]);

    return new WebMusic(assets, openmpt, options.context);
  }

  /**
   * Hooks music mutations into a presentation queue so calls made after `sleep` run once the wait
   * elapses. Passing `getPendingWaitMs` also lets in-event queries (`getVolume`, `isFading`,
   * `getPosition`, `isPlaying`) project forward by the queued wait time.
   */
  setDefer(fn: ((action: () => void) => boolean) | null, getPendingWaitMs?: () => number): void {
    this.defer = fn;
    this.pendingWaitMsFn = getPendingWaitMs ?? null;
    if (!fn) this.clearLogical();
  }

  private hasQueuedPlayback(): boolean {
    return this.pendingActions > 0 || (this.pendingWaitMsFn?.() ?? 0) > 0;
  }

  private clearLogical(): void {
    this.logicalWaitSeenMs = 0;
    this.logicalMasterVolume = null;
    for (const t of this.tracks.values()) t.logical = null;
  }

  private trackDuration(t: ActiveTrack): number {
    if (t.mod) return t.mod.getDurationSeconds();
    if (t.asset.kind === "stream") return t.asset.buffer.duration;
    return 0;
  }

  private audiblePosition(t: ActiveTrack): number {
    if (t.mod) return t.mod.getPositionSeconds();
    if (t.asset.kind === "stream") return this.streamCurrentPosition(t);
    return 0;
  }

  private ensureLogical(t: ActiveTrack): LogicalTrack {
    if (!t.logical) {
      t.logical = {
        unloaded: false,
        playing: t.playing,
        paused: t.paused,
        loop: t.loop,
        volume: t.volume,
        fadeStart: t.fadeStart,
        fadeTarget: t.fadeTarget,
        fadeDuration: t.fadeDuration,
        fadeElapsed: t.fadeElapsed,
        fading: t.fading,
        pan: t.pan,
        panSeparation: t.panSeparation,
        frequency: t.frequency,
        position: this.audiblePosition(t),
        order: t.mod?.getCurrentOrder() ?? 0,
      };
    }
    return t.logical;
  }

  private syncLogical(): void {
    const waitMs = this.pendingWaitMsFn?.() ?? 0;
    if (this.pendingActions === 0 && waitMs === 0) {
      this.clearLogical();
      return;
    }
    const deltaMs = waitMs - this.logicalWaitSeenMs;
    if (deltaMs > 0) {
      const dt = deltaMs / 1000;
      for (const t of this.tracks.values()) {
        const l = this.ensureLogical(t);
        if (l.unloaded) continue;
        if (l.playing && !l.paused) {
          const dur = this.trackDuration(t);
          const nextPos = l.position + dt * (l.frequency / 44100);
          if (dur > 0) {
            if (l.loop) {
              l.position = nextPos % dur;
            } else if (nextPos >= dur) {
              l.position = dur;
              l.playing = false;
              l.paused = false;
            } else {
              l.position = nextPos;
            }
          } else {
            l.position = nextPos;
          }
        }
        if (l.fading) {
          l.fadeElapsed += dt;
          if (l.fadeElapsed >= l.fadeDuration) {
            l.volume = l.fadeTarget;
            l.fading = false;
          } else {
            const frac = l.fadeElapsed / l.fadeDuration;
            l.volume = l.fadeStart + (l.fadeTarget - l.fadeStart) * frac;
          }
        }
      }
      this.logicalWaitSeenMs = waitMs;
    }
  }

  private deferAction(fn: () => void): boolean {
    if (!this.defer) return false;
    const queued = this.defer(() => {
      this.pendingActions = Math.max(0, this.pendingActions - 1);
      fn();
      if (this.pendingActions === 0 && (this.pendingWaitMsFn?.() ?? 0) === 0) {
        this.clearLogical();
      }
    });
    if (queued) this.pendingActions++;
    return queued;
  }

  load(filename: string): number {
    if (!filename) return 0;
    const asset = this.assets.get(musicBaseKey(filename));
    if (!asset) return 0;

    let mod: OpenMptModule | null = null;
    if (asset.kind === "module") {
      if (!this.openmpt) return 0;
      mod = this.openmpt.createModule(asset.bytes);
      if (!mod) return 0;
    }

    let gain: GainNode | null = null;
    let panNode: StereoPannerNode | null = null;
    if (this.context && this.masterGain) {
      gain = this.context.createGain();
      gain.gain.value = 1;
      panNode = this.context.createStereoPanner();
      panNode.pan.value = 0;
      gain.connect(panNode);
      panNode.connect(this.masterGain);
    }

    const handle = this.nextHandle++;
    this.tracks.set(handle, {
      asset,
      mod,
      source: null,
      processor: null,
      gain,
      panNode,
      playing: false,
      paused: false,
      loop: false,
      volume: 1,
      fadeStart: 1,
      fadeTarget: 1,
      fadeDuration: 0,
      fadeElapsed: 0,
      fading: false,
      pan: 0,
      panSeparation: 1,
      frequency: 44100,
      streamStartTime: 0,
      streamOffset: 0,
      logical: null,
    });
    return handle;
  }

  unload(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.deferAction(() => this.unloadNow(handle))) {
      this.syncLogical();
      const l = this.ensureLogical(t);
      l.unloaded = true;
      l.playing = false;
      l.paused = false;
      l.fading = false;
      return;
    }
    this.unloadNow(handle);
  }

  private unloadNow(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    this.teardownPlayback(t);
    t.mod?.destroy();
    t.mod = null;
    t.gain?.disconnect();
    t.panNode?.disconnect();
    this.tracks.delete(handle);
    this.spectrumDirty = true;
  }

  isLoaded(handle: number): boolean {
    const t = this.tracks.get(handle);
    if (!t) return false;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return false;
    }
    return true;
  }

  play(handle: number, loop: boolean): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.playNow(handle, loop))) {
      const l = this.ensureLogical(t);
      l.loop = loop;
      l.playing = true;
      l.paused = false;
      l.position = 0;
      l.order = 0;
      return;
    }
    this.playNow(handle, loop);
  }

  private playNow(handle: number, loop: boolean): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    this.teardownPlayback(t);
    t.loop = loop;
    t.playing = true;
    t.paused = false;
    t.streamOffset = 0;
    this.spectrumDirty = true;

    if (t.asset.kind === "module" && t.mod) {
      t.mod.setRepeatCount(loop ? -1 : 0);
      t.mod.setPositionSeconds(0);
      t.mod.setStereoSeparation(t.panSeparation * 100);
      this.startModuleProcessor(t);
    } else if (t.asset.kind === "stream") {
      this.startStreamSource(t, 0);
    }
  }

  stop(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.stopNow(handle))) {
      const l = this.ensureLogical(t);
      l.playing = false;
      l.paused = false;
      l.position = 0;
      l.order = 0;
      return;
    }
    this.stopNow(handle);
  }

  private stopNow(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    this.teardownPlayback(t);
    t.playing = false;
    t.paused = false;
    t.streamOffset = 0;
    if (t.mod) t.mod.setPositionSeconds(0);
    this.spectrumDirty = true;
  }

  pause(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.pauseNow(handle))) {
      const l = this.ensureLogical(t);
      if (l.playing && !l.paused) l.paused = true;
      return;
    }
    this.pauseNow(handle);
  }

  private pauseNow(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t || !t.playing || t.paused) return;
    if (t.asset.kind === "stream") {
      t.streamOffset = this.streamCurrentPosition(t);
      this.stopStreamSource(t);
    }
    t.paused = true;
    this.spectrumDirty = true;
  }

  resume(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.resumeNow(handle))) {
      const l = this.ensureLogical(t);
      if (l.paused) {
        l.paused = false;
      } else if (!l.playing) {
        l.playing = true;
        l.paused = false;
        l.position = 0;
        l.order = 0;
      }
      return;
    }
    this.resumeNow(handle);
  }

  private resumeNow(handle: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (t.paused) {
      t.paused = false;
      this.spectrumDirty = true;
      if (t.asset.kind === "stream") {
        this.startStreamSource(t, t.streamOffset);
      } else if (t.asset.kind === "module" && !t.processor) {
        this.startModuleProcessor(t);
      }
    } else if (!t.playing) {
      this.playNow(handle, t.loop);
    }
  }

  isPlaying(handle: number): boolean {
    const t = this.tracks.get(handle);
    if (!t) return false;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return !t.logical.unloaded && t.logical.playing && !t.logical.paused;
    }
    return t.playing && !t.paused;
  }

  isPaused(handle: number): boolean {
    const t = this.tracks.get(handle);
    if (!t) return false;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return !t.logical.unloaded && t.logical.playing && t.logical.paused;
    }
    return t.playing && t.paused;
  }

  isLooping(handle: number): boolean {
    const t = this.tracks.get(handle);
    if (!t) return false;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return !t.logical.unloaded && t.logical.loop;
    }
    return t.loop;
  }

  setLooping(handle: number, loop: boolean): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.setLoopingNow(handle, loop))) {
      this.ensureLogical(t).loop = loop;
      return;
    }
    this.setLoopingNow(handle, loop);
  }

  private setLoopingNow(handle: number, loop: boolean): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    t.loop = loop;
    if (t.mod) t.mod.setRepeatCount(loop ? -1 : 0);
    if (t.source) t.source.loop = loop;
  }

  setVolume(handle: number, volume: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const clamped = clamp(volume, 0, 1);
    if (this.deferAction(() => this.setVolumeNow(handle, clamped))) {
      const l = this.ensureLogical(t);
      l.volume = clamped;
      l.fading = false;
      return;
    }
    this.setVolumeNow(handle, clamped);
  }

  private setVolumeNow(handle: number, volume: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    t.volume = volume;
    t.fading = false;
    if (t.gain) t.gain.gain.value = t.volume;
  }

  getVolume(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return t.logical.unloaded ? 0 : t.logical.volume;
    }
    return t.volume;
  }

  fadeVolume(handle: number, targetVolume: number, durationMs: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const target = clamp(targetVolume, 0, 1);
    if (this.deferAction(() => this.fadeVolumeNow(handle, target, durationMs))) {
      const l = this.ensureLogical(t);
      if (durationMs <= 0) {
        l.volume = target;
        l.fading = false;
      } else {
        l.fadeStart = l.volume;
        l.fadeTarget = target;
        l.fadeDuration = durationMs / 1000;
        l.fadeElapsed = 0;
        l.fading = true;
      }
      return;
    }
    this.fadeVolumeNow(handle, target, durationMs);
  }

  private fadeVolumeNow(handle: number, target: number, durationMs: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (durationMs <= 0) {
      t.volume = target;
      t.fading = false;
      if (t.gain) t.gain.gain.value = t.volume;
      return;
    }
    t.fadeStart = t.volume;
    t.fadeTarget = target;
    t.fadeDuration = durationMs / 1000;
    t.fadeElapsed = 0;
    t.fading = true;
  }

  isFading(handle: number): boolean {
    const t = this.tracks.get(handle);
    if (!t) return false;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return !t.logical.unloaded && t.logical.fading;
    }
    return t.fading;
  }

  setPan(handle: number, pan: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const clamped = clamp(pan, -1, 1);
    if (this.deferAction(() => this.setPanNow(handle, clamped))) {
      this.ensureLogical(t).pan = clamped;
      return;
    }
    this.setPanNow(handle, clamped);
  }

  private setPanNow(handle: number, pan: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    t.pan = pan;
    if (t.panNode) t.panNode.pan.value = t.pan;
  }

  getPan(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return t.logical.unloaded ? 0 : t.logical.pan;
    }
    return t.pan;
  }

  setFrequency(handle: number, hz: number): void {
    const t = this.tracks.get(handle);
    if (!t || !Number.isFinite(hz) || hz <= 0) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    if (this.deferAction(() => this.setFrequencyNow(handle, hz))) {
      this.ensureLogical(t).frequency = hz;
      return;
    }
    this.setFrequencyNow(handle, hz);
  }

  private setFrequencyNow(handle: number, hz: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (t.asset.kind === "stream" && t.playing && !t.paused) {
      t.streamOffset = this.streamCurrentPosition(t);
      if (this.context) t.streamStartTime = this.context.currentTime;
    }
    t.frequency = hz;
    if (t.source) t.source.playbackRate.value = hz / 44100;
  }

  getFrequency(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 44100;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return t.logical.unloaded ? 44100 : t.logical.frequency;
    }
    return t.frequency;
  }

  setMasterVolume(volume: number): void {
    const clamped = clamp(volume, 0, 1);
    if (this.deferAction(() => this.setMasterVolumeNow(clamped))) {
      this.syncLogical();
      this.logicalMasterVolume = clamped;
      return;
    }
    this.setMasterVolumeNow(clamped);
  }

  private setMasterVolumeNow(volume: number): void {
    this.masterVolume = volume;
    if (this.masterGain) this.masterGain.gain.value = this.masterVolume;
  }

  getMasterVolume(): number {
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (this.logicalMasterVolume !== null) return this.logicalMasterVolume;
    }
    return this.masterVolume;
  }

  getDuration(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return 0;
    }
    return this.trackDuration(t);
  }

  getPosition(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return t.logical.unloaded ? 0 : t.logical.position;
    }
    return this.audiblePosition(t);
  }

  setPosition(handle: number, seconds: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const pos = Math.max(0, seconds);
    if (this.deferAction(() => this.setPositionNow(handle, pos))) {
      const dur = this.trackDuration(t);
      this.ensureLogical(t).position = dur > 0 ? Math.min(pos, dur) : pos;
      return;
    }
    this.setPositionNow(handle, pos);
  }

  private setPositionNow(handle: number, pos: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (t.mod) {
      t.mod.setPositionSeconds(pos);
    } else if (t.asset.kind === "stream") {
      const dur = t.asset.buffer.duration;
      t.streamOffset = dur > 0 ? Math.min(pos, dur) : 0;
      if (t.playing && !t.paused) {
        this.stopStreamSource(t);
        this.startStreamSource(t, t.streamOffset);
      }
    }
  }

  getOrder(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) return t.logical.unloaded ? 0 : t.logical.order;
    }
    return t.mod?.getCurrentOrder() ?? 0;
  }

  setOrder(handle: number, order: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const ord = Math.max(0, Math.trunc(order));
    if (this.deferAction(() => this.setOrderNow(handle, ord))) {
      this.ensureLogical(t).order = ord;
      return;
    }
    this.setOrderNow(handle, ord);
  }

  private setOrderNow(handle: number, order: number): void {
    this.tracks.get(handle)?.mod?.setPositionOrderRow(order, 0);
  }

  getPattern(handle: number): number {
    return this.tracks.get(handle)?.mod?.getCurrentPattern() ?? 0;
  }

  getRow(handle: number): number {
    return this.tracks.get(handle)?.mod?.getCurrentRow() ?? 0;
  }

  getBpm(handle: number): number {
    return this.tracks.get(handle)?.mod?.getCurrentBpm() ?? 125;
  }

  getSpeed(handle: number): number {
    return this.tracks.get(handle)?.mod?.getCurrentSpeed() ?? 6;
  }

  getNumOrders(handle: number): number {
    return this.tracks.get(handle)?.mod?.getNumOrders() ?? 0;
  }

  getNumPatterns(handle: number): number {
    return this.tracks.get(handle)?.mod?.getNumPatterns() ?? 0;
  }

  getNumChannels(handle: number): number {
    return this.tracks.get(handle)?.mod?.getNumChannels() ?? 0;
  }

  getSpectrum(band: number): number {
    if (!this.analyser) return 0;
    const idx = Math.trunc(band);
    if (idx < 0 || idx >= SPECTRUM_BINS) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      const master = this.logicalMasterVolume ?? this.masterVolume;
      if (master <= 0) return 0;
      let anyPlaying = false;
      for (const t of this.tracks.values()) {
        const l = t.logical;
        if (l ? !l.unloaded && l.playing && !l.paused : t.playing && !t.paused) {
          anyPlaying = true;
          break;
        }
      }
      if (!anyPlaying) return 0;
    }
    const now = this.context ? this.context.currentTime : 0;
    if (this.spectrumDirty || now !== this.spectrumTime) {
      this.analyser.getFloatFrequencyData(this.freqDb);
      this.spectrumTime = now;
      this.spectrumDirty = false;
    }
    const db = this.freqDb[idx]!;
    if (!Number.isFinite(db) || db <= -100) return 0;
    return clamp(Math.pow(10, db / 20) * ANALYSER_AMP_SCALE, 0, 1);
  }

  tick(dtSeconds: number): void {
    if (dtSeconds <= 0) return;
    this.spectrumDirty = true;
    for (const t of this.tracks.values()) {
      if (t.fading) {
        t.fadeElapsed += dtSeconds;
        if (t.fadeElapsed >= t.fadeDuration) {
          t.volume = t.fadeTarget;
          t.fading = false;
        } else {
          const frac = t.fadeElapsed / t.fadeDuration;
          t.volume = t.fadeStart + (t.fadeTarget - t.fadeStart) * frac;
        }
        if (t.gain) t.gain.gain.value = t.volume;
      }
      // In headless tests (no AudioContext), step libopenmpt directly so order, row, position and
      // end-of-track progress deterministically with game steps.
      if (!this.context && t.playing && !t.paused && t.mod) {
        let remaining = Math.max(1, Math.round(dtSeconds * t.frequency));
        while (remaining > 0 && t.playing) {
          const chunk = Math.min(remaining, SCRIPT_BUFFER_FRAMES);
          const rendered = t.mod.renderFloatStereo(44100, chunk, this.headlessLeft, this.headlessRight);
          if (rendered < chunk) {
            t.playing = false;
            t.paused = false;
            break;
          }
          remaining -= rendered;
        }
      }
    }
    if (this.pendingActions === 0 && (this.pendingWaitMsFn?.() ?? 0) === 0) {
      this.clearLogical();
    }
  }

  close(): void {
    this.defer = null;
    this.pendingWaitMsFn = null;
    this.pendingActions = 0;
    this.clearLogical();
    for (const handle of [...this.tracks.keys()]) this.unloadNow(handle);
    this.masterGain?.disconnect();
    this.analyser?.disconnect();
    this.masterVolume = 1;
    this.spectrumDirty = true;
  }

  getPatternLength(handle: number): number {
    const mod = this.tracks.get(handle)?.mod;
    return mod ? mod.getPatternNumRows(mod.getCurrentPattern()) : 0;
  }

  getNumInstruments(handle: number): number {
    return this.tracks.get(handle)?.mod?.getNumInstruments() ?? 0;
  }

  getNumSamples(handle: number): number {
    return this.tracks.get(handle)?.mod?.getNumSamples() ?? 0;
  }

  setPanSeparation(handle: number, separation: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical?.unloaded) return;
    }
    const clamped = clamp(separation, 0, 2);
    if (this.deferAction(() => this.setPanSeparationNow(handle, clamped))) {
      this.ensureLogical(t).panSeparation = clamped;
      return;
    }
    this.setPanSeparationNow(handle, clamped);
  }

  private setPanSeparationNow(handle: number, separation: number): void {
    const t = this.tracks.get(handle);
    if (!t) return;
    t.panSeparation = separation;
    t.mod?.setStereoSeparation(t.panSeparation * 100);
  }

  getType(handle: number): number {
    return this.tracks.get(handle)?.mod?.getType() ?? 0;
  }

  getPlayingChannels(handle: number): number {
    const t = this.tracks.get(handle);
    if (!t) return 0;
    if (this.hasQueuedPlayback()) {
      this.syncLogical();
      if (t.logical) {
        if (t.logical.unloaded || !t.logical.playing || t.logical.paused) return 0;
        if (t.mod) return t.mod.getCurrentPlayingChannels();
        return t.asset.kind === "stream" ? 1 : 0;
      }
    }
    if (!t.playing || t.paused) return 0;
    if (t.mod) return t.mod.getCurrentPlayingChannels();
    return t.asset.kind === "stream" ? 1 : 0;
  }

  // ---- internal playback helpers ---------------------------------------------------------------

  private startModuleProcessor(t: ActiveTrack): void {
    if (!this.context || !t.gain || !t.mod) return;
    const proc = this.context.createScriptProcessor(SCRIPT_BUFFER_FRAMES, 0, 2);
    const ctx = this.context;
    proc.onaudioprocess = (ev) => {
      const left = ev.outputBuffer.getChannelData(0);
      const right = ev.outputBuffer.getChannelData(1);
      if (!t.playing || t.paused || !t.mod) {
        left.fill(0);
        right.fill(0);
        return;
      }
      const renderRate = clamp(Math.round(ctx.sampleRate * (44100 / Math.max(1000, t.frequency))), 8000, 192000);
      const rendered = t.mod.renderFloatStereo(renderRate, left.length, left, right);
      if (rendered < left.length) {
        left.fill(0, rendered);
        right.fill(0, rendered);
        t.playing = false;
        t.paused = false;
        this.stopModuleProcessor(t);
      }
    };
    proc.connect(t.gain);
    t.processor = proc;
  }

  private stopModuleProcessor(t: ActiveTrack): void {
    if (!t.processor) return;
    t.processor.onaudioprocess = null;
    t.processor.disconnect();
    t.processor = null;
  }

  private startStreamSource(t: ActiveTrack, offsetSeconds: number): void {
    if (!this.context || !t.gain || t.asset.kind !== "stream") return;
    const src = this.context.createBufferSource();
    src.buffer = t.asset.buffer;
    src.loop = t.loop;
    src.playbackRate.value = t.frequency / 44100;
    src.connect(t.gain);
    const dur = t.asset.buffer.duration;
    const startAt = dur > 0 ? clamp(offsetSeconds, 0, dur) : 0;
    t.streamOffset = startAt;
    t.streamStartTime = this.context.currentTime;
    src.onended = () => {
      if (t.source !== src) return;
      t.source = null;
      t.playing = false;
      t.paused = false;
      t.streamOffset = 0;
    };
    src.start(0, startAt);
    t.source = src;
  }

  private stopStreamSource(t: ActiveTrack): void {
    if (!t.source) return;
    const src = t.source;
    t.source = null;
    src.onended = null;
    try {
      src.stop();
    } catch {
      // Source may already have ended.
    }
    src.disconnect();
  }

  private teardownPlayback(t: ActiveTrack): void {
    this.stopModuleProcessor(t);
    this.stopStreamSource(t);
  }

  private streamCurrentPosition(t: ActiveTrack): number {
    if (t.asset.kind !== "stream") return 0;
    if (!t.playing || t.paused || !this.context) return t.streamOffset;
    const elapsed = (this.context.currentTime - t.streamStartTime) * (t.frequency / 44100);
    const pos = t.streamOffset + Math.max(0, elapsed);
    const dur = t.asset.buffer.duration;
    if (dur <= 0) return 0;
    return t.loop ? pos % dur : Math.min(pos, dur);
  }
}
