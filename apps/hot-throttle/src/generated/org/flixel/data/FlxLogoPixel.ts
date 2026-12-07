// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxLogoPixel.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Bitmap, BitmapData, Sprite, as3Int, as3Uint } from "@cactusquid/flixel";

export class FlxLogoPixel extends Sprite {
  private _curLayer: any = 0;
  private _layers: any = null;
  static override toString(): string { return "[class FlxLogoPixel]"; }
  constructor(param1: any, param2: any, param3: any, param4: any, param5: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Uint(param3);
    param4 = as3Uint(param4);
    param5 = as3Uint(param5);
    super();
    this.x = Number(param1);
    this.y = Number(param2);
    this._layers = new (Array as any)();
    var _loc6_: any = new (Array as any)(4294901760, 4278255360, 4278190335, 4294967040, 4278255615);
    this._layers.push(this.addChild(new (Bitmap as any)(new (BitmapData as any)(param3, param3, true, param5))));
    var _loc7_: any = 0;
    while (_loc7_ < _loc6_.length) {
      this._layers.push(this.addChild(new (Bitmap as any)(new (BitmapData as any)(param3, param3, true, _loc6_[param4]))));
      if (++param4 >= _loc6_.length) {
        param4 = 0;
      }
      _loc7_++;
    }
    this._curLayer = as3Uint(this._layers.length - 1);
  }
  public update(): any {
    if (this._curLayer == 0) {
      return;
    }
    if (this._layers[this._curLayer].alpha >= 0.1) {
      this._layers[this._curLayer].alpha -= 0.1;
    } else {
      this._layers[this._curLayer].alpha = 0;
      --this._curLayer;
    }
  }
}
