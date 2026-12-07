// Generated from decompiled/hot-throttle/scripts/Inventory.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3As, as3Int, getClassByName } from "@cactusquid/flixel";
import { Inventory_ImgFart } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxObject } from "./org/flixel/FlxObject.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class Inventory extends FlxObject {
  public items: any = null;
  private ImgFart: any = Inventory_ImgFart;
  public myLayer: any = null;
  public parent: any = null;
  public itemDisplay: any = null;
  public yHeight: any = 0;
  public displayInventory: any = true;
  static override toString(): string { return "[class Inventory]"; }
  constructor(param1: any, param2: any) {
    super();
    this.myLayer = param2;
    this.parent = param1;
    this.x = Number(this.parent.x);
    this.y = Number(this.parent.y);
    this.itemDisplay = new (Array as any)();
    this.itemDisplay.push(param2.add(new ((getClassByName("InventoryPip") as any) as any)(this.x, this.y + 40)));
    this.itemDisplay.push(param2.add(new ((getClassByName("InventoryPip") as any) as any)(this.x + 12, this.y + 40)));
    this.itemDisplay.push(param2.add(new ((getClassByName("InventoryPip") as any) as any)(this.x + 24, this.y + 40)));
  }
  public push(): any {
    if (this.itemDisplay[0].frame == 0) {
      this.itemDisplay[0].frame = 1 + FlxU.randomInt(3);
    } else if (this.itemDisplay[1].frame == 0) {
      this.itemDisplay[1].frame = 1 + FlxU.randomInt(3);
    } else if (this.itemDisplay[2].frame == 0) {
      this.itemDisplay[2].frame = 1 + FlxU.randomInt(3);
    }
  }
  public useKnife(): any {
    var _loc1_: any = null;
    var _loc2_: any = null;
    var _loc3_: any = null;
    FlxG.play(Assets.SndThrowKnife);
    _loc1_ = (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, 4);
    _loc1_.setVelocity(this.parent.move_angle, this.parent.move_speed + 400);
    _loc1_.angularVelocity = 520;
    _loc1_.lifeTime = 2;
    _loc2_ = (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, 4);
    _loc2_.setVelocity(this.parent.move_angle - 0.13, this.parent.move_speed + 400);
    _loc2_.angularVelocity = 520;
    _loc2_.lifeTime = 2;
    _loc3_ = (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, 4);
    _loc3_.setVelocity(this.parent.move_angle + 0.13, this.parent.move_speed + 400);
    _loc3_.angularVelocity = 480;
    _loc3_.lifeTime = 2;
  }
  public useBeer(): any {
    FlxG.play(Assets.SndThrowBeer);
    (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createBeer(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, this.parent.move_angle, this.parent.move_speed + 400);
    (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createBeer(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, this.parent.move_angle - 0.13, this.parent.move_speed + 400);
    (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createBeer(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, this.parent.move_angle + 0.13, this.parent.move_speed + 400);
  }
  public override update(): any {
    this.x = Number(this.parent.x - 2);
    this.y = Number(this.parent.y + 40);
    this.yHeight = Number(this.y);
    this.itemDisplay[0].x = this.x + 0;
    this.itemDisplay[0].y = this.y;
    this.itemDisplay[1].x = this.x + 12;
    this.itemDisplay[1].y = this.y;
    this.itemDisplay[2].x = this.x + 24;
    this.itemDisplay[2].y = this.y;
  }
  public swap(): any {
    var _loc1_: any = 0;
    if (this.itemDisplay[0].frame != 0 && this.itemDisplay[1].frame != 0 && this.itemDisplay[2].frame != 0) {
      _loc1_ = as3Int(as3Int(this.itemDisplay[0].frame));
      this.itemDisplay[0].frame = this.itemDisplay[1].frame;
      this.itemDisplay[1].frame = this.itemDisplay[2].frame;
      this.itemDisplay[2].frame = _loc1_;
      FlxG.play(Assets.SndMenuChange);
    } else if (this.itemDisplay[0].frame != 0 && this.itemDisplay[1].frame != 0) {
      _loc1_ = as3Int(as3Int(this.itemDisplay[0].frame));
      this.itemDisplay[0].frame = this.itemDisplay[1].frame;
      this.itemDisplay[1].frame = _loc1_;
      FlxG.play(Assets.SndMenuChange);
    }
  }
  public useItem(): any {
    var _loc2_: any = null;
    var _loc1_: any = as3Int(this.pop());
    if (_loc1_ == 2) {
      this.useBeer();
    } else if (_loc1_ == 3) {
      this.useFart();
    } else if (_loc1_ == 4) {
      this.useKnife();
    } else {
      _loc2_ = (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.parent.x + this.parent.racerCenter.x, this.parent.y + this.parent.racerCenter.y, _loc1_);
      _loc2_.angle = Number(_loc2_.velocity.x = _loc2_.velocity.y = _loc2_.acceleration.x = _loc2_.acceleration.y = 0);
      FlxG.play(Assets.SndShit2);
    }
  }
  public pop(): any {
    var _loc1_: any = as3Int(as3Int(this.itemDisplay[0].frame));
    if (this.itemDisplay[0].frame != 0) {
      this.itemDisplay[0].frame = this.itemDisplay[1].frame;
      this.itemDisplay[1].frame = this.itemDisplay[2].frame;
      this.itemDisplay[2].frame = 0;
    }
    return as3Int(_loc1_);
  }
  public useFart(): any {
    var _loc1_: any = null;
    var _loc2_: any = 0;
    _loc2_ = as3Int(as3Int(FlxU.randomInt(3)));
    if (_loc2_ == 0) {
      FlxG.play(Assets.SndFart1);
    } else if (_loc2_ == 1) {
      FlxG.play(Assets.SndFart2);
    } else if (_loc2_ == 2) {
      FlxG.play(Assets.SndFart3);
    }
    _loc2_ = 0;
    while (_loc2_ < 4) {
      _loc1_ = (as3As(this.parent.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.parent.x + this.parent.racerCenter.x - 2 + FlxU.randomInt(4), this.parent.y + this.parent.racerCenter.y - 2 + FlxU.randomInt(4), 4);
      _loc1_.loadGraphic(this.ImgFart);
      _loc1_.obstacleType = 4;
      _loc1_.spawnTimer = 0.4;
      _loc1_.scale.x = _loc1_.scale.y = 1;
      _loc1_.velocity.x = _loc1_.velocity.y = 0;
      _loc1_.acceleration.x = _loc1_.acceleration.y = 0;
      TweenLite.to(_loc1_, 0.5, { "x": _loc1_.x - 40 + FlxU.randomInt(80), "y": _loc1_.y - 40 + FlxU.randomInt(80) });
      _loc1_.angularVelocity = Number(65 + FlxU.randomInt(65));
      if (FlxU.randomInt(10) > 5) {
        _loc1_.angularVelocity *= -1;
      }
      _loc1_.angle = Number(FlxU.randomInt(360));
      _loc1_.color = 4286078551;
      _loc2_++;
    }
  }
}
