// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxTilemap.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Bitmap, BitmapData, Matrix, Rectangle, as3As, as3CoerceString, as3Int, as3Uint } from "@cactusquid/flixel";
import { FlxTilemap_ImgAuto, FlxTilemap_ImgAutoAlt } from "../../embeds.ts";
import { FlxG } from "./FlxG.ts";
import { FlxObject } from "./FlxObject.ts";
import { FlxPoint } from "./FlxPoint.ts";
import { FlxU } from "./FlxU.ts";

export class FlxTilemap extends FlxObject {
  public static ImgAuto: any = FlxTilemap_ImgAuto;
  public static ImgAutoAlt: any = FlxTilemap_ImgAutoAlt;
  public static OFF: any = 0;
  public static AUTO: any = 1;
  public static ALT: any = 2;
  protected _tileWidth: any = 0;
  protected _screenRows: any = 0;
  protected _data: any = null;
  public startingIndex: any = 0;
  protected _pixels: any = null;
  protected _block: any = null;
  protected _callbacks: any = null;
  protected _rects: any = null;
  protected _tileHeight: any = 0;
  public totalTiles: any = 0;
  protected _screenCols: any = 0;
  public drawIndex: any = 0;
  public auto: any = 0;
  protected _flashRect: any = null;
  public heightInTiles: any = 0;
  public widthInTiles: any = 0;
  public collideIndex: any = 0;
  static override toString(): string { return "[class FlxTilemap]"; }
  constructor() {
    super();
    this.auto = as3Uint(FlxTilemap.OFF);
    this.collideIndex = 1;
    this.startingIndex = 0;
    this.drawIndex = 1;
    this.widthInTiles = 0;
    this.heightInTiles = 0;
    this.totalTiles = 0;
    this._data = new (Array as any)();
    this._tileWidth = 0;
    this._tileHeight = 0;
    this._rects = null;
    this._pixels = null;
    this._block = new (FlxObject as any)();
    this._block.width = this._block.height = 0;
    this._block.fixed = true;
    this._callbacks = new (Array as any)();
    this.fixed = true;
  }
  public static arrayToCSV(param1: any, param2: any): any {
    param2 = as3Int(param2);
    var _loc3_: any = 0;
    var _loc4_: any = 0;
    var _loc5_: any = null;
    var _loc6_: any = as3Int(param1.length / param2);
    _loc3_ = 0;
    while (_loc3_ < _loc6_) {
      _loc4_ = 0;
      while (_loc4_ < param2) {
        if (_loc4_ == 0) {
          if (_loc3_ == 0) {
            _loc5_ += param1[0];
          } else {
            _loc5_ += "\n" + param1[_loc3_ * param2];
          }
        } else {
          _loc5_ += ", " + param1[_loc3_ * param2 + _loc4_];
        }
        _loc4_++;
      }
      _loc3_++;
    }
    return as3CoerceString(_loc5_);
  }
  public static pngToCSV(param1: any, param2: any = false, param3: any = 1): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    param3 = as3Uint(param3);
    var _loc4_: any = null;
    var _loc6_: any = 0;
    var _loc7_: any = 0;
    var _loc8_: any = 0;
    var _loc9_: any = null;
    var _loc12_: any = null;
    var _loc13_: any = null;
    if (param3 <= 1) {
      _loc4_ = new (param1 as any)();
    } else {
      _loc12_ = new (param1 as any)();
      _loc4_ = new (Bitmap as any)(new (BitmapData as any)(_loc12_.width * param3, _loc12_.height * param3));
      _loc13_ = new (Matrix as any)();
      _loc13_.scale(param3, param3);
      _loc4_.bitmapData.draw(_loc12_, _loc13_);
    }
    var _loc5_: any = _loc4_.bitmapData;
    var _loc10_: any = as3Uint(_loc4_.width);
    var _loc11_: any = as3Uint(_loc4_.height);
    _loc6_ = 0;
    while (_loc6_ < _loc11_) {
      _loc7_ = 0;
      while (_loc7_ < _loc10_) {
        _loc8_ = as3Uint(_loc5_.getPixel(_loc7_, _loc6_));
        if (param2 && _loc8_ > 0 || !param2 && _loc8_ == 0) {
          _loc8_ = 1;
        } else {
          _loc8_ = 0;
        }
        if (_loc7_ == 0) {
          if (_loc6_ == 0) {
            _loc9_ += _loc8_;
          } else {
            _loc9_ += "\n" + _loc8_;
          }
        } else {
          _loc9_ += ", " + _loc8_;
        }
        _loc7_++;
      }
      _loc6_++;
    }
    return as3CoerceString(_loc9_);
  }
  public setTileByIndex(param1: any, param2: any, param3: any = true): any {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    var _loc4_: any = 0;
    this._data[param1] = param2;
    if (!param3) {
      return;
    }
    if (this.auto == FlxTilemap.OFF) {
      this.updateTile(param1);
      return;
    }
    var _loc5_: any = as3Int(as3Int(param1 / this.widthInTiles) - 1);
    var _loc6_: any = as3Int(_loc5_ + 3);
    var _loc7_: any = as3Int(param1 % this.widthInTiles - 1);
    var _loc8_: any = as3Int(_loc7_ + 3);
    _loc5_ = as3Int(_loc5_);
    while (_loc5_ < _loc6_) {
      _loc7_ = as3Int(_loc8_ - 3);
      while (_loc7_ < _loc8_) {
        if (_loc5_ >= 0 && _loc5_ < this.heightInTiles && _loc7_ >= 0 && _loc7_ < this.widthInTiles) {
          _loc4_ = as3Uint(_loc5_ * this.widthInTiles + _loc7_);
          this.autoTile(_loc4_);
          this.updateTile(_loc4_);
        }
        _loc7_++;
      }
      _loc5_++;
    }
  }
  public getTile(param1: any, param2: any): any {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    return as3Uint(this.getTileByIndex(param2 * this.widthInTiles + param1));
  }
  public setCallback(param1: any, param2: any, param3: any = 1): any {
    param1 = as3Uint(param1);
    param3 = as3Uint(param3);
    if (param3 <= 0) {
      return;
    }
    var _loc4_: any = as3Uint(param1);
    while (_loc4_ < param1 + param3) {
      this._callbacks[_loc4_] = param2;
      _loc4_++;
    }
  }
  public override overlaps(param1: any): any {
    var _loc2_: any = 0;
    var _loc3_: any = 0;
    var _loc4_: any = 0;
    var _loc5_: any = 0;
    var _loc6_: any = new (Array as any)();
    var _loc7_: any = as3Uint(Math.floor((param1.x - this.x) / this._tileWidth));
    var _loc8_: any = as3Uint(Math.floor((param1.y - this.y) / this._tileHeight));
    var _loc9_: any = as3Uint(Math.ceil(param1.width / this._tileWidth) + 1);
    var _loc10_: any = as3Uint(Math.ceil(param1.height / this._tileHeight) + 1);
    var _loc11_: any = 0;
    while (_loc11_ < _loc10_) {
      if (_loc11_ < 0 || _loc11_ >= this.heightInTiles) {
        break;
      }
      _loc3_ = as3Uint((_loc8_ + _loc11_) * this.widthInTiles + _loc7_);
      _loc2_ = 0;
      while (_loc2_ < _loc9_) {
        if (_loc2_ < 0 || _loc2_ >= this.widthInTiles) {
          break;
        }
        _loc5_ = as3Uint(as3As(this._data[_loc3_ + _loc2_], "uint"));
        if (_loc5_ >= this.collideIndex) {
          _loc6_.push({ "x": this.x + (_loc7_ + _loc2_) * this._tileWidth, "y": this.y + (_loc8_ + _loc11_) * this._tileHeight, "data": _loc5_ });
        }
        _loc2_++;
      }
      _loc11_++;
    }
    var _loc12_: any = as3Uint(_loc6_.length);
    var _loc13_: any = false;
    _loc4_ = 0;
    while (_loc4_ < _loc12_) {
      this._block.x = _loc6_[_loc4_].x;
      this._block.y = _loc6_[_loc4_].y;
      if (this._block.overlaps(param1)) {
        return true;
      }
      _loc4_++;
    }
    return false;
  }
  public loadMap(param1: any, param2: any, param3: any = 0, param4: any = 0): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    param3 = as3Uint(param3);
    param4 = as3Uint(param4);
    var _loc5_: any = 0;
    var _loc6_: any = null;
    var _loc9_: any = 0;
    var _loc7_: any = param1.split("\n");
    this.heightInTiles = as3Uint(_loc7_.length);
    var _loc8_: any = 0;
    while (_loc8_ < this.heightInTiles) {
      _loc6_ = _loc7_[_loc8_].split(",");
      if (_loc6_.length <= 1) {
        --this.heightInTiles;
      } else {
        if (this.widthInTiles == 0) {
          this.widthInTiles = as3Uint(_loc6_.length);
        }
        _loc5_ = 0;
        while (_loc5_ < this.widthInTiles) {
          this._data.push(as3Uint(_loc6_[_loc5_]));
          _loc5_++;
        }
      }
      _loc8_++;
    }
    this.totalTiles = as3Uint(this.widthInTiles * this.heightInTiles);
    if (this.auto > FlxTilemap.OFF) {
      this.collideIndex = as3Uint(this.startingIndex = as3Uint(this.drawIndex = 1));
      _loc9_ = 0;
      while (_loc9_ < this.totalTiles) {
        this.autoTile(_loc9_);
        _loc9_++;
      }
    }
    this._pixels = FlxG.addBitmap(param2);
    this._tileWidth = as3Uint(param3);
    if (this._tileWidth == 0) {
      this._tileWidth = as3Uint(this._pixels.height);
    }
    this._tileHeight = as3Uint(param4);
    if (this._tileHeight == 0) {
      this._tileHeight = as3Uint(this._tileWidth);
    }
    this._block.width = this._tileWidth;
    this._block.height = this._tileHeight;
    this.width = Number(this.widthInTiles * this._tileWidth);
    this.height = Number(this.heightInTiles * this._tileHeight);
    this._rects = new (Array as any)(this.totalTiles);
    _loc9_ = 0;
    while (_loc9_ < this.totalTiles) {
      this.updateTile(_loc9_);
      _loc9_++;
    }
    this._screenRows = as3Uint(Math.ceil(FlxG.height / this._tileHeight) + 1);
    if (this._screenRows > this.heightInTiles) {
      this._screenRows = as3Uint(this.heightInTiles);
    }
    this._screenCols = as3Uint(Math.ceil(FlxG.width / this._tileWidth) + 1);
    if (this._screenCols > this.widthInTiles) {
      this._screenCols = as3Uint(this.widthInTiles);
    }
    this.refreshHulls();
    return this;
  }
  public ray(param1: any, param2: any, param3: any, param4: any, param5: any, param6: any = 1): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (typeof param6 !== "number") param6 = Number(param6);
    var _loc16_: any = 0;
    var _loc17_: any = 0;
    var _loc19_: any = Number(NaN);
    var _loc20_: any = Number(NaN);
    var _loc21_: any = Number(NaN);
    var _loc22_: any = Number(NaN);
    var _loc23_: any = Number(NaN);
    var _loc7_: any = Number(this._tileWidth);
    if (this._tileHeight < this._tileWidth) {
      _loc7_ = Number(this._tileHeight);
    }
    _loc7_ /= param6;
    var _loc8_: any = Number(param3 - param1);
    var _loc9_: any = Number(param4 - param2);
    var _loc10_: any = Number(Math.sqrt(_loc8_ * _loc8_ + _loc9_ * _loc9_));
    var _loc11_: any = as3Uint(Math.ceil(_loc10_ / _loc7_));
    var _loc12_: any = Number(_loc8_ / _loc11_);
    var _loc13_: any = Number(_loc9_ / _loc11_);
    var _loc14_: any = Number(param1 - _loc12_);
    var _loc15_: any = Number(param2 - _loc13_);
    var _loc18_: any = 0;
    while (_loc18_ < _loc11_) {
      _loc14_ += _loc12_;
      _loc15_ += _loc13_;
      if (!(_loc14_ < 0 || _loc14_ > this.width || _loc15_ < 0 || _loc15_ > this.height)) {
        _loc16_ = as3Uint(_loc14_ / this._tileWidth);
        _loc17_ = as3Uint(_loc15_ / this._tileHeight);
        if (as3As(this._data[_loc17_ * this.widthInTiles + _loc16_], "uint") >= this.collideIndex) {
          _loc16_ = as3Uint(_loc16_ * (this._tileWidth));
          _loc17_ = as3Uint(_loc17_ * (this._tileHeight));
          _loc19_ = 0;
          _loc20_ = 0;
          _loc22_ = Number(_loc14_ - _loc12_);
          _loc23_ = Number(_loc15_ - _loc13_);
          _loc21_ = Number(_loc16_);
          if (_loc8_ < 0) {
            _loc21_ += this._tileWidth;
          }
          _loc19_ = Number(_loc21_);
          _loc20_ = Number(_loc23_ + _loc13_ * ((_loc21_ - _loc22_) / _loc12_));
          if (_loc20_ > _loc17_ && _loc20_ < _loc17_ + this._tileHeight) {
            if (param5 == null) {
              param5 = new (FlxPoint as any)();
            }
            param5.x = Number(_loc19_);
            param5.y = Number(_loc20_);
            return true;
          }
          _loc21_ = Number(_loc17_);
          if (_loc9_ < 0) {
            _loc21_ += this._tileHeight;
          }
          _loc19_ = Number(_loc22_ + _loc12_ * ((_loc21_ - _loc23_) / _loc13_));
          _loc20_ = Number(_loc21_);
          if (_loc19_ > _loc16_ && _loc19_ < _loc16_ + this._tileWidth) {
            if (param5 == null) {
              param5 = new (FlxPoint as any)();
            }
            param5.x = Number(_loc19_);
            param5.y = Number(_loc20_);
            return true;
          }
          return false;
        }
      }
      _loc18_++;
    }
    return false;
  }
  public override preCollide(param1: any): any {
    var _loc2_: any = 0;
    var _loc3_: any = 0;
    this.colOffsets.length = 0;
    var _loc4_: any = as3Uint(as3Uint(FlxU.floor((param1.x - this.x) / this._tileWidth)));
    var _loc5_: any = as3Uint(as3Uint(FlxU.floor((param1.y - this.y) / this._tileHeight)));
    var _loc6_: any = as3Uint(FlxU.ceil(param1.width / this._tileWidth) + 1);
    var _loc7_: any = as3Uint(FlxU.ceil(param1.height / this._tileHeight) + 1);
    var _loc8_: any = 0;
    while (_loc8_ < _loc7_) {
      if (_loc8_ < 0 || _loc8_ >= this.heightInTiles) {
        break;
      }
      _loc3_ = as3Uint((_loc5_ + _loc8_) * this.widthInTiles + _loc4_);
      _loc2_ = 0;
      while (_loc2_ < _loc6_) {
        if (_loc2_ < 0 || _loc2_ >= this.widthInTiles) {
          break;
        }
        if (as3As(this._data[_loc3_ + _loc2_], "uint") >= this.collideIndex) {
          this.colOffsets.push(new (FlxPoint as any)(this.x + (_loc4_ + _loc2_) * this._tileWidth, this.y + (_loc5_ + _loc8_) * this._tileHeight));
        }
        _loc2_++;
      }
      _loc8_++;
    }
  }
  public override render(): any {
    this.renderTilemap();
  }
  protected updateTile(param1: any): any {
    param1 = as3Uint(param1);
    if (this._data[param1] < this.drawIndex) {
      this._rects[param1] = null;
      return;
    }
    var _loc2_: any = as3Uint((this._data[param1] - this.startingIndex) * this._tileWidth);
    var _loc3_: any = 0;
    if (_loc2_ >= this._pixels.width) {
      _loc3_ = as3Uint(as3Uint(_loc2_ / this._pixels.width) * this._tileHeight);
      _loc2_ %= this._pixels.width;
    }
    this._rects[param1] = new (Rectangle as any)(_loc2_, _loc3_, this._tileWidth, this._tileHeight);
  }
  public override refreshHulls(): any {
    this.colHullX.x = 0;
    this.colHullX.y = 0;
    this.colHullX.width = Number(this._tileWidth);
    this.colHullX.height = Number(this._tileHeight);
    this.colHullY.x = 0;
    this.colHullY.y = 0;
    this.colHullY.width = Number(this._tileWidth);
    this.colHullY.height = Number(this._tileHeight);
  }
  public setTile(param1: any, param2: any, param3: any, param4: any = true): any {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    this.setTileByIndex(param2 * this.widthInTiles + param1, param3, param4);
  }
  public follow(): any {
    FlxG.followBounds(this.x, this.y, this.width, this.height);
  }
  protected renderTilemap(): any {
    var _loc5_: any = 0;
    var _loc6_: any = 0;
    this.getScreenXY(this._point);
    this._flashPoint.x = this._point.x;
    this._flashPoint.y = this._point.y;
    var _loc1_: any = as3Int(Math.floor(-this._flashPoint.x / this._tileWidth));
    var _loc2_: any = as3Int(Math.floor(-this._flashPoint.y / this._tileHeight));
    if (_loc1_ < 0) {
      _loc1_ = 0;
    }
    if (_loc1_ > this.widthInTiles - this._screenCols) {
      _loc1_ = as3Int(this.widthInTiles - this._screenCols);
    }
    if (_loc2_ < 0) {
      _loc2_ = 0;
    }
    if (_loc2_ > this.heightInTiles - this._screenRows) {
      _loc2_ = as3Int(this.heightInTiles - this._screenRows);
    }
    var _loc3_: any = as3Int(_loc2_ * this.widthInTiles + _loc1_);
    this._flashPoint.x += _loc1_ * this._tileWidth;
    this._flashPoint.y += _loc2_ * this._tileHeight;
    var _loc4_: any = as3Int(this._flashPoint.x);
    var _loc7_: any = 0;
    while (_loc7_ < this._screenRows) {
      _loc6_ = as3Uint(as3Uint(_loc3_));
      _loc5_ = 0;
      while (_loc5_ < this._screenCols) {
        this._flashRect = as3As(this._rects[_loc6_++], Rectangle);
        if (this._flashRect != null) {
          FlxG.buffer.copyPixels(this._pixels, this._flashRect, this._flashPoint, null, null, true);
        }
        this._flashPoint.x += this._tileWidth;
        _loc5_++;
      }
      _loc3_ = as3Int(_loc3_ + (this.widthInTiles));
      this._flashPoint.x = _loc4_;
      this._flashPoint.y += this._tileHeight;
      _loc7_++;
    }
  }
  protected autoTile(param1: any): any {
    param1 = as3Uint(param1);
    if (this._data[param1] == 0) {
      return;
    }
    this._data[param1] = 0;
    if (param1 - this.widthInTiles < 0 || this._data[param1 - this.widthInTiles] > 0) {
      this._data[param1] += 1;
    }
    if (param1 % this.widthInTiles >= this.widthInTiles - 1 || this._data[param1 + 1] > 0) {
      this._data[param1] += 2;
    }
    if (param1 + this.widthInTiles >= this.totalTiles || this._data[param1 + this.widthInTiles] > 0) {
      this._data[param1] += 4;
    }
    if (param1 % this.widthInTiles <= 0 || this._data[param1 - 1] > 0) {
      this._data[param1] += 8;
    }
    if (this.auto == FlxTilemap.ALT && this._data[param1] == 15) {
      if (param1 % this.widthInTiles > 0 && param1 + this.widthInTiles < this.totalTiles && this._data[param1 + this.widthInTiles - 1] <= 0) {
        this._data[param1] = 1;
      }
      if (param1 % this.widthInTiles > 0 && param1 - this.widthInTiles >= 0 && this._data[param1 - this.widthInTiles - 1] <= 0) {
        this._data[param1] = 2;
      }
      if (param1 % this.widthInTiles < this.widthInTiles && param1 - this.widthInTiles >= 0 && this._data[param1 - this.widthInTiles + 1] <= 0) {
        this._data[param1] = 4;
      }
      if (param1 % this.widthInTiles < this.widthInTiles && param1 + this.widthInTiles < this.totalTiles && this._data[param1 + this.widthInTiles + 1] <= 0) {
        this._data[param1] = 8;
      }
    }
    this._data[param1] += 1;
  }
  public getTileByIndex(param1: any): any {
    param1 = as3Uint(param1);
    return as3Uint(as3As(this._data[param1], "uint"));
  }
}
