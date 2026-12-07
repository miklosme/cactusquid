// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxG.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { BitmapData, Matrix, Point, as3As, as3CoerceString, as3Int, as3Is, as3String, as3Uint, getClassByName } from "@cactusquid/flixel";

export class FlxG {
  public static panel: any = null;
  protected static _mute: any = false;
  public static kong: any = null;
  public static scores: any = null;
  public static music: any = null;
  public static height: any = 0;
  protected static _volume: any = NaN;
  public static buffer: any = null;
  public static sounds: any = null;
  public static debug: any = false;
  public static levels: any = null;
  public static fade: any = null;
  public static timeScale: any = NaN;
  protected static _cache: any = null;
  public static level: any = 0;
  public static elapsed: any = NaN;
  public static score: any = 0;
  public static save: any = 0;
  public static saves: any = null;
  protected static _scrollTarget: any = null;
  public static followTarget: any = null;
  public static mouse: any = null;
  public static followLead: any = null;
  public static followLerp: any = NaN;
  public static width: any = 0;
  protected static _game: any = null;
  public static scroll: any = null;
  public static quake: any = null;
  public static followMin: any = null;
  public static flash: any = null;
  public static followMax: any = null;
  public static keys: any = null;
  protected static _pause: any = false;
  public static worldSpeed: any = 0;
  public static worldYSpeed: any = 0;
  public static LIBRARY_NAME: any = "flixel";
  public static LIBRARY_MAJOR_VERSION: any = 2;
  public static LIBRARY_MINOR_VERSION: any = 11;
  static toString(): string { return "[class FlxG]"; }
  constructor() {
  }
  public static get stage(): any {
    if (FlxG._game._state != null && FlxG._game._state.parent != null) {
      return FlxG._game._state.parent.stage;
    }
    return null;
  }
  protected static changeSounds(): any {
    var _loc1_: any = null;
    if (FlxG.music != null && FlxG.music.active) {
      FlxG.music.updateTransform();
    }
    var _loc2_: any = as3Uint(FlxG.sounds.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      _loc1_ = as3As(FlxG.sounds[_loc3_], (getClassByName("FlxSound") as any));
      if (_loc1_ != null && _loc1_.active) {
        _loc1_.updateTransform();
      }
      _loc3_++;
    }
  }
  public static get mute(): any {
    return Boolean(FlxG._mute);
  }
  public static get volume(): any {
    return Number(FlxG._volume);
  }
  public static doFollow(): any {
    if (FlxG.followTarget != null) {
      FlxG._scrollTarget.x = (FlxG.width >> 1) - FlxG.followTarget.x - (FlxG.followTarget.width >> 1) + (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).offset.x;
      FlxG._scrollTarget.y = (FlxG.height >> 1) - FlxG.followTarget.y - (FlxG.followTarget.height >> 1) + (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).offset.y;
      if (FlxG.followLead != null && as3Is(FlxG.followTarget, (getClassByName("FlxSprite") as any))) {
        FlxG._scrollTarget.x -= (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).velocity.x * FlxG.followLead.x;
        FlxG._scrollTarget.y -= (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).velocity.y * FlxG.followLead.y;
      }
      FlxG.scroll.x += (FlxG._scrollTarget.x - FlxG.scroll.x) * FlxG.followLerp * FlxG.elapsed;
      FlxG.scroll.y += (FlxG._scrollTarget.y - FlxG.scroll.y) * FlxG.followLerp * FlxG.elapsed;
      if (FlxG.followMin != null) {
        if (FlxG.scroll.x > FlxG.followMin.x) {
          FlxG.scroll.x = FlxG.followMin.x;
        }
        if (FlxG.scroll.y > FlxG.followMin.y) {
          FlxG.scroll.y = FlxG.followMin.y;
        }
      }
      if (FlxG.followMax != null) {
        if (FlxG.scroll.x < FlxG.followMax.x) {
          FlxG.scroll.x = FlxG.followMax.x;
        }
        if (FlxG.scroll.y < FlxG.followMax.y) {
          FlxG.scroll.y = FlxG.followMax.y;
        }
      }
    }
  }
  public static getMuteValue(): any {
    if (FlxG._mute) {
      return 0;
    }
    return 1;
  }
  public static addBitmap(param1: any, param2: any = false, param3: any = false, param4: any = null): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    if (param4 !== null && typeof param4 !== "string") param4 = as3CoerceString(param4);
    var _loc8_: any = 0;
    var _loc9_: any = null;
    var _loc10_: any = null;
    var _loc11_: any = null;
    var _loc5_: any = false;
    var _loc6_: any = as3CoerceString(param4);
    if (_loc6_ == null) {
      _loc6_ = as3CoerceString(as3String(param1));
      if (param3 && FlxG._cache[_loc6_] != undefined && FlxG._cache[_loc6_] != null) {
        _loc8_ = 0;
        do {
          _loc9_ = as3CoerceString(_loc6_ + _loc8_++);
        } while (FlxG._cache[_loc9_] != undefined && FlxG._cache[_loc9_] != null);
        _loc6_ = as3CoerceString(_loc9_);
      }
    }
    if (!FlxG.checkBitmapCache(_loc6_)) {
      FlxG._cache[_loc6_] = new (param1 as any)().bitmapData;
      if (param2) {
        _loc5_ = true;
      }
    }
    var _loc7_: any = FlxG._cache[_loc6_];
    if (!_loc5_ && param2 && _loc7_.width == new (param1 as any)().bitmapData.width) {
      _loc5_ = true;
    }
    if (_loc5_) {
      _loc10_ = new (BitmapData as any)(_loc7_.width << 1, _loc7_.height, true, 0);
      _loc10_.draw(_loc7_);
      _loc11_ = new (Matrix as any)();
      _loc11_.scale(-1, 1);
      _loc11_.translate(_loc10_.width, 0);
      _loc10_.draw(_loc7_, _loc11_);
      _loc7_ = _loc10_;
    }
    return _loc7_;
  }
  public static set state(param1: any) {
    FlxG._game.switchState(param1);
  }
  public static set mute(param1: any) {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    FlxG._mute = Boolean(param1);
    FlxG.changeSounds();
  }
  public static play(param1: any, param2: any = 1, param3: any = false, param4: any = 79, param5: any = 9999): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    param4 = as3Int(param4);
    param5 = as3Int(param5);
    var _loc6_: any = as3Uint(FlxG.sounds.length);
    var _loc7_: any = 0;
    while (_loc7_ < _loc6_) {
      if (!(as3As(FlxG.sounds[_loc7_], (getClassByName("FlxSound") as any))).active) {
        break;
      }
      _loc7_++;
    }
    if (FlxG.sounds[_loc7_] == null) {
      FlxG.sounds[_loc7_] = new ((getClassByName("FlxSound") as any) as any)();
    }
    var _loc8_: any = FlxG.sounds[_loc7_];
    _loc8_.loadEmbedded(param1, param3);
    _loc8_.volume = Number(param2);
    _loc8_.play(param4, param5);
    return _loc8_;
  }
  public static set volume(param1: any) {
    if (typeof param1 !== "number") param1 = Number(param1);
    FlxG._volume = Number(param1);
    if (FlxG._volume < 0) {
      FlxG._volume = 0;
    } else if (FlxG._volume > 1) {
      FlxG._volume = 1;
    }
    FlxG.changeSounds();
  }
  public static setGameData(param1: any, param2: any, param3: any, param4: any): any {
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    param4 = as3Uint(param4);
    FlxG._game = param1;
    FlxG._cache = new (Object as any)();
    FlxG.width = as3Uint(param2);
    FlxG.height = as3Uint(param3);
    FlxG._mute = false;
    FlxG._volume = 0.5;
    FlxG.sounds = new (Array as any)();
    FlxG.mouse = new ((getClassByName("FlxMouse") as any) as any)();
    FlxG.keys = new ((getClassByName("FlxKeyboard") as any) as any)();
    FlxG.scroll = null;
    FlxG._scrollTarget = null;
    FlxG.unfollow();
    FlxG.levels = new (Array as any)();
    FlxG.scores = new (Array as any)();
    FlxG.level = 0;
    FlxG.score = 0;
    (getClassByName("FlxU") as any).seed = Number(NaN);
    FlxG.kong = null;
    FlxG.pause = false;
    FlxG.timeScale = 1;
    FlxG.panel = new ((getClassByName("FlxPanel") as any) as any)();
    FlxG.quake = new ((getClassByName("FlxQuake") as any) as any)(param4);
    FlxG.flash = new ((getClassByName("FlxFlash") as any) as any)();
    FlxG.fade = new ((getClassByName("FlxFade") as any) as any)();
    (getClassByName("FlxU") as any).setWorldBounds();
  }
  public static playMusic(param1: any, param2: any = 1): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (FlxG.music == null) {
      FlxG.music = new ((getClassByName("FlxSound") as any) as any)();
    } else if (FlxG.music.active) {
      FlxG.music.stop();
    }
    FlxG.music.loadEmbedded(param1, true);
    FlxG.music.volume = param2;
    FlxG.music.survive = true;
    FlxG.music.play();
  }
  public static createBitmap(param1: any, param2: any, param3: any, param4: any = false, param5: any = null): any {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    if (param5 !== null && typeof param5 !== "string") param5 = as3CoerceString(param5);
    var _loc7_: any = 0;
    var _loc8_: any = null;
    var _loc6_: any = as3CoerceString(param5);
    if (_loc6_ == null) {
      _loc6_ = as3CoerceString(param1 + "x" + param2 + ":" + param3);
      if (param4 && FlxG._cache[_loc6_] != undefined && FlxG._cache[_loc6_] != null) {
        _loc7_ = 0;
        do {
          _loc8_ = as3CoerceString(_loc6_ + _loc7_++);
        } while (FlxG._cache[_loc8_] != undefined && FlxG._cache[_loc8_] != null);
        _loc6_ = as3CoerceString(_loc8_);
      }
    }
    if (!FlxG.checkBitmapCache(_loc6_)) {
      FlxG._cache[_loc6_] = new (BitmapData as any)(param1, param2, true, param3);
    }
    return FlxG._cache[_loc6_];
  }
  public static log(param1: any): any {
    FlxG._game._console.log(param1 == null ? "ERROR: null object" : param1.toString());
  }
  public static getDistance(param1: any, param2: any, param3: any, param4: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    var _loc5_: any = Number(param3 - param1);
    var _loc6_: any = Number(param4 - param2);
    return Number(Math.sqrt(_loc5_ * _loc5_ + _loc6_ * _loc6_));
  }
  public static updateSounds(): any {
    var _loc1_: any = null;
    if (FlxG.music != null && FlxG.music.active) {
      FlxG.music.update();
    }
    var _loc2_: any = as3Uint(FlxG.sounds.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      _loc1_ = as3As(FlxG.sounds[_loc3_], (getClassByName("FlxSound") as any));
      if (_loc1_ != null && _loc1_.active) {
        _loc1_.update();
      }
      _loc3_++;
    }
  }
  public static checkBitmapCache(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    return Boolean(FlxG._cache[param1] != undefined && FlxG._cache[param1] != null);
  }
  public static updateInput(): any {
    FlxG.keys.update();
    FlxG.mouse.update(FlxG.state.mouseX, FlxG.state.mouseY, FlxG.scroll.x, FlxG.scroll.y);
  }
  public static unfollow(): any {
    FlxG.followTarget = null;
    FlxG.followLead = null;
    FlxG.followLerp = 1;
    FlxG.followMin = null;
    FlxG.followMax = null;
    if (FlxG.scroll == null) {
      FlxG.scroll = new (Point as any)();
    } else {
      FlxG.scroll.x = FlxG.scroll.y = 0;
    }
    if (FlxG._scrollTarget == null) {
      FlxG._scrollTarget = new (Point as any)();
    } else {
      FlxG._scrollTarget.x = FlxG._scrollTarget.y = 0;
    }
  }
  public static stream(param1: any, param2: any = 1, param3: any = false): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    var _loc4_: any = as3Uint(FlxG.sounds.length);
    var _loc5_: any = 0;
    while (_loc5_ < _loc4_) {
      if (!(as3As(FlxG.sounds[_loc5_], (getClassByName("FlxSound") as any))).active) {
        break;
      }
      _loc5_++;
    }
    if (FlxG.sounds[_loc5_] == null) {
      FlxG.sounds[_loc5_] = new ((getClassByName("FlxSound") as any) as any)();
    }
    var _loc6_: any = FlxG.sounds[_loc5_];
    _loc6_.loadStream(param1, param3);
    _loc6_.volume = Number(param2);
    _loc6_.play();
    return _loc6_;
  }
  public static get state(): any {
    return FlxG._game._state;
  }
  protected static playSounds(): any {
    var _loc1_: any = null;
    if (FlxG.music != null && FlxG.music.active) {
      FlxG.music.play();
    }
    var _loc2_: any = as3Uint(FlxG.sounds.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      _loc1_ = as3As(FlxG.sounds[_loc3_], (getClassByName("FlxSound") as any));
      if (_loc1_ != null && _loc1_.active) {
        _loc1_.play();
      }
      _loc3_++;
    }
  }
  public static followAdjust(param1: any = 0, param2: any = 0): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    FlxG.followLead = new (Point as any)(param1, param2);
  }
  public static follow(param1: any, param2: any = 1): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    FlxG.followTarget = param1;
    FlxG.followLerp = Number(param2);
    FlxG._scrollTarget.x = (FlxG.width >> 1) - FlxG.followTarget.x - (FlxG.followTarget.width >> 1) + (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).offset.x;
    FlxG._scrollTarget.y = (FlxG.height >> 1) - FlxG.followTarget.y - (FlxG.followTarget.height >> 1) + (as3As(FlxG.followTarget, (getClassByName("FlxSprite") as any))).offset.y;
    FlxG.scroll.x = FlxG._scrollTarget.x;
    FlxG.scroll.y = FlxG._scrollTarget.y;
    FlxG.doFollow();
  }
  public static clearLog(): any {
    FlxG._game._console.clear();
  }
  public static resetInput(): any {
    FlxG.keys.reset();
    FlxG.mouse.reset();
  }
  public static followBounds(param1: any = 0, param2: any = 0, param3: any = 0, param4: any = 0, param5: any = true): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    param4 = as3Int(param4);
    if (typeof param5 !== "boolean") param5 = Boolean(param5);
    FlxG.followMin = new (Point as any)(-param1, -param2);
    FlxG.followMax = new (Point as any)(-param3 + FlxG.width, -param4 + FlxG.height);
    if (FlxG.followMax.x > FlxG.followMin.x) {
      FlxG.followMax.x = FlxG.followMin.x;
    }
    if (FlxG.followMax.y > FlxG.followMin.y) {
      FlxG.followMax.y = FlxG.followMin.y;
    }
    if (param5) {
      (getClassByName("FlxU") as any).setWorldBounds(-param1, -param2, -param1 + param3, -param2 + param4);
    }
    FlxG.doFollow();
  }
  protected static pauseSounds(): any {
    var _loc1_: any = null;
    if (FlxG.music != null && FlxG.music.active) {
      FlxG.music.pause();
    }
    var _loc2_: any = as3Uint(FlxG.sounds.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      _loc1_ = as3As(FlxG.sounds[_loc3_], (getClassByName("FlxSound") as any));
      if (_loc1_ != null && _loc1_.active) {
        _loc1_.pause();
      }
      _loc3_++;
    }
  }
  public static destroySounds(param1: any = false): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    var _loc2_: any = null;
    if (FlxG.sounds == null) {
      return;
    }
    if (FlxG.music != null && (param1 || !FlxG.music.survive)) {
      FlxG.music.destroy();
    }
    var _loc3_: any = as3Uint(FlxG.sounds.length);
    var _loc4_: any = 0;
    while (_loc4_ < _loc3_) {
      _loc2_ = as3As(FlxG.sounds[_loc4_], (getClassByName("FlxSound") as any));
      if (_loc2_ != null && (param1 || !_loc2_.survive)) {
        _loc2_.destroy();
      }
      _loc4_++;
    }
  }
  public static set pause(param1: any) {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    var _loc2_: any = Boolean(FlxG._pause);
    FlxG._pause = Boolean(param1);
    if (FlxG._pause != _loc2_) {
      if (FlxG._pause) {
        FlxG._game.pauseGame();
        FlxG.pauseSounds();
      } else {
        FlxG._game.unpauseGame();
        FlxG.playSounds();
      }
    }
  }
  public static get pause(): any {
    return Boolean(FlxG._pause);
  }
}
