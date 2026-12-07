// Minimal faithful implementation of `flash.media.*`.

import { getPlatform, type AudioChannelHandle } from "../ports.ts";
import { Event, EventDispatcher } from "./events.ts";

export class SoundTransform {
  constructor(public volume = 1, public pan = 0) {}
}

export class SoundChannel extends EventDispatcher {
  private _handle: AudioChannelHandle;
  private _transform: SoundTransform;

  constructor(handle: AudioChannelHandle, transform: SoundTransform) {
    super();
    this._handle = handle;
    this._transform = transform;
    this._handle.onComplete = () => {
      this.dispatchEvent(new Event(Event.SOUND_COMPLETE));
    };
  }

  get position(): number {
    return this._handle.positionMs;
  }

  get soundTransform(): SoundTransform {
    return new SoundTransform(this._transform.volume, this._transform.pan);
  }

  set soundTransform(st: SoundTransform) {
    const copy = new SoundTransform(st.volume, st.pan);
    this._transform = copy;
    this._handle.setTransform(copy.volume, copy.pan);
  }

  stop(): void {
    this._handle.stop();
  }
}

export class Sound extends EventDispatcher {
  protected readonly _assetId: string;

  constructor(assetId = "") {
    super();
    this._assetId = assetId;
  }

  /** Length of the sound in milliseconds, matching Flash `flash.media.Sound.length`. */
  get length(): number {
    return getPlatform().audio.getLengthMs(this._assetId);
  }

  load(_req: any): void {
    // External URL sound loading not used by embedded game audio.
  }

  play(startTime = 0, loops = 0, sndTransform: SoundTransform | null = null): SoundChannel | null {
    const start = Number.isFinite(startTime) ? Math.max(0, startTime) : 0;
    const loopCount = Number.isFinite(loops) ? Math.trunc(loops) : 0;
    const st = sndTransform ? new SoundTransform(sndTransform.volume, sndTransform.pan) : new SoundTransform(1, 0);
    const handle = getPlatform().audio.play(this._assetId, st.volume, st.pan, loopCount, start);
    if (!handle) return null;
    return new SoundChannel(handle, st);
  }
}
