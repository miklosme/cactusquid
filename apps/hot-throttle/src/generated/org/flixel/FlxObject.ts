// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxObject.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Point, as3As, as3Is, getClassByName } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";
import { FlxPoint } from "./FlxPoint.ts";
import { FlxRect } from "./FlxRect.ts";
import { FlxU } from "./FlxU.ts";

export class FlxObject extends FlxRect {
  protected static _pZero: any = new (FlxPoint as any)();
  public acceleration: any = null;
  public angularAcceleration: any = NaN;
  public active: any = false;
  public collideBottom: any = false;
  public _group: any = false;
  protected _point: any = null;
  public colHullX: any = null;
  protected _flickerTimer: any = NaN;
  public colHullY: any = null;
  protected _flashPoint: any = null;
  public colOffsets: any = null;
  public solid: any = false;
  public origin: any = null;
  public drag: any = null;
  public angularDrag: any = NaN;
  public collideTop: any = false;
  protected _flicker: any = false;
  protected _rect: any = null;
  public moves: any = false;
  public angle: any = NaN;
  public thrust: any = NaN;
  public health: any = NaN;
  public velocity: any = null;
  public maxAngular: any = NaN;
  public angularVelocity: any = NaN;
  public maxVelocity: any = null;
  public exists: any = false;
  public collideLeft: any = false;
  public colVector: any = null;
  public maxThrust: any = NaN;
  public onFloor: any = false;
  public dead: any = false;
  public fixed: any = false;
  public visible: any = false;
  public scrollFactor: any = null;
  public collideRight: any = false;
  static override toString(): string { return "[class FlxObject]"; }
  constructor(param1: any = 0, param2: any = 0, param3: any = 0, param4: any = 0) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    super(param1, param2, param3, param4);
    this.exists = true;
    this.active = true;
    this.visible = true;
    this.solid = true;
    this.fixed = false;
    this.moves = true;
    this.collideLeft = true;
    this.collideRight = true;
    this.collideTop = true;
    this.collideBottom = true;
    this.velocity = new (FlxPoint as any)();
    this.acceleration = new (FlxPoint as any)();
    this.drag = new (FlxPoint as any)();
    this.maxVelocity = new (FlxPoint as any)(10000, 10000);
    this.angle = 0;
    this.angularVelocity = 0;
    this.angularAcceleration = 0;
    this.angularDrag = 0;
    this.maxAngular = 10000;
    this.thrust = 0;
    this.scrollFactor = new (FlxPoint as any)(1, 1);
    this._flicker = false;
    this._flickerTimer = -1;
    this.health = 1;
    this.dead = false;
    this._point = new (FlxPoint as any)();
    this._rect = new (FlxRect as any)();
    this._flashPoint = new (Point as any)();
    this.colHullX = new (FlxRect as any)();
    this.colHullY = new (FlxRect as any)();
    this.colVector = new (FlxPoint as any)();
    this.colOffsets = new (Array as any)(new (FlxPoint as any)());
    this._group = false;
  }
  public onScreen(): any {
    this.getScreenXY(this._point);
    if (this._point.x + this.width < 0 || this._point.x > FlxG.width || this._point.y + this.height < 0 || this._point.y > FlxG.height) {
      return false;
    }
    return true;
  }
  public kill(): any {
    this.exists = false;
    this.dead = true;
  }
  protected updateFlickering(): any {
    if (this.flickering()) {
      if (this._flickerTimer > 0) {
        this._flickerTimer -= FlxG.elapsed;
        if (this._flickerTimer == 0) {
          this._flickerTimer = -1;
        }
      }
      if (this._flickerTimer < 0) {
        this.flicker(-1);
      } else {
        this._flicker = !this._flicker;
        this.visible = !this._flicker;
      }
    }
  }
  public render(): any {
  }
  public hitBottom(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.onFloor = true;
    if (!this.fixed) {
      this.velocity.y = param2;
    }
  }
  public overlaps(param1: any): any {
    var _loc10_: any = null;
    var _loc11_: any = null;
    this.getScreenXY(this._point);
    var _loc2_: any = Number(this._point.x);
    var _loc3_: any = Number(this._point.y);
    var _loc4_: any = Number(this.width);
    var _loc5_: any = Number(this.height);
    if (as3Is(this, (getClassByName("FlxSprite") as any))) {
      _loc10_ = as3As(this, (getClassByName("FlxSprite") as any));
      _loc4_ = Number(_loc10_.frameWidth);
      _loc5_ = Number(_loc10_.frameHeight);
    }
    param1.getScreenXY(this._point);
    var _loc6_: any = Number(this._point.x);
    var _loc7_: any = Number(this._point.y);
    var _loc8_: any = Number(param1.width);
    var _loc9_: any = Number(param1.height);
    if (as3Is(param1, (getClassByName("FlxSprite") as any))) {
      _loc11_ = as3As(param1, (getClassByName("FlxSprite") as any));
      _loc8_ = Number(_loc11_.frameWidth);
      _loc9_ = Number(_loc11_.frameHeight);
    }
    if (_loc6_ <= _loc2_ - _loc8_ || _loc6_ >= _loc2_ + _loc4_ || _loc7_ <= _loc3_ - _loc9_ || _loc7_ >= _loc3_ + _loc5_) {
      return false;
    }
    return true;
  }
  public overlapsPoint(param1: any, param2: any, param3: any = false): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    this.getScreenXY(this._point);
    if (param1 <= this._point.x || param1 >= this._point.x + this.width || param2 <= this._point.y || param2 >= this._point.y + this.height) {
      return false;
    }
    return true;
  }
  public hurt(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if ((this.health = Number(this.health - param1)) <= 0) {
      this.kill();
    }
  }
  public refreshHulls(): any {
    this.colHullX.x = this.x;
    this.colHullX.y = this.y;
    this.colHullX.width = this.width;
    this.colHullX.height = this.height;
    this.colHullY.x = this.x;
    this.colHullY.y = this.y;
    this.colHullY.width = this.width;
    this.colHullY.height = this.height;
  }
  public preCollide(param1: any): any {
  }
  public hitLeft(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (!this.fixed) {
      this.velocity.x = param2;
    }
  }
  public collide(param1: any = null): any {
    return Boolean(FlxU.collide(this, param1 == null ? this : param1));
  }
  public reset(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.x = Number(param1);
    this.y = Number(param2);
    this.exists = true;
    this.dead = false;
  }
  public update(): any {
    this.updateMotion();
    this.updateFlickering();
  }
  public hitTop(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (!this.fixed) {
      this.velocity.y = param2;
    }
  }
  protected updateMotion(): any {
    var _loc1_: any = null;
    var _loc4_: any = null;
    var _loc5_: any = Number(NaN);
    if (!this.moves) {
      return;
    }
    if (this.solid) {
      this.refreshHulls();
    }
    this.onFloor = false;
    this.angle += (this.angularVelocity = Number(FlxU.computeVelocity(this.angularVelocity, this.angularAcceleration, this.angularDrag, this.maxAngular))) * FlxG.elapsed;
    if (this.angle < 0) {
      this.angle = Number(this.angle % 360 + 360);
    }
    if (this.thrust != 0) {
      _loc1_ = FlxU.rotatePoint(-this.thrust, 0, 0, 0, this.angle);
      _loc4_ = FlxU.rotatePoint(-this.maxThrust, 0, 0, 0, this.angle);
      _loc5_ = Number(_loc4_.x > 0 ? _loc4_.x : -_loc4_.x);
      if (_loc5_ > (_loc4_.y > 0 ? _loc4_.y : -_loc4_.y)) {
        _loc4_.y = Number(_loc5_);
      } else {
        _loc5_ = Number(_loc4_.y > 0 ? _loc4_.y : -_loc4_.y);
      }
      this.maxVelocity.x = this.maxVelocity.y = _loc5_ > 0 ? _loc5_ : -_loc5_;
    } else {
      _loc1_ = FlxObject._pZero;
    }
    this.velocity.x = FlxU.computeVelocity(this.velocity.x, this.acceleration.x + _loc1_.x, this.drag.x, this.maxVelocity.x);
    this.velocity.y = FlxU.computeVelocity(this.velocity.y, this.acceleration.y + _loc1_.y, this.drag.y, this.maxVelocity.y);
    var _loc2_: any = Number(this.velocity.x * FlxG.elapsed);
    var _loc3_: any = Number(this.velocity.y * FlxG.elapsed);
    this.x += _loc2_;
    this.y += _loc3_;
    if (!this.solid) {
      return;
    }
    this.colVector.x = _loc2_;
    this.colVector.y = _loc3_;
    this.colHullX.width += this.colVector.x > 0 ? this.colVector.x : -this.colVector.x;
    if (this.colVector.x < 0) {
      this.colHullX.x += this.colVector.x;
    }
    this.colHullY.x = this.x;
    this.colHullY.height += this.colVector.y > 0 ? this.colVector.y : -this.colVector.y;
    if (this.colVector.y < 0) {
      this.colHullY.y += this.colVector.y;
    }
  }
  public flickering(): any {
    return this._flickerTimer >= 0;
  }
  public hitRight(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitLeft(param1, param2);
  }
  public setVelocity(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.velocity.x = Math.cos(param1) * param2;
    this.velocity.y = Math.sin(param1) * param2;
  }
  public destroy(): any {
  }
  public getScreenXY(param1: any = null): any {
    if (param1 == null) {
      param1 = new (FlxPoint as any)();
    }
    param1.x = Number(FlxU.floor(this.x + FlxU.roundingError) + FlxU.floor(FlxG.scroll.x * this.scrollFactor.x));
    param1.y = Number(FlxU.floor(this.y + FlxU.roundingError) + FlxU.floor(FlxG.scroll.y * this.scrollFactor.y));
    return param1;
  }
  public flicker(param1: any = 1): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    this._flickerTimer = Number(param1);
    if (this._flickerTimer < 0) {
      this._flicker = false;
      this.visible = true;
    }
  }
}
