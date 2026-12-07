// Generated from decompiled/hot-throttle/scripts/PukeBot.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3As, as3Bind, as3Global, as3Int, getClassByName } from "@cactusquid/flixel";
import { PukeBot_ImgPuke, PukeBot_ImgRun } from "./embeds.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { Obstacle } from "./Obstacle.ts";

export class PukeBot extends Obstacle {
  private ImgPuke: any = PukeBot_ImgPuke;
  private ImgRun: any = PukeBot_ImgRun;
  public oldVelocity: any = new (FlxPoint as any)();
  public angryTime: any = 0;
  public move_speed: any = 50;
  static override toString(): string { return "[class PukeBot]"; }
  constructor(param1: any, param2: any) {
    var _loc3_: any = NaN;
    super(param1, param2);
    this.loadGraphic(this.ImgRun, true, true, 64, 72);
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.addAnimation("run", [0, 1, 2, 3, 4, 5, 6], 10);
    this.addAnimation("puke", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 16, false);
    this.play("run");
    _loc3_ = (45 + 90 * FlxU.randomInt(10)) / 57.2957795;
    this.velocity.x = Math.cos(_loc3_) * this.move_speed;
    this.velocity.y = Math.sin(_loc3_) * this.move_speed;
    TweenLite.delayedCall(1.8 + FlxU.random() * 4, as3Bind(this, "puke"));
  }
  public override hitObject(param1: any): any {
    if (param1.fixed == true) {
      if (this.velocity.x < 0) {
        this.facing = as3Global.LEFT;
      } else {
        this.facing = as3Global.RIGHT;
      }
    }
  }
  public hitVert(param1: any): any {
    if (param1.fixed == true) {
      this.velocity.y *= -1;
      if (this.velocity.x < 0) {
        this.facing = as3Global.LEFT;
      } else {
        this.facing = as3Global.RIGHT;
      }
    }
  }
  public override destroy(): any {
    super.destroy();
    TweenLite.killDelayedCallsTo(as3Bind(this, "puke"));
    TweenLite.killDelayedCallsTo(as3Bind(this, "resume"));
    TweenLite.killDelayedCallsTo(as3Bind(this, "makePuke"));
  }
  public override update(): any {
    super.update();
  }
  public makePuke(): any {
    var _loc1_: any = as3Int(-2);
    if (this.facing == as3Global.RIGHT) {
      _loc1_ += 23;
    }
    (as3As(GameData.playstate.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createVomitPuddle(this.x + _loc1_, this.y + 50, 4294918399, 5);
  }
  public override hitTop(param1: any, param2: any): any {
    if (this.velocity.y < 0) {
      this.hitVert(param1);
    }
  }
  public resume(): any {
    this.loadGraphic(this.ImgRun, true, true, 64, 72);
    this.play("run");
    this.velocity.x = this.oldVelocity.x;
    this.velocity.y = this.oldVelocity.y;
    TweenLite.delayedCall(1.8 + FlxU.random() * 4, as3Bind(this, "puke"));
  }
  public override runnerCollide(param1: any = null): any {
  }
  public override hitRight(param1: any, param2: any): any {
    if (this.velocity.x > 0) {
      this.hitHor(param1);
    }
  }
  public hitHor(param1: any): any {
    if (param1.fixed == true) {
      this.velocity.x *= -1;
      if (this.velocity.x < 0) {
        this.facing = as3Global.LEFT;
      } else {
        this.facing = as3Global.RIGHT;
      }
    }
  }
  public override hitLeft(param1: any, param2: any): any {
    if (this.velocity.x < 0) {
      this.hitHor(param1);
    }
  }
  public override preCollide(param1: any): any {
    if (param1.width == 33 && param1.height == 38 || param1.width == 44 && param1.height == 32) {
      this.collideLeft = this.collideRight = this.collideTop = this.collideBottom = false;
    } else {
      this.collideLeft = this.collideRight = this.collideTop = this.collideBottom = true;
    }
    super.preCollide(param1);
  }
  public override hitBottom(param1: any, param2: any): any {
    if (this.velocity.y > 0) {
      this.hitVert(param1);
    }
  }
  public puke(): any {
    this.loadGraphic(this.ImgPuke, true, true, 64, 72);
    this.play("puke");
    this.oldVelocity.x = this.velocity.x;
    this.oldVelocity.y = this.velocity.y;
    this.velocity.x = this.velocity.y = 0;
    TweenLite.delayedCall(1.9 + FlxU.random() * 0.3, as3Bind(this, "resume"));
    TweenLite.delayedCall(0.75, as3Bind(this, "makePuke"));
  }
}
