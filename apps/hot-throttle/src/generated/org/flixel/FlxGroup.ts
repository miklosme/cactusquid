// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxGroup.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3As, as3Int, as3Uint } from "@cactusquid/flixel";
import { FlxObject } from "./FlxObject.ts";
import { FlxPoint } from "./FlxPoint.ts";
import { FlxU } from "./FlxU.ts";

export class FlxGroup extends FlxObject {
  public members: any = null;
  protected _first: any = false;
  protected _last: any = null;
  static override toString(): string { return "[class FlxGroup]"; }
  constructor() {
    super();
    this._group = true;
    this.members = new (Array as any)();
    this._last = new (FlxPoint as any)();
    this._first = true;
  }
  public getFirstExtant(): any {
    var _loc1_: any = as3Uint(this.members.length);
    var _loc2_: any = 0;
    while (_loc2_ < _loc1_) {
      if ((as3As(this.members[_loc2_], FlxObject)).exists) {
        return as3As(this.members[_loc2_], FlxObject);
      }
      _loc2_++;
    }
    return null;
  }
  public remove(param1: any): any {
    var _loc2_: any = as3Int(this.members.indexOf(param1));
    if (_loc2_ < 0 || _loc2_ >= this.members.length) {
      return null;
    }
    this.members[_loc2_] = null;
    return param1;
  }
  public override update(): any {
    this.saveOldPosition();
    this.updateMotion();
    this.updateMembers();
    this.updateFlickering();
  }
  public getFirstAlive(): any {
    var _loc1_: any = as3Uint(this.members.length);
    var _loc2_: any = 0;
    while (_loc2_ < _loc1_) {
      if (!(as3As(this.members[_loc2_], FlxObject)).dead) {
        return as3As(this.members[_loc2_], FlxObject);
      }
      _loc2_++;
    }
    return null;
  }
  public resetFirstAvail(param1: any = 0, param2: any = 0): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    var _loc3_: any = this.getFirstAvail();
    if (_loc3_ == null) {
      return false;
    }
    _loc3_.reset(param1, param2);
    return true;
  }
  public override reset(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    var _loc3_: any = Number(NaN);
    var _loc4_: any = Number(NaN);
    var _loc6_: any = null;
    this.saveOldPosition();
    super.reset(param1, param2);
    var _loc5_: any = false;
    if (this.x != this._last.x || this.y != this._last.y) {
      _loc5_ = true;
      _loc3_ = Number(this.x - this._last.x);
      _loc4_ = Number(this.y - this._last.y);
    }
    var _loc7_: any = as3Uint(this.members.length);
    var _loc8_: any = 0;
    while (_loc8_ < _loc7_) {
      _loc6_ = as3As(this.members[_loc8_], FlxObject);
      if (_loc6_ != null && _loc6_.exists) {
        if (_loc5_) {
          _loc6_.x += _loc3_;
          _loc6_.y += _loc4_;
        }
      }
      _loc8_++;
    }
  }
  protected updateMembers(): any {
    var _loc1_: any = Number(NaN);
    var _loc2_: any = Number(NaN);
    var _loc4_: any = null;
    var _loc3_: any = false;
    if (this.x != this._last.x || this.y != this._last.y) {
      _loc3_ = true;
      _loc1_ = Number(this.x - this._last.x);
      _loc2_ = Number(this.y - this._last.y);
    }
    var _loc5_: any = as3Uint(this.members.length);
    var _loc6_: any = 0;
    while (_loc6_ < _loc5_) {
      _loc4_ = as3As(this.members[_loc6_], FlxObject);
      if (_loc4_ != null && _loc4_.exists) {
        if (_loc3_) {
          _loc4_.x += _loc1_;
          _loc4_.y += _loc2_;
        }
        if (_loc4_.active) {
          _loc4_.update();
        }
      }
      _loc6_++;
    }
  }
  public countDead(): any {
    var _loc1_: any = -1;
    var _loc2_: any = as3Uint(this.members.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      if ((as3As(this.members[_loc3_], FlxObject)).dead) {
        if (_loc1_ < 0) {
          _loc1_ = 0;
        }
        _loc1_++;
      }
      _loc3_++;
    }
    return as3Int(_loc1_);
  }
  public getFirstAvail(): any {
    var _loc1_: any = as3Uint(this.members.length);
    var _loc2_: any = 0;
    while (_loc2_ < _loc1_) {
      if (!(as3As(this.members[_loc2_], FlxObject)).exists) {
        return as3As(this.members[_loc2_], FlxObject);
      }
      _loc2_++;
    }
    return null;
  }
  public override render(): any {
    this.renderMembers();
  }
  public countLiving(): any {
    var _loc1_: any = -1;
    var _loc2_: any = as3Uint(this.members.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      if (!(as3As(this.members[_loc3_], FlxObject)).dead) {
        if (_loc1_ < 0) {
          _loc1_ = 0;
        }
        _loc1_++;
      }
      _loc3_++;
    }
    return as3Int(_loc1_);
  }
  public add(param1: any, param2: any = false): any {
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    this.members.push(param1);
    if (param2) {
      param1.scrollFactor = this.scrollFactor;
    }
    return param1;
  }
  protected renderMembers(): any {
    var _loc1_: any = null;
    var _loc2_: any = as3Uint(this.members.length);
    var _loc3_: any = 0;
    while (_loc3_ < _loc2_) {
      _loc1_ = as3As(this.members[_loc3_], FlxObject);
      if (_loc1_ != null && _loc1_.exists && _loc1_.visible) {
        _loc1_.render();
      }
      _loc3_++;
    }
  }
  protected saveOldPosition(): any {
    if (this._first) {
      this._first = false;
      this._last.x = 0;
      this._last.y = 0;
      return;
    }
    this._last.x = this.x;
    this._last.y = this.y;
  }
  public replace(param1: any, param2: any): any {
    var _loc3_: any = as3Int(this.members.indexOf(param1));
    if (_loc3_ < 0 || _loc3_ >= this.members.length) {
      return null;
    }
    this.members[_loc3_] = param2;
    return param2;
  }
  public getRandom(): any {
    return as3As(this.members[FlxU.floor(FlxU.random() * this.members.length)], FlxObject);
  }
  public override destroy(): any {
    this.destroyMembers();
    super.destroy();
  }
  public getFirstDead(): any {
    var _loc1_: any = as3Uint(this.members.length);
    var _loc2_: any = 0;
    while (_loc2_ < _loc1_) {
      if ((as3As(this.members[_loc2_], FlxObject)).dead) {
        return as3As(this.members[_loc2_], FlxObject);
      }
      _loc2_++;
    }
    return null;
  }
  protected destroyMembers(): any {
    var _loc1_: any = as3Uint(this.members.length);
    var _loc2_: any = 0;
    while (_loc2_ < _loc1_) {
      (as3As(this.members[_loc2_], FlxObject)).destroy();
      _loc2_++;
    }
    this.members.length = 0;
  }
}
