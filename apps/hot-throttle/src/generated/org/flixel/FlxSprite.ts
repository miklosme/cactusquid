// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxSprite.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { BitmapData, ColorTransform, Matrix, Point, Rectangle, as3BindIfFn, as3CoerceString, as3Int, as3String, as3Uint } from "@cactusquid/flixel";
import { FlxAnim } from "./data/FlxAnim.ts";
import { FlxG } from "./FlxG.ts";
import { FlxObject } from "./FlxObject.ts";
import { FlxPoint } from "./FlxPoint.ts";
import { FlxU } from "./FlxU.ts";

export class FlxSprite extends FlxObject {
  public static LEFT: any = 0;
  public static RIGHT: any = 1;
  public static UP: any = 2;
  public static DOWN: any = 3;
  public yHeight: any = 0;
  protected _mtx: any = null;
  protected _caf: any = 0;
  public finished: any = false;
  protected _animations: any = null;
  protected _ct: any = null;
  public offset: any = null;
  protected _callback: any = null;
  protected _curAnim: any = null;
  protected _framePixels: any = null;
  protected _flipped: any = 0;
  public scale: any = null;
  protected _pixels: any = null;
  protected _bakedRotation: any = NaN;
  public blend: any = null;
  public frameWidth: any = 0;
  protected _flashRect2: any = null;
  protected _alpha: any = NaN;
  protected _flashPointZero: any = null;
  protected _curFrame: any = 0;
  protected _color: any = 0;
  public frameHeight: any = 0;
  protected _flashRect: any = null;
  protected _frameTimer: any = NaN;
  protected _facing: any = 0;
  public antialiasing: any = false;
  static override toString(): string { return "[class FlxSprite]"; }
  constructor(param1: any = 0, param2: any = 0, param3: any = null) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    super();
    this.x = Number(param1);
    this.y = Number(param2);
    this._flashRect = new (Rectangle as any)();
    this._flashRect2 = new (Rectangle as any)();
    this._flashPointZero = new (Point as any)();
    this.origin = new (FlxPoint as any)();
    if (param3 == null) {
      this.createGraphic(8, 8);
    } else {
      this.loadGraphic(param3);
    }
    this.offset = new (FlxPoint as any)();
    this.scale = new (FlxPoint as any)(1, 1);
    this._alpha = 1;
    this._color = 16777215;
    this.blend = null;
    this.antialiasing = false;
    this.finished = false;
    this._facing = as3Uint(FlxSprite.RIGHT);
    this._animations = new (Array as any)();
    this._flipped = 0;
    this._curAnim = null;
    this._curFrame = 0;
    this._caf = 0;
    this._frameTimer = 0;
    this._mtx = new (Matrix as any)();
    this._callback = null;
  }
  protected renderSprite(): any {
    this.getScreenXY(this._point);
    this._flashPoint.x = this._point.x;
    this._flashPoint.y = this._point.y;
    if ((this.angle == 0 || this._bakedRotation > 0) && this.scale.x == 1 && this.scale.y == 1 && this.blend == null) {
      FlxG.buffer.copyPixels(this._framePixels, this._flashRect, this._flashPoint, null, null, true);
      return;
    }
    this._mtx.identity();
    this._mtx.translate(-this.origin.x, -this.origin.y);
    this._mtx.scale(this.scale.x, this.scale.y);
    if (this.angle != 0) {
      this._mtx.rotate(Math.PI * 2 * (this.angle / 360));
    }
    this._mtx.translate(this._point.x + this.origin.x, this._point.y + this.origin.y);
    FlxG.buffer.draw(this._framePixels, this._mtx, null, this.blend, null, this.antialiasing);
  }
  public fill(param1: any): any {
    param1 = as3Uint(param1);
    this._pixels.fillRect(this._flashRect2, param1);
    this.calcFrame();
  }
  public addAnimation(param1: any, param2: any, param3: any = 0, param4: any = true, param5: any = 0): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    param5 = as3Int(param5);
    this._animations.push(new (FlxAnim as any)(param1, param2, param3, param4, param5));
    return as3Int(this._animations.length - 1);
  }
  public override overlapsPoint(param1: any, param2: any, param3: any = false): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    this.getScreenXY(this._point);
    if (param3) {
      return Boolean(this._framePixels.hitTest(new (Point as any)(0, 0), 255, new (Point as any)(param1 - this._point.x, param2 - this._point.y)));
    }
    if (param1 <= this._point.x || param1 >= this._point.x + this.frameWidth || param2 <= this._point.y || param2 >= this._point.y + this.frameHeight) {
      return false;
    }
    return true;
  }
  public override render(): any {
    this.renderSprite();
  }
  protected calcFrame(): any {
    var _loc1_: any = as3Uint(this._caf * this.frameWidth);
    var _loc2_: any = 0;
    var _loc3_: any = as3Uint(this._flipped ? this._flipped : as3Uint(this._pixels.width));
    if (_loc1_ >= _loc3_) {
      _loc2_ = as3Uint(as3Uint(_loc1_ / _loc3_) * this.frameHeight);
      _loc1_ %= _loc3_;
    }
    if (Boolean(this._flipped) && this._facing == FlxSprite.LEFT) {
      _loc1_ = as3Uint((this._flipped << 1) - _loc1_ - this.frameWidth);
    }
    this._flashRect.x = _loc1_;
    this._flashRect.y = _loc2_;
    this._framePixels.copyPixels(this._pixels, this._flashRect, this._flashPointZero);
    this._flashRect.x = this._flashRect.y = 0;
    if (this._ct != null) {
      this._framePixels.colorTransform(this._flashRect, this._ct);
    }
    if (this._callback != null) {
      this._callback(this._curAnim.name, this._curFrame, this._caf);
    }
  }
  public unsafeBind(param1: any): any {
    this._pixels = this._framePixels = param1;
  }
  public loadGraphic(param1: any, param2: any = false, param3: any = false, param4: any = 0, param5: any = 0, param6: any = false): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    param4 = as3Uint(param4);
    param5 = as3Uint(param5);
    if (typeof param6 !== "boolean") param6 = Boolean(param6);
    this._bakedRotation = 0;
    this._pixels = FlxG.addBitmap(param1, param3, param6);
    if (param3) {
      this._flipped = as3Uint(this._pixels.width >> 1);
    } else {
      this._flipped = 0;
    }
    if (param4 == 0) {
      if (param2) {
        param4 = as3Uint(as3Uint(this._pixels.height));
      } else if (this._flipped > 0) {
        param4 = as3Uint(this._pixels.width / 2);
      } else {
        param4 = as3Uint(as3Uint(this._pixels.width));
      }
    }
    this.width = Number(this.frameWidth = as3Uint(param4));
    if (param5 == 0) {
      if (param2) {
        param5 = as3Uint(this.width);
      } else {
        param5 = as3Uint(as3Uint(this._pixels.height));
      }
    }
    this.height = Number(this.frameHeight = as3Uint(param5));
    this.resetHelpers();
    return this;
  }
  public setAnimationFramerate(param1: any, param2: any): any {
    param1 = as3Uint(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (param1 < this._animations.length) {
      this._animations[param1].delay = 1 / param2;
      return;
    }
  }
  public get pixels(): any {
    return this._pixels;
  }
  public set facing(param1: any) {
    param1 = as3Uint(param1);
    var _loc2_: any = this._facing != param1;
    this._facing = as3Uint(param1);
    if (_loc2_) {
      this.calcFrame();
    }
  }
  protected resetHelpers(): any {
    this._flashRect.x = 0;
    this._flashRect.y = 0;
    this._flashRect.width = this.frameWidth;
    this._flashRect.height = this.frameHeight;
    this._flashRect2.x = 0;
    this._flashRect2.y = 0;
    this._flashRect2.width = this._pixels.width;
    this._flashRect2.height = this._pixels.height;
    if (this._framePixels == null || this._framePixels.width != this.width || this._framePixels.height != this.height) {
      this._framePixels = new (BitmapData as any)(this.width, this.height);
    }
    this.origin.x = Number(this.frameWidth / 2);
    this.origin.y = Number(this.frameHeight / 2);
    this._framePixels.copyPixels(this._pixels, this._flashRect, this._flashPointZero);
    this.refreshHulls();
  }
  public override getScreenXY(param1: any = null): any {
    if (param1 == null) {
      param1 = new (FlxPoint as any)();
    }
    param1.x = Number(FlxU.floor(this.x + FlxU.roundingError) + FlxU.floor(FlxG.scroll.x * this.scrollFactor.x) - this.offset.x);
    param1.y = Number(FlxU.floor(this.y + FlxU.roundingError) + FlxU.floor(FlxG.scroll.y * this.scrollFactor.y) - this.offset.y);
    return param1;
  }
  public set alpha(param1: any) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (param1 > 1) {
      param1 = 1;
    }
    if (param1 < 0) {
      param1 = 0;
    }
    if (param1 == this._alpha) {
      return;
    }
    this._alpha = Number(param1);
    if (this._alpha != 1 || this._color != 16777215) {
      this._ct = new (ColorTransform as any)(Number(this._color >> 16) / 255, Number(this._color >> 8 & 0xFF) / 255, Number(this._color & 0xFF) / 255, this._alpha);
    } else {
      this._ct = null;
    }
    this.calcFrame();
  }
  protected updateAnimation(): any {
    var _loc1_: any = 0;
    if (this._bakedRotation) {
      _loc1_ = as3Uint(this._caf);
      this._caf = as3Uint(this.angle % 360 / this._bakedRotation);
      if (_loc1_ != this._caf) {
        this.calcFrame();
      }
      return;
    }
    if (this._curAnim != null && this._curAnim.delay > 0 && (as3BindIfFn(this._curAnim, "looped") || !this.finished)) {
      this._frameTimer += FlxG.elapsed;
      if (this._frameTimer > this._curAnim.delay) {
        this._frameTimer -= this._curAnim.delay;
        if (this._curFrame == this._curAnim.frames.length - 1) {
          if (as3BindIfFn(this._curAnim, "looped")) {
            this._curFrame = 0;
          }
          this.finished = true;
        } else {
          ++this._curFrame;
        }
        this._caf = as3Uint(this._curAnim.frames[this._curFrame]);
        this.calcFrame();
      }
    }
  }
  public draw(param1: any, param2: any = 0, param3: any = 0): any {
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    var _loc4_: any = param1._framePixels;
    if ((param1.angle == 0 || param1._bakedRotation > 0) && param1.scale.x == 1 && param1.scale.y == 1 && param1.blend == null) {
      this._flashPoint.x = param2;
      this._flashPoint.y = param3;
      this._flashRect2.width = _loc4_.width;
      this._flashRect2.height = _loc4_.height;
      this._pixels.copyPixels(_loc4_, this._flashRect2, this._flashPoint, null, null, true);
      this._flashRect2.width = this._pixels.width;
      this._flashRect2.height = this._pixels.height;
      this.calcFrame();
      return;
    }
    this._mtx.identity();
    this._mtx.translate(-param1.origin.x, -param1.origin.y);
    this._mtx.scale(param1.scale.x, param1.scale.y);
    if (param1.angle != 0) {
      this._mtx.rotate(Math.PI * 2 * (param1.angle / 360));
    }
    this._mtx.translate(param2 + param1.origin.x, param3 + param1.origin.y);
    this._pixels.draw(_loc4_, this._mtx, null, param1.blend, null, param1.antialiasing);
    this.calcFrame();
  }
  public loadRotatedGraphic(param1: any, param2: any = 16, param3: any = -1, param4: any = false, param5: any = false): any {
    param2 = as3Uint(param2);
    param3 = as3Int(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    if (typeof param5 !== "boolean") param5 = Boolean(param5);
    var _loc12_: any = 0;
    var _loc13_: any = 0;
    var _loc14_: any = 0;
    var _loc15_: any = 0;
    var _loc16_: any = 0;
    var _loc17_: any = 0;
    var _loc6_: any = 4;
    var _loc7_: any = new (FlxSprite as any)().loadGraphic(param1, param3 >= 0);
    if (param3 >= 0) {
      _loc7_.frame = as3Uint(param3);
    }
    _loc7_.antialiasing = Boolean(param4);
    var _loc8_: any = as3Uint(_loc7_.width);
    if (_loc7_.height > _loc8_) {
      _loc8_ = as3Uint(_loc7_.height);
    }
    if (param5) {
      _loc8_ = as3Uint(_loc8_ * (1.5));
    }
    var _loc9_: any = as3Uint(Math.ceil(param2 / _loc6_));
    this.width = Number(_loc8_ * _loc9_);
    this.height = Number(_loc8_ * _loc6_);
    var _loc10_: any = as3CoerceString(as3String(param1) + ":" + param3 + ":" + this.width + "x" + this.height);
    var _loc11_: any = Boolean(Boolean(FlxG.checkBitmapCache(_loc10_)));
    this.createGraphic(this.width, this.height, 0, true, _loc10_);
    this._bakedRotation = Number(360 / param2);
    if (!_loc11_) {
      _loc14_ = as3Uint(_loc7_.width / 2);
      _loc15_ = as3Uint(_loc7_.height / 2);
      _loc16_ = as3Uint(_loc8_ / 2);
      _loc17_ = as3Uint(_loc8_ / 2);
      _loc12_ = 0;
      while (_loc12_ < _loc6_) {
        _loc13_ = 0;
        while (_loc13_ < _loc9_) {
          this.draw(_loc7_, _loc16_ + _loc8_ * _loc13_ - _loc14_, _loc17_ - _loc15_);
          _loc7_.angle += this._bakedRotation;
          _loc13_++;
        }
        _loc17_ = as3Uint(_loc17_ + (_loc8_));
        _loc12_++;
      }
    }
    this.frameWidth = as3Uint(this.frameHeight = as3Uint(this.width = Number(this.height = Number(_loc8_))));
    this.resetHelpers();
    return this;
  }
  public set color(param1: any) {
    param1 = as3Uint(param1);
    param1 &= 16777215;
    if (this._color == param1) {
      return;
    }
    this._color = as3Uint(param1);
    if (this._alpha != 1 || this._color != 16777215) {
      this._ct = new (ColorTransform as any)(Number(this._color >> 16) / 255, Number(this._color >> 8 & 0xFF) / 255, Number(this._color & 0xFF) / 255, this._alpha);
    } else {
      this._ct = null;
    }
    this.calcFrame();
  }
  public override update(): any {
    this.yHeight = Number(this.y + this.height);
    this.updateMotion();
    this.updateAnimation();
    this.updateFlickering();
  }
  public onEmit(): any {
  }
  public createGraphic(param1: any, param2: any, param3: any = 4294967295, param4: any = false, param5: any = null): any {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    if (param5 !== null && typeof param5 !== "string") param5 = as3CoerceString(param5);
    this._bakedRotation = 0;
    this._pixels = FlxG.createBitmap(param1, param2, param3, param4, param5);
    this.width = Number(this.frameWidth = as3Uint(this._pixels.width));
    this.height = Number(this.frameHeight = as3Uint(this._pixels.height));
    this.resetHelpers();
    return this;
  }
  public play(param1: any, param2: any = false): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    if (!param2 && this._curAnim != null && param1 == this._curAnim.name) {
      return;
    }
    this._curFrame = 0;
    this._caf = 0;
    this._frameTimer = 0;
    var _loc3_: any = as3Uint(this._animations.length);
    var _loc4_: any = 0;
    while (_loc4_ < _loc3_) {
      if (this._animations[_loc4_].name == param1) {
        this._curAnim = this._animations[_loc4_];
        if (this._curAnim.delay <= 0) {
          this.finished = true;
        } else {
          this.finished = false;
        }
        this._caf = as3Uint(this._curAnim.frames[this._curFrame]);
        this.calcFrame();
        return;
      }
      _loc4_++;
    }
  }
  public addAnimationCallback(param1: any): any {
    this._callback = param1;
  }
  public set pixels(param1: any) {
    this._pixels = param1;
    this.width = Number(this.frameWidth = as3Uint(this._pixels.width));
    this.height = Number(this.frameHeight = as3Uint(this._pixels.height));
    this.resetHelpers();
  }
  public get alpha(): any {
    return Number(this._alpha);
  }
  public get facing(): any {
    return as3Uint(this._facing);
  }
  public get color(): any {
    return as3Uint(this._color);
  }
  public set frame(param1: any) {
    param1 = as3Uint(param1);
    this._curAnim = null;
    this._caf = as3Uint(param1);
    this.calcFrame();
  }
  public get frame(): any {
    return as3Uint(this._caf);
  }
  public randomFrame(): any {
    this._curAnim = null;
    this._caf = as3Uint(as3Int(FlxU.random() * (this._pixels.width / this.frameWidth)));
    this.calcFrame();
  }
}
