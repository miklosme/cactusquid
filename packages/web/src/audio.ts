import type { AudioPort, PackSound } from "@cactusquid/runner";
import {
  buildEffectChain,
  createReverbImpulse,
  SE_FLANGER,
  SE_REVERB,
  type EffectChain,
  type FxAudioContext,
} from "./audio-fx.ts";
import { parseMidi, parseSoundFont, renderMidiToPcm, type SoundFont } from "./midi.ts";

/** Sound kind 1 in Game Maker: background music, of which only one plays at a time. */
const KIND_BACKGROUND = 1;
/** Extra tail rendered past a MIDI file's last event so note releases and reverb ring out. */
const MIDI_TAIL_SEC = 2.0;

interface Voice {
  source: AudioBufferSourceNode;
  loop: boolean;
}

export interface WebAudioOptions {
  /** URL of the General MIDI SoundFont (.sf2) used to synthesize `.mid` sounds (defaults to `"./soundfont/gm-subset.sf2"`). */
  soundfontUrl?: string;
  /** URL of the DirectSound flanger AudioWorklet module (defaults to `"./audio-fx/flanger-worklet.js"`). */
  flangerWorkletUrl?: string;
}

const soundfontCache = new Map<string, Promise<SoundFont>>();

function loadSoundFont(url: string): Promise<SoundFont> {
  let pending = soundfontCache.get(url);
  if (!pending) {
    pending = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then((buf) => parseSoundFont(new Uint8Array(buf)))
      .catch((error) => {
        soundfontCache.delete(url);
        throw error;
      });
    soundfontCache.set(url, pending);
  }
  return pending;
}

/**
 * Plays the pack's sounds with Web Audio. Normal sounds overlap freely, even with themselves;
 * background music is exclusive. `.mid` sounds are synthesized through the vendored General MIDI
 * SoundFont, and DirectSound effect flags are applied per sound as Web Audio node chains.
 */
export class WebAudio implements AudioPort {
  readonly context: AudioContext;
  private readonly master: GainNode;
  private readonly buffers: (AudioBuffer | null)[] = [];
  private readonly midiLoopEnds: (number | undefined)[] = [];
  private readonly gains: (GainNode | null)[] = [];
  private readonly fxChains: EffectChain[] = [];
  private readonly voices: Voice[][] = [];
  private readonly warned = new Set<number>();
  private readonly pendingPlay = new Set<number>();
  private defer: ((fn: () => void) => boolean) | null = null;
  private readonly detach: () => void;

  private constructor(private readonly sounds: (PackSound | null)[]) {
    this.context = new AudioContext({ latencyHint: "interactive" });
    this.master = this.context.createGain();
    this.master.connect(this.context.destination);

    sounds.forEach((_, i) => {
      this.voices[i] = [];
      this.buffers[i] = null;
      this.midiLoopEnds[i] = undefined;
      this.gains[i] = null;
    });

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
  }

  private initEffects(workletReady: boolean): void {
    const ctx = this.context;
    const fxCtx: FxAudioContext = workletReady
      ? {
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
          createWorkletNode: (name, opts) => new AudioWorkletNode(ctx, name, opts),
        }
      : ctx;

    let reverbImpulse: AudioBuffer | undefined;
    this.sounds.forEach((s, i) => {
      if (!s) return void (this.gains[i] = null);
      const gain = ctx.createGain();
      gain.gain.value = s.volume;
      const pan = ctx.createStereoPanner();
      pan.pan.value = s.pan;
      const effects = s.effects & 31;
      if (effects !== 0) {
        if ((effects & SE_REVERB) && !reverbImpulse) {
          reverbImpulse = createReverbImpulse(fxCtx);
        }
        const chain = buildEffectChain(fxCtx, effects, reverbImpulse);
        if (chain) {
          gain.connect(chain.input as AudioNode);
          chain.output.connect(pan);
          pan.connect(this.master);
          this.fxChains.push(chain);
        } else {
          gain.connect(pan).connect(this.master);
        }
      } else {
        gain.connect(pan).connect(this.master);
      }
      this.gains[i] = gain;
    });
  }

