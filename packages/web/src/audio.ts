import type { AudioPort, PackSound } from "@cactusquid/runner";

/** Sound kind 1 in Game Maker: background music, of which only one plays at a time. */
const KIND_BACKGROUND = 1;

interface Voice {
  source: AudioBufferSourceNode;
  loop: boolean;
}

/**
 * Plays the pack's sounds with Web Audio. Normal sounds overlap freely, even with themselves;
 * background music is exclusive. Formats the browser cannot decode (MIDI) stay silent and are
 * reported once, so the game still runs.
 */
export class WebAudio implements AudioPort {
  private readonly context: AudioContext;
  private readonly master: GainNode;
  private readonly buffers: (AudioBuffer | null)[] = [];
  private readonly gains: (GainNode | null)[] = [];
  private readonly voices: Voice[][] = [];
  private readonly warned = new Set<number>();
  private readonly pendingPlay = new Set<number>();
  private defer: ((fn: () => void) => boolean) | null = null;
  private readonly detach: () => void;

  private constructor(private readonly sounds: (PackSound | null)[]) {
    this.context = new AudioContext({ latencyHint: "interactive" });
    this.master = this.context.createGain();
    this.master.connect(this.context.destination);
    sounds.forEach((s, i) => {
      this.voices[i] = [];
      this.buffers[i] = null;
      if (!s) return void (this.gains[i] = null);
      const gain = this.context.createGain();
      gain.gain.value = s.volume;
      const pan = this.context.createStereoPanner();
      pan.pan.value = s.pan;
      gain.connect(pan).connect(this.master);
      this.gains[i] = gain;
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

  /** Fetches and decodes every sound of a pack found under `baseUrl`. */
  static async load(sounds: (PackSound | null)[], baseUrl: string): Promise<WebAudio> {
    const audio = new WebAudio(sounds);
    await Promise.all(
      sounds.map(async (s, i) => {
        if (!s?.file || !/\.(wav|mp3|ogg)$/i.test(s.file)) return;
        try {
          const response = await fetch(`${baseUrl}sounds/${encodeURIComponent(s.file)}`);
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
    this.detach();
    void this.context.close();
  }
}
