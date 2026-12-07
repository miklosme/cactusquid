// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxTileblock.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Rectangle, as3As, as3Int, as3Uint } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";
import { FlxObject } from "./FlxObject.ts";
import { FlxU } from "./FlxU.ts";

export class FlxTileblock extends FlxObject {
  protected _pixels: any = null;
  protected _flashRect: any = null;
  protected _rects: any = null;
  protected _tileSize: any = 0;
  static override toString(): string { return "[class FlxTileblock]"; }
  constructor(param1: any, param2: any, param3: any, param4: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Uint(param3);
    param4 = as3Uint(param4);
    super();
    this.x = Number(param1);
    this.y = Number(param2);
    this.width = Number(param3);
    this.height = Number(param4);
    this.fixed = true;
    this.refreshHulls();
  }
  public override render(): any {
    this.renderBlock();
  }
  public loadGraphic(param1: any, param2: any = 0): any {
    param2 = as3Uint(param2);
    var _loc3_: any = 0;
    var _loc4_: any = 0;
    if (param1 == null) {
      return;
    }
    this._pixels = FlxG.addBitmap(param1);
    this._rects = new (Array as any)();
    this._tileSize = as3Uint(this._pixels.height);
    _loc3_ = as3Uint(Math.ceil(this.width / this._tileSize));
    _loc4_ = as3Uint(Math.ceil(this.height / this._tileSize));
    this.width = Number(_loc3_ * this._tileSize);
    this.height = Number(_loc4_ * this._tileSize);
    var _loc5_: any = as3Uint(_loc3_ * _loc4_);
    var _loc6_: any = as3Uint(this._pixels.width / this._tileSize);
    var _loc7_: any = 0;
    while (_loc7_ < _loc5_) {
      if (FlxU.random() * (_loc6_ + param2) > param2) {
        this._rects.push(new (Rectangle as any)(this._tileSize * Math.floor(FlxU.random() * _loc6_), 0, this._tileSize, this._tileSize));
      } else {
        this._rects.push(null);
      }
      _loc7_++;
    }
  }
  protected renderBlock(): any {
    this.getScreenXY(this._point);
    var _loc1_: any = as3Int(this._point.x);
    var _loc2_: any = as3Uint(this._rects.length);
    this._flashPoint.x = this._point.x;
    this._flashPoint.y = this._point.y;
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      this._flashRect = as3As(this._rects[_loc3_], Rectangle);
      if (this._rect != null) {
        FlxG.buffer.copyPixels(this._pixels, this._flashRect, this._flashPoint, null, null, true);
      }
      this._flashPoint.x += this._tileSize;
      if (this._flashPoint.x >= _loc1_ + this.width) {
        this._flashPoint.x = _loc1_;
        this._flashPoint.y += this._tileSize;
      }
      _loc3_++;
    }
  }
}
