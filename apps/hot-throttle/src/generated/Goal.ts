// Generated from decompiled/hot-throttle/scripts/Goal.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Goal_ImgDiagonalGoal, Goal_ImgGoal } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Goal extends FlxSprite {
  private ImgDiagonalGoal: any = Goal_ImgDiagonalGoal;
  private ImgGoal: any = Goal_ImgGoal;
  static override toString(): string { return "[class Goal]"; }
  constructor(param1: any, param2: any, param3: any = 0) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    super(param1, param2);
    if (param3 == 0) {
      this.loadGraphic(this.ImgGoal, false, false, 96);
    } else {
      this.loadGraphic(this.ImgDiagonalGoal, false, false, 96);
      this.y -= 64;
      this.x -= 18;
    }
    as3Global._restart = 0;
    this.solid = false;
    this.fixed = true;
  }
}
