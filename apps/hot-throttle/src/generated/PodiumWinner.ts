// Generated from decompiled/hot-throttle/scripts/PodiumWinner.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, as3Int } from "@cactusquid/flixel";
import { PodiumWinner_ImgWinner } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxText } from "./org/flixel/FlxText.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class PodiumWinner extends FlxSprite {
  private ImgWinner: any = PodiumWinner_ImgWinner;
  public name: any = null;
  static override toString(): string { return "[class PodiumWinner]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (param3 !== null && typeof param3 !== "string") param3 = as3CoerceString(param3);
    super(param1, param2);
    this.loadGraphic(this.ImgWinner, false, false, 64);
    this.solid = false;
    this.fixed = true;
    this.addAnimation("dance", [0, 1, 2, 3], 7 + FlxU.randomInt(4));
    this.play("dance");
    this.name = new (FlxText as any)(this.x - 34, this.y + 70, 128, param3).setFormat(null, 8, 16777215, "center", 0);
    this.name.shadow = 1;
  }
}
