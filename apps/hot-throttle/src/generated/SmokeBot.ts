// Generated from decompiled/hot-throttle/scripts/SmokeBot.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { SmokeBot_ImgSmokeBot, SmokeBot_ImgSmokeBotAngry } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class SmokeBot extends Obstacle {
  private ImgSmokeBotAngry: any = SmokeBot_ImgSmokeBotAngry;
  private ImgSmokeBot: any = SmokeBot_ImgSmokeBot;
  public angryTime: any = 0;
  static override toString(): string { return "[class SmokeBot]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgSmokeBot, false, false, 32, 40);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.y += 40;
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 6 + FlxU.randomInt(6));
    this.addAnimation("knocked", [0, 1, 2, 3], 15);
    this.play("idle");
  }
  public override runnerCollide(param1: any = null): any {
    if (this.angryTime <= 0) {
      this.loadGraphic(this.ImgSmokeBotAngry, false, false, 32, 40);
      this.play("knocked");
      this.angryTime = 1.5;
    }
  }
  public override update(): any {
    super.update();
    if (this.angryTime > 0) {
      this.angryTime -= FlxG.elapsed;
      if (this.angryTime <= 0) {
        this.loadGraphic(this.ImgSmokeBot, false, false, 32, 40);
        this.play("idle");
      }
    }
  }
}
