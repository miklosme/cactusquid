// Generated from decompiled/hot-throttle/scripts/Monster.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Monster_ImgMonsterIdle, Monster_ImgMonsterRun } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { Obstacle } from "./Obstacle.ts";

export class Monster extends Obstacle {
  private targetAngle: any = 0;
  public parentState: any = null;
  public target: any = null;
  private ImgMonsterRun: any = Monster_ImgMonsterRun;
  public move_speed: any = 0;
  public checkTimer: any = 0;
  public move_angle: any = 0;
  public chasing: any = false;
  private ImgMonsterIdle: any = Monster_ImgMonsterIdle;
  public walkSpeed: any = 48;
  static override toString(): string { return "[class Monster]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgMonsterIdle, true, true, 64, 65);
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 14);
    this.addAnimation("runDown", [0, 1, 2, 3], 14);
    this.addAnimation("runUp", [4, 5, 6, 7], 14);
    this.chasing = false;
    this.parentState = param3;
    this.height = 20;
    this.offset.y = 20;
    this.y += this.offset.y;
    this.play("sit");
    this.checkTimer = Number(FlxU.random());
  }
  public override update(): any {
    super.update();
    this.checkTimer -= FlxG.elapsed;
    if (this.checkTimer < 0) {
      this.targetCheck();
    }
    if (this.chasing) {
      this.motion_add(this.targetAngle, 17.5);
      if (this.move_speed > 170) {
        this.move_speed = 170;
      }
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
    if (this.move_speed > 0 && this.chasing == false) {
      this.move_speed -= 600 * FlxG.elapsed;
    }
    if (this.move_speed < 0) {
      this.move_speed = 0;
    }
    if (Math.abs(this.velocity.x) > 0.001 || Math.abs(this.velocity.y) > 0.001) {
      this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
      this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
      if (this.velocity.x < 0) {
        this.facing = as3Uint(Monster.LEFT);
      } else {
        this.facing = as3Uint(Monster.RIGHT);
      }
      if (this.chasing) {
        if (this.velocity.y < 0) {
          this.play("runUp");
        } else {
          this.play("runDown");
        }
      }
    }
  }
  public override runnerCollide(param1: any = null): any {
  }
  public targetCheck(): any {
    if (this.exists == true) {
      this.target = FlxU.closest_entity_in_box(GameData.playstate.racers, this.x, this.y, this.x - 100, this.y - 100, this.x + 100, this.y + 100);
      this.checkTimer = 0.125;
      if (this.parentState != null) {
        if (this.target != null) {
          if (this.chasing == false) {
            this.chasing = true;
            this.loadGraphic(this.ImgMonsterRun, true, true, 64, 65);
            this.play("runUp");
          }
          this.targetAngle = Number(Math.atan2(this.target.y + 0.5 * this.target.width - this.y - 0.5 * this.width, this.target.x + 0.5 * this.target.width - this.x - 0.5 * this.width));
        } else if (this.chasing == true) {
          this.chasing = false;
          this.loadGraphic(this.ImgMonsterIdle, true, true, 64, 65);
          this.play("idle");
        }
      }
    }
  }
  public override hitObject(param1: any): any {
  }
}
