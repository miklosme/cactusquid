// Generated from decompiled/hot-throttle/scripts/Wall.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global } from "@cactusquid/flixel";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Wall extends FlxSprite {
  static override toString(): string { return "[class Wall]"; }
  constructor(param1: any, param2: any, param3: any, param4: any) {
    super(param1, param2);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.width = param3;
    this.height = param4;
    this.alpha = 0;
  }
}
