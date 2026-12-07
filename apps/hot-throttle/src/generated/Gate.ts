// Generated from decompiled/hot-throttle/scripts/Gate.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global } from "@cactusquid/flixel";
import { Gate_ImgGate } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Gate extends FlxSprite {
  private ImgGate: any = Gate_ImgGate;
  static override toString(): string { return "[class Gate]"; }
  constructor(param1: any, param2: any) {
    super(param1, param2);
    this.loadGraphic(this.ImgGate, false, false, 32, 32);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
  }
}
