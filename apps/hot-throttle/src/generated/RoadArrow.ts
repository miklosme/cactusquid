// Generated from decompiled/hot-throttle/scripts/RoadArrow.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { RoadArrow_ImgArrow } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class RoadArrow extends FlxSprite {
  private ImgArrow: any = RoadArrow_ImgArrow;
  static override toString(): string { return "[class RoadArrow]"; }
  constructor(param1: any, param2: any, param3: any = 0, param4: any = 1, param5: any = 1) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (typeof param5 !== "number") param5 = Number(param5);
    super(param1, param2);
    this.loadGraphic(this.ImgArrow, false, false, 32);
    as3Global._restart = 0;
    this.scale.x = Number(param4);
    this.scale.y = Number(param5);
    this.solid = true;
    this.fixed = true;
    this.angle = Number(param3);
  }
}
