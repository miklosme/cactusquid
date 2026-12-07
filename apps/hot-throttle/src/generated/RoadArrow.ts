// Generated from decompiled/hot-throttle/scripts/RoadArrow.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global } from "@cactusquid/flixel";
import { RoadArrow_ImgArrow } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class RoadArrow extends FlxSprite {
  private ImgArrow: any = RoadArrow_ImgArrow;
  static override toString(): string { return "[class RoadArrow]"; }
  constructor(param1: any, param2: any, param3: any = 0, param4: any = 1, param5: any = 1) {
    super(param1, param2);
    this.loadGraphic(this.ImgArrow, false, false, 32);
    as3Global._restart = 0;
    this.scale.x = param4;
    this.scale.y = param5;
    this.solid = true;
    this.fixed = true;
    this.angle = param3;
  }
}
