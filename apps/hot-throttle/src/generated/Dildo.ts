// Generated from decompiled/hot-throttle/scripts/Dildo.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Dildo_ImgDildo, Dildo_ImgDildoRun } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class Dildo extends Obstacle {
  private targetAngle: any = 0;
  public parentState: any = null;
  public target: any = null;
  public idle: any = true;
  public move_speed: any = 0;
  private ImgDildoRun: any = Dildo_ImgDildoRun;
  public checkTimer: any = 0;
  public move_angle: any = 0;
  public start: any = null;
  public chasing: any = false;
  private ImgDildo: any = Dildo_ImgDildo;
  public walkSpeed: any = 48;
  static override toString(): string { return "[class Dildo]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgDildo, true, true, 24, 24);
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.chasing = false;
    this.parentState = param3;
    this.start = new (FlxPoint as any)(this.x, this.y);
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 12 + FlxU.randomInt(3));
    this.addAnimation("run", [0, 1, 2, 3], 16);
    this.play("idle");
    this.checkTimer = Number(FlxU.random());
  }
  public override update(): any {
    super.update();
    this.checkTimer -= FlxG.elapsed;
    if (!this.chasing) {
      if (!FlxU.point_in_box(this.x, this.y, this.start.x - 10, this.start.y - 10, this.start.x + 10, this.start.y + 10)) {
        this.motion_add(FlxU.point_direction(this.start.x, this.start.y, this.x, this.y), 5);
      } else if (this.idle == false) {
        this.loadGraphic(this.ImgDildo, true, false, 24, 24);
        this.play("idle");
        this.idle = true;
      }
    }
    this.chasing = false;
    if (this.move_speed > 175) {
      this.move_speed = 175;
    }
    this.updateMovement();
  }
  public motion_add(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
    this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
    this.velocity.x += Math.cos(param1) * 1.1 * param2;
    this.velocity.y += Math.sin(param1) * 1.1 * param2;
    this.move_angle = Number(Math.atan2(this.velocity.y, this.velocity.x));
    this.move_speed = Number(Math.sqrt(Math.pow(this.velocity.x, 2) + Math.pow(this.velocity.y, 2)));
  }
  public updateMovement(): any {
    if (this.move_speed > 0 && this.chasing == false && this.idle == true) {
      this.move_speed -= 600 * FlxG.elapsed;
    } else if (this.chasing == false && this.idle == false) {
      this.move_speed -= 100 * FlxG.elapsed;
    }
    if (this.move_speed < 0) {
      this.move_speed = 0;
    }
    if (Math.abs(this.velocity.x) > 0.001 || Math.abs(this.velocity.y) > 0.001) {
      this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
      this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
      if (this.velocity.x < 0) {
        this.facing = as3Uint(Dildo.LEFT);
      } else {
        this.facing = as3Uint(Dildo.RIGHT);
      }
    }
  }
  public override runnerCollide(param1: any = null): any {
    this.motion_add(FlxU.point_direction(param1.x + 20, param1.y + 20, this.x, this.y), 14);
    if (this.chasing == false) {
      this.loadGraphic(this.ImgDildoRun, true, false, 24, 24);
    }
    this.play("run");
    this.chasing = true;
    this.idle = false;
  }
  public targetCheck(): any {
    if (this.exists == true) {

    }
  }
  public override hitObject(param1: any): any {
  }
}
