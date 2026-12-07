// Generated from decompiled/hot-throttle/scripts/Flame.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int, as3Uint } from "@cactusquid/flixel";
import { Flame_ImgFlame } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class Flame extends FlxSprite {
  public lifetime: any = NaN;
  public parent: any = null;
  private ImgFlame: any = Flame_ImgFlame;
  public shadows: any = null;
  public totalElapsed: any = NaN;
  public nextFrame: any = 0.1;
  public colorRef: any = null;
  static override toString(): string { return "[class Flame]"; }
  constructor(param1: any, param2: any, param3: any = null, param4: any = null) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    var _loc5_: any = 0;
    var _loc6_: any = null;
    super(param1, param2);
    this.loadGraphic(this.ImgFlame, true, false, 12, 12);
    this.randomFrame();
    _loc5_ = 0;
    this.shadows = new (Array as any)();
    this.colorRef = param4;
    this.color = as3Uint(param4.color);
    this.velocity.y = Number((-3 - FlxU.randomInt(2)) * 32);
    this.angle = Number(-5 + FlxU.random() * 10);
    _loc5_ = 0;
    while (_loc5_ < 4) {
      _loc6_ = new (FlxSprite as any)(param1, param2);
      _loc6_.loadGraphic(this.ImgFlame, true, false, 12, 12);
      _loc6_.frame = as3Uint(this.frame);
      _loc6_.color = 4278190080;
      _loc6_.velocity = this.velocity;
      _loc6_.angle = Number(this.angle);
      if (_loc5_ == 0) {
        --_loc6_.x;
      }
      if (_loc5_ == 1) {
        ++_loc6_.x;
      }
      if (_loc5_ == 2) {
        --_loc6_.y;
      }
      if (_loc5_ == 3) {
        ++_loc6_.y;
      }
      _loc6_.exists = false;
      param3.add(_loc6_);
      this.shadows.push(_loc6_);
      _loc5_++;
    }
    this.exists = false;
    this.lifetime = 3;
    this.totalElapsed = Number(this.lifetime = 0);
  }
  public override update(): any {
    var _loc1_: any = 0;
    super.update();
    this.totalElapsed += FlxG.elapsed;
    this.lifetime -= FlxG.elapsed;
    this.nextFrame -= FlxG.elapsed;
    if (this.nextFrame < 0) {
      this.nextFrame = 0.1;
      var _loc3_: any = Number(this.frame + 1);
      this.frame = as3Uint(_loc3_);
      if (this.frame >= 4) {
        this.frame = 0;
      }
    }
    this.color = as3Uint(this.colorRef.color);
    if (this.scale.x > 0.1) {
      this.scale.x -= 0.067 * 32 * FlxG.elapsed;
    } else {
      this.exists = false;
      _loc1_ = 0;
      while (_loc1_ < 4) {
        this.shadows[_loc1_].exists = false;
        _loc1_++;
      }
    }
    this.scale.y = Number(this.scale.x * 2);
    _loc1_ = 0;
    while (_loc1_ < 4) {
      this.shadows[_loc1_].scale = this.scale;
      this.shadows[_loc1_].frame = this.frame;
      _loc1_++;
    }
  }
  public redo(param1: any, param2: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    var _loc3_: any = null;
    this.x = Number(param1);
    this.y = Number(param2);
    this.scale.x = Number(this.scale.y = 1);
    this.velocity.y = Number((-3 - FlxU.randomInt(2)) * 32);
    this.angle = Number(-5 + FlxU.random() * 10);
    this.exists = true;
    as3Global.i = 0;
    while (as3Global.i < 4) {
      _loc3_ = this.shadows[as3Global.i];
      _loc3_.x = Number(param1);
      _loc3_.y = Number(param2);
      _loc3_.exists = true;
      _loc3_.scale = this.scale;
      _loc3_.frame = as3Uint(this.frame);
      _loc3_.color = 4278190080;
      _loc3_.velocity = this.velocity;
      _loc3_.angle = Number(this.angle);
      if (as3Global.i == 0) {
        --_loc3_.x;
      }
      if (as3Global.i == 1) {
        ++_loc3_.x;
      }
      if (as3Global.i == 2) {
        --_loc3_.y;
      }
      if (as3Global.i == 3) {
        ++_loc3_.y;
      }
      var _loc5_: any = Number(as3Global.i + 1);
      as3Global.i = _loc5_;
    }
  }
}
