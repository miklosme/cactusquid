// Generated from decompiled/hot-throttle/scripts/Camera.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3BindIfFn } from "@cactusquid/flixel";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class Camera extends FlxSprite {
  public targetAngle: any = NaN;
  public maxHeight: any = 10000;
  public stopped: any = false;
  public point: any = null;
  public target: any = null;
  public camSpeed: any = NaN;
  public camSpeedMultiplier: any = 5;
  public maxWidth: any = 10000;
  public lastcameraAngle: any = 0;
  static override toString(): string { return "[class Camera]"; }
  constructor(param1: any, param2: any, param3: any = null) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    super(param1, param2);
    this.target = param3;
    FlxG.followBounds(0, 0, 2880, 2880);
    this.point = new (FlxPoint as any)(0, 0);
    this.exists = true;
    this.visible = false;
    this.velocity.x = Number(this.velocity.y = 0);
    TweenLite.killTweensOf(this);
  }
  public override update(): any {
    if (this.target != null) {
      if (this.stopped == true) {
        if (this.camSpeedMultiplier > 0) {
          this.camSpeedMultiplier -= 7 * FlxG.elapsed;
        }
        if (this.camSpeedMultiplier < 0) {
          this.camSpeedMultiplier = 0;
        }
        this.targetAngle = Number(this.target.move_angle);
      } else {
        this.targetAngle = Number(this.target.move_angle);
        this.lastcameraAngle = Number(this.targetAngle);
      }
      if (as3BindIfFn(this.target, "start") == true) {
        if (this.stopped == false) {
          this.camSpeedMultiplier = 5;
        }
        this.point.x = this.target.x + 12 + Math.cos(this.targetAngle) * 120;
        this.point.y = this.target.y + 12 + Math.sin(this.targetAngle) * 120;
      } else {
        this.point.x = this.target.x + 60;
        this.point.y = this.target.y + 40;
      }
      this.targetAngle = Number(Math.atan2(this.point.y - this.y, this.point.x - this.x));
      this.camSpeed = Number(FlxU.point_distance(this.x, this.y, this.point.x, this.point.y) * this.camSpeedMultiplier);
      if (FlxU.point_distance(this.x, this.y, this.point.x, this.point.y) < 2) {
        this.velocity.x = Number(this.velocity.y = 0);
      } else {
        this.x += Math.cos(this.targetAngle) * this.camSpeed * FlxG.elapsed;
        this.y += Math.sin(this.targetAngle) * this.camSpeed * FlxG.elapsed;
      }
    }
    FlxG.scroll.x = -(this.x - 200);
    FlxG.scroll.y = -(this.y - 150);
    if (FlxG.scroll.y > 0) {
      FlxG.scroll.y = 0;
    }
    if (FlxG.scroll.x > 0) {
      FlxG.scroll.x = 0;
    }
    if (-FlxG.scroll.y > this.maxHeight - 300) {
      FlxG.scroll.y = -(this.maxHeight - 300);
    }
    if (-FlxG.scroll.x > this.maxWidth - 400) {
      FlxG.scroll.x = -(this.maxWidth - 400);
    }
    super.update();
  }
  public stop(): any {
    TweenLite.killTweensOf(this, false);
    TweenLite.killTweensOf(this.target, false);
    this.stopped = true;
  }
}
