// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxU.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { URLRequest, as3As, as3CoerceString, as3Int, as3Uint, getClassByName, getDefinitionByName, getQualifiedClassName, navigateToURL } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";
import { FlxPoint } from "./FlxPoint.ts";

export class FlxU {
  protected static _originalSeed: any = NaN;
  public static quadTree: any = null;
  protected static _seed: any = NaN;
  public static quadTreeBounds: any = null;
  public static roundingError: any = 1e-7;
  static toString(): string { return "[class FlxU]"; }
  constructor() {
  }
  public static point_in_box(param1: any, param2: any, param3: any, param4: any, param5: any, param6: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    param4 = as3Int(param4);
    param5 = as3Int(param5);
    param6 = as3Int(param6);
    if (param1 >= param3 && param1 <= param5 && param2 >= param4 && param2 <= param6) {
      return true;
    }
    return false;
  }
  public static random(param1: any = true): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    var _loc2_: any = Number(NaN);
    if (param1 && !isNaN(FlxU._seed)) {
      _loc2_ = Number(FlxU.randomize(FlxU._seed));
      FlxU._seed = Number(FlxU.mutate(FlxU._seed, _loc2_));
      return Number(_loc2_);
    }
    return Number(Math.random());
  }
  public static point_distance(param1: any, param2: any, param3: any, param4: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    var _loc5_: any = Number(param3 - param1);
    var _loc6_: any = Number(param4 - param2);
    return Number(Math.sqrt(_loc5_ * _loc5_ + _loc6_ * _loc6_));
  }
  public static mutate(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    param1 += param2;
    if (param1 > 1) {
      param1 -= as3Int(param1);
    }
    return Number(param1);
  }
  public static overlap(param1: any, param2: any, param3: any = null): any {
    if (param1 == null || !param1.exists || !param1.solid || param2 == null || !param2.exists || !param2.solid) {
      return false;
    }
    FlxU.quadTree = new ((getClassByName("FlxQuadTree") as any) as any)(FlxU.quadTreeBounds.x, FlxU.quadTreeBounds.y, FlxU.quadTreeBounds.width, FlxU.quadTreeBounds.height);
    FlxU.quadTree.add(param1, (getClassByName("FlxQuadTree") as any).A_LIST);
    if (param1 === param2) {
      return Boolean(FlxU.quadTree.overlap(false, param3));
    }
    FlxU.quadTree.add(param2, (getClassByName("FlxQuadTree") as any).B_LIST);
    return Boolean(FlxU.quadTree.overlap(true, param3));
  }
  public static getClass(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    return as3As(getDefinitionByName(param1), Function);
  }
  public static openURL(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    navigateToURL(new (URLRequest as any)(param1), "_blank");
  }
  public static floor(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    var _loc2_: any = Number(as3Int(param1));
    return Number(param1 > 0 ? _loc2_ : (_loc2_ != param1 ? _loc2_ - 1 : _loc2_));
  }
  public static point_direction(param1: any, param2: any, param3: any, param4: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    var _loc5_: any = Number(param3 - param1);
    var _loc6_: any = Number(param4 - param2);
    return Number(Math.atan2(_loc6_, _loc5_) * (180 / Math.PI));
  }
  public static solveYCollision(param1: any, param2: any): any {
    var _loc5_: any = Number(NaN);
    var _loc7_: any = false;
    var _loc14_: any = 0;
    var _loc15_: any = 0;
    var _loc22_: any = Number(NaN);
    var _loc23_: any = Number(NaN);
    var _loc24_: any = Number(NaN);
    var _loc25_: any = Number(NaN);
    var _loc26_: any = Number(NaN);
    var _loc27_: any = Number(NaN);
    var _loc28_: any = Number(NaN);
    var _loc29_: any = Number(NaN);
    var _loc3_: any = Number(param1.colVector.y);
    var _loc4_: any = Number(param2.colVector.y);
    if (_loc3_ == _loc4_) {
      return false;
    }
    param1.preCollide(param2);
    param2.preCollide(param1);
    var _loc6_: any = false;
    var _loc8_: any = _loc3_ == 0;
    var _loc9_: any = _loc3_ < 0;
    var _loc10_: any = _loc3_ > 0;
    var _loc11_: any = _loc4_ == 0;
    var _loc12_: any = _loc4_ < 0;
    var _loc13_: any = _loc4_ > 0;
    var _loc16_: any = param1.colHullY;
    var _loc17_: any = param2.colHullY;
    var _loc18_: any = param1.colOffsets;
    var _loc19_: any = param2.colOffsets;
    var _loc20_: any = as3Uint(_loc18_.length);
    var _loc21_: any = as3Uint(_loc19_.length);
    _loc7_ = Boolean(_loc8_ && _loc12_ || _loc10_ && _loc11_ || _loc10_ && _loc12_ || _loc9_ && _loc12_ && (_loc3_ > 0 ? _loc3_ : -_loc3_) < (_loc4_ > 0 ? _loc4_ : -_loc4_) || _loc10_ && _loc13_ && (_loc3_ > 0 ? _loc3_ : -_loc3_) > (_loc4_ > 0 ? _loc4_ : -_loc4_));
    if (_loc7_ ? !param1.collideBottom || !param2.collideTop : !param1.collideTop || !param2.collideBottom) {
      return false;
    }
    _loc14_ = 0;
    while (_loc14_ < _loc20_) {
      _loc22_ = Number(Number(_loc18_[_loc14_].x));
      _loc23_ = Number(Number(_loc18_[_loc14_].y));
      _loc16_.x += _loc22_;
      _loc16_.y += _loc23_;
      _loc15_ = 0;
      while (_loc15_ < _loc21_) {
        _loc24_ = Number(Number(_loc19_[_loc15_].x));
        _loc25_ = Number(Number(_loc19_[_loc15_].y));
        _loc17_.x += _loc24_;
        _loc17_.y += _loc25_;
        if (_loc16_.x + _loc16_.width < _loc17_.x + FlxU.roundingError || _loc16_.x + FlxU.roundingError > _loc17_.x + _loc17_.width || _loc16_.y + _loc16_.height < _loc17_.y + FlxU.roundingError || _loc16_.y + FlxU.roundingError > _loc17_.y + _loc17_.height) {
          _loc17_.x -= _loc24_;
          _loc17_.y -= _loc25_;
        } else {
          if (_loc7_) {
            if (_loc9_) {
              _loc26_ = Number(_loc16_.y + param1.colHullX.height);
            } else {
              _loc26_ = Number(_loc16_.y + _loc16_.height);
            }
            if (_loc12_) {
              _loc27_ = Number(_loc17_.y);
            } else {
              _loc27_ = Number(_loc17_.y + _loc17_.height - param2.colHullX.height);
            }
          } else {
            if (_loc12_) {
              _loc26_ = Number(-_loc17_.y - param2.colHullX.height);
            } else {
              _loc26_ = Number(-_loc17_.y - _loc17_.height);
            }
            if (_loc9_) {
              _loc27_ = Number(-_loc16_.y);
            } else {
              _loc27_ = Number(-_loc16_.y - _loc16_.height + param1.colHullX.height);
            }
          }
          _loc5_ = Number(_loc26_ - _loc27_);
          if (_loc5_ == 0 || !param1.fixed && (_loc5_ > 0 ? _loc5_ : -_loc5_) > _loc16_.height * 0.8 || !param2.fixed && (_loc5_ > 0 ? _loc5_ : -_loc5_) > _loc17_.height * 0.8) {
            _loc17_.x -= _loc24_;
            _loc17_.y -= _loc25_;
          } else {
            _loc6_ = true;
            _loc28_ = Number(param2.velocity.y);
            _loc29_ = Number(param1.velocity.y);
            if (!param1.fixed && param2.fixed) {
              param1.y -= _loc5_;
            } else if (param1.fixed && !param2.fixed) {
              param2.y += _loc5_;
            } else if (!param1.fixed && !param2.fixed) {
              _loc5_ /= 2;
              param1.y -= _loc5_;
              param2.y += _loc5_;
              _loc28_ /= 2;
              _loc29_ /= 2;
            }
            if (_loc7_) {
              param1.hitBottom(param2, _loc28_);
              param2.hitTop(param1, _loc29_);
            } else {
              param1.hitTop(param2, _loc28_);
              param2.hitBottom(param1, _loc29_);
            }
            if (!param1.fixed && _loc5_ != 0) {
              if (_loc7_) {
                _loc16_.y -= _loc5_;
                if (param2.fixed && param2.moves) {
                  _loc28_ = Number(param2.colVector.x);
                  param1.x += _loc28_;
                  _loc16_.x += _loc28_;
                  param1.colHullX.x += _loc28_;
                }
              } else {
                _loc16_.y -= _loc5_;
                _loc16_.height += _loc5_;
              }
            }
            if (!param2.fixed && _loc5_ != 0) {
              if (_loc7_) {
                _loc17_.y += _loc5_;
                _loc17_.height -= _loc5_;
              } else {
                _loc17_.height += _loc5_;
                if (param1.fixed && param1.moves) {
                  _loc29_ = Number(param1.colVector.x);
                  param2.x += _loc29_;
                  _loc17_.x += _loc29_;
                  param2.colHullX.x += _loc29_;
                }
              }
            }
            _loc17_.x -= _loc24_;
            _loc17_.y -= _loc25_;
          }
        }
        _loc15_++;
      }
      _loc16_.x -= _loc22_;
      _loc16_.y -= _loc23_;
      _loc14_++;
    }
    return Boolean(_loc6_);
  }
  public static ceil(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    var _loc2_: any = Number(as3Int(param1));
    return Number(param1 > 0 ? (_loc2_ != param1 ? _loc2_ + 1 : _loc2_) : _loc2_);
  }
  public static lengthdir_y(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    return Number(Math.sin(Math.PI / 180 * param2) * param1);
  }
  public static formatTime(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    var _loc2_: any = Number(NaN);
    var _loc3_: any = Number(param1 / (60 * 60));
    _loc2_ = Number(_loc3_ - Math.floor(_loc3_));
    _loc3_ = Number(Math.floor(_loc3_));
    var _loc4_: any = Number(_loc2_ * 60);
    _loc2_ = Number(_loc4_ - Math.floor(_loc4_));
    _loc4_ = Number(Math.floor(_loc4_));
    var _loc5_: any = Number(_loc2_ * 60);
    _loc2_ = Number(_loc5_ - Math.floor(_loc5_));
    _loc5_ = Number(Math.floor(_loc5_));
    var _loc6_: any = as3CoerceString(_loc3_ < 10 ? "0" + _loc3_ : "" + _loc3_);
    var _loc7_: any = as3CoerceString(_loc4_ < 10 ? "0" + _loc4_ : "" + _loc4_);
    var _loc8_: any = as3CoerceString(_loc5_ < 10 ? "0" + _loc5_ : "" + _loc5_);
    if (param1 < 0 || Boolean(isNaN(param1))) {
      return "00:00";
    }
    if (_loc3_ > 0) {
      return as3CoerceString(_loc6_ + ":" + _loc7_ + ":" + _loc8_);
    }
    return as3CoerceString(_loc7_ + ":" + _loc8_);
  }
  public static setWorldBounds(param1: any = 0, param2: any = 0, param3: any = 0, param4: any = 0): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (param1 == 0 && param2 == 0 && param3 == 0 && param4 == 0) {
      param1 = Number(-128 * FlxG.width);
      param2 = Number(-128 * FlxG.height);
      param3 = Number(256 * FlxG.width);
      param4 = Number(256 * FlxG.height);
    }
    if (FlxU.quadTreeBounds == null) {
      FlxU.quadTreeBounds = new ((getClassByName("FlxRect") as any) as any)();
    }
    FlxU.quadTreeBounds.x = param1;
    FlxU.quadTreeBounds.y = param2;
    if (param3 != 0) {
      FlxU.quadTreeBounds.width = param3;
    }
    if (param4 != 0) {
      FlxU.quadTreeBounds.height = param4;
    }
  }
  public static lengthdir_x(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    return Number(Math.cos(Math.PI / 180 * param2) * param1);
  }
  public static set seed(param1: any) {
    if (typeof param1 !== "number") param1 = Number(param1);
    FlxU._seed = Number(param1);
    FlxU._originalSeed = Number(FlxU._seed);
  }
  public static randomInt(param1: any, param2: any = true): any {
    param1 = as3Int(param1);
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    if (param2 && !isNaN(FlxU._seed)) {
      return 2;
    }
    return Number(Math.floor(Math.random() * (param1 + 1)));
  }
  public static getClassName(param1: any, param2: any = false): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    var _loc3_: any = as3CoerceString(getQualifiedClassName(param1));
    _loc3_ = as3CoerceString(_loc3_.replace("::", "."));
    if (param2) {
      _loc3_ = as3CoerceString(_loc3_.substr(_loc3_.lastIndexOf(".") + 1));
    }
    return as3CoerceString(_loc3_);
  }
  public static closest_entity_in_box(param1: any, param2: any, param3: any, param4: any, param5: any, param6: any, param7: any): any {
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    param4 = as3Int(param4);
    param5 = as3Int(param5);
    param6 = as3Int(param6);
    param7 = as3Int(param7);
    var _loc9_: any = null;
    var _loc8_: any = 0;
    var _loc10_: any = null;
    var _loc11_: any = as3Uint(param1.members.length);
    while (_loc8_ < _loc11_) {
      _loc9_ = as3As(param1.members[_loc8_], (getClassByName("FlxObject") as any));
      if (_loc9_.x >= param4 && _loc9_.x <= param6 && _loc9_.y <= param7 && _loc9_.y >= param5) {
        if (_loc10_ != null) {
          if (FlxU.point_distance(param2, param3, _loc9_.x, _loc9_.y) < FlxU.point_distance(param2, param3, _loc10_.x, _loc10_.y)) {
            _loc10_ = _loc9_;
          }
        } else {
          _loc10_ = _loc9_;
        }
      }
      _loc8_++;
    }
    return _loc10_;
  }
  public static randomize(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    return Number(69621 * as3Int(param1 * 2147483647) % 2147483647 / 2147483647);
  }
  public static abs(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    return Number(param1 > 0 ? param1 : -param1);
  }
  public static rotatePoint(param1: any, param2: any, param3: any, param4: any, param5: any, param6: any = null): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (typeof param5 !== "number") param5 = Number(param5);
    if (param6 == null) {
      param6 = new (FlxPoint as any)();
    }
    var _loc7_: any = Number(-param5 / 180 * Math.PI);
    var _loc8_: any = Number(param1 - param3);
    var _loc9_: any = Number(param4 - param2);
    param6.x = Number(param3 + Math.cos(_loc7_) * _loc8_ - Math.sin(_loc7_) * _loc9_);
    param6.y = Number(param4 - (Math.sin(_loc7_) * _loc8_ + Math.cos(_loc7_) * _loc9_));
    return param6;
  }
  public static get seed(): any {
    return Number(FlxU._originalSeed);
  }
  public static solveXCollision(param1: any, param2: any): any {
    var _loc5_: any = false;
    var _loc6_: any = false;
    var _loc7_: any = Number(NaN);
    var _loc9_: any = false;
    var _loc16_: any = 0;
    var _loc17_: any = 0;
    var _loc19_: any = null;
    var _loc24_: any = Number(NaN);
    var _loc25_: any = Number(NaN);
    var _loc26_: any = Number(NaN);
    var _loc27_: any = Number(NaN);
    var _loc28_: any = Number(NaN);
    var _loc29_: any = Number(NaN);
    var _loc30_: any = Number(NaN);
    var _loc31_: any = Number(NaN);
    var _loc3_: any = Number(param1.colVector.x);
    var _loc4_: any = Number(param2.colVector.x);
    if (_loc3_ == _loc4_) {
      return false;
    }
    param1.preCollide(param2);
    param2.preCollide(param1);
    var _loc8_: any = false;
    var _loc10_: any = _loc3_ == 0;
    var _loc11_: any = _loc3_ < 0;
    var _loc12_: any = _loc3_ > 0;
    var _loc13_: any = _loc4_ == 0;
    var _loc14_: any = _loc4_ < 0;
    var _loc15_: any = _loc4_ > 0;
    var _loc18_: any = param1.colHullX;
    _loc19_ = param2.colHullX;
    var _loc20_: any = param1.colOffsets;
    var _loc21_: any = param2.colOffsets;
    var _loc22_: any = as3Uint(_loc20_.length);
    var _loc23_: any = as3Uint(_loc21_.length);
    _loc9_ = Boolean(_loc10_ && _loc14_ || _loc12_ && _loc13_ || _loc12_ && _loc14_ || _loc11_ && _loc14_ && (_loc3_ > 0 ? _loc3_ : -_loc3_) < (_loc4_ > 0 ? _loc4_ : -_loc4_) || _loc12_ && _loc15_ && (_loc3_ > 0 ? _loc3_ : -_loc3_) > (_loc4_ > 0 ? _loc4_ : -_loc4_));
    if (_loc9_ ? !param1.collideRight || !param2.collideLeft : !param1.collideLeft || !param2.collideRight) {
      return false;
    }
    _loc16_ = 0;
    while (_loc16_ < _loc22_) {
      _loc24_ = Number(Number(_loc20_[_loc16_].x));
      _loc25_ = Number(Number(_loc20_[_loc16_].y));
      _loc18_.x += _loc24_;
      _loc18_.y += _loc25_;
      _loc17_ = 0;
      while (_loc17_ < _loc23_) {
        _loc26_ = Number(Number(_loc21_[_loc17_].x));
        _loc27_ = Number(Number(_loc21_[_loc17_].y));
        _loc19_.x += _loc26_;
        _loc19_.y += _loc27_;
        if (_loc18_.x + _loc18_.width < _loc19_.x + FlxU.roundingError || _loc18_.x + FlxU.roundingError > _loc19_.x + _loc19_.width || _loc18_.y + _loc18_.height < _loc19_.y + FlxU.roundingError || _loc18_.y + FlxU.roundingError > _loc19_.y + _loc19_.height) {
          _loc19_.x -= _loc26_;
          _loc19_.y -= _loc27_;
        } else {
          if (_loc9_) {
            if (_loc11_) {
              _loc28_ = Number(_loc18_.x + param1.colHullY.width);
            } else {
              _loc28_ = Number(_loc18_.x + _loc18_.width);
            }
            if (_loc14_) {
              _loc29_ = Number(_loc19_.x);
            } else {
              _loc29_ = Number(_loc19_.x + _loc19_.width - param2.colHullY.width);
            }
          } else {
            if (_loc14_) {
              _loc28_ = Number(-_loc19_.x - param2.colHullY.width);
            } else {
              _loc28_ = Number(-_loc19_.x - _loc19_.width);
            }
            if (_loc11_) {
              _loc29_ = Number(-_loc18_.x);
            } else {
              _loc29_ = Number(-_loc18_.x - _loc18_.width + param1.colHullY.width);
            }
          }
          _loc7_ = Number(_loc28_ - _loc29_);
          if (_loc7_ == 0 || !param1.fixed && (_loc7_ > 0 ? _loc7_ : -_loc7_) > _loc18_.width * 0.8 || !param2.fixed && (_loc7_ > 0 ? _loc7_ : -_loc7_) > _loc19_.width * 0.8) {
            _loc19_.x -= _loc26_;
            _loc19_.y -= _loc27_;
          } else {
            _loc8_ = true;
            _loc30_ = Number(param2.velocity.x);
            _loc31_ = Number(param1.velocity.x);
            if (!param1.fixed && param2.fixed) {
              param1.x -= _loc7_;
            } else if (param1.fixed && !param2.fixed) {
              param2.x += _loc7_;
            } else if (!param1.fixed && !param2.fixed) {
              _loc7_ /= 2;
              param1.x -= _loc7_;
              param2.x += _loc7_;
              _loc30_ /= 2;
              _loc31_ /= 2;
            }
            if (_loc9_) {
              param1.hitRight(param2, _loc30_);
              param2.hitLeft(param1, _loc31_);
            } else {
              param1.hitLeft(param2, _loc30_);
              param2.hitRight(param1, _loc31_);
            }
            if (!param1.fixed && _loc7_ != 0) {
              if (_loc9_) {
                _loc18_.width -= _loc7_;
              } else {
                _loc18_.x -= _loc7_;
                _loc18_.width += _loc7_;
              }
              param1.colHullY.x -= _loc7_;
            }
            if (!param2.fixed && _loc7_ != 0) {
              if (_loc9_) {
                _loc19_.x += _loc7_;
                _loc19_.width -= _loc7_;
              } else {
                _loc19_.width += _loc7_;
              }
              param2.colHullY.x += _loc7_;
            }
            _loc19_.x -= _loc26_;
            _loc19_.y -= _loc27_;
          }
        }
        _loc17_++;
      }
      _loc18_.x -= _loc24_;
      _loc18_.y -= _loc25_;
      _loc16_++;
    }
    return Boolean(_loc8_);
  }
  public static computeVelocity(param1: any, param2: any = 0, param3: any = 0, param4: any = 10000): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    var _loc5_: any = Number(NaN);
    if (param2 != 0) {
      param1 += param2 * FlxG.elapsed;
    } else if (param3 != 0) {
      _loc5_ = Number(param3 * FlxG.elapsed);
      if (param1 - _loc5_ > 0) {
        param1 -= _loc5_;
      } else if (param1 + _loc5_ < 0) {
        param1 += _loc5_;
      } else {
        param1 = 0;
      }
    }
    if (param1 != 0 && param4 != 10000) {
      if (param1 > param4) {
        param1 = Number(param4);
      } else if (param1 < -param4) {
        param1 = Number(-param4);
      }
    }
    return Number(param1);
  }
  public static collide(param1: any, param2: any): any {
    if (param1 == null || !param1.exists || !param1.solid || param2 == null || !param2.exists || !param2.solid) {
      return false;
    }
    FlxU.quadTree = new ((getClassByName("FlxQuadTree") as any) as any)(FlxU.quadTreeBounds.x, FlxU.quadTreeBounds.y, FlxU.quadTreeBounds.width, FlxU.quadTreeBounds.height);
    FlxU.quadTree.add(param1, (getClassByName("FlxQuadTree") as any).A_LIST);
    var _loc3_: any = param1 === param2;
    if (!_loc3_) {
      FlxU.quadTree.add(param2, (getClassByName("FlxQuadTree") as any).B_LIST);
    }
    var _loc4_: any = Boolean(FlxU.quadTree.overlap(!_loc3_, FlxU.solveXCollision));
    var _loc5_: any = Boolean(FlxU.quadTree.overlap(!_loc3_, FlxU.solveYCollision));
    return Boolean(_loc4_ || _loc5_);
  }
  public static getAngle(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    return Number(Math.atan2(param2, param1) * 180 / Math.PI);
  }
}
