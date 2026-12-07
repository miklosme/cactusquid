// Generated from decompiled/hot-throttle/scripts/SmallHouse.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { SmallHouse_ImgFoodCart, SmallHouse_ImgSmallHouse } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class SmallHouse extends FlxSprite {
  private ImgFoodCart: any = SmallHouse_ImgFoodCart;
  private ImgSmallHouse: any = SmallHouse_ImgSmallHouse;
  static override toString(): string { return "[class SmallHouse]"; }
  constructor(param1: any, param2: any, param3: any = 0) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    super(param1, param2);
    if (param3 == 0) {
      this.loadGraphic(this.ImgSmallHouse, false, false, 160);
    } else {
      this.loadGraphic(this.ImgFoodCart, false, false, 160);
    }
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.randomFrame();
  }
}
