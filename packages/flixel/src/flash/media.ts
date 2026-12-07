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
    return this._transform;
  }

  set soundTransform(st: SoundTransform) {
    this._transform = st;
    this._handle.setTransform(st.volume, st.pan);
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

  load(_req: any): void {
    // External URL sound loading not used by embedded game audio.
  }

  play(startTime = 0, loops = 0, sndTransform: SoundTransform | null = null): SoundChannel {
    const st = sndTransform ?? new SoundTransform(1, 0);
    const handle = getPlatform().audio.play(this._assetId, st.volume, st.pan, loops, startTime);
    return new SoundChannel(handle, st);
  }
}
