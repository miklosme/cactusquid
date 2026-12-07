// Generated from decompiled/hot-throttle/scripts/CarrierBot.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { CarrierBot_ImgCarrierSmoke, CarrierBot_ImgCarrierWalk } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class CarrierBot extends Obstacle {
  public nextSmoke: any = 100;
  public walkSpeed: any = 150;
  public smoking: any = false;
  public angryTime: any = 0;
  private ImgCarrierSmoke: any = CarrierBot_ImgCarrierSmoke;
  private ImgCarrierWalk: any = CarrierBot_ImgCarrierWalk;
  static override toString(): string { return "[class CarrierBot]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgCarrierWalk, true, true, 96, 96);
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.velocity.x = Number(this.walkSpeed);
    this.offset.y = Number(this.height / 2);
    this.nextSmoke = Number(1 + FlxU.randomInt(8));
    this.addAnimation("walk", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 20);
    this.addAnimation("smoke", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 9, false);
    this.play("walk");
  }
  public override update(): any {
    super.update();
    this.nextSmoke -= FlxG.elapsed;
    this.yHeight = Number(this.y + 50);
    if (this.nextSmoke <= 0 && this.smoking == false) {
      this.smoking = true;
      this.loadGraphic(this.ImgCarrierSmoke, true, true, 96, 96);
      this.play("smoke");
      this.walkSpeed = Number(-this.velocity.x);
      this.velocity.x = 0;
    }
    if (this.smoking == true && this.finished) {
      this.smoking = false;
      this.nextSmoke = Number(1 + FlxU.randomInt(8));
      this.loadGraphic(this.ImgCarrierWalk, true, true, 96, 96);
      this.play("walk");
      this.velocity.x = Number(this.walkSpeed);
      if (this.velocity.x < 0) {
        this.facing = as3Uint(CarrierBot.LEFT);
      } else {
        this.facing = as3Uint(CarrierBot.RIGHT);
      }
    }
  }
  public override hitObject(param1: any): any {
    this.velocity.x = Number(-this.velocity.x);
    if (this.velocity.x < 0) {
      this.facing = as3Uint(CarrierBot.LEFT);
    } else {
      this.facing = as3Uint(CarrierBot.RIGHT);
    }
  }
}
