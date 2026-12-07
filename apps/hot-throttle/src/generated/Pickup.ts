// Generated from decompiled/hot-throttle/scripts/Pickup.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int } from "@cactusquid/flixel";
import { Pickup_ImgPickup } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class Pickup extends Obstacle {
  public respawnTimer: any = 5;
  private ImgPickup: any = Pickup_ImgPickup;
  static override toString(): string { return "[class Pickup]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgPickup, true, false, 20, 20);
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.obstacleType = 1;
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7], 10 + FlxU.randomInt(5), true);
    this.play("idle");
  }
  public override runnerCollide(param1: any = null): any {
  }
  public override update(): any {
    super.update();
    this.respawnTimer -= FlxG.elapsed;
    if (this.respawnTimer < 0) {
      this.alpha = 1;
    }
  }
  public pickedUp(param1: any): any {
    this.alpha = 0;
    this.respawnTimer = 3.5;
    if (param1.human) {
      FlxG.play(Assets.SndPickUpPowerup);
    }
  }
}
