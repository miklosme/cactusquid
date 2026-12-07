// Generated from decompiled/hot-throttle/scripts/FenceVert.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { FenceVert_ImgFenceVert } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class FenceVert extends FlxSprite {
  private ImgFenceVert: any = FenceVert_ImgFenceVert;
  static override toString(): string { return "[class FenceVert]"; }
  constructor(param1: any, param2: any) {
    super(param1, param2);
    this.loadGraphic(this.ImgFenceVert, false, false, 32);
    this.solid = true;
    this.fixed = true;
    this.width = 4;
    this.offset.x = 3;
  }
}
