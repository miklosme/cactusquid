// Generated from decompiled/hot-throttle/scripts/House.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { House_ImgHouse } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class House extends FlxSprite {
  private ImgHouse: any = House_ImgHouse;
  static override toString(): string { return "[class House]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgHouse, false, false, 160);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.randomFrame();
    this.offset.x = 7;
    this.offset.y = 116;
    this.width = 146;
    this.height = 43;
    this.x += this.offset.x + 4;
    this.y += this.offset.y - 8;
  }
}
