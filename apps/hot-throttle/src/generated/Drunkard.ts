// Generated from decompiled/hot-throttle/scripts/Drunkard.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Drunkard_ImgDrunkard, Drunkard_ImgDrunkardThrow } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { Obstacle } from "./Obstacle.ts";

export class Drunkard extends Obstacle {
  public justThrew: any = false;
  public nextAnimation: any = 0.3;
  private ImgDrunkard: any = Drunkard_ImgDrunkard;
  private ImgDrunkardThrow: any = Drunkard_ImgDrunkardThrow;
  public idle: any = false;
  static override toString(): string { return "[class Drunkard]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgDrunkard, false, false, 33, 38);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.x -= 16;
    this.y -= 32;
    this.addAnimation("idle", [0], 12);
    this.addAnimation("drink", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 12);
    this.addAnimation("throw", [0, 1, 2, 3], 12);
    this.play("drink");
  }
  public override update(): any {
    super.update();
    if (this.finished && this.nextAnimation <= 0) {
      this.play("idle");
      this.finished = false;
      this.nextAnimation = Number(FlxU.random() * 0.4);
      this.idle = true;
      if (this.justThrew) {
        GameData.playstate.tempObstacles.getFirstAvail().createBottle(this.x + 16, this.y + 5);
      }
    }
    this.nextAnimation -= FlxG.elapsed;
    if (this.nextAnimation <= 0 && this.idle) {
      this.idle = false;
      if (FlxU.random() < 0.6 && this.justThrew == false) {
        this.throwBottle();
      } else {
        this.loadGraphic(this.ImgDrunkard, false, false, 33, 38);
        this.play("drink");
        this.finished = false;
        this.justThrew = false;
      }
    }
  }
  public throwBottle(): any {
    this.loadGraphic(this.ImgDrunkardThrow, false, false, 33, 38);
    this.play("throw");
    this.justThrew = true;
  }
  public override runnerCollide(param1: any = null): any {
  }
}
