// Generated from decompiled/hot-throttle/scripts/Bird.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Bird_ImgBird, Bird_ImgBirdFLy } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class Bird extends Obstacle {
  public move_angle: any = 0;
  public lifetime: any = 10;
  public activated: any = false;
  private ImgBirdFLy: any = Bird_ImgBirdFLy;
  public move_speed: any = 0;
  public animationDirection: any = 1;
  private ImgBird: any = Bird_ImgBird;
  static override toString(): string { return "[class Bird]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.obstacleType = 22;
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.loadGraphic(this.ImgBird, true, true, 12, 12);
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 12 + FlxU.randomInt(3));
    this.addAnimation("fly", [0, 1, 2, 3], 14);
    this.play("idle");
    this.activated = false;
    this.x -= 16 + 71;
    this.y -= 16 + 71;
    this.width = 190;
    this.height = 190;
    this.offset.x -= 81;
    this.offset.y -= 81;
    if (FlxU.randomInt(11) >= 5) {
      this.facing = as3Uint(Bird.LEFT);
    }
  }
  public override update(): any {
    super.update();
    if (this.activated == true) {
      if (this.move_speed < 350) {
        this.move_speed += 280 * FlxG.elapsed;
        this.setAnimationFramerate("fly", this.move_speed * 0.1);
      }
      this.updateMovement();
      this.lifetime -= FlxG.elapsed;
      if (this.lifetime <= 0) {
        this.exists = false;
      }
    }
  }
  public override hitObject(param1: any): any {
  }
  public override runnerCollide(param1: any = null): any {
    if (this.activated == false) {
      this.activated = true;
      this.loadGraphic(this.ImgBirdFLy, true, true, 16, 12);
      this.play("fly");
      this.move_angle = Number(-(45 + FlxU.randomInt(91) / 57.2957795));
    }
  }
  public updateMovement(): any {
    if (this.move_speed < 0) {
      this.move_speed = 0;
    }
    this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
    this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
    if (this.velocity.x < 0) {
      this.facing = as3Uint(Bird.LEFT);
    } else {
      this.facing = as3Uint(Bird.RIGHT);
    }
  }
}
