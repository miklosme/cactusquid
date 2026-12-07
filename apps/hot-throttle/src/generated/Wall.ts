// Generated from decompiled/hot-throttle/scripts/Wall.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Wall extends FlxSprite {
  static override toString(): string { return "[class Wall]"; }
  constructor(param1: any, param2: any, param3: any, param4: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    param4 = as3Int(param4);
    super(param1, param2);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.width = Number(param3);
    this.height = Number(param4);
    this.alpha = 0;
  }
}
