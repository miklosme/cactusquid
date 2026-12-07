// Generated from decompiled/hot-throttle/scripts/WayPoint.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { WayPoint_ImgWaypoint } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class WayPoint extends FlxSprite {
  private ImgWaypoint: any = WayPoint_ImgWaypoint;
  static override toString(): string { return "[class WayPoint]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgWaypoint, false, false, 32);
    as3Global._restart = 0;
    this.alpha = 0;
    this.solid = false;
    this.fixed = true;
  }
}
