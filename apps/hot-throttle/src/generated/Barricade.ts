// Generated from decompiled/hot-throttle/scripts/Barricade.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Barricade_ImgBarricade } from "./embeds.ts";
import { Obstacle } from "./Obstacle.ts";

export class Barricade extends Obstacle {
  private ImgBarricade: any = Barricade_ImgBarricade;
  static override toString(): string { return "[class Barricade]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgBarricade, false, false, 32);
    as3Global._restart = 0;
    this.alpha = 1;
    this.solid = true;
    this.fixed = true;
  }
}
