// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxText.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { BitmapData, TextField, TextFormat, as3As, as3CoerceString, as3Int, as3String, as3Uint } from "@cactusquid/flixel";
import { FlxSprite } from "./FlxSprite.ts";

export class FlxText extends FlxSprite {
  protected _tf: any = null;
  protected _regen: any = false;
  protected _shadow: any = 0;
  static override toString(): string { return "[class FlxText]"; }
  constructor(param1: any, param2: any, param3: any, param4: any = null) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    param3 = as3Uint(param3);
    if (param4 !== null && typeof param4 !== "string") param4 = as3CoerceString(param4);
    if (param4 == null) {
      param4 = "";
    }
    super(param1, param2);
    this._tf = new (TextField as any)();
    this._tf.width = param3;
    this._tf.height = 1;
    this._tf.embedFonts = true;
    this._tf.selectable = false;
    this._tf.sharpness = 100;
    this._tf.multiline = true;
    this._tf.wordWrap = true;
    this._tf.defaultTextFormat = new (TextFormat as any)("system", 8, 16777215);
    this._tf.text = param4;
    this.createGraphic(param3, 1);
    this._regen = true;
    this._shadow = 0;
    this.solid = false;
    this.calcFrame();
  }
  public get shadow(): any {
    return as3Uint(this._shadow);
  }
  public get size(): any {
    return Number(as3As(this._tf.defaultTextFormat.size, Number));
  }
  public override get color(): any {
    return as3Uint(as3As(this._tf.defaultTextFormat.color, "uint"));
  }
  public override set color(param1: any) {
    param1 = as3Uint(param1);
    var _loc2_: any = this.dtfCopy();
    _loc2_.color = param1;
    this._tf.defaultTextFormat = _loc2_;
    this._tf.setTextFormat(_loc2_);
    this._regen = true;
    this.calcFrame();
  }
  public set shadow(param1: any) {
    param1 = as3Uint(param1);
    this._shadow = as3Uint(param1);
    this.calcFrame();
  }
  public setCommaFormattedNumbers(param1: any): any {
    param1 = as3Int(param1);
    var _loc2_: any = as3CoerceString(as3String(param1));
    var _loc3_: any = "";
    var _loc4_: any = 0;
    var _loc5_: any = as3Int(_loc2_.length - 1);
    while (_loc5_ >= 0) {
      _loc4_++;
      _loc3_ = as3CoerceString(_loc2_.substr(_loc5_, 1) + _loc3_);
      if (_loc4_ == 3 && _loc5_ != 0) {
        _loc3_ = as3CoerceString("," + _loc3_);
        _loc4_ = 0;
      }
      _loc5_--;
    }
    this.text = as3CoerceString(_loc3_);
  }
  public set size(param1: any) {
    if (typeof param1 !== "number") param1 = Number(param1);
    var _loc2_: any = this.dtfCopy();
    _loc2_.size = param1;
    this._tf.defaultTextFormat = _loc2_;
    this._tf.setTextFormat(_loc2_);
    this._regen = true;
    this.calcFrame();
  }
  public get alignment(): any {
    return as3CoerceString(this._tf.defaultTextFormat.align);
  }
  protected dtfCopy(): any {
    var _loc1_: any = this._tf.defaultTextFormat;
    return new (TextFormat as any)(_loc1_.font, _loc1_.size, _loc1_.color, _loc1_.bold, _loc1_.italic, _loc1_.underline, _loc1_.url, _loc1_.target, _loc1_.align);
  }
  public get text(): any {
    return as3CoerceString(this._tf.text);
  }
  public get font(): any {
    return as3CoerceString(this._tf.defaultTextFormat.font);
  }
  public set alignment(param1: any) {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var _loc2_: any = this.dtfCopy();
    _loc2_.align = param1;
    this._tf.defaultTextFormat = _loc2_;
    this._tf.setTextFormat(_loc2_);
    this.calcFrame();
  }
  public set font(param1: any) {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var _loc2_: any = this.dtfCopy();
    _loc2_.font = param1;
    this._tf.defaultTextFormat = _loc2_;
    this._tf.setTextFormat(_loc2_);
    this._regen = true;
    this.calcFrame();
  }
  protected override calcFrame(): any {
    var _loc3_: any = 0;
    var _loc4_: any = 0;
    if (this._tf == null || this._tf.text == null || this._tf.text.length <= 0) {
      this._framePixels.fillRect(this._flashRect, 0);
      return;
    }
    if (this._regen) {
      _loc3_ = as3Uint(as3Uint(this._tf.numLines));
      this.height = 0;
      _loc4_ = 0;
      while (_loc4_ < _loc3_) {
        this.height += this._tf.getLineMetrics(_loc4_).height;
        _loc4_++;
      }
      this.height += 4;
      this._framePixels = new (BitmapData as any)(this.width, this.height, true, 0);
      this.frameHeight = as3Uint(this.height);
      this._tf.height = this.height * 1.2;
      this._flashRect.x = 0;
      this._flashRect.y = 0;
      this._flashRect.width = this.width;
      this._flashRect.height = this.height;
      this._regen = false;
    } else {
      this._framePixels.fillRect(this._flashRect, 0);
    }
    var _loc1_: any = this._tf.defaultTextFormat;
    var _loc2_: any = _loc1_;
    this._mtx.identity();
    if (_loc1_.align == "center" && this._tf.numLines == 1) {
      _loc2_ = new (TextFormat as any)(_loc1_.font, _loc1_.size, _loc1_.color, null, null, null, null, null, "left");
      this._tf.setTextFormat(_loc2_);
      this._mtx.translate(Math.floor((this.width - this._tf.getLineMetrics(0).width) / 2), 0);
    }
    if (this._shadow > 0) {
      this._tf.setTextFormat(new (TextFormat as any)(_loc2_.font, _loc2_.size, this._shadow, null, null, null, null, null, _loc2_.align));
      this._mtx.translate(1, 1);
      this._framePixels.draw(this._tf, this._mtx, this._ct);
      this._mtx.translate(-2, -2);
      this._framePixels.draw(this._tf, this._mtx, this._ct);
      this._mtx.translate(1, 1);
      this._mtx.translate(1, -1);
      this._framePixels.draw(this._tf, this._mtx, this._ct);
      this._mtx.translate(-2, 2);
      this._framePixels.draw(this._tf, this._mtx, this._ct);
      this._mtx.translate(1, -1);
      this._tf.setTextFormat(new (TextFormat as any)(_loc2_.font, _loc2_.size, _loc2_.color, null, null, null, null, null, _loc2_.align));
    }
    this._framePixels.draw(this._tf, this._mtx, this._ct);
    this._tf.setTextFormat(new (TextFormat as any)(_loc1_.font, _loc1_.size, _loc1_.color, null, null, null, null, null, _loc1_.align));
    if (this.solid) {
      this.refreshHulls();
    }
  }
  public setFormat(param1: any = null, param2: any = 8, param3: any = 16777215, param4: any = null, param5: any = 0): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    param3 = as3Uint(param3);
    if (param4 !== null && typeof param4 !== "string") param4 = as3CoerceString(param4);
    param5 = as3Uint(param5);
    if (param1 == null) {
      param1 = "";
    }
    var _loc6_: any = this.dtfCopy();
    _loc6_.font = param1;
    _loc6_.size = param2;
    _loc6_.color = param3;
    _loc6_.align = param4;
    this._tf.defaultTextFormat = _loc6_;
    this._tf.setTextFormat(_loc6_);
    this._shadow = as3Uint(param5);
    this._regen = true;
    this.calcFrame();
    return this;
  }
  public set text(param1: any) {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    this._tf.text = param1;
    this._regen = true;
    this.calcFrame();
  }
}
