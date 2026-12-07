// Generated from decompiled/hot-throttle/scripts/FenceHor.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { FenceHor_ImgFenceHor } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class FenceHor extends FlxSprite {
  private ImgFenceHor: any = FenceHor_ImgFenceHor;
  static override toString(): string { return "[class FenceHor]"; }
  constructor(param1: any, param2: any) {
    super(param1, param2);
    this.loadGraphic(this.ImgFenceHor, false, false);
    this.solid = true;
    this.fixed = true;
  }
}
