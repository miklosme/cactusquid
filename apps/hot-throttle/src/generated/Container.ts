// Generated from decompiled/hot-throttle/scripts/Container.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Container_ImgContainer } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Container extends FlxSprite {
  private ImgContainer: any = Container_ImgContainer;
  static override toString(): string { return "[class Container]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgContainer, false, false, 64, 96);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
  }
}
