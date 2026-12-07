// Generated from decompiled/hot-throttle/scripts/Woman.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Woman_ImgWomanAngry, Woman_ImgWomanWalk } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { Obstacle } from "./Obstacle.ts";

export class Woman extends Obstacle {
  private ImgWomanAngry: any = Woman_ImgWomanAngry;
  public walkSpeed: any = 48;
  private ImgWomanWalk: any = Woman_ImgWomanWalk;
  public angryTime: any = 0;
  static override toString(): string { return "[class Woman]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgWomanWalk, true, true, 32, 36);
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.velocity.x = Number(this.walkSpeed);
    this.addAnimation("walk", [0, 1, 2, 3], 10);
    this.addAnimation("knocked", [0, 1, 2, 3], 12);
    this.play("walk");
  }
  public override hitObject(param1: any): any {
    this.velocity.x = Number(-this.velocity.x);
    if (this.velocity.x < 0) {
      this.facing = as3Uint(Woman.LEFT);
    } else {
      this.facing = as3Uint(Woman.RIGHT);
    }
  }
  public override update(): any {
    super.update();
    if (this.angryTime > 0) {
      this.angryTime -= FlxG.elapsed;
      this.velocity.x = 0;
      if (this.angryTime <= 0) {
        this.loadGraphic(this.ImgWomanWalk, true, true, 32, 36);
        this.play("walk");
        this.velocity.x = Number(this.walkSpeed);
        if (this.velocity.x < 0) {
          this.facing = as3Uint(Woman.LEFT);
        } else {
          this.facing = as3Uint(Woman.RIGHT);
        }
      }
    }
  }
  public override runnerCollide(param1: any = null): any {
    if (this.angryTime <= 0) {
      this.loadGraphic(this.ImgWomanAngry, true, true, 32, 36);
      this.play("knocked");
      this.angryTime = 1.5;
    }
  }
}
