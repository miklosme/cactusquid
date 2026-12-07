// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxQuadTree.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3As, as3Uint, getClassByName } from "@cactusquid/flixel";
import { FlxList } from "./data/FlxList.ts";
import { FlxObject } from "./FlxObject.ts";
import { FlxRect } from "./FlxRect.ts";
import { FlxU } from "./FlxU.ts";

export class FlxQuadTree extends FlxRect {
  protected static _ot: any = NaN;
  protected static _or: any = NaN;
  protected static _o: any = null;
  protected static _oa: any = 0;
  protected static _oc: any = null;
  protected static _ob: any = NaN;
  protected static _ol: any = NaN;
  public static MIN: any = 48;
  public static A_LIST: any = 0;
  public static B_LIST: any = 1;
  protected _sw: any = null;
  protected _mx: any = NaN;
  protected _my: any = NaN;
  protected _ne: any = null;
  protected _hh: any = NaN;
  protected _headA: any = null;
  protected _headB: any = null;
  protected _canSubdivide: any = false;
  protected _l: any = NaN;
  protected _hw: any = NaN;
  protected _nw: any = null;
  protected _se: any = null;
  protected _tailA: any = null;
  protected _r: any = NaN;
  protected _t: any = NaN;
  protected _tailB: any = null;
  protected _b: any = NaN;
  static override toString(): string { return "[class FlxQuadTree]"; }
  constructor(param1: any, param2: any, param3: any, param4: any, param5: any = null) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    var _loc6_: any = null;
    var _loc7_: any = null;
    super(param1, param2, param3, param4);
    this._canSubdivide = Boolean(param3 > FlxQuadTree.MIN || param4 > FlxQuadTree.MIN);
    this._headA = this._tailA = new (FlxList as any)();
    this._headB = this._tailB = new (FlxList as any)();
    if (param5) {
      if (param5._headA.object != null) {
        _loc6_ = param5._headA;
        while (_loc6_ != null) {
          if (this._tailA.object != null) {
            _loc7_ = this._tailA;
            this._tailA = new (FlxList as any)();
            _loc7_.next = this._tailA;
          }
          this._tailA.object = _loc6_.object;
          _loc6_ = _loc6_.next;
        }
      }
      if (param5._headB.object != null) {
        _loc6_ = param5._headB;
        while (_loc6_ != null) {
          if (this._tailB.object != null) {
            _loc7_ = this._tailB;
            this._tailB = new (FlxList as any)();
            _loc7_.next = this._tailB;
          }
          this._tailB.object = _loc6_.object;
          _loc6_ = _loc6_.next;
        }
      }
    }
    this._nw = null;
    this._ne = null;
    this._se = null;
    this._sw = null;
    this._l = Number(this.x);
    this._r = Number(this.x + this.width);
    this._hw = Number(this.width / 2);
    this._mx = Number(this._l + this._hw);
    this._t = Number(this.y);
    this._b = Number(this.y + this.height);
    this._hh = Number(this.height / 2);
    this._my = Number(this._t + this._hh);
  }
  protected addObject(): any {
    if (!this._canSubdivide || this._l >= FlxQuadTree._ol && this._r <= FlxQuadTree._or && this._t >= FlxQuadTree._ot && this._b <= FlxQuadTree._ob) {
      this.addToList();
      return;
    }
    if (FlxQuadTree._ol > this._l && FlxQuadTree._or < this._mx) {
      if (FlxQuadTree._ot > this._t && FlxQuadTree._ob < this._my) {
        if (this._nw == null) {
          this._nw = new (FlxQuadTree as any)(this._l, this._t, this._hw, this._hh, this);
        }
        this._nw.addObject();
        return;
      }
      if (FlxQuadTree._ot > this._my && FlxQuadTree._ob < this._b) {
        if (this._sw == null) {
          this._sw = new (FlxQuadTree as any)(this._l, this._my, this._hw, this._hh, this);
        }
        this._sw.addObject();
        return;
      }
    }
    if (FlxQuadTree._ol > this._mx && FlxQuadTree._or < this._r) {
      if (FlxQuadTree._ot > this._t && FlxQuadTree._ob < this._my) {
        if (this._ne == null) {
          this._ne = new (FlxQuadTree as any)(this._mx, this._t, this._hw, this._hh, this);
        }
        this._ne.addObject();
        return;
      }
      if (FlxQuadTree._ot > this._my && FlxQuadTree._ob < this._b) {
        if (this._se == null) {
          this._se = new (FlxQuadTree as any)(this._mx, this._my, this._hw, this._hh, this);
        }
        this._se.addObject();
        return;
      }
    }
    if (FlxQuadTree._or > this._l && FlxQuadTree._ol < this._mx && FlxQuadTree._ob > this._t && FlxQuadTree._ot < this._my) {
      if (this._nw == null) {
        this._nw = new (FlxQuadTree as any)(this._l, this._t, this._hw, this._hh, this);
      }
      this._nw.addObject();
    }
    if (FlxQuadTree._or > this._mx && FlxQuadTree._ol < this._r && FlxQuadTree._ob > this._t && FlxQuadTree._ot < this._my) {
      if (this._ne == null) {
        this._ne = new (FlxQuadTree as any)(this._mx, this._t, this._hw, this._hh, this);
      }
      this._ne.addObject();
    }
    if (FlxQuadTree._or > this._mx && FlxQuadTree._ol < this._r && FlxQuadTree._ob > this._my && FlxQuadTree._ot < this._b) {
      if (this._se == null) {
        this._se = new (FlxQuadTree as any)(this._mx, this._my, this._hw, this._hh, this);
      }
      this._se.addObject();
    }
    if (FlxQuadTree._or > this._l && FlxQuadTree._ol < this._mx && FlxQuadTree._ob > this._my && FlxQuadTree._ot < this._b) {
      if (this._sw == null) {
        this._sw = new (FlxQuadTree as any)(this._l, this._my, this._hw, this._hh, this);
      }
      this._sw.addObject();
    }
  }
  protected addToList(): any {
    var _loc1_: any = null;
    if (FlxQuadTree._oa == FlxQuadTree.A_LIST) {
      if (this._tailA.object != null) {
        _loc1_ = this._tailA;
        this._tailA = new (FlxList as any)();
        _loc1_.next = this._tailA;
      }
      this._tailA.object = FlxQuadTree._o;
    } else {
      if (this._tailB.object != null) {
        _loc1_ = this._tailB;
        this._tailB = new (FlxList as any)();
        _loc1_.next = this._tailB;
      }
      this._tailB.object = FlxQuadTree._o;
    }
    if (!this._canSubdivide) {
      return;
    }
    if (this._nw != null) {
      this._nw.addToList();
    }
    if (this._ne != null) {
      this._ne.addToList();
    }
    if (this._se != null) {
      this._se.addToList();
    }
    if (this._sw != null) {
      this._sw.addToList();
    }
  }
  public overlap(param1: any = true, param2: any = null): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    var _loc4_: any = null;
    FlxQuadTree._oc = param2;
    var _loc3_: any = false;
    if (param1) {
      FlxQuadTree._oa = as3Uint(FlxQuadTree.B_LIST);
      if (this._headA.object != null) {
        _loc4_ = this._headA;
        while (_loc4_ != null) {
          FlxQuadTree._o = _loc4_.object;
          if (FlxQuadTree._o.exists && FlxQuadTree._o.solid && this.overlapNode()) {
            _loc3_ = true;
          }
          _loc4_ = _loc4_.next;
        }
      }
      FlxQuadTree._oa = as3Uint(FlxQuadTree.A_LIST);
      if (this._headB.object != null) {
        _loc4_ = this._headB;
        while (_loc4_ != null) {
          FlxQuadTree._o = _loc4_.object;
          if (FlxQuadTree._o.exists && FlxQuadTree._o.solid) {
            if (this._nw != null && this._nw.overlapNode()) {
              _loc3_ = true;
            }
            if (this._ne != null && this._ne.overlapNode()) {
              _loc3_ = true;
            }
            if (this._se != null && this._se.overlapNode()) {
              _loc3_ = true;
            }
            if (this._sw != null && this._sw.overlapNode()) {
              _loc3_ = true;
            }
          }
          _loc4_ = _loc4_.next;
        }
      }
    } else if (this._headA.object != null) {
      _loc4_ = this._headA;
      while (_loc4_ != null) {
        FlxQuadTree._o = _loc4_.object;
        if (FlxQuadTree._o.exists && FlxQuadTree._o.solid && this.overlapNode(_loc4_.next)) {
          _loc3_ = true;
        }
        _loc4_ = _loc4_.next;
      }
    }
    if (this._nw != null && this._nw.overlap(param1, FlxQuadTree._oc)) {
      _loc3_ = true;
    }
    if (this._ne != null && this._ne.overlap(param1, FlxQuadTree._oc)) {
      _loc3_ = true;
    }
    if (this._se != null && this._se.overlap(param1, FlxQuadTree._oc)) {
      _loc3_ = true;
    }
    if (this._sw != null && this._sw.overlap(param1, FlxQuadTree._oc)) {
      _loc3_ = true;
    }
    return Boolean(_loc3_);
  }
  public add(param1: any, param2: any): any {
    param2 = as3Uint(param2);
    var _loc3_: any = null;
    FlxQuadTree._oa = as3Uint(param2);
    if (!param1._group) {
      FlxQuadTree._o = param1;
      FlxQuadTree._ol = Number(FlxQuadTree._o.x);
      FlxQuadTree._ot = Number(FlxQuadTree._o.y);
      FlxQuadTree._or = Number(FlxQuadTree._o.x + FlxQuadTree._o.width);
      FlxQuadTree._ob = Number(FlxQuadTree._o.y + FlxQuadTree._o.height);
      this.addObject();
      return;
    }
    var _loc4_: any = (as3As(param1, (getClassByName("FlxGroup") as any))).members;
    var _loc5_: any = as3Uint(_loc4_.length);
    var _loc6_: any = 0;
    while (_loc6_ < _loc5_) {
      _loc3_ = as3As(_loc4_[_loc6_], FlxObject);
      if (_loc3_ != null && _loc3_.exists && _loc3_.solid) {
        if (_loc3_._group) {
          this.add(_loc3_, param2);
        } else {
          FlxQuadTree._o = _loc3_;
          FlxQuadTree._ol = Number(FlxQuadTree._o.x);
          FlxQuadTree._ot = Number(FlxQuadTree._o.y);
          FlxQuadTree._or = Number(FlxQuadTree._o.x + FlxQuadTree._o.width);
          FlxQuadTree._ob = Number(FlxQuadTree._o.y + FlxQuadTree._o.height);
          this.addObject();
        }
      }
      _loc6_++;
    }
  }
  protected overlapNode(param1: any = null): any {
    var _loc3_: any = null;
    var _loc2_: any = false;
    var _loc4_: any = param1;
    if (_loc4_ == null) {
      if (FlxQuadTree._oa == FlxQuadTree.A_LIST) {
        _loc4_ = this._headA;
      } else {
        _loc4_ = this._headB;
      }
    }
    if (_loc4_.object != null) {
      while (_loc4_ != null) {
        _loc3_ = _loc4_.object;
        if (FlxQuadTree._o === _loc3_ || !_loc3_.exists || !FlxQuadTree._o.exists || !_loc3_.solid || !FlxQuadTree._o.solid || FlxQuadTree._o.x + FlxQuadTree._o.width < _loc3_.x + FlxU.roundingError || FlxQuadTree._o.x + FlxU.roundingError > _loc3_.x + _loc3_.width || FlxQuadTree._o.y + FlxQuadTree._o.height < _loc3_.y + FlxU.roundingError || FlxQuadTree._o.y + FlxU.roundingError > _loc3_.y + _loc3_.height) {
          _loc4_ = _loc4_.next;
        } else {
          if (FlxQuadTree._oc == null) {
            FlxQuadTree._o.kill();
            _loc3_.kill();
            _loc2_ = true;
          } else if (FlxQuadTree._oc(FlxQuadTree._o, _loc3_)) {
            _loc2_ = true;
          }
          _loc4_ = _loc4_.next;
        }
      }
    }
    return Boolean(_loc2_);
  }
}
