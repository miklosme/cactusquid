// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxGame.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AntiAliasType, Bitmap, BitmapData, ColorTransform, Event, GridFitType, KeyboardEvent, Mouse, MouseEvent, Point, Rectangle, Sprite, StageAlign, StageScaleMode, TextField, TextFormat, as3As, as3Bind, as3BindIfFn, as3CoerceString, as3Int, as3Uint, getClassByName, getTimer } from "@cactusquid/flixel";
import { FlxGame_ImgPoweredBy, FlxGame_SndBeep, FlxGame_SndFlixel } from "../../embeds.ts";
import { FlxConsole } from "./data/FlxConsole.ts";
import { FlxG } from "./FlxG.ts";

export class FlxGame extends Sprite {
  public _bmpFront: any = null;
  protected SndFlixel: any = FlxGame_SndFlixel;
  public _state: any = null;
  protected SndBeep: any = FlxGame_SndBeep;
  public _console: any = null;
  public _logoFade: any = null;
  public _created: any = false;
  public _zoom: any = 0;
  public _gameXOffset: any = 0;
  public _elapsed: any = NaN;
  public _flipped: any = false;
  public _total: any = 0;
  public _soundTrayBars: any = null;
  public useDefaultHotKeys: any = false;
  protected junk: any = "FlxGame_junk";
  public _bmpBack: any = null;
  public _iState: any = null;
  public showLogo: any = false;
  public _paused: any = false;
  public _gameYOffset: any = 0;
  public _buffer: any = null;
  public MAX_ELAPSED: any = 0.0333;
  public _logoTimer: any = NaN;
  public _fc: any = 0;
  public _f: any = null;
  public _fSound: any = null;
  public _logoComplete: any = false;
  public _poweredBy: any = null;
  public _soundTray: any = null;
  public _frame: any = null;
  public _r: any = null;
  public pause: any = null;
  protected ImgPoweredBy: any = FlxGame_ImgPoweredBy;
  public _soundTrayTimer: any = NaN;
  static override toString(): string { return "[class FlxGame]"; }
  constructor(param1: any, param2: any, param3: any, param4: any = 2) {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    param4 = as3Uint(param4);
    super();
    this._zoom = as3Uint(param4);
    (getClassByName("FlxState") as any).bgColor = 4294967295;
    FlxG.setGameData(this, param1, param2, param4);
    this._elapsed = 0;
    this._total = 0;
    this.pause = new ((getClassByName("FlxPause") as any) as any)();
    this._state = null;
    this._iState = param3;
    this.useDefaultHotKeys = true;
    this.showLogo = false;
    this._f = null;
    this._fc = 4294967295;
    this._fSound = this.SndFlixel;
    this._frame = null;
    this._gameXOffset = 0;
    this._gameYOffset = 0;
    this._paused = false;
    this._created = false;
    this._logoComplete = false;
    this.addEventListener(Event.ENTER_FRAME, as3Bind(this, "onEnterFrame"));
  }
  public pauseGame(): any {
    if (this.x != 0 || this.y != 0) {
      this.x = 0;
      this.y = 0;
    }
    if (!this._flipped) {
      this._bmpBack.bitmapData.copyPixels(this._bmpFront.bitmapData, this._r, new (Point as any)(0, 0));
    } else {
      this._bmpFront.bitmapData.copyPixels(this._bmpBack.bitmapData, this._r, new (Point as any)(0, 0));
    }
    Mouse.show();
    this._paused = true;
    this.stage.frameRate = 10;
  }
  public unpauseGame(): any {
    FlxG.resetInput();
    this._paused = false;
    this.stage.frameRate = 60;
  }
  protected onFocus(param1: any = null): any {
    if (as3BindIfFn(FlxG, "pause")) {
      FlxG.pause = false;
    }
  }
  protected onKeyUp(param1: any): any {
    if (param1.keyCode == 77) {
      FlxG.mute = !FlxG.mute;
      return;
    }
    if (param1.keyCode == 80) {
      FlxG.pause = !as3BindIfFn(FlxG, "pause");
      return;
    }
    FlxG.keys.handleKeyUp(param1);
  }
  public switchState(param1: any): any {
    FlxG.panel.hide();
    FlxG.unfollow();
    FlxG.resetInput();
    FlxG.destroySounds();
    FlxG.flash.stop();
    FlxG.fade.stop();
    FlxG.quake.stop();
    this._buffer.x = 0;
    this._buffer.y = 0;
    this._buffer.addChild(param1);
    if (this._state != null) {
      this._state.destroy();
      this._buffer.swapChildren(param1, this._state);
      this._buffer.removeChild(this._state);
    }
    this._state = param1;
    this._state.create();
  }
  protected onEnterFrame(param1: any): any {
    var _loc2_: any = 0;
    var _loc3_: any = null;
    var _loc5_: any = null;
    var _loc6_: any = 0;
    var _loc7_: any = 0;
    var _loc8_: any = 0;
    var _loc9_: any = 0;
    var _loc10_: any = null;
    var _loc11_: any = null;
    var _loc12_: any = null;
    var _loc13_: any = null;
    var _loc14_: any = 0;
    var _loc15_: any = 0;
    var _loc16_: any = null;
    var _loc4_: any = as3Uint(as3Uint(getTimer()));
    this._elapsed = Number((_loc4_ - this._total) / 1000);
    if (this._logoComplete) {
      this._console.lastElapsed = this._elapsed;
    }
    this._total = as3Uint(_loc4_);
    FlxG.elapsed = Number(this._elapsed);
    if (FlxG.elapsed > this.MAX_ELAPSED) {
      FlxG.elapsed = Number(this.MAX_ELAPSED);
    }
    FlxG.elapsed *= FlxG.timeScale;
    if (this._soundTray != null) {
      if (this._soundTrayTimer > 0) {
        this._soundTrayTimer -= this._elapsed;
      } else if (this._soundTray.y > -this._soundTray.height) {
        this._soundTray.y -= this._elapsed * FlxG.height * 2;
        if (this._soundTray.y <= -this._soundTray.height) {
          this._soundTray.visible = false;
          _loc3_ = new ((getClassByName("FlxSave") as any) as any)();
          if (_loc3_.bind("flixel")) {
            if (_loc3_.data.sound == null) {
              _loc3_.data.sound = new (Object as any)();
            }
            _loc3_.data.mute = FlxG.mute;
            _loc3_.data.volume = FlxG.volume;
            _loc3_.forceSave();
          }
        }
      }
    }
    if (this._logoComplete) {
      FlxG.panel.update();
      this._console.update();
      FlxG.updateInput();
      FlxG.updateSounds();
      if (this._paused) {
        this.pause.update();
        if (this._flipped) {
          FlxG.buffer.copyPixels(this._bmpFront.bitmapData, this._r, new (Point as any)(0, 0));
        } else {
          FlxG.buffer.copyPixels(this._bmpBack.bitmapData, this._r, new (Point as any)(0, 0));
        }
        this.pause.render();
      } else {
        if (this._flipped) {
          FlxG.buffer = this._bmpFront.bitmapData;
        } else {
          FlxG.buffer = this._bmpBack.bitmapData;
        }
        (getClassByName("FlxState") as any).screen.unsafeBind(FlxG.buffer);
        this._state.preProcess();
        FlxG.doFollow();
        this._state.update();
        if (FlxG.flash.exists) {
          FlxG.flash.update();
        }
        if (FlxG.fade.exists) {
          FlxG.fade.update();
        }
        FlxG.quake.update();
        this._buffer.x = FlxG.quake.x;
        this._buffer.y = FlxG.quake.y;
        this._state.render();
        if (FlxG.flash.exists) {
          FlxG.flash.render();
        }
        if (FlxG.fade.exists) {
          FlxG.fade.render();
        }
        if (FlxG.panel.visible) {
          FlxG.panel.render();
        }
        if (FlxG.mouse.cursor != null && Boolean(FlxG.mouse.cursor.visible)) {
          FlxG.mouse.cursor.render();
        }
        this._state.postProcess();
        this._bmpBack.visible = !(this._bmpFront.visible = this._flipped);
        this._flipped = !this._flipped;
      }
    } else if (this._created) {
      if (!this.showLogo) {
        this._logoComplete = true;
        this.switchState(new (this._iState as any)());
      } else {
        if (this._f == null) {
          this._f = new (Array as any)();
          _loc6_ = 1;
          if (FlxG.height > 200) {
            _loc6_ = 2;
          }
          _loc7_ = as3Uint(32 * _loc6_);
          _loc8_ = as3Int(FlxG.height * this._zoom / 2 - _loc7_ * 2);
          _loc9_ = as3Int(FlxG.width * this._zoom / 2 - _loc7_);
          this._f.push(as3As(this.addChild(new ((getClassByName("FlxLogoPixel") as any) as any)(_loc9_ + _loc7_, _loc8_, _loc7_, 0, this._fc)), (getClassByName("FlxLogoPixel") as any)));
          this._f.push(as3As(this.addChild(new ((getClassByName("FlxLogoPixel") as any) as any)(_loc9_, _loc8_ + _loc7_, _loc7_, 1, this._fc)), (getClassByName("FlxLogoPixel") as any)));
          this._f.push(as3As(this.addChild(new ((getClassByName("FlxLogoPixel") as any) as any)(_loc9_, _loc8_ + _loc7_ * 2, _loc7_, 2, this._fc)), (getClassByName("FlxLogoPixel") as any)));
          this._f.push(as3As(this.addChild(new ((getClassByName("FlxLogoPixel") as any) as any)(_loc9_ + _loc7_, _loc8_ + _loc7_ * 2, _loc7_, 3, this._fc)), (getClassByName("FlxLogoPixel") as any)));
          this._f.push(as3As(this.addChild(new ((getClassByName("FlxLogoPixel") as any) as any)(_loc9_, _loc8_ + _loc7_ * 3, _loc7_, 4, this._fc)), (getClassByName("FlxLogoPixel") as any)));
          this._poweredBy = new (this.ImgPoweredBy as any)();
          this._poweredBy.scaleX = _loc6_;
          this._poweredBy.scaleY = _loc6_;
          this._poweredBy.x = FlxG.width * this._zoom / 2 - this._poweredBy.width / 2;
          this._poweredBy.y = _loc8_ + _loc7_ * 4 + 16;
          _loc10_ = new (ColorTransform as any)();
          _loc10_.color = this._fc;
          this._poweredBy.bitmapData.colorTransform(new (Rectangle as any)(0, 0, this._poweredBy.width, this._poweredBy.height), _loc10_);
          this.addChild(this._poweredBy);
          this._logoFade = as3As(this.addChild(new (Bitmap as any)(new (BitmapData as any)(FlxG.width * this._zoom, FlxG.height * this._zoom, true, 4278190080))), Bitmap);
          this._logoFade.x = this._gameXOffset * this._zoom;
          this._logoFade.y = this._gameYOffset * this._zoom;
          if (this._fSound != null) {
            FlxG.play(this._fSound, 0.35);
          }
        }
        this._logoTimer += this._elapsed;
        _loc2_ = 0;
        while (_loc2_ < this._f.length) {
          this._f[_loc2_].update();
          _loc2_++;
        }
        if (this._logoFade.alpha > 0) {
          this._logoFade.alpha -= this._elapsed * 0.5;
        }
        if (this._logoTimer > 2) {
          this.removeChild(this._poweredBy);
          _loc2_ = 0;
          while (_loc2_ < this._f.length) {
            this.removeChild(this._f[_loc2_]);
            _loc2_++;
          }
          this._f.length = 0;
          this.removeChild(this._logoFade);
          this.switchState(new (this._iState as any)());
          this._logoComplete = true;
        }
      }
    } else if (this.root != null) {
      this.stage.scaleMode = StageScaleMode.SHOW_ALL;
      this.stage.align = StageAlign.LEFT;
      this.stage.frameRate = 60;
      this._buffer = new (Sprite as any)();
      this._buffer.scaleX = this._zoom;
      this._buffer.scaleY = this._zoom;
      this.addChild(this._buffer);
      this._bmpBack = new (Bitmap as any)(new (BitmapData as any)(FlxG.width, FlxG.height, true, (getClassByName("FlxState") as any).bgColor));
      this._bmpBack.x = this._gameXOffset;
      this._bmpBack.y = this._gameYOffset;
      this._buffer.addChild(this._bmpBack);
      this._bmpFront = new (Bitmap as any)(new (BitmapData as any)(this._bmpBack.width, this._bmpBack.height, true, 4278190080));
      this._bmpFront.x = this._bmpBack.x;
      this._bmpFront.y = this._bmpBack.y;
      this._buffer.addChild(this._bmpFront);
      this._flipped = false;
      this._r = new (Rectangle as any)(0, 0, this._bmpFront.width, this._bmpFront.height);
      this._console = new (FlxConsole as any)(this._gameXOffset, this._gameYOffset, this._zoom);
      this.addChild(this._console);
      _loc11_ = as3CoerceString(FlxG.LIBRARY_NAME + " v" + FlxG.LIBRARY_MAJOR_VERSION + "." + FlxG.LIBRARY_MINOR_VERSION);
      if (FlxG.debug) {
        _loc11_ += " [debug]";
      } else {
        _loc11_ += " [release]";
      }
      _loc12_ = "";
      _loc2_ = 0;
      while (_loc2_ < _loc11_.length + 32) {
        _loc12_ += "-";
        _loc2_++;
      }
      FlxG.log(_loc11_);
      FlxG.log(_loc12_);
      this.stage.addEventListener(KeyboardEvent.KEY_DOWN, as3BindIfFn(FlxG.keys, "handleKeyDown"));
      this.stage.addEventListener(KeyboardEvent.KEY_UP, as3Bind(this, "onKeyUp"));
      this.stage.addEventListener(MouseEvent.MOUSE_DOWN, as3BindIfFn(FlxG.mouse, "handleMouseDown"));
      this.stage.addEventListener(MouseEvent.MOUSE_UP, as3BindIfFn(FlxG.mouse, "handleMouseUp"));
      this.stage.addEventListener(MouseEvent.MOUSE_OUT, as3BindIfFn(FlxG.mouse, "handleMouseOut"));
      this.stage.addEventListener(MouseEvent.MOUSE_MOVE, as3BindIfFn(FlxG.mouse, "handleMouseOver"));
      this.stage.addEventListener(Event.DEACTIVATE, as3Bind(this, "onFocusLost"));
      this.stage.addEventListener(Event.ACTIVATE, as3Bind(this, "onFocus"));
      this._soundTray = new (Sprite as any)();
      this._soundTray.visible = false;
      this._soundTray.scaleX = 2;
      this._soundTray.scaleY = 2;
      _loc5_ = new (Bitmap as any)(new (BitmapData as any)(80, 30, true, 2130706432));
      this._soundTray.x = (this._gameXOffset + FlxG.width / 2) * this._zoom - _loc5_.width / 2 * this._soundTray.scaleX;
      this._soundTray.addChild(_loc5_);
      _loc13_ = new (TextField as any)();
      _loc13_.width = _loc5_.width;
      _loc13_.height = _loc5_.height;
      _loc13_.multiline = true;
      _loc13_.wordWrap = true;
      _loc13_.selectable = false;
      _loc13_.embedFonts = true;
      _loc13_.antiAliasType = AntiAliasType.NORMAL;
      _loc13_.gridFitType = GridFitType.PIXEL;
      _loc13_.defaultTextFormat = new (TextFormat as any)("system", 8, 16777215, null, null, null, null, null, "center");
      this._soundTray.addChild(_loc13_);
      _loc13_.text = "VOLUME";
      _loc13_.y = 16;
      _loc14_ = 10;
      _loc15_ = 14;
      this._soundTrayBars = new (Array as any)();
      _loc2_ = 0;
      while (_loc2_ < 10) {
        _loc5_ = new (Bitmap as any)(new (BitmapData as any)(4, _loc2_ + 1, false, 16777215));
        _loc5_.x = _loc14_;
        _loc5_.y = _loc15_;
        this._soundTrayBars.push(this._soundTray.addChild(_loc5_));
        _loc14_ = as3Uint(_loc14_ + (6));
        _loc15_--;
        _loc2_++;
      }
      this.addChild(this._soundTray);
      if (this._frame != null) {
        _loc16_ = new (this._frame as any)();
        _loc16_.scaleX = this._zoom;
        _loc16_.scaleY = this._zoom;
        this.addChild(_loc16_);
      }
      _loc3_ = new ((getClassByName("FlxSave") as any) as any)();
      if (_loc3_.bind("flixel") && _loc3_.data.sound != null) {
        if (_loc3_.data.volume != null) {
          FlxG.volume = Number(_loc3_.data.volume);
        }
        if (_loc3_.data.mute != null) {
          FlxG.mute = Boolean(_loc3_.data.mute);
        }
      }
      this._created = true;
      this._logoTimer = 0;
    }
  }
  protected setLogoFX(param1: any, param2: any = null): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    this._fc = as3Uint(param1);
    if (param2 != null) {
      this._fSound = param2;
    }
    return this;
  }
  public showSoundTray(param1: any = false): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    if (!param1) {
      FlxG.play(this.SndBeep);
    }
    this._soundTrayTimer = 1;
    this._soundTray.y = this._gameYOffset * this._zoom;
    this._soundTray.visible = true;
    var _loc2_: any = as3Uint(Math.round(FlxG.volume * 10));
    if (FlxG.mute) {
      _loc2_ = 0;
    }
    var _loc3_: any = 0;
    while (_loc3_ < this._soundTrayBars.length) {
      if (_loc3_ < _loc2_) {
        this._soundTrayBars[_loc3_].alpha = 1;
      } else {
        this._soundTrayBars[_loc3_].alpha = 0.5;
      }
      _loc3_++;
    }
  }
  protected addFrame(param1: any, param2: any, param3: any): any {
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    this._frame = param1;
    this._gameXOffset = as3Int(param2);
    this._gameYOffset = as3Int(param3);
    return this;
  }
  protected onFocusLost(param1: any = null): any {
    if (this._logoComplete) {
      FlxG.pause = true;
    }
  }
}
