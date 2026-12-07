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
  type ParsedMidi,
  type SoundFont,
} from "./midi.ts";

/** Sound kind 1 in Game Maker: background music, of which only one plays at a time. */
const KIND_BACKGROUND = 1;
/** Extra tail rendered past a one-shot MIDI file's last event so note releases and reverb ring out. */
const MIDI_TAIL_SEC = 2.0;
/**
 * Maximum time (ms) `WebAudio.isWaiting()` holds the frame loop while a played MIDI is still
 * fetching/initializing. After this limit gameplay resumes and the MIDI starts as soon as ready.
 */
export const MIDI_HOLD_TIMEOUT_MS = 10_000;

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
      gate.gain.cancelScheduledValues?.(0);
      gate.gain.value = 0;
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

type MidiMode = "uninit" | "worklet" | "fallback" | "failed";

export interface WebAudioOptions {
  /** URL of the General MIDI SoundFont (.sf2) used to synthesize `.mid` sounds (defaults to `"./soundfont/gm-subset.sf2"`). */
  soundfontUrl?: string;
  /** URL of the DirectSound flanger AudioWorklet module (defaults to `"./audio-fx/flanger-worklet.js"`). */
  flangerWorkletUrl?: string;
  /** Maximum ms `isWaiting()` holds while a played MIDI is still loading (defaults to `MIDI_HOLD_TIMEOUT_MS`). */
  midiHoldTimeoutMs?: number;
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

function fetchSoundFontBytes(url: string, fetchFn: typeof fetch, useCache: boolean): Promise<Uint8Array> {
  if (useCache) {
    const cached = soundfontBytesCache.get(url);
    if (cached) return cached;
  }
  const pending = fetchFn(url)
    .then((response) => {
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      return response.arrayBuffer();
    })
    .then((buf) => new Uint8Array(buf))
    .catch((error) => {
      if (useCache) soundfontBytesCache.delete(url);
      throw error;
    });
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
 * SoundFont, with a lazy single-pass-reusing Worker/PCM fallback only when `AudioWorklet` is
 * unavailable. DirectSound effect flags are applied per voice as Web Audio node chains.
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
  private readonly midiFallbackPromises: (Promise<AudioBuffer | null> | null)[] = [];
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
  private readonly soundfontUrl: string;

  private hasMidi = false;
  private midiMode: MidiMode = "uninit";
  private midiEnginePromise: Promise<MidiMode> | null = null;
  private midiPrefetchStarted = false;
  private prefetchRaf = 0;
  private sfBytes: Uint8Array | null = null;
  private midiWorker: Worker | null = null;
  private midiWorkerNextId = 1;
  private readonly midiWorkerJobs = new Map<
    number,
    { resolve: (buf: AudioBuffer | null) => void; sound: number }
  >();
  private closed = false;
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
      this.midiFallbackPromises[i] = null;
      this.pendingMidi[i] = [];
      this.gains[i] = null;
    });

    if (typeof window !== "undefined" && typeof document !== "undefined") {
      // Browsers keep audio suspended until the player interacts with the page.
      const unlock = () => void this.context.resume();
      const visibility = () => void (document.hidden ? this.context.suspend() : this.context.resume());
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
    if (hasFlanger && audio.context.audioWorklet) {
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
        if (!s?.file) return;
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
          audio.buffers[i] = await audio.context.decodeAudioData(await response.arrayBuffer());
        } catch (error) {
          console.warn(`Sound ${s.name} (${s.file}) could not be loaded:`, error);
          audio.warned.add(i);
        }
      }),
    );

    // Schedule background MIDI SoundFont + small `.mid` prefetch after the first frame paints.
    if (audio.hasMidi && typeof requestAnimationFrame === "function") {
      audio.prefetchRaf = requestAnimationFrame(() => {
        audio.prefetchRaf = 0;
        audio.startMidiPrefetch();
      });
    }
    return audio;
  }

  /**
   * True while the game has played a MIDI sound whose SoundFont, worklet, or `.mid` bytes are
   * still loading (bounded by `midiHoldTimeoutMs`, after which gameplay resumes and the MIDI
   * starts as soon as ready). Also starts post-first-frame prefetch of MIDI assets on first call.
   */
  isWaiting(): boolean {
    if (this.hasMidi && !this.midiPrefetchStarted && !this.closed) {
      this.startMidiPrefetch();
    }
    const now = this.nowFn();
    let waiting = false;
    for (const list of this.pendingMidi) {
      if (!list || list.length === 0) continue;
      for (const p of list) {
        if (p.cancelled || !p.hold) continue;
        if (now - p.startedAt >= this.midiHoldTimeoutMs) {
          // Hold limit reached: release the frame loop; the MIDI still starts once ready.
          p.hold = false;
          continue;
        }
        waiting = true;
      }
    }
    return waiting;
  }

  private startMidiPrefetch(): void {
    if (this.midiPrefetchStarted || this.closed || !this.hasMidi) return;
    this.midiPrefetchStarted = true;
    void this.ensureMidiEngine().then((mode) => {
      if (this.closed || mode === "failed") return;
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
    if (this.midiMode !== "uninit") return Promise.resolve(this.midiMode);
    if (this.midiEnginePromise) return this.midiEnginePromise;

    this.midiEnginePromise = (async (): Promise<MidiMode> => {
      try {
        const sfPromise = fetchSoundFontBytes(this.soundfontUrl, this.fetchFn, this.useDefaultFetch);
        const workletAvailable = Boolean(this.context.audioWorklet);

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
            console.warn("MIDI AudioWorklet could not be registered; using fallback renderer:", error);
          } finally {
            if (blobUrl) URL.revokeObjectURL(blobUrl);
          }

          const sfBytes = await sfPromise;
          if (this.closed) return "failed";
          this.sfBytes = sfBytes;

          if (moduleLoaded) {
            try {
              await new Promise<void>((resolve, reject) => {
                const bankNode = this.createWorkletNodeFn(this.context, "gm-midi-bank");
                const onClose = () => {
                  bankNode.port.onmessage = null;
                  resolve();
                };
                this.closeHooks.add(onClose);
                bankNode.port.onmessage = (ev) => {
                  this.closeHooks.delete(onClose);
                  bankNode.port.onmessage = null;
                  if (ev.data?.type === "ready") resolve();
                  else reject(new Error(ev.data?.message ?? "SoundFont parse failed in AudioWorklet"));
                };
                const copy = sfBytes.slice().buffer;
                bankNode.port.postMessage({ type: "loadSf2", buffer: copy }, [copy]);
              });
              if (this.closed) return "failed";
              this.midiMode = "worklet";
              return "worklet";
            } catch (error) {
              console.warn("MIDI AudioWorklet SoundFont init failed; using fallback renderer:", error);
            }
          }
        } else {
          const sfBytes = await sfPromise;
          if (this.closed) return "failed";
          this.sfBytes = sfBytes;
        }

        // Fallback path when AudioWorklet is unavailable: optional Web Worker rendering once per MIDI.
        if (this.createWorkerFn && this.sfBytes) {
          try {
            await this.initFallbackWorker(this.sfBytes);
          } catch (error) {
            console.warn("MIDI Worker fallback failed; using on-demand PCM fallback:", error);
            this.midiWorker?.terminate();
            this.midiWorker = null;
          }
        }
        if (this.closed) return "failed";
        this.midiMode = "fallback";
        return "fallback";
      } catch (error) {
        console.warn("MIDI SoundFont could not be loaded:", error);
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
      const onClose = () => {
        worker.onmessage = null;
        worker.onerror = null;
        resolve();
      };
      this.closeHooks.add(onClose);
      worker.onerror = (err) => {
        this.closeHooks.delete(onClose);
        reject(err);
      };
      worker.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg) return;
        if (msg.type === "sf2Ready") {
          this.closeHooks.delete(onClose);
          worker.onmessage = (e) => this.handleWorkerMessage(e.data);
          worker.onerror = () => this.failAllWorkerJobs();
          resolve();
        } else if (msg.type === "sf2Error") {
          this.closeHooks.delete(onClose);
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
    left?: ArrayBuffer;
    right?: ArrayBuffer;
    sampleRate?: number;
    loopStartFrame?: number;
    loopEndFrame?: number;
    message?: string;
  }): void {
    if (!msg || msg.id === undefined) return;
    const job = this.midiWorkerJobs.get(msg.id);
    if (!job) return;
    this.midiWorkerJobs.delete(msg.id);
    if (this.closed || msg.type !== "rendered" || !msg.left || !msg.right || !msg.sampleRate) {
      if (msg.type === "renderError") {
        const def = this.sounds[job.sound];
        console.warn(`MIDI sound ${def?.name ?? job.sound} worker render failed:`, msg.message);
      }
      job.resolve(null);
      return;
    }
    const left = new Float32Array(msg.left);
    const right = new Float32Array(msg.right);
    const buf = this.context.createBuffer(2, left.length, msg.sampleRate);
    buf.getChannelData(0).set(left);
    buf.getChannelData(1).set(right);
    this.midiLoopBuffers[job.sound] = buf;
    this.midiLoopRanges[job.sound] = {
      start: (msg.loopStartFrame ?? 0) / msg.sampleRate,
      end: (msg.loopEndFrame ?? left.length) / msg.sampleRate,
    };
    job.resolve(buf);
  }

  private failAllWorkerJobs(): void {
    for (const [, job] of this.midiWorkerJobs) job.resolve(null);
    this.midiWorkerJobs.clear();
  }

  private ensureMidiParsed(sound: number): Promise<ParsedMidi | null> {
    if (this.midiParsed[sound]) return Promise.resolve(this.midiParsed[sound]);
    if (this.midiFailed.has(sound)) return Promise.resolve(null);
    if (this.midiParsePromises[sound]) return this.midiParsePromises[sound]!;

    const url = this.midiUrls[sound];
    if (!url) return Promise.resolve(null);
    const def = this.sounds[sound];

    const promise = (async (): Promise<ParsedMidi | null> => {
      try {
        const response = await this.fetchFn(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const parsed = parseMidi(new Uint8Array(await response.arrayBuffer()));
        if (this.closed) return null;
        this.midiParsed[sound] = parsed;
        return parsed;
      } catch (error) {
        console.warn(`MIDI sound ${def?.name ?? sound} (${def?.file ?? url}) could not be loaded:`, error);
        this.midiFailed.add(sound);
        this.warned.add(sound);
        return null;
      }
    })();

    this.midiParsePromises[sound] = promise;
    return promise;
  }

  private ensureMidiFallbackBuffer(sound: number, parsed: ParsedMidi): Promise<AudioBuffer | null> {
    if (this.midiLoopBuffers[sound]) return Promise.resolve(this.midiLoopBuffers[sound]);
    if (this.midiFallbackPromises[sound]) return this.midiFallbackPromises[sound]!;

    const promise = (async (): Promise<AudioBuffer | null> => {
      if (this.closed) return null;
      if (this.midiWorker) {
        return new Promise<AudioBuffer | null>((resolve) => {
          const id = this.midiWorkerNextId++;
          this.midiWorkerJobs.set(id, { resolve, sound });
          this.midiWorker!.postMessage({
            type: "renderLoop",
            id,
            midi: parsed,
            sampleRate: this.context.sampleRate,
          });
        });
      }
      if (!this.sfBytes) return null;
      const sf = getParsedSoundFont(this.sfBytes);
      // Render once: pass 1 [0, loopStart) serves one-shot plays; [loopStart, loopEnd) loops.
      const loopPcm = renderMidiLoopToPcm(parsed, sf, this.context.sampleRate);
      if (this.closed) return null;
      const buf = this.context.createBuffer(2, loopPcm.left.length, loopPcm.sampleRate);
      buf.getChannelData(0).set(loopPcm.left);
      buf.getChannelData(1).set(loopPcm.right);
      this.midiLoopBuffers[sound] = buf;
      this.midiLoopRanges[sound] = {
        start: loopPcm.loopStartFrame / loopPcm.sampleRate,
        end: loopPcm.loopEndFrame / loopPcm.sampleRate,
      };
      return buf;
    })();

    this.midiFallbackPromises[sound] = promise;
    return promise;
  }

  /** Hooks audio actions into a presentation queue so sounds after `sleep` fire at the right time. */
  setDefer(fn: ((action: () => void) => boolean) | null): void {
    this.defer = fn;
  }

  play(sound: number, loop: boolean): void {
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
    if (!def || this.closed) return;
    if (this.midiMode === "failed" || this.midiFailed.has(sound)) {
      if (!this.warned.has(sound)) {
        this.warned.add(sound);
        console.warn(`Sound ${def.name} (${def.file ?? "no data"}) could not be played`);
      }
      return;
    }

    // Fast path: engine and parsed MIDI are already ready — start immediately with zero hold.
    const parsedReady = this.midiParsed[sound];
    if (this.midiMode === "worklet" && parsedReady) {
      this.startMidiWorkletVoice(sound, parsedReady, loop);
      return;
    }
    const fallbackBuf = this.midiLoopBuffers[sound];
    if (this.midiMode === "fallback" && fallbackBuf) {
      this.startMidiFallbackVoice(sound, fallbackBuf, loop);
      return;
    }

    // Pending path: hold gameplay via `isWaiting()` until the SoundFont/worklet and MIDI bytes
    // are ready (or until `midiHoldTimeoutMs` expires), then start immediately unless stopped.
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

    void Promise.all([this.ensureMidiEngine(), this.ensureMidiParsed(sound)]).then(async ([mode, parsed]) => {
      if (pending.cancelled || this.closed) {
        removePending();
        return;
      }
      if (mode === "failed" || !parsed) {
        removePending();
        if (!this.warned.has(sound)) {
          this.warned.add(sound);
          console.warn(`Sound ${def.name} (${def.file ?? "no data"}) could not be played`);
        }
        return;
      }
      if (mode === "worklet") {
        removePending();
        this.startMidiWorkletVoice(sound, parsed, loop);
        return;
      }
      const buf = await this.ensureMidiFallbackBuffer(sound, parsed);
      removePending();
      if (pending.cancelled || this.closed || !buf) return;
      this.startMidiFallbackVoice(sound, buf, loop);
    });
  }

  private startMidiWorkletVoice(sound: number, parsed: ParsedMidi, loop: boolean): void {
    const def = this.sounds[sound];
    const dest = this.gains[sound];
    if (!def || !dest || this.closed) return;

    const node = this.createWorkletNodeFn(this.context, "gm-midi-voice", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [2],
      processorOptions: {
        midi: parsed,
        loop,
        tailSec: MIDI_TAIL_SEC,
      },
    });

    const startTime = this.context.currentTime;
    const duration = loop
      ? 0
      : Math.max(1, Math.ceil((Math.max(0.01, parsed.duration) + MIDI_TAIL_SEC) * this.context.sampleRate)) /
        this.context.sampleRate;
    const effects = def.effects & 31;
    const route =
      effects !== 0 && this.fxCtx
        ? createVoiceEffectRoute(this.fxCtx, effects, this.reverbImpulse, node, dest, loop, startTime, duration)
        : null;
    if (!route) {
      node.connect(dest);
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

  private startMidiFallbackVoice(sound: number, loopBuffer: AudioBuffer, loop: boolean): void {
    const range = this.midiLoopRanges[sound];
    if (loop) {
      // Pass 1 plays clean from t=0, then loops pass 2 [start, end) seamlessly.
      this.startBufferVoice(sound, loopBuffer, true, range, undefined);
    } else {
      // Reuse pass 1 [0, range.start) directly as the one-shot render without rendering twice.
      this.startBufferVoice(sound, loopBuffer, false, undefined, range?.start);
    }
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
    if (!def || !dest || this.closed) return;

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    if (loop && loopRange) {
      source.loopStart = loopRange.start;
      source.loopEnd = loopRange.end;
    }
    const startTime = this.context.currentTime;
    const duration = !loop && oneShotDuration !== undefined ? oneShotDuration : buffer.duration;
    const effects = def.effects & 31;
    const route =
      effects !== 0 && this.fxCtx
        ? createVoiceEffectRoute(this.fxCtx, effects, this.reverbImpulse, source, dest, loop, startTime, duration)
        : null;
    if (!route) {
      source.connect(dest);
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
    if (!loop && oneShotDuration !== undefined) {
      source.start(startTime, 0, oneShotDuration);
    } else {
      source.start(startTime);
    }
  }

  stop(sound: number): void {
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
    return (
      (this.voices[sound]?.length ?? 0) > 0 ||
      this.pendingPlay.has(sound) ||
      (this.pendingMidi[sound]?.length ?? 0) > 0
    );
  }

  setVolume(sound: number, volume: number): void {
    if (this.defer?.(() => this.setVolumeNow(sound, volume))) return;
    this.setVolumeNow(sound, volume);
  }

  private setVolumeNow(sound: number, volume: number): void {
    const gain = this.gains[sound];
    if (gain) gain.gain.value = Math.max(0, Math.min(1, volume));
  }

  /** Stops everything and releases the audio device. */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    if (this.prefetchRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.prefetchRaf);
      this.prefetchRaf = 0;
    }
    for (const hook of [...this.closeHooks]) hook();
    this.closeHooks.clear();
    if (this.midiWorker) {
      this.failAllWorkerJobs();
      this.midiWorker.terminate();
      this.midiWorker = null;
    }
    this.defer = null;
    this.pendingPlay.clear();
    this.stopAllNow();
    this.detach();
    void this.context.close();
  }
}
