// Generated from decompiled/hot-throttle/scripts/Hatman.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3As, as3Global, as3Int, getClassByName } from "@cactusquid/flixel";
import { Hatman_ImgHatman, Hatman_ImgHatmanAngry, Hatman_ImgHatmanFall } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { GameData } from "./GameData.ts";
import { Obstacle } from "./Obstacle.ts";

export class Hatman extends Obstacle {
  private ImgHatman: any = Hatman_ImgHatman;
  public vomited: any = false;
  private ImgHatmanAngry: any = Hatman_ImgHatmanAngry;
  public playState: any = null;
  public angryTime: any = 0;
  private ImgHatmanFall: any = Hatman_ImgHatmanFall;
  public fell: any = false;
  static override toString(): string { return "[class Hatman]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgHatman, false, false, 32);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 12);
    this.addAnimation("knocked", [0, 1, 2, 3], 15);
    this.addAnimation("fall", [0, 1, 2, 3, 4, 5, 6, 7], 15, false);
    this.play("idle");
  }
  public override update(): any {
    super.update();
    if (this.angryTime > 0 && this.fell == false) {
      this.angryTime -= FlxG.elapsed;
      if (this.angryTime <= 0) {
        this.loadGraphic(this.ImgHatman, false, false, 32);
        this.play("idle");
      }
    } else if (this.fell == true && this.vomited == false && this.finished == true) {
      (as3As(GameData.playstate.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createVomitPuddle(this.x + 30, this.y + 20, 4294901760, 20);
      this.vomited = true;
    }
  }
  public override runnerCollide(param1: any = null): any {
    if (this.fell == false) {
      if (param1.move_speed > 312) {
        this.fell = true;
        this.playState = param1.playState;
        this.loadGraphic(this.ImgHatmanFall, false, true, 64, 36);
        this.play("fall");
        FlxG.play(Assets.SndOldManFall);
      } else if (this.angryTime <= 0) {
        this.loadGraphic(this.ImgHatmanAngry, false, false, 32);
        this.play("knocked");
        this.angryTime = 1.5;
      }
    }
  }
}
