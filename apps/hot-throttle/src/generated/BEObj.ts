// Generated from decompiled/hot-throttle/scripts/BEObj.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int } from "@cactusquid/flixel";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class BEObj extends FlxSprite {
  public beType: any = 0;
  static override toString(): string { return "[class BEObj]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
  }
}
