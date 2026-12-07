// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxPause.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { getClassByName } from "@cactusquid/flixel";
import { FlxPause_ImgKey0, FlxPause_ImgKeyMinus, FlxPause_ImgKeyP, FlxPause_ImgKeyPlus } from "../../../embeds.ts";
import { FlxG } from "../FlxG.ts";
import { FlxGroup } from "../FlxGroup.ts";

export class FlxPause extends FlxGroup {
  private ImgKeyP: any = FlxPause_ImgKeyP;
  private ImgKey0: any = FlxPause_ImgKey0;
  private ImgKeyPlus: any = FlxPause_ImgKeyPlus;
  private ImgKeyMinus: any = FlxPause_ImgKeyMinus;
  static override toString(): string { return "[class FlxPause]"; }
  constructor() {
    var _loc1_: any = 0;
    super();
    this.scrollFactor.x = 0;
    this.scrollFactor.y = 0;
    _loc1_ = 200;
    var _loc2_: any = 40;
    this.x = Number((FlxG.width - _loc1_) / 2);
    this.y = Number((FlxG.height - _loc2_) / 2);
    var _loc3_: any = new ((getClassByName("FlxText") as any) as any)(0, 10, _loc1_, "PAUSED");
    _loc3_.setFormat(null, 32, 16777215, "center");
    _loc3_.shadow = 1;
    this.add(_loc3_, true);
  }
}
