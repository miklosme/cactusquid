/**
 * Channel-based sample playback port for MMF2.
 * Channels are 1-based (1..32) as in MMF2 events; volumes are 0..100;
 * `loops` is 0 for infinite looping, 1 for once, or N for N repetitions.
 */
export interface MmfAudioPort {
  playChannelSample(handle: number, channel: number, loops: number): void;
  setChannelVolume(channel: number, volume: number): void;
  stopAll(): void;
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
}
