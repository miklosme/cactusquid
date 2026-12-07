// Generated from decompiled/hot-throttle/scripts/BeachObstacle.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int, as3Uint } from "@cactusquid/flixel";
import { BeachObstacle_ImgEmptySunchair, BeachObstacle_ImgGirlInSunchair, BeachObstacle_ImgParasol } from "./embeds.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class BeachObstacle extends Obstacle {
  private ImgEmptySunchair: any = BeachObstacle_ImgEmptySunchair;
  private ImgGirlInSunchair: any = BeachObstacle_ImgGirlInSunchair;
  private ImgParasol: any = BeachObstacle_ImgParasol;
  static override toString(): string { return "[class BeachObstacle]"; }
  constructor(param1: any, param2: any, param3: any = 0) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    super(param1, param2);
    if (param3 == 0) {
      this.loadGraphic(this.ImgEmptySunchair, false, true, 48, 32);
    } else if (param3 == 1) {
      this.loadGraphic(this.ImgGirlInSunchair, false, true, 48, 32);
    } else if (param3 == 2) {
      this.loadGraphic(this.ImgParasol, false, true, 64, 64);
    }
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.randomFrame();
    if (FlxU.randomInt(6) > 3) {
      this.facing = as3Uint(BeachObstacle.LEFT);
    }
  }
}