  /** Fetches and decodes every sound of a pack found under `baseUrl`. */
  static async load(sounds: (PackSound | null)[], baseUrl: string, options?: WebAudioOptions): Promise<WebAudio> {
    const audio = new WebAudio(sounds);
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

    const hasMidi = sounds.some((s) => s?.file && /\.midi?$/i.test(s.file));
    const sfPromise = hasMidi
      ? loadSoundFont(options?.soundfontUrl ?? "./soundfont/gm-subset.sf2").catch((error) => {
          console.warn("MIDI SoundFont could not be loaded:", error);
          return null;
        })
      : Promise.resolve(null);

    await Promise.all(
      sounds.map(async (s, i) => {
        if (!s?.file) return;
        const url = `${baseUrl}sounds/${encodeURIComponent(s.file)}`;
        if (/\.midi?$/i.test(s.file)) {
          try {
            const [sf, response] = await Promise.all([sfPromise, fetch(url)]);
            if (!sf) return;
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const parsed = parseMidi(new Uint8Array(await response.arrayBuffer()));
            const pcm = renderMidiToPcm(parsed, sf, audio.context.sampleRate, MIDI_TAIL_SEC);
            const buffer = audio.context.createBuffer(2, pcm.left.length, pcm.sampleRate);
            buffer.getChannelData(0).set(pcm.left);
            buffer.getChannelData(1).set(pcm.right);
            audio.buffers[i] = buffer;
            audio.midiLoopEnds[i] = parsed.duration;
          } catch (error) {
            console.warn(`MIDI sound ${s.name} (${s.file}) could not be loaded:`, error);
            audio.warned.add(i);
          }
          return;
        }
        if (!/\.(wav|mp3|ogg)$/i.test(s.file)) return;
        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          audio.buffers[i] = await audio.context.decodeAudioData(await response.arrayBuffer());
        } catch (error) {
          console.warn(`Sound ${s.name} (${s.file}) could not be loaded:`, error);
          audio.warned.add(i);
        }
      }),
    );
    return audio;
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
    const buffer = this.buffers[sound];
    if (!def) return;
    if (def.kind === KIND_BACKGROUND) {
      this.sounds.forEach((s, i) => s?.kind === KIND_BACKGROUND && this.stopNow(i));
    } else if (loop) {
      // Looping a sound that already loops restarts it instead of stacking a second copy.
      this.stopNow(sound);
    }
    if (!buffer) {
      if (!this.warned.has(sound)) {
        this.warned.add(sound);
        console.warn(`Sound ${def.name} (${def.file ?? "no data"}) is in a format this port cannot play yet`);
      }
      return;
    }
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    // Loop MIDI seamlessly at its exact musical duration while allowing one-shot plays
    // to ring through their full release + reverb tail.
    const midiLoopEnd = this.midiLoopEnds[sound];
    if (loop && midiLoopEnd !== undefined && midiLoopEnd > 0 && midiLoopEnd < buffer.duration) {
      source.loopStart = 0;
      source.loopEnd = midiLoopEnd;
    }
    source.connect(this.gains[sound]!);
    const voice: Voice = { source, loop };
    const voices = this.voices[sound]!;
    voices.push(voice);
    source.onended = () => {
      const at = voices.indexOf(voice);
      if (at >= 0) voices.splice(at, 1);
    };
    source.start();
  }

  stop(sound: number): void {
    if (this.defer?.(() => this.stopNow(sound))) {
      this.pendingPlay.delete(sound);
      return;
    }
    this.stopNow(sound);
  }

  private stopNow(sound: number): void {
    const voices = this.voices[sound];
    if (!voices) return;
    for (const v of voices.splice(0)) {
      v.source.onended = null;
      v.source.stop();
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
    return (this.voices[sound]?.length ?? 0) > 0 || this.pendingPlay.has(sound);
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
    this.defer = null;
    this.pendingPlay.clear();
    this.stopAllNow();
    for (const chain of this.fxChains) chain.dispose();
    this.fxChains.length = 0;
    this.detach();
    void this.context.close();
  }
}
