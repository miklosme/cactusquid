/**
 * Channel-based sample playback port for MMF2.
 * Channels are 1-based (1..32) as in MMF2 events; volumes are 0..100;
 * `loops` is 0 for infinite looping, 1 for once, or N for N repetitions.
 */
export interface MmfAudioPort {
  playChannelSample(handle: number, channel: number, loops: number): void;
  setChannelVolume(channel: number, volume: number): void;
  stopAll(): void;
  saveState?(): unknown;
  loadState?(state: unknown): void;
}

/**
 * Maps an MMF2 channel volume (`0..100`) to a linear Web Audio gain (`0..1`), matching
 * MMF2's `stdrt.exe` + `mmfs2.dll` DirectSound attenuation chain:
 * `SetChannelVolume` (`mmfs2.dll` ordinal 809, `0x10009f50`) clamps `channelVol` to `0..100`,
 * scales by `mainVol` (initialized to `100` at `0x10005c5c`) via `floor(mainVol * channelVol / 10)`
 * (`0..1000`), and passes `v = 10 * channelVol` to `0x1003d1c0` -> `0x1003b520`, which computes
 * `dsb = trunc(log10(v * 0.001) * (10000 / 3))` hundredths of a dB (`-10000` at `v <= 0`, `0` at
 * `v >= 1000`) for `IDirectSoundBuffer::SetVolume`, giving linear gain `10 ** (dsb / 2000)`.
 */
export function mmfVolumeToGain(volume: number): number {
  const v = Math.max(0, Math.min(100, Math.trunc(volume)));
  if (v <= 0) return 0;
  if (v >= 100) return 1;
  const dsb = Math.trunc(Math.log10(v / 100) * (10000 / 3));
  if (dsb <= -10000) return 0;
  return 10 ** (dsb / 2000);
}

export const silentMmfAudio: MmfAudioPort = {
  playChannelSample() {},
  setChannelVolume() {},
  stopAll() {},
};

export type AudioCall =
  | { kind: "play"; handle: number; channel: number; loops: number }
  | { kind: "volume"; channel: number; volume: number }
  | { kind: "stopAll" };

export interface ChannelState {
  handle: number | null;
  loops: number;
  volume: number;
}

/** Headless audio port that records calls and tracks channel state for tests. */
export class RecordingAudioPort implements MmfAudioPort {
  readonly calls: AudioCall[] = [];
  readonly channels = new Map<number, ChannelState>();

  private channelState(channel: number): ChannelState {
    let ch = this.channels.get(channel);
    if (!ch) {
      ch = { handle: null, loops: 0, volume: 100 };
      this.channels.set(channel, ch);
    }
    return ch;
  }

  playChannelSample(handle: number, channel: number, loops: number): void {
    this.calls.push({ kind: "play", handle, channel, loops });
    const ch = this.channelState(channel);
    ch.handle = handle;
    ch.loops = loops;
  }

  setChannelVolume(channel: number, volume: number): void {
    const clamped = Math.max(0, Math.min(100, Math.trunc(volume)));
    this.calls.push({ kind: "volume", channel, volume: clamped });
    this.channelState(channel).volume = clamped;
  }

  stopAll(): void {
    this.calls.push({ kind: "stopAll" });
    for (const ch of this.channels.values()) {
      ch.handle = null;
      ch.loops = 0;
    }
  }

  saveState(): { calls: AudioCall[]; channels: [number, ChannelState][] } {
    return {
      calls: this.calls.map((c) => ({ ...c })),
      channels: [...this.channels.entries()].map(([ch, s]) => [ch, { ...s }]),
    };
  }

  loadState(state: unknown): void {
    const snap = state as { calls: AudioCall[]; channels: [number, ChannelState][] } | undefined;
    if (!snap) return;
    this.calls.length = 0;
    for (const c of snap.calls) {
      this.calls.push({ ...c });
    }
    this.channels.clear();
    for (const [ch, s] of snap.channels) {
      this.channels.set(ch, { ...s });
    }
  }
}
