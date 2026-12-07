// Generated from decompiled/hot-throttle/scripts/ColorUtil.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { ColorTransform, as3Uint } from "@cactusquid/flixel";

export class ColorUtil {
  static toString(): string { return "[class ColorUtil]"; }
  constructor() {
  }
  public static sub(param1: any, param2: any): any {
    var _loc3_: any = ColorUtil.toRGB(param1);
    var _loc4_: any = ColorUtil.toRGB(param2);
    var _loc5_: any = as3Uint(Math.max(_loc3_[0] - _loc4_[0], 0));
    var _loc6_: any = as3Uint(Math.max(_loc3_[1] - _loc4_[1], 0));
    var _loc7_: any = as3Uint(Math.max(_loc3_[2] - _loc4_[2], 0));
    return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
  }
  public static min(param1: any, param2: any): any {
    var _loc3_: any = ColorUtil.toRGB(param1);
    var _loc4_: any = ColorUtil.toRGB(param2);
    var _loc5_: any = as3Uint(Math.min(_loc3_[0], _loc4_[0]));
    var _loc6_: any = as3Uint(Math.min(_loc3_[1], _loc4_[1]));
    var _loc7_: any = as3Uint(Math.min(_loc3_[2], _loc4_[2]));
    return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
  }
  public static max(param1: any, param2: any): any {
    var _loc3_: any = ColorUtil.toRGB(param1);
    var _loc4_: any = ColorUtil.toRGB(param2);
    var _loc5_: any = as3Uint(Math.max(_loc3_[0], _loc4_[0]));
    var _loc6_: any = as3Uint(Math.max(_loc3_[1], _loc4_[1]));
    var _loc7_: any = as3Uint(Math.max(_loc3_[2], _loc4_[2]));
    return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
  }
  public static subtract(param1: any, param2: any): any {
    var _loc3_: any = ColorUtil.toRGB(param1);
    var _loc4_: any = ColorUtil.toRGB(param2);
    var _loc5_: any = as3Uint(Math.max(Math.max(_loc4_[0] - (256 - _loc3_[0]), _loc3_[0] - (256 - _loc4_[0])), 0));
    var _loc6_: any = as3Uint(Math.max(Math.max(_loc4_[1] - (256 - _loc3_[1]), _loc3_[1] - (256 - _loc4_[1])), 0));
    var _loc7_: any = as3Uint(Math.max(Math.max(_loc4_[2] - (256 - _loc3_[2]), _loc3_[2] - (256 - _loc4_[2])), 0));
    return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
  }
  public static RGBtoHSV(param1: any, param2: any, param3: any): any {
    var _loc7_: any = NaN;
    var _loc8_: any = NaN;
    param1 /= 255;
    param2 /= 255;
    param3 /= 255;
    var _loc4_: any = 0;
    var _loc5_: any = 0;
    var _loc6_: any = 0;
    if (param1 >= param2) {
      _loc7_ = param1;
    } else {
      _loc7_ = param2;
    }
    if (param3 > _loc7_) {
      _loc7_ = param3;
    }
    if (param1 <= param2) {
      _loc8_ = param1;
    } else {
      _loc8_ = param2;
    }
    if (param3 < _loc8_) {
      _loc8_ = param3;
    }
    _loc6_ = _loc7_;
    var _loc9_: any = _loc7_ - _loc8_;
    if (_loc7_ == 0) {
      _loc5_ = 0;
    } else {
      _loc5_ = _loc9_ / _loc7_;
    }
    if (_loc5_ != 0) {
      if (param1 == _loc7_) {
        _loc4_ = (param2 - param3) / _loc9_;
      } else if (param2 == _loc7_) {
        _loc4_ = 2 + (param3 - param1) / _loc9_;
      } else if (param3 == _loc7_) {
        _loc4_ = 4 + (param1 - param2) / _loc9_;
      }
      _loc4_ *= 60;
      if (_loc4_ < 0) {
        _loc4_ += 360;
      }
    }
    return [_loc4_, _loc5_, _loc6_];
  }
  public static hsvToRgb(param1: any, param2: any, param3: any): any {
    var _loc4_: any = NaN;
    var _loc5_: any = NaN;
    var _loc6_: any = NaN;
    var _loc7_: any = NaN;
    var _loc8_: any = NaN;
    var _loc9_: any = NaN;
    var _loc10_: any = NaN;
    var _loc11_: any = NaN;
    param1 = Math.max(0, Math.min(360, param1));
    param2 = Math.max(0, Math.min(100, param2));
    param3 = Math.max(0, Math.min(100, param3));
    param2 /= 100;
    param3 /= 100;
    if (param2 == 0) {
      _loc6_ = param3;
      return [Math.round(_loc4_ * 255), Math.round((_loc4_ = _loc6_) * 255), Math.round(_loc6_ * 255)];
    }
    param1 /= 60;
    _loc7_ = Math.floor(param1);
    _loc8_ = param1 - _loc7_;
    _loc9_ = param3 * (1 - param2);
    _loc10_ = param3 * (1 - param2 * _loc8_);
    _loc11_ = param3 * (1 - param2 * (1 - _loc8_));
    switch (_loc7_) {
      case 0:
        _loc4_ = param3;
        _loc5_ = _loc11_;
        _loc6_ = _loc9_;
        break;
      case 1:
        _loc4_ = _loc10_;
        _loc5_ = param3;
        _loc6_ = _loc9_;
        break;
      case 2:
        _loc4_ = _loc9_;
        _loc5_ = param3;
        _loc6_ = _loc11_;
        break;
      case 3:
        _loc4_ = _loc9_;
        _loc5_ = _loc10_;
        _loc6_ = param3;
        break;
      case 4:
        _loc4_ = _loc11_;
        _loc5_ = _loc9_;
        _loc6_ = param3;
        break;
      default:
        _loc4_ = param3;
        _loc5_ = _loc9_;
        _loc6_ = _loc10_;
    }
    return [Math.round(_loc4_ * 255), Math.round(_loc5_ * 255), Math.round(_loc6_ * 255)];
  }
  public static colorTransform(param1: any = 0, param2: any = 1, param3: any = 1): any {
    param2 = param2 > 1 ? 1 : (param2 < 0 ? 0 : param2);
    param3 = param3 > 1 ? 1 : (param3 < 0 ? 0 : param3);
    var _loc4_: any = (param1 >> 16 & 0xFF) * param2;
    var _loc5_: any = (param1 >> 8 & 0xFF) * param2;
    var _loc6_: any = (param1 & 0xFF) * param2;
    var _loc7_: any = 1 - param2;
    return new (ColorTransform as any)(_loc7_, _loc7_, _loc7_, param3, _loc4_, _loc5_, _loc6_, 0);
  }
  public static hsv(param1: any, param2: any, param3: any): any {
    return ColorUtil.rgb.apply(null, ColorUtil.hsvToRgb(param1, param2, param3));
  }
  public static sum(param1: any, param2: any): any {
    var _loc3_: any = ColorUtil.toRGB(param1);
    var _loc4_: any = ColorUtil.toRGB(param2);
    var _loc5_: any = as3Uint(Math.min(_loc3_[0] + _loc4_[0], 255));
    var _loc6_: any = as3Uint(Math.min(_loc3_[1] + _loc4_[1], 255));
    var _loc7_: any = as3Uint(Math.min(_loc3_[2] + _loc4_[2], 255));
    return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
  }
  public static rgb(param1: any, param2: any, param3: any): any {
    return param1 << 16 | param2 << 8 | param3;
  }
  public static toRGB(param1: any): any {
    var _loc2_: any = as3Uint(as3Uint(param1 >> 16 & 0xFF));
    var _loc3_: any = as3Uint(as3Uint(param1 >> 8 & 0xFF));
    var _loc4_: any = as3Uint(as3Uint(param1 & 0xFF));
    return [_loc2_, _loc3_, _loc4_];
  }
}
