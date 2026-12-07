// Generated from decompiled/hot-throttle/scripts/SnapClam.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { SnapClam_ImgClam } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { Obstacle } from "./Obstacle.ts";

export class SnapClam extends Obstacle {
  private ImgClam: any = SnapClam_ImgClam;
  public angryTime: any = 0;
  static override toString(): string { return "[class SnapClam]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgClam, false, false, 48, 32);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.addAnimation("idle", [0], 12);
    this.addAnimation("snap", [0, 1, 2, 3, 4, 5, 6, 7], 18);
    this.play("idle");
  }
  public override runnerCollide(param1: any = null): any {
    if (this.angryTime <= 0) {
      this.play("snap");
      this.angryTime = 0.4;
    }
  }
  public override update(): any {
    super.update();
    if (this.angryTime > 0) {
      this.angryTime -= FlxG.elapsed;
      if (this.angryTime <= 0) {
        this.play("idle");
      }
    }
  }
}
