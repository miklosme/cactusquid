// Generated from decompiled/hot-throttle/scripts/SmudgeBot.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3Bind, as3Int } from "@cactusquid/flixel";
import { SmudgeBot_ImgPuke, SmudgeBot_ImgRun } from "./embeds.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class SmudgeBot extends Obstacle {
  private ImgPuke: any = SmudgeBot_ImgPuke;
  private ImgRun: any = SmudgeBot_ImgRun;
  public oldVelocity: any = new (FlxPoint as any)();
  public angryTime: any = 0;
  public move_speed: any = 100;
  static override toString(): string { return "[class SmudgeBot]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    var _loc3_: any = Number(NaN);
    super(param1, param2);
    this.loadGraphic(this.ImgRun, true, true, 48, 48);
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.addAnimation("run", [0, 1, 2, 3, 4, 5, 6, 7], 12);
    this.addAnimation("puke", [0, 1, 2, 3, 4, 5, 6, 7, 8], 14, false);
    this.play("run");
    _loc3_ = Number(45.1 * FlxU.randomInt(8) / 57.2957795);
    this.velocity.x = Number(Math.cos(_loc3_) * this.move_speed);
    this.velocity.y = Number(Math.sin(_loc3_) * this.move_speed);
    TweenLite.delayedCall(1.8 + FlxU.random() * 4, as3Bind(this, "puke"));
  }
  public override hitObject(param1: any): any {
  }
  public hitVert(param1: any): any {
    if (param1.fixed == true) {
      this.velocity.y *= -1;
    }
  }
  public override update(): any {
    super.update();
  }
  public resume(): any {
    var _loc1_: any = Number(NaN);
    this.loadGraphic(this.ImgRun, true, true, 48, 48);
    this.play("run");
    this.velocity.x = Number(this.oldVelocity.x);
    this.velocity.y = Number(this.oldVelocity.y);
    this.x += 16;
    TweenLite.delayedCall(1.8 + FlxU.random() * 1.8, as3Bind(this, "puke"));
    _loc1_ = Number(45.1 * FlxU.randomInt(8) / 57.2957795);
    this.velocity.x = Number(Math.cos(_loc1_) * this.move_speed);
    this.velocity.y = Number(Math.sin(_loc1_) * this.move_speed);
  }
  public override hitTop(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (this.velocity.y < 0) {
      this.hitVert(param1);
    }
  }
  public override runnerCollide(param1: any = null): any {
  }
  public override hitRight(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (this.velocity.x > 0) {
      this.hitHor(param1);
    }
  }
  public hitHor(param1: any): any {
    if (param1.fixed == true) {
      this.velocity.x *= -1;
    }
  }
  public override hitLeft(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (this.velocity.x < 0) {
      this.hitHor(param1);
    }
  }
  public override preCollide(param1: any): any {
    this.collideLeft = Boolean(this.collideRight = Boolean(this.collideTop = Boolean(this.collideBottom = true)));
    if (param1.width == 33 && param1.height == 38 || param1.width == 44 && param1.height == 32) {
      this.collideLeft = Boolean(this.collideRight = Boolean(this.collideTop = Boolean(this.collideBottom = false)));
    }
    super.preCollide(param1);
  }
  public override hitBottom(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    if (this.velocity.y > 0) {
      this.hitVert(param1);
    }
  }
  public puke(): any {
    this.loadGraphic(this.ImgPuke, true, true, 64, 48);
    this.play("puke");
    this.oldVelocity.x = this.velocity.x;
    this.oldVelocity.y = this.velocity.y;
    this.x -= 16;
    this.velocity.x = Number(this.velocity.y = 0);
    TweenLite.delayedCall(1.9 + FlxU.random() * 0.3, as3Bind(this, "resume"));
  }
}
