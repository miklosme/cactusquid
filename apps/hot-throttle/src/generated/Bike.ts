// Generated from decompiled/hot-throttle/scripts/Bike.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Bike_ImgBike } from "./embeds.ts";
import { Obstacle } from "./Obstacle.ts";

export class Bike extends Obstacle {
  private ImgBike: any = Bike_ImgBike;
  static override toString(): string { return "[class Bike]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgBike, false, false, 32);
    as3Global._restart = 0;
    this.alpha = 1;
    this.solid = true;
    this.fixed = true;
  }
}
