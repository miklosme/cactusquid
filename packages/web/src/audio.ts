import type { AudioPort, PackSound } from "@cactusquid/runner";
import {
  buildEffectChain,
  createReverbImpulse,
  SE_FLANGER,
  SE_REVERB,
  type EffectChain,
  type FxAudioContext,
  type FxAudioNode,
  type FxGainNode,
} from "./audio-fx.ts";
import {
  createMidiWorkerScript,
  createMidiWorkletScript,
  parseMidi,
  parseSoundFont,
  renderMidiLoopToPcm,
  renderMidiToPcm,
  type ParsedMidi,
  type SoundFont,
} from "./midi.ts";

/** Sound kind 1 in Game Maker: background music, of which only one plays at a time. */
const KIND_BACKGROUND = 1;
/** Extra tail rendered past a one-shot MIDI file's last event so note releases and reverb ring out. */
export const MIDI_TAIL_SEC = 2.0;
/**
 * Maximum time (ms) `WebAudio.isWaiting()` holds the frame loop while a played MIDI is still
 * fetching/initializing. After this limit gameplay resumes and the MIDI starts as soon as ready.
 */
export const MIDI_HOLD_TIMEOUT_MS = 10_000;
/** Default stall timeout (ms) when a SoundFont or MIDI fetch makes no progress (no headers or body bytes). */
export const DEFAULT_MIDI_STALL_TIMEOUT_MS = 5000;
/** Default retry count for transient SoundFont or MIDI fetch failures or stalls before failing playback. */
export const DEFAULT_MIDI_MAX_RETRIES = 1;
/** Target amount of streamed fallback PCM kept scheduled ahead on the audio thread. */
const FALLBACK_SCHEDULE_AHEAD_SEC = 4.0;
/** Small lead (s) when scheduling multi-chunk fallback audio on a running AudioContext so chunk seams stay sample-exact. */
const FALLBACK_START_LEAD_SEC = 0.02;

class AudioFetchError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "AudioFetchError";
  }
}

function raceWithAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) {
    promise.catch(() => {});
    return Promise.reject(signal.reason ?? new AudioFetchError("Aborted", false));
  }
  return new Promise<T>((resolve, reject) => {
    const cleanup = () => {
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      reject(signal.reason ?? new AudioFetchError("Aborted", false));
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

async function fetchBytesOnce(
  url: string,
  fetchFn: typeof fetch,
  stallTimeoutMs: number,
  externalSignal?: AbortSignal,
): Promise<Uint8Array> {
  if (externalSignal?.aborted) {
    throw new AudioFetchError("Aborted", false);
  }
  const controller = new AbortController();
  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason ?? new AudioFetchError("Aborted", false));
  };
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  let timer: ReturnType<typeof setTimeout> | null = null;
  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
  const armTimer = () => {
    clearTimer();
    if (stallTimeoutMs > 0 && Number.isFinite(stallTimeoutMs)) {
      timer = setTimeout(() => {
        controller.abort(new AudioFetchError(`Stalled after ${stallTimeoutMs}ms`, true));
      }, stallTimeoutMs);
    }
  };

  try {
    armTimer();
    const res = await raceWithAbort(fetchFn(url, { signal: controller.signal }), controller.signal);
    if (!res.ok) {
      clearTimer();
      void res.body?.cancel?.().catch(() => {});
      const retryable = res.status === 408 || res.status === 429 || res.status >= 500;
      throw new AudioFetchError(`HTTP ${res.status}`, retryable);
    }

    // Headers arrived: reset stall timer while reading the response stream.
    armTimer();
    if (res.body && typeof res.body.getReader === "function") {
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      try {
        while (true) {
          const { done, value } = await raceWithAbort(reader.read(), controller.signal);
          if (done) break;
          if (value && value.byteLength > 0) {
            armTimer();
            chunks.push(value);
            total += value.byteLength;
          }
        }
      } catch (err) {
        void reader.cancel().catch(() => {});
        throw err;
      } finally {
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

    const buf = await raceWithAbort(res.arrayBuffer(), controller.signal);
    return new Uint8Array(buf);
  } finally {
    clearTimer();
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

async function fetchBytesWithRetry(
  url: string,
  fetchFn: typeof fetch,
  stallTimeoutMs: number,
  maxRetries: number,
  externalSignal?: AbortSignal,
): Promise<Uint8Array> {
  let lastError: unknown;
  const attempts = 1 + Math.max(0, Math.trunc(maxRetries));
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (externalSignal?.aborted) throw new AudioFetchError("Aborted", false);
    try {
      return await fetchBytesOnce(url, fetchFn, stallTimeoutMs, externalSignal);
    } catch (err) {
      lastError = err;
      if (externalSignal?.aborted) throw err;
      const retryable = err instanceof AudioFetchError ? err.retryable : true;
      if (!retryable || attempt + 1 >= attempts) throw err;
    }
  }
  throw lastError;
}

export interface VoiceEffectRoute {
  readonly chain: EffectChain;
  readonly gate: FxGainNode;
  /** Immediately silences and disposes the voice's effect chain (DirectSound `Stop()` semantics). */
  stop(): void;
}

/**
 * Wires a single playing buffer or generator through a per-voice DirectSound DMO effect chain
 * into `dest`:
 * `source -> chain (DMO FX + 16-bit hard clip) -> gate -> dest (SetVolume -> SetPan -> Master)`.
 *
 * In DirectSound (`IDirectSoundBuffer8::SetFX` + `DSBCAPS_CTRLFX`), effects belong to the
 * secondary buffer and process only while that buffer plays:
 * - Calling `Stop()` immediately halts the buffer and its DMO chain (no tail rings out).
 * - When a non-looping buffer reaches the end of its PCM data, playback stops at `duration`
 *   without extending silence to ring out effect tails; `gate` cuts sample-accurately at
 *   `startTime + duration` so Web Audio's Convolver/Delay nodes do not ring past buffer end.
 */
export function createVoiceEffectRoute(
  ctx: FxAudioContext,
  effects: number,
  reverbImpulse: AudioBuffer | undefined,
  source: FxAudioNode,
  dest: FxAudioNode,
  loop: boolean,
  startTime: number,
  duration: number,
): VoiceEffectRoute | null {
  const chain = buildEffectChain(ctx, effects, reverbImpulse);
  if (!chain) return null;
  const gate = ctx.createGain();
  gate.gain.value = 1;
  if (!loop && duration >= 0 && gate.gain.setValueAtTime) {
    gate.gain.setValueAtTime(0, startTime + duration);
  }
  source.connect(chain.input);
  chain.output.connect(gate);
  gate.connect(dest);

  let disposed = false;
  return {
    chain,
    gate,
    stop() {
      if (disposed) return;
      disposed = true;
      try {
        gate.gain.cancelScheduledValues?.(0);
        gate.gain.value = 0;
      } catch {
        // Context closed
      }
      try {
        gate.disconnect?.();
      } catch {
        // Already disconnected
      }
      chain.dispose();
    },
  };
}

interface Voice {
  loop: boolean;
  route: VoiceEffectRoute | null;
  stop(): void;
}

interface PendingMidiPlay {
  sound: number;
  loop: boolean;
  cancelled: boolean;
  startedAt: number;
  hold: boolean;
}

interface MidiLoopRange {
  start: number;
  end: number;
}

interface FallbackStreamChunk {
  startFrame: number;
  left: Float32Array;
  right: Float32Array;
}

interface FallbackStreamListener {
  onChunk(): void;
  onComplete(): void;
  onError(): void;
}

interface FallbackStreamJob {
  id: number;
  key: string;
  sound: number;
  loop: boolean;
  sampleRate: number;
  totalFrames: number;
  loopFrames: number;
  chunks: FallbackStreamChunk[];
  done: boolean;
  failed: boolean;
  cancelled: boolean;
  buffer: AudioBuffer | null;
  loopRange: MidiLoopRange | undefined;
  firstChunkReady: Promise<boolean>;
  resolveFirstChunk: (ok: boolean) => void;
  firstChunkSettled: boolean;
  pendingCount: number;
  listeners: Set<FallbackStreamListener>;
}

type MidiMode = "uninit" | "worklet" | "fallback" | "failed";

export interface WebAudioOptions {
  /** URL of the General MIDI SoundFont (.sf2) used to synthesize `.mid` sounds (defaults to `"./soundfont/gm-subset.sf2"`). */
  soundfontUrl?: string;
  /** URL of the DirectSound flanger AudioWorklet module (defaults to `"./audio-fx/flanger-worklet.js"`). */
  flangerWorkletUrl?: string;
  /** Maximum ms `isWaiting()` holds while a played MIDI is still loading (defaults to `MIDI_HOLD_TIMEOUT_MS`). */
  midiHoldTimeoutMs?: number;
  /** Stall timeout (ms) for SoundFont and MIDI fetches with no progress (defaults to `DEFAULT_MIDI_STALL_TIMEOUT_MS`). */
  midiStallTimeoutMs?: number;
  /** Retry count for transient SoundFont and MIDI fetch errors/stalls (defaults to `DEFAULT_MIDI_MAX_RETRIES`). */
  midiMaxRetries?: number;
  /** Maximum ms to wait for AudioWorklet/Worker SoundFont init handshake before falling back (defaults to `midiHoldTimeoutMs`). */
  midiInitTimeoutMs?: number;
  /** Optional custom AudioContext (for headless unit tests). */
  context?: AudioContext;
  /** Optional custom fetch function (for headless unit tests). */
  fetch?: typeof fetch;
  /** Optional clock in ms (for headless unit tests). */
  now?: () => number;
  /** Optional AudioWorkletNode factory (for headless unit tests). */
  createWorkletNode?: (ctx: AudioContext, name: string, options?: AudioWorkletNodeOptions) => AudioWorkletNode;
  /** Optional Web Worker factory for the non-AudioWorklet fallback (for headless unit tests; `null` disables Worker). */
  createWorker?: ((script: string) => Worker) | null;
}

const soundfontBytesCache = new Map<string, Promise<Uint8Array>>();
const parsedSoundfontCache = new WeakMap<Uint8Array, SoundFont>();

function fetchSoundFontBytes(
  url: string,
  fetchFn: typeof fetch,
  stallTimeoutMs: number,
  maxRetries: number,
  useCache: boolean,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  if (useCache) {
    const cached = soundfontBytesCache.get(url);
    if (cached) return cached;
  }
  const pending = fetchBytesWithRetry(url, fetchFn, stallTimeoutMs, maxRetries, useCache ? undefined : signal).catch(
    (error) => {
      if (useCache) soundfontBytesCache.delete(url);
      throw error;
    },
  );
  if (useCache) soundfontBytesCache.set(url, pending);
  return pending;
}

function getParsedSoundFont(bytes: Uint8Array): SoundFont {
  let sf = parsedSoundfontCache.get(bytes);
  if (!sf) {
    sf = parseSoundFont(bytes);
    parsedSoundfontCache.set(bytes, sf);
  }
  return sf;
}

/**
 * Plays the pack's sounds with Web Audio. Normal sounds overlap freely, even with themselves;
 * background music is exclusive.
 *
 * `.mid` sounds are NEVER synthesized on the start-up path: they are synthesized in real time
 * on the audio thread via an `AudioWorklet` (`gm-midi-voice`) using the vendored General MIDI
 * SoundFont. When `AudioWorklet` is unavailable (e.g. plain HTTP on a LAN address), a Web Worker
 * streams chunks from the same `MidiSynthStream` DSP so playback begins as soon as the first
 * chunk (~0.5 s) is ready while producing bit-for-bit identical samples to the AudioWorklet for
 * both looping and one-shot playback (including the full 2.0 s one-shot release/effect tail).
 *
 * `isPlaying()` state semantics for started MIDI sounds (matching Game Maker 6/7 where a started
 * MIDI reports playing until finished, stopped, or failed):
 * - Pending (within `midiHoldTimeoutMs`): `isWaiting() === true`, `isPlaying() === true`.
 * - Timed-out (`midiHoldTimeoutMs` elapsed, setup still running and will start when ready):
 *   `isWaiting() === false`, `isPlaying() === true` (prevents `if (!sound_isplaying(s)) sound_loop(s)`
 *   from re-triggering holds every step; bounded fetch/init timeouts guarantee hung setups settle to Failed).
 * - Failed (fetch stalled/errored, parse failed, engine init failed, or voice creation failed):
 *   settled immediately -> `isWaiting() === false`, `isPlaying() === false`.
 * - Stopped (`stop`, `stopAll`, background replacement, loop restart, or `close`):
 *   cancelled immediately -> `isWaiting() === false`, `isPlaying() === false`.
 */
export class WebAudio implements AudioPort {
  readonly context: AudioContext;
  private readonly master: GainNode;
  private readonly buffers: (AudioBuffer | null)[] = [];
  private readonly midiUrls: (string | null)[] = [];
  private readonly midiParsed: (ParsedMidi | null)[] = [];
  private readonly midiParsePromises: (Promise<ParsedMidi | null> | null)[] = [];
  private readonly midiFailed = new Set<number>();
  private readonly midiLoopBuffers: (AudioBuffer | null)[] = [];
  private readonly midiLoopRanges: (MidiLoopRange | undefined)[] = [];
  private readonly midiOneShotBuffers: (AudioBuffer | null)[] = [];
  private readonly pendingMidi: PendingMidiPlay[][] = [];
  private readonly gains: (GainNode | null)[] = [];
  private fxCtx: FxAudioContext | null = null;
  private reverbImpulse: AudioBuffer | undefined;
  private readonly voices: Voice[][] = [];
  private readonly warned = new Set<number>();
  private readonly pendingPlay = new Set<number>();
  private defer: ((fn: () => void) => boolean) | null = null;
  private readonly detach: () => void;

  private readonly fetchFn: typeof fetch;
  private readonly useDefaultFetch: boolean;
  private readonly nowFn: () => number;
  private readonly createWorkletNodeFn: (ctx: AudioContext, name: string, options?: AudioWorkletNodeOptions) => AudioWorkletNode;
  private readonly createWorkerFn: ((script: string) => Worker) | null;
  private readonly midiHoldTimeoutMs: number;
  private readonly midiStallTimeoutMs: number;
  private readonly midiMaxRetries: number;
  private readonly midiInitTimeoutMs: number;
  private readonly soundfontUrl: string;

  private hasMidi = false;
  private midiMode: MidiMode = "uninit";
  private midiEnginePromise: Promise<MidiMode> | null = null;
  private midiPrefetchStarted = false;
  private prefetchRaf = 0;
  private sfBytes: Uint8Array | null = null;
  private midiWorker: Worker | null = null;
  private midiWorkerNextId = 1;
  private readonly midiStreamJobs = new Map<string, FallbackStreamJob>();
  private readonly midiStreamJobsById = new Map<number, FallbackStreamJob>();
  private closed = false;
  private readonly closeController = new AbortController();
  private readonly closeHooks = new Set<() => void>();

  private constructor(
    private readonly sounds: (PackSound | null)[],
    options?: WebAudioOptions,
  ) {
    this.context = options?.context ?? new AudioContext({ latencyHint: "interactive" });
    this.fetchFn = options?.fetch ?? globalThis.fetch.bind(globalThis);
    this.useDefaultFetch = !options?.fetch;
    this.nowFn = options?.now ?? (() => performance.now());
    this.createWorkletNodeFn =
      options?.createWorkletNode ??
      ((ctx, name, opts) => new AudioWorkletNode(ctx, name, opts));
    this.createWorkerFn =
      options?.createWorker !== undefined
        ? options.createWorker
        : typeof Worker === "function" && typeof Blob === "function" && typeof URL?.createObjectURL === "function"
          ? (script: string) => {
              const url = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
              const worker = new Worker(url);
              URL.revokeObjectURL(url);
              return worker;
            }
          : null;
    this.midiHoldTimeoutMs = options?.midiHoldTimeoutMs ?? MIDI_HOLD_TIMEOUT_MS;
    this.midiStallTimeoutMs = options?.midiStallTimeoutMs ?? DEFAULT_MIDI_STALL_TIMEOUT_MS;
    this.midiMaxRetries = options?.midiMaxRetries ?? DEFAULT_MIDI_MAX_RETRIES;
    this.midiInitTimeoutMs = options?.midiInitTimeoutMs ?? this.midiHoldTimeoutMs;
    this.soundfontUrl = options?.soundfontUrl ?? "./soundfont/gm-subset.sf2";

    this.master = this.context.createGain();
    this.master.connect(this.context.destination);

    sounds.forEach((_, i) => {
      this.voices[i] = [];
      this.buffers[i] = null;
      this.midiUrls[i] = null;
      this.midiParsed[i] = null;
      this.midiParsePromises[i] = null;
      this.midiLoopBuffers[i] = null;
      this.midiLoopRanges[i] = undefined;
      this.midiOneShotBuffers[i] = null;
      this.pendingMidi[i] = [];
      this.gains[i] = null;
    });

    if (typeof window !== "undefined" && typeof document !== "undefined") {
      // Browsers keep audio suspended until the player interacts with the page.
      // Guard against closed AudioContexts so resume/suspend never produce unhandled rejections.
      const safeResume = () => {
        if (this.closed || this.isContextClosed()) return;
        try {
          const p = this.context.resume();
          if (p && typeof p.catch === "function") void p.catch(() => {});
        } catch {
          // Context already closed or unavailable
        }
      };
      const safeSuspend = () => {
        if (this.closed || this.isContextClosed()) return;
        try {
          const p = this.context.suspend();
          if (p && typeof p.catch === "function") void p.catch(() => {});
        } catch {
          // Context already closed or unavailable
        }
      };
      const unlock = () => safeResume();
      const visibility = () => (document.hidden ? safeSuspend() : safeResume());
      window.addEventListener("keydown", unlock);
      window.addEventListener("pointerdown", unlock);
      document.addEventListener("visibilitychange", visibility);
      this.detach = () => {
        window.removeEventListener("keydown", unlock);
        window.removeEventListener("pointerdown", unlock);
        document.removeEventListener("visibilitychange", visibility);
      };
    } else {
      this.detach = () => {};
    }
  }

  private isContextClosed(): boolean {
    return (this.context as { state?: AudioContextState }).state === "closed";
  }

  private initEffects(workletReady: boolean): void {
    const ctx = this.context;
    const createWorkletNode = this.createWorkletNodeFn;
    const fxCtx: FxAudioContext = {
      get sampleRate() { return ctx.sampleRate; },
      get currentTime() { return ctx.currentTime; },
      createGain: () => ctx.createGain(),
      createDelay: (max) => ctx.createDelay(max),
      createOscillator: () => ctx.createOscillator(),
      createConvolver: () => ctx.createConvolver(),
      createBuffer: (ch, len, sr) => ctx.createBuffer(ch, len, sr),
      createChannelSplitter: (n) => ctx.createChannelSplitter(n),
      createChannelMerger: (n) => ctx.createChannelMerger(n),
      createPeriodicWave: (r, im) => ctx.createPeriodicWave(r, im),
      createWaveShaper: () => ctx.createWaveShaper(),
      ...(workletReady ? { createWorkletNode: (name: string, opts?: AudioWorkletNodeOptions) => createWorkletNode(ctx, name, opts) } : {}),
    };
    this.fxCtx = fxCtx;

    if (this.sounds.some((s) => s && (s.effects & SE_REVERB) !== 0)) {
      this.reverbImpulse = createReverbImpulse(fxCtx);
    }

    this.sounds.forEach((s, i) => {
      if (!s) return void (this.gains[i] = null);
      const gain = ctx.createGain();
      gain.gain.value = s.volume;
      const pan = ctx.createStereoPanner();
      pan.pan.value = s.pan;
      gain.connect(pan).connect(this.master);
      this.gains[i] = gain;
    });
  }

  /**
   * Fetches and decodes non-MIDI sounds of a pack found under `baseUrl`.
   * `.mid` sounds are registered for off-startup real-time AudioWorklet synthesis so the first
   * frame is never blocked on MIDI synthesis or SoundFont loading.
   */
  static async load(sounds: (PackSound | null)[], baseUrl: string, options?: WebAudioOptions): Promise<WebAudio> {
    const audio = new WebAudio(sounds, options);
    const hasFlanger = sounds.some((s) => s && (s.effects & SE_FLANGER) !== 0);
    let workletReady = false;
    if (hasFlanger && audio.context.audioWorklet && !audio.isContextClosed()) {
      const workletUrl = options?.flangerWorkletUrl ?? "./audio-fx/flanger-worklet.js";
      try {
        await audio.context.audioWorklet.addModule(workletUrl);
        workletReady = true;
      } catch (error) {
        console.warn(`Flanger AudioWorklet (${workletUrl}) could not be loaded; using feedforward fallback:`, error);
      }
    }
    audio.initEffects(workletReady);

    await Promise.all(
      sounds.map(async (s, i) => {
        if (!s?.file || audio.closed || audio.isContextClosed()) return;
        const url = `${baseUrl}sounds/${encodeURIComponent(s.file)}`;
        if (/\.midi?$/i.test(s.file)) {
          audio.midiUrls[i] = url;
          audio.hasMidi = true;
          return;
        }
        if (!/\.(wav|mp3|ogg)$/i.test(s.file)) return;
        try {
          const response = await audio.fetchFn(url);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          if (audio.closed || audio.isContextClosed()) return;
          audio.buffers[i] = await audio.context.decodeAudioData(await response.arrayBuffer());
        } catch (error) {
          if (!audio.closed) {
            console.warn(`Sound ${s.name} (${s.file}) could not be loaded:`, error);
            audio.warned.add(i);
          }
        }
      }),
    );

    // Schedule background MIDI SoundFont + small `.mid` prefetch after the first frame paints.
    if (audio.hasMidi && !audio.closed && typeof requestAnimationFrame === "function") {
      audio.prefetchRaf = requestAnimationFrame(() => {
        audio.prefetchRaf = 0;
        audio.startMidiPrefetch();
      });
    }
    return audio;
  }

  /**
   * True while the game has played a MIDI sound whose SoundFont, worklet, or `.mid` bytes (or
   * first fallback stream chunk) are still loading (bounded by `midiHoldTimeoutMs`, after which
   * gameplay resumes and the MIDI starts as soon as ready). Also starts post-first-frame prefetch
   * of MIDI assets on first call.
   */
  isWaiting(): boolean {
    if (this.closed) return false;
    if (this.hasMidi && !this.midiPrefetchStarted) {
      this.startMidiPrefetch();
    }
    const now = this.nowFn();
    let waiting = false;
    for (const list of this.pendingMidi) {
      if (!list || list.length === 0) continue;
      for (const p of list) {
        if (p.cancelled || !p.hold) continue;
        if (now - p.startedAt >= this.midiHoldTimeoutMs) {
          // Hold limit reached: release the frame loop; the MIDI still starts once ready unless it fails/stops.
          p.hold = false;
          continue;
        }
        waiting = true;
      }
    }
    return waiting;
  }

  private startMidiPrefetch(): void {
    if (this.midiPrefetchStarted || this.closed || this.isContextClosed() || !this.hasMidi) return;
    this.midiPrefetchStarted = true;
    void this.ensureMidiEngine().then((mode) => {
      if (this.closed || this.isContextClosed() || mode === "failed") return;
      // Prefetch and parse all `.mid` files (a few KB each) in pack order so subsequent room
      // transitions start playing immediately with zero fetch delay.
      for (let i = 0; i < this.midiUrls.length; i++) {
        if (this.midiUrls[i] && !this.midiParsed[i] && !this.midiParsePromises[i] && !this.midiFailed.has(i)) {
          void this.ensureMidiParsed(i);
        }
      }
    });
  }

  private ensureMidiEngine(): Promise<MidiMode> {
    if (this.closed || this.isContextClosed()) return Promise.resolve("failed");
    if (this.midiMode !== "uninit") return Promise.resolve(this.midiMode);
    if (this.midiEnginePromise) return this.midiEnginePromise;

    this.midiEnginePromise = (async (): Promise<MidiMode> => {
      const sfPromise = fetchSoundFontBytes(
        this.soundfontUrl,
        this.fetchFn,
        this.midiStallTimeoutMs,
        this.midiMaxRetries,
        this.useDefaultFetch,
        this.closeController.signal,
      );
      // Observe rejections early so returning before awaiting sfPromise (e.g. on close) never rejects unhandled.
      sfPromise.catch(() => {});

      try {
        const workletAvailable = Boolean(this.context.audioWorklet) && !this.isContextClosed();

        if (workletAvailable) {
          let moduleLoaded = false;
          const workletScript = createMidiWorkletScript();
          let blobUrl: string | null = null;
          try {
            if (typeof Blob === "function" && typeof URL?.createObjectURL === "function") {
              blobUrl = URL.createObjectURL(new Blob([workletScript], { type: "text/javascript" }));
              await this.context.audioWorklet.addModule(blobUrl);
            } else {
              await this.context.audioWorklet.addModule(workletScript);
            }
            moduleLoaded = true;
          } catch (error) {
            if (!this.closed) {
              console.warn("MIDI AudioWorklet could not be registered; using fallback renderer:", error);
            }
          } finally {
            if (blobUrl) URL.revokeObjectURL(blobUrl);
          }

          if (this.closed || this.isContextClosed()) return "failed";
          const sfBytes = await sfPromise;
          if (this.closed || this.isContextClosed()) return "failed";
          this.sfBytes = sfBytes;

          if (moduleLoaded) {
            try {
              await new Promise<void>((resolve, reject) => {
                const bankNode = this.createWorkletNodeFn(this.context, "gm-midi-bank");
                let settled = false;
                let timer: ReturnType<typeof setTimeout> | null = null;
                const finish = (err?: unknown) => {
                  if (settled) return;
                  settled = true;
                  if (timer !== null) {
                    clearTimeout(timer);
                    timer = null;
                  }
                  this.closeHooks.delete(onClose);
                  bankNode.port.onmessage = null;
                  try {
                    bankNode.disconnect();
                  } catch {
                    // Already disconnected
                  }
                  if (err !== undefined) reject(err);
                  else resolve();
                };
                const onClose = () => finish();
                this.closeHooks.add(onClose);
                if (this.midiInitTimeoutMs > 0 && Number.isFinite(this.midiInitTimeoutMs)) {
                  timer = setTimeout(() => {
                    finish(new Error(`MIDI AudioWorklet init timed out after ${this.midiInitTimeoutMs}ms`));
                  }, this.midiInitTimeoutMs);
                }
                bankNode.port.onmessage = (ev) => {
                  if (ev.data?.type === "ready") finish();
                  else finish(new Error(ev.data?.message ?? "SoundFont parse failed in AudioWorklet"));
                };
                const copy = sfBytes.slice().buffer;
                bankNode.port.postMessage({ type: "loadSf2", buffer: copy }, [copy]);
              });
              if (this.closed || this.isContextClosed()) return "failed";
              this.midiMode = "worklet";
              return "worklet";
            } catch (error) {
              if (!this.closed) {
                console.warn("MIDI AudioWorklet SoundFont init failed; using fallback renderer:", error);
              }
            }
          }
        } else {
          const sfBytes = await sfPromise;
          if (this.closed || this.isContextClosed()) return "failed";
          this.sfBytes = sfBytes;
        }

        // Fallback path when AudioWorklet is unavailable: chunked Web Worker streaming.
        if (this.createWorkerFn && this.sfBytes && !this.closed && !this.isContextClosed()) {
          try {
            await this.initFallbackWorker(this.sfBytes);
          } catch (error) {
            if (!this.closed) {
              console.warn("MIDI Worker fallback failed; using on-demand PCM fallback:", error);
            }
            this.midiWorker?.terminate();
            this.midiWorker = null;
          }
        }
        if (this.closed || this.isContextClosed()) return "failed";
        this.midiMode = "fallback";
        return "fallback";
      } catch (error) {
        if (!this.closed) {
          console.warn(`MIDI SoundFont (${this.soundfontUrl}) could not be loaded:`, error);
        }
        this.midiMode = "failed";
        return "failed";
      }
    })();

    return this.midiEnginePromise;
  }

  private initFallbackWorker(sfBytes: Uint8Array): Promise<void> {
    const worker = this.createWorkerFn!(createMidiWorkerScript());
    this.midiWorker = worker;
    return new Promise<void>((resolve, reject) => {
      let settled = false;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const cleanup = () => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        this.closeHooks.delete(onClose);
      };
      const onClose = () => {
        if (settled) return;
        settled = true;
        cleanup();
        worker.onmessage = null;
        worker.onerror = null;
        resolve();
      };
      this.closeHooks.add(onClose);
      if (this.midiInitTimeoutMs > 0 && Number.isFinite(this.midiInitTimeoutMs)) {
        timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          worker.onmessage = null;
          worker.onerror = null;
          reject(new Error(`MIDI Worker init timed out after ${this.midiInitTimeoutMs}ms`));
        }, this.midiInitTimeoutMs);
      }
      worker.onerror = (err) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      };
      worker.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || settled) return;
        if (msg.type === "sf2Ready") {
          settled = true;
          cleanup();
          worker.onmessage = (e) => this.handleWorkerMessage(e.data);
          worker.onerror = () => this.failAllStreamJobs("MIDI worker crashed");
          resolve();
        } else if (msg.type === "sf2Error") {
          settled = true;
          cleanup();
          reject(new Error(msg.message ?? "SoundFont load failed in Worker"));
        }
      };
      const copy = sfBytes.slice().buffer;
      worker.postMessage({ type: "loadSf2", buffer: copy }, [copy]);
    });
  }

  private handleWorkerMessage(msg: {
    type: string;
    id?: number;
    chunkIndex?: number;
    startFrame?: number;
    frameCount?: number;
    totalFrames?: number;
    loopFrames?: number;
    sampleRate?: number;
    loop?: boolean;
    done?: boolean;
    left?: ArrayBuffer;
    right?: ArrayBuffer;
    message?: string;
  }): void {
    if (!msg || msg.id === undefined) return;
    const job = this.midiStreamJobsById.get(msg.id);
    if (!job || job.cancelled) return;

    if (this.closed || this.isContextClosed()) {
      this.finishStreamJobError(job, null);
      return;
    }

    if (msg.type === "streamError") {
      const def = this.sounds[job.sound];
      console.warn(`MIDI sound ${def?.name ?? job.sound} worker stream failed:`, msg.message);
      this.finishStreamJobError(job, msg.message ?? "Worker stream error");
      return;
    }

    if (msg.type !== "streamChunk" || !msg.left || !msg.right || !msg.sampleRate) {
      return;
    }

    const left = new Float32Array(msg.left);
    const right = new Float32Array(msg.right);
    job.sampleRate = msg.sampleRate;
    job.totalFrames = msg.totalFrames ?? job.totalFrames;
    job.loopFrames = msg.loopFrames ?? job.loopFrames;
    job.chunks.push({
      startFrame: msg.startFrame ?? 0,
      left,
      right,
    });

    if (msg.done) {
      try {
        const total = Math.max(1, job.totalFrames);
        const buf = this.context.createBuffer(2, total, job.sampleRate);
        const ch0 = buf.getChannelData(0);
        const ch1 = buf.getChannelData(1);
        for (const chunk of job.chunks) {
          ch0.set(chunk.left, chunk.startFrame);
          ch1.set(chunk.right, chunk.startFrame);
        }
        job.buffer = buf;
        job.chunks.length = 0;
        job.done = true;
        if (job.loop) {
          const range: MidiLoopRange = {
            start: job.loopFrames / job.sampleRate,
            end: (job.loopFrames * 2) / job.sampleRate,
          };
          job.loopRange = range;
          this.midiLoopBuffers[job.sound] = buf;
          this.midiLoopRanges[job.sound] = range;
        } else {
          this.midiOneShotBuffers[job.sound] = buf;
        }
      } catch (err) {
        if (!this.closed) {
          const def = this.sounds[job.sound];
          console.warn(`MIDI sound ${def?.name ?? job.sound} buffer assembly failed:`, err);
        }
        this.finishStreamJobError(job, String(err));
        return;
      }

      this.midiStreamJobs.delete(job.key);
      this.midiStreamJobsById.delete(job.id);
      if (!job.firstChunkSettled) {
        job.firstChunkSettled = true;
        job.resolveFirstChunk(true);
      }
      for (const listener of [...job.listeners]) listener.onComplete();
      job.listeners.clear();
      return;
    }

    if (!job.firstChunkSettled) {
      job.firstChunkSettled = true;
      job.resolveFirstChunk(true);
    }
    for (const listener of [...job.listeners]) listener.onChunk();
  }

  private finishStreamJobError(job: FallbackStreamJob, _reason: string | null): void {
    job.failed = true;
    job.chunks.length = 0;
    this.midiStreamJobs.delete(job.key);
    this.midiStreamJobsById.delete(job.id);
    if (!job.firstChunkSettled) {
      job.firstChunkSettled = true;
      job.resolveFirstChunk(false);
    }
    for (const listener of [...job.listeners]) listener.onError();
    job.listeners.clear();
  }

  private cancelStreamJob(job: FallbackStreamJob): void {
    if (job.done || job.failed || job.cancelled) return;
    job.cancelled = true;
    job.chunks.length = 0;
    this.midiStreamJobs.delete(job.key);
    this.midiStreamJobsById.delete(job.id);
    if (!job.firstChunkSettled) {
      job.firstChunkSettled = true;
      job.resolveFirstChunk(false);
    }
    if (this.midiWorker) {
      try {
        this.midiWorker.postMessage({ type: "streamCancel", id: job.id });
      } catch {
        // Worker already terminated
      }
    }
    job.listeners.clear();
  }

  private failAllStreamJobs(reason: string): void {
    for (const job of [...this.midiStreamJobsById.values()]) {
      this.finishStreamJobError(job, reason);
    }
  }

  private getOrStartFallbackStream(sound: number, parsed: ParsedMidi, loop: boolean): FallbackStreamJob {
    const key = `${sound}:${loop ? 1 : 0}`;
    const existing = this.midiStreamJobs.get(key);
    if (existing && !existing.cancelled && !existing.failed) {
      return existing;
    }
    const id = this.midiWorkerNextId++;
    let resolveFirstChunk!: (ok: boolean) => void;
    const firstChunkReady = new Promise<boolean>((resolve) => {
      resolveFirstChunk = resolve;
    });
    const job: FallbackStreamJob = {
      id,
      key,
      sound,
      loop,
      sampleRate: this.context.sampleRate,
      totalFrames: 0,
      loopFrames: 0,
      chunks: [],
      done: false,
      failed: false,
      cancelled: false,
      buffer: null,
      loopRange: undefined,
      firstChunkReady,
      resolveFirstChunk,
      firstChunkSettled: false,
      pendingCount: 0,
      listeners: new Set(),
    };
    this.midiStreamJobs.set(key, job);
    this.midiStreamJobsById.set(id, job);
    try {
      this.midiWorker!.postMessage({
        type: "streamStart",
        id,
        midi: parsed,
        sampleRate: this.context.sampleRate,
        loop,
        tailSec: MIDI_TAIL_SEC,
      });
    } catch (err) {
      this.finishStreamJobError(job, String(err));
    }
    return job;
  }

  private ensureMidiParsed(sound: number): Promise<ParsedMidi | null> {
    if (this.closed || this.isContextClosed()) return Promise.resolve(null);
    if (this.midiParsed[sound]) return Promise.resolve(this.midiParsed[sound]);
    if (this.midiFailed.has(sound)) return Promise.resolve(null);
    if (this.midiParsePromises[sound]) return this.midiParsePromises[sound]!;

    const url = this.midiUrls[sound];
    if (!url) return Promise.resolve(null);
    const def = this.sounds[sound];

    const promise = (async (): Promise<ParsedMidi | null> => {
      try {
        const bytes = await fetchBytesWithRetry(
          url,
          this.fetchFn,
          this.midiStallTimeoutMs,
          this.midiMaxRetries,
          this.closeController.signal,
        );
        if (this.closed || this.isContextClosed()) return null;
        const parsed = parseMidi(bytes);
        this.midiParsed[sound] = parsed;
        return parsed;
      } catch (error) {
        if (!this.closed) {
          console.warn(`MIDI sound ${def?.name ?? sound} (${url}) could not be loaded:`, error);
          this.midiFailed.add(sound);
          this.warned.add(sound);
        }
        return null;
      }
    })();

    this.midiParsePromises[sound] = promise;
    return promise;
  }

  private renderMidiFallbackSync(sound: number, parsed: ParsedMidi, loop: boolean): AudioBuffer | null {
    if (this.closed || this.isContextClosed() || !this.sfBytes) return null;
    if (loop && this.midiLoopBuffers[sound]) return this.midiLoopBuffers[sound];
    if (!loop && this.midiOneShotBuffers[sound]) return this.midiOneShotBuffers[sound];
    try {
      const sf = getParsedSoundFont(this.sfBytes);
      if (loop) {
        const loopPcm = renderMidiLoopToPcm(parsed, sf, this.context.sampleRate);
        if (this.closed || this.isContextClosed()) return null;
        const buf = this.context.createBuffer(2, loopPcm.left.length, loopPcm.sampleRate);
        buf.getChannelData(0).set(loopPcm.left);
        buf.getChannelData(1).set(loopPcm.right);
        this.midiLoopBuffers[sound] = buf;
        this.midiLoopRanges[sound] = {
          start: loopPcm.loopStartFrame / loopPcm.sampleRate,
          end: loopPcm.loopEndFrame / loopPcm.sampleRate,
        };
        return buf;
      }
      // One-shot renders 1 pass + MIDI_TAIL_SEC (2.0 s) so samples match the AudioWorklet identically.
      const pcm = renderMidiToPcm(parsed, sf, this.context.sampleRate, MIDI_TAIL_SEC, 1);
      if (this.closed || this.isContextClosed()) return null;
      const buf = this.context.createBuffer(2, pcm.left.length, pcm.sampleRate);
      buf.getChannelData(0).set(pcm.left);
      buf.getChannelData(1).set(pcm.right);
      this.midiOneShotBuffers[sound] = buf;
      return buf;
    } catch (error) {
      if (!this.closed) {
        const def = this.sounds[sound];
        console.warn(`MIDI sound ${def?.name ?? sound} PCM fallback failed:`, error);
      }
      return null;
    }
  }

  /** Hooks audio actions into a presentation queue so sounds after `sleep` fire at the right time. */
  setDefer(fn: ((action: () => void) => boolean) | null): void {
    if (this.closed) return;
    this.defer = fn;
  }

  play(sound: number, loop: boolean): void {
    if (this.closed || this.isContextClosed()) return;
    if (
      this.defer?.(() => {
        this.pendingPlay.delete(sound);
        this.playNow(sound, loop);
      })
    ) {
      this.pendingPlay.add(sound);
      return;
    }
    this.playNow(sound, loop);
  }

  private playNow(sound: number, loop: boolean): void {
    if (this.closed || this.isContextClosed()) return;
    const def = this.sounds[sound];
    if (!def) return;
    if (def.kind === KIND_BACKGROUND) {
      this.sounds.forEach((s, i) => s?.kind === KIND_BACKGROUND && this.stopNow(i));
    } else if (loop) {
      // Looping a sound that already loops restarts it instead of stacking a second copy.
      this.stopNow(sound);
    }

    if (this.midiUrls[sound]) {
      this.playMidiNow(sound, loop);
      return;
    }

    const buffer = this.buffers[sound];
    if (!buffer) {
      if (!this.warned.has(sound)) {
        this.warned.add(sound);
        console.warn(`Sound ${def.name} (${def.file ?? "no data"}) is in a format this port cannot play yet`);
      }
      return;
    }
    this.startBufferVoice(sound, buffer, loop, undefined, undefined);
  }

  private playMidiNow(sound: number, loop: boolean): void {
    const def = this.sounds[sound];
    if (!def || this.closed || this.isContextClosed()) return;
    if (this.midiMode === "failed" || this.midiFailed.has(sound)) {
      if (!this.warned.has(sound)) {
        this.warned.add(sound);
        console.warn(`Sound ${def.name} (${this.midiUrls[sound] ?? def.file ?? "no data"}) could not be played`);
      }
      return;
    }

    // Fast path: engine and parsed MIDI (or cached fallback buffer) are ready -> zero hold.
    const parsedReady = this.midiParsed[sound];
    if (this.midiMode === "worklet" && parsedReady) {
      this.startMidiWorkletVoice(sound, parsedReady, loop);
      return;
    }
    if (this.midiMode === "fallback") {
      const cached = loop ? this.midiLoopBuffers[sound] : this.midiOneShotBuffers[sound];
      if (cached) {
        this.startBufferVoice(sound, cached, loop, loop ? this.midiLoopRanges[sound] : undefined, undefined);
        return;
      }
    }

    // Pending path: hold gameplay via `isWaiting()` until setup + first audio are ready
    // (or until `midiHoldTimeoutMs` expires), then start immediately unless stopped or failed.
    const pending: PendingMidiPlay = {
      sound,
      loop,
      cancelled: false,
      startedAt: this.nowFn(),
      hold: true,
    };
    const list = this.pendingMidi[sound]!;
    list.push(pending);

    const removePending = () => {
      pending.hold = false;
      const at = list.indexOf(pending);
      if (at >= 0) list.splice(at, 1);
    };

    void (async () => {
      try {
        const [mode, parsed] = await Promise.all([this.ensureMidiEngine(), this.ensureMidiParsed(sound)]);
        if (pending.cancelled || this.closed || this.isContextClosed()) return;
        if (mode === "failed" || !parsed) {
          if (!this.warned.has(sound)) {
            this.warned.add(sound);
            console.warn(`Sound ${def.name} (${this.midiUrls[sound] ?? def.file ?? "no data"}) could not be played`);
          }
          return;
        }
        if (mode === "worklet") {
          removePending();
          this.startMidiWorkletVoice(sound, parsed, loop);
          return;
        }

        // Fallback mode: check cache first, then stream from Worker, or render on main thread.
        const cached = loop ? this.midiLoopBuffers[sound] : this.midiOneShotBuffers[sound];
        if (cached) {
          removePending();
          this.startBufferVoice(sound, cached, loop, loop ? this.midiLoopRanges[sound] : undefined, undefined);
          return;
        }

        if (this.midiWorker) {
          const job = this.getOrStartFallbackStream(sound, parsed, loop);
          job.pendingCount++;
          let ok = false;
          try {
            ok = await job.firstChunkReady;
          } finally {
            job.pendingCount = Math.max(0, job.pendingCount - 1);
          }
          if (pending.cancelled || this.closed || this.isContextClosed()) {
            if (!job.done && job.pendingCount === 0 && job.listeners.size === 0) {
              this.cancelStreamJob(job);
            }
            return;
          }
          if (ok) {
            removePending();
            this.startMidiFallbackStreamVoice(sound, job, loop);
            return;
          }
        }

        const buf = this.renderMidiFallbackSync(sound, parsed, loop);
        if (pending.cancelled || this.closed || this.isContextClosed() || !buf) return;
        removePending();
        this.startBufferVoice(sound, buf, loop, loop ? this.midiLoopRanges[sound] : undefined, undefined);
      } catch (error) {
        if (!this.closed) {
          console.warn(`MIDI sound ${def.name} (${this.midiUrls[sound] ?? def.file ?? "no data"}) playback failed:`, error);
        }
      } finally {
        // Any failed, aborted, or cancelled setup always settles `pendingMidi` cleanly.
        removePending();
      }
    })();
  }

  private startMidiWorkletVoice(sound: number, parsed: ParsedMidi, loop: boolean): void {
    const def = this.sounds[sound];
    const dest = this.gains[sound];
    if (!def || !dest || this.closed || this.isContextClosed()) return;

    let node: AudioWorkletNode;
    try {
      node = this.createWorkletNodeFn(this.context, "gm-midi-voice", {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: {
          midi: parsed,
          loop,
          tailSec: MIDI_TAIL_SEC,
        },
      });
    } catch {
      return;
    }

    const startTime = this.context.currentTime;
    const duration = loop
      ? 0
      : Math.max(1, Math.ceil((Math.max(0.01, parsed.duration) + MIDI_TAIL_SEC) * this.context.sampleRate)) /
        this.context.sampleRate;
    const effects = def.effects & 31;
    let route: VoiceEffectRoute | null = null;
    try {
      route =
        effects !== 0 && this.fxCtx
          ? createVoiceEffectRoute(this.fxCtx, effects, this.reverbImpulse, node, dest, loop, startTime, duration)
          : null;
      if (!route) {
        node.connect(dest);
      }
    } catch {
      route?.stop();
      try {
        node.port.postMessage("stop");
      } catch {
        // Already closed
      }
      try {
        node.disconnect();
      } catch {
        // Already disconnected
      }
      return;
    }

    let stopped = false;
    const voices = this.voices[sound]!;
    const voice: Voice = {
      loop,
      route,
      stop() {
        if (stopped) return;
        stopped = true;
        node.port.onmessage = null;
        try {
          node.port.postMessage("stop");
        } catch {
          // Already closed
        }
        route?.stop();
        try {
          node.disconnect();
        } catch {
          // Already disconnected
        }
      },
    };
    voices.push(voice);
    node.port.onmessage = (ev) => {
      if (ev.data?.type === "ended") {
        const at = voices.indexOf(voice);
        if (at >= 0) voices.splice(at, 1);
        voice.stop();
      }
    };
  }

  private startMidiFallbackStreamVoice(sound: number, job: FallbackStreamJob, loop: boolean): void {
    const def = this.sounds[sound];
    const dest = this.gains[sound];
    if (!def || !dest || this.closed || this.isContextClosed()) return;

    // Short MIDI (or already completed stream): play directly from the assembled AudioBuffer with zero seams.
    if (job.done && job.buffer) {
      this.startBufferVoice(sound, job.buffer, loop, loop ? job.loopRange : undefined, undefined);
      return;
    }

    let voiceGain: GainNode;
    let route: VoiceEffectRoute | null = null;
    const sr = job.sampleRate;
    const isRunning = () => (this.context as { state?: AudioContextState }).state === "running";
    let t0 = isRunning() ? this.context.currentTime + FALLBACK_START_LEAD_SEC : this.context.currentTime;
    const totalDurationSec = loop ? 0 : job.totalFrames / sr;
    const effects = def.effects & 31;

    try {
      voiceGain = this.context.createGain();
      voiceGain.gain.value = 1;
      route =
        effects !== 0 && this.fxCtx
          ? createVoiceEffectRoute(this.fxCtx, effects, this.reverbImpulse, voiceGain, dest, loop, t0, totalDurationSec)
          : null;
      if (!route) {
        voiceGain.connect(dest);
      }
    } catch {
      route?.stop();
      return;
    }

    const voices = this.voices[sound]!;
    const activeSources = new Set<AudioBufferSourceNode>();
    let nextChunkIndex = 0;
    let scheduledFrames = 0;
    let tailScheduled = false;
    let stopped = false;

    const finishVoice = () => {
      const at = voices.indexOf(voice);
      if (at >= 0) voices.splice(at, 1);
      voice.stop();
    };

    const scheduleAhead = () => {
      if (stopped || this.closed || this.isContextClosed()) return;

      // Once the Worker finishes assembling the full AudioBuffer, schedule one single node for
      // all remaining audio (and infinite steady-state pass-2 looping when `loop === true`).
      if (job.done && job.buffer && !tailScheduled) {
        tailScheduled = true;
        if (!loop && scheduledFrames >= job.totalFrames) {
          if (activeSources.size === 0) finishVoice();
          return;
        }
        try {
          const src = this.context.createBufferSource();
          src.buffer = job.buffer;
          src.loop = loop;
          if (loop && job.loopRange) {
            src.loopStart = job.loopRange.start;
            src.loopEnd = job.loopRange.end;
          }
          src.connect(voiceGain);
          const offsetFrames = loop && scheduledFrames >= job.totalFrames ? job.loopFrames : scheduledFrames;
          const nominalWhen = t0 + Math.min(scheduledFrames, job.totalFrames) / sr;
          const when = Math.max(nominalWhen, this.context.currentTime);
          activeSources.add(src);
          src.onended = () => {
            activeSources.delete(src);
            try {
              src.disconnect();
            } catch {
              // Already disconnected
            }
            if (!stopped && !this.closed && !loop && activeSources.size === 0) {
              finishVoice();
            }
          };
          src.start(when, offsetFrames / sr);
        } catch {
          if (activeSources.size === 0) finishVoice();
        }
        return;
      }

      // Stream individual chunks while maintaining a bounded lookahead on the audio thread.
      while (
        !job.done &&
        nextChunkIndex < job.chunks.length &&
        (activeSources.size === 0 || t0 + scheduledFrames / sr - this.context.currentTime < FALLBACK_SCHEDULE_AHEAD_SEC)
      ) {
        const chunk = job.chunks[nextChunkIndex++]!;
        try {
          const buf = this.context.createBuffer(2, chunk.left.length, sr);
          buf.getChannelData(0).set(chunk.left);
          buf.getChannelData(1).set(chunk.right);
          const src = this.context.createBufferSource();
          src.buffer = buf;
          src.loop = false;
          src.connect(voiceGain);
          let when = t0 + scheduledFrames / sr;
          if (isRunning() && when < this.context.currentTime) {
            when = this.context.currentTime;
            t0 = when - scheduledFrames / sr;
          }
          scheduledFrames += chunk.left.length;
          activeSources.add(src);
          src.onended = () => {
            activeSources.delete(src);
            try {
              src.disconnect();
            } catch {
              // Already disconnected
            }
            if (stopped || this.closed || this.isContextClosed()) return;
            if (job.done && tailScheduled && !loop && activeSources.size === 0) {
              finishVoice();
              return;
            }
            if (job.failed && activeSources.size === 0) {
              finishVoice();
              return;
            }
            scheduleAhead();
          };
          src.start(when);
        } catch {
          if (activeSources.size === 0) finishVoice();
          return;
        }
      }
    };

    const listener: FallbackStreamListener = {
      onChunk() {
        scheduleAhead();
      },
      onComplete() {
        scheduleAhead();
      },
      onError() {
        if (!stopped && activeSources.size === 0) finishVoice();
      },
    };

    const voice: Voice = {
      loop,
      route,
      stop: () => {
        if (stopped) return;
        stopped = true;
        job.listeners.delete(listener);
        if (!job.done && job.pendingCount === 0 && job.listeners.size === 0) {
          this.cancelStreamJob(job);
        }
        for (const src of activeSources) {
          src.onended = null;
          try {
            src.stop();
          } catch {
            // Already stopped
          }
          try {
            src.disconnect();
          } catch {
            // Already disconnected
          }
        }
        activeSources.clear();
        route?.stop();
        try {
          voiceGain.disconnect();
        } catch {
          // Already disconnected
        }
      },
    };

    voices.push(voice);
    job.listeners.add(listener);
    scheduleAhead();
  }

  private startBufferVoice(
    sound: number,
    buffer: AudioBuffer,
    loop: boolean,
    loopRange: MidiLoopRange | undefined,
    oneShotDuration: number | undefined,
  ): void {
    const def = this.sounds[sound];
    const dest = this.gains[sound];
    if (!def || !dest || this.closed || this.isContextClosed()) return;

    let source: AudioBufferSourceNode;
    let route: VoiceEffectRoute | null = null;
    const startTime = this.context.currentTime;
    const duration = !loop && oneShotDuration !== undefined ? oneShotDuration : buffer.duration;
    const effects = def.effects & 31;

    try {
      source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;
      if (loop && loopRange) {
        source.loopStart = loopRange.start;
        source.loopEnd = loopRange.end;
      }
      route =
        effects !== 0 && this.fxCtx
          ? createVoiceEffectRoute(this.fxCtx, effects, this.reverbImpulse, source, dest, loop, startTime, duration)
          : null;
      if (!route) {
        source.connect(dest);
      }
    } catch {
      route?.stop();
      return;
    }

    let stopped = false;
    const voices = this.voices[sound]!;
    const voice: Voice = {
      loop,
      route,
      stop() {
        if (stopped) return;
        stopped = true;
        source.onended = null;
        route?.stop();
        try {
          source.stop();
        } catch {
          // Already stopped
        }
        try {
          source.disconnect();
        } catch {
          // Already disconnected
        }
      },
    };
    voices.push(voice);
    source.onended = () => {
      const at = voices.indexOf(voice);
      if (at >= 0) voices.splice(at, 1);
      route?.stop();
    };
    try {
      if (!loop && oneShotDuration !== undefined) {
        source.start(startTime, 0, oneShotDuration);
      } else {
        source.start(startTime);
      }
    } catch {
      const at = voices.indexOf(voice);
      if (at >= 0) voices.splice(at, 1);
      voice.stop();
    }
  }

  stop(sound: number): void {
    if (this.closed) return;
    if (this.defer?.(() => this.stopNow(sound))) {
      this.pendingPlay.delete(sound);
      return;
    }
    this.stopNow(sound);
  }

  private stopNow(sound: number): void {
    const pending = this.pendingMidi[sound];
    if (pending && pending.length > 0) {
      for (const p of pending.splice(0)) {
        p.cancelled = true;
        p.hold = false;
      }
    }
    const voices = this.voices[sound];
    if (!voices) return;
    for (const v of voices.splice(0)) {
      v.stop();
    }
  }

  stopAll(): void {
    if (this.closed) return;
    if (this.defer?.(() => this.stopAllNow())) {
      this.pendingPlay.clear();
      return;
    }
    this.stopAllNow();
  }

  private stopAllNow(): void {
    this.voices.forEach((_, i) => this.stopNow(i));
  }

  isPlaying(sound: number): boolean {
    if (this.closed) return false;
    return (
      (this.voices[sound]?.length ?? 0) > 0 ||
      this.pendingPlay.has(sound) ||
      (this.pendingMidi[sound]?.length ?? 0) > 0
    );
  }

  setVolume(sound: number, volume: number): void {
    if (this.closed) return;
    if (this.defer?.(() => this.setVolumeNow(sound, volume))) return;
    this.setVolumeNow(sound, volume);
  }

  private setVolumeNow(sound: number, volume: number): void {
    if (this.closed || this.isContextClosed()) return;
    const gain = this.gains[sound];
    if (gain) gain.gain.value = Math.max(0, Math.min(1, volume));
  }

  /** Stops everything and releases the audio device. */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.closeController.abort(new AudioFetchError("Closed", false));
    if (this.prefetchRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.prefetchRaf);
      this.prefetchRaf = 0;
    }
    for (const hook of [...this.closeHooks]) hook();
    this.closeHooks.clear();
    if (this.midiWorker) {
      this.failAllStreamJobs("Closed");
      this.midiWorker.terminate();
      this.midiWorker = null;
    }
    this.defer = null;
    this.pendingPlay.clear();
    this.stopAllNow();
    this.detach();
    if (!this.isContextClosed()) {
      try {
        const p = this.context.close();
        if (p && typeof p.catch === "function") void p.catch(() => {});
      } catch {
        // Already closed
      }
    }
  }
}
