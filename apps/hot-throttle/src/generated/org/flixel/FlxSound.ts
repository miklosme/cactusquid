// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxSound.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Event, Sound, SoundTransform, URLRequest, as3Bind, as3CoerceString, as3Global, as3Int } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";
import { FlxObject } from "./FlxObject.ts";
import { FlxPoint } from "./FlxPoint.ts";

export class FlxSound extends FlxObject {
  protected _position: any = NaN;
  protected _fadeOutTotal: any = NaN;
  protected _fadeOutTimer: any = NaN;
  protected _sound: any = null;
  protected _pauseOnFadeOut: any = false;
  protected _volumeAdjust: any = NaN;
  public playing: any = false;
  protected _radius: any = NaN;
  protected _volume: any = NaN;
  protected _point2: any = null;
  protected _channel: any = null;
  protected _fadeInTimer: any = NaN;
  protected _fadeInTotal: any = NaN;
  protected _pan: any = false;
  protected _looped: any = false;
  protected _transform: any = null;
  protected _init: any = false;
  public survive: any = false;
  protected _core: any = null;
  static override toString(): string { return "[class FlxSound]"; }
  constructor() {
    super();
    this._point2 = new (FlxPoint as any)();
    this._transform = new (SoundTransform as any)();
    this.init();
    this.fixed = true;
  }
  public loadStream(param1: any, param2: any = false): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    this.stop();
    this.init();
    this._sound = new (Sound as any)(new (URLRequest as any)(param1));
    this._looped = Boolean(param2);
    this.updateTransform();
    this.active = true;
    return this;
  }
  public stop(): any {
    this._position = 0;
    if (this._channel != null) {
      this._channel.stop();
      this.stopped();
    }
  }
  public loadEmbedded(param1: any, param2: any = false): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    this.stop();
    this.init();
    this._sound = new (param1 as any)();
    this._looped = Boolean(param2);
    this.updateTransform();
    this.active = true;
    return this;
  }
  public get volume(): any {
    return Number(this._volume);
  }
  public updateTransform(): any {
    this._transform.volume = FlxG.getMuteValue() * FlxG.volume * this._volume * this._volumeAdjust;
    if (this._channel != null) {
      this._channel.soundTransform = this._transform;
    }
  }
  public fadeOut(param1: any, param2: any = false): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    this._pauseOnFadeOut = Boolean(param2);
    this._fadeInTimer = 0;
    this._fadeOutTimer = Number(param1);
    this._fadeOutTotal = Number(this._fadeOutTimer);
  }
  public set volume(param1: any) {
    if (typeof param1 !== "number") param1 = Number(param1);
    this._volume = Number(param1);
    if (this._volume < 0) {
      this._volume = 0;
    } else if (this._volume > 1) {
      this._volume = 1;
    }
    this.updateTransform();
  }
  public play(param1: any = 76, param2: any = 9999): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (this._position < 0) {
      return;
    }
    if (this._looped) {
      if (this._position == 0) {
        if (this._channel == null) {
          this._channel = this._sound.play(param1, param2, this._transform);
        }
        if (this._channel == null) {
          this.active = false;
        } else {
          as3Global.position = param1;
        }
      } else {
        this._channel = this._sound.play(this._position, 0, this._transform);
        if (this._channel == null) {
          this.active = false;
        } else {
          this._channel.addEventListener(Event.SOUND_COMPLETE, as3Bind(this, "looped"));
        }
      }
    } else if (this._position == 0) {
      if (this._channel == null) {
        this._channel = this._sound.play(0, 0, this._transform);
        if (this._channel == null) {
          this.active = false;
        } else {
          this._channel.addEventListener(Event.SOUND_COMPLETE, as3Bind(this, "stopped"));
        }
      }
    } else {
      this._channel = this._sound.play(this._position, 0, this._transform);
      if (this._channel == null) {
        this.active = false;
      }
    }
    this.playing = this._channel != null;
    this._position = 0;
  }
  protected init(): any {
    this._transform.pan = 0;
    this._sound = null;
    this._position = 0;
    this._volume = 1;
    this._volumeAdjust = 1;
    this._looped = false;
    this._core = null;
    this._radius = 0;
    this._pan = false;
    this._fadeOutTimer = 0;
    this._fadeOutTotal = 0;
    this._pauseOnFadeOut = false;
    this._fadeInTimer = 0;
    this._fadeInTotal = 0;
    this.active = false;
    this.visible = false;
    this.solid = false;
    this.playing = false;
  }
  protected looped(param1: any = null): any {
    if (this._channel == null) {
      return;
    }
    this._channel.removeEventListener(Event.SOUND_COMPLETE, as3Bind(this, "looped"));
    this._channel = null;
    this.play();
  }
  protected updateSound(): any {
    var _loc3_: any = null;
    var _loc4_: any = null;
    var _loc5_: any = Number(NaN);
    var _loc6_: any = Number(NaN);
    var _loc7_: any = Number(NaN);
    if (this._position != 0) {
      return;
    }
    var _loc1_: any = 1;
    var _loc2_: any = 1;
    if (this._core != null) {
      _loc3_ = new (FlxPoint as any)();
      _loc4_ = new (FlxPoint as any)();
      this._core.getScreenXY(_loc3_);
      this.getScreenXY(_loc4_);
      _loc5_ = Number(_loc3_.x - _loc4_.x);
      _loc6_ = Number(_loc3_.y - _loc4_.y);
      _loc1_ = Number((this._radius - Math.sqrt(_loc5_ * _loc5_ + _loc6_ * _loc6_)) / this._radius);
      if (_loc1_ < 0) {
        _loc1_ = 0;
      }
      if (_loc1_ > 1) {
        _loc1_ = 1;
      }
      if (this._pan) {
        _loc7_ = Number(-_loc5_ / this._radius);
        if (_loc7_ < -1) {
          _loc7_ = -1;
        } else if (_loc7_ > 1) {
          _loc7_ = 1;
        }
        this._transform.pan = _loc7_;
      }
    }
    if (this._fadeOutTimer > 0) {
      this._fadeOutTimer -= FlxG.elapsed;
      if (this._fadeOutTimer <= 0) {
        if (this._pauseOnFadeOut) {
          this.pause();
        } else {
          this.stop();
        }
      }
      _loc2_ = Number(this._fadeOutTimer / this._fadeOutTotal);
      if (_loc2_ < 0) {
        _loc2_ = 0;
      }
    } else if (this._fadeInTimer > 0) {
      this._fadeInTimer -= FlxG.elapsed;
      _loc2_ = Number(this._fadeInTimer / this._fadeOutTotal);
      if (_loc2_ < 0) {
        _loc2_ = 0;
      }
      _loc2_ = Number(1 - _loc2_);
    }
    this._volumeAdjust = Number(_loc1_ * _loc2_);
    this.updateTransform();
  }
  public fadeIn(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    this._fadeOutTimer = 0;
    this._fadeInTimer = Number(param1);
    this._fadeInTotal = Number(this._fadeInTimer);
    this.play();
  }
  public override update(): any {
    super.update();
    this.updateSound();
  }
  protected stopped(param1: any = null): any {
    if (!this._looped) {
      this._channel.removeEventListener(Event.SOUND_COMPLETE, as3Bind(this, "stopped"));
    } else {
      this._channel.removeEventListener(Event.SOUND_COMPLETE, as3Bind(this, "looped"));
    }
    this._channel = null;
    this.active = false;
    this.playing = false;
  }
  public pause(): any {
    if (this._channel == null) {
      this._position = -1;
      return;
    }
    this._position = Number(this._channel.position);
    this._channel.stop();
    if (this._looped) {
      while (this._position >= this._sound.length) {
        this._position -= this._sound.length;
      }
    }
    this._channel = null;
    this.playing = false;
  }
  public override destroy(): any {
    if (this.active) {
      this.stop();
    }
  }
  public proximity(param1: any, param2: any, param3: any, param4: any, param5: any = true): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (typeof param5 !== "boolean") param5 = Boolean(param5);
    this.x = Number(param1);
    this.y = Number(param2);
    this._core = param3;
    this._radius = Number(param4);
    this._pan = Boolean(param5);
    return this;
  }
}
