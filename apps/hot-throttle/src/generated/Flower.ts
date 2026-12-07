// Generated from decompiled/hot-throttle/scripts/Flower.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int, as3Uint } from "@cactusquid/flixel";
import { Flower_ImgFlower, Flower_ImgManInHole } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class Flower extends Obstacle {
  private ImgManInHole: any = Flower_ImgManInHole;
  public checkTimer: any = 0;
  public maxFrame: any = 11;
  public animCounter: any = 0.1;
  public activated: any = false;
  public animationDirection: any = 1;
  private ImgFlower: any = Flower_ImgFlower;
  public manInHole: any = false;
  static override toString(): string { return "[class Flower]"; }
  constructor(param1: any, param2: any, param3: any = false) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    super(param1, param2);
    this.obstacleType = 22;
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.manInHole = Boolean(param3);
    if (this.manInHole == false) {
      this.loadGraphic(this.ImgFlower, true, false, 48, 48);
      this.x -= 65 + 22;
      this.y -= 79 + 22;
      this.activated = false;
      this.width = Number(130 + 44);
      this.height = Number(130 + 44);
      this.offset.x -= 41 + 22;
      this.offset.y -= 41 + 22;
      this.maxFrame = 10;
      this.chooseColor();
    } else {
      this.loadGraphic(this.ImgManInHole, true, false);
      this.activated = false;
      this.x -= 16 + 31;
      this.y -= 16 + 31;
      this.width = 130;
      this.height = 130;
      this.offset.x -= 41;
      this.offset.y -= 41;
      this.maxFrame = 14;
    }
    this.checkTimer = Number(FlxU.random());
  }
  public updateAnim(): any {
    this.animCounter -= FlxG.elapsed;
    if (this.animCounter <= 0) {
      if (this.manInHole) {
        as3Global.animCoutner = 0.045;
      } else {
        this.animCounter = 0.05;
      }
      if (this.animationDirection > 0) {
        if (this.frame < this.maxFrame) {
          var _loc2_: any = Number(this.frame + 1);
          this.frame = as3Uint(_loc2_);
        }
      } else if (this.frame > 0) {
        _loc2_ = Number(this.frame - 1);
        this.frame = as3Uint(_loc2_);
      }
    }
  }
  public chooseColor(): any {
    var _loc1_: any = as3Int(as3Int(FlxU.randomInt(10)));
    if (_loc1_ == 1) {
      this.color = 4294901760;
    }
    if (_loc1_ == 2) {
      this.color = 4288217343;
    }
    if (_loc1_ == 3) {
      this.color = 4294967295;
    }
    if (_loc1_ == 4) {
      this.color = 4278255360;
    }
    if (_loc1_ == 5) {
      this.color = 4278255615;
    }
    if (_loc1_ == 6) {
      this.color = 4294902015;
    }
    if (_loc1_ == 7) {
      this.color = 4278190335;
    }
    if (_loc1_ == 8) {
      this.color = 4294936576;
    }
    if (_loc1_ == 9) {
      this.color = 4294967040;
    }
  }
  public override runnerCollide(param1: any = null): any {
    this.checkTimer = 0.1;
    this.activated = true;
    this.animationDirection = 1;
  }
  public override update(): any {
    super.update();
    this.checkTimer -= FlxG.elapsed;
    if (this.checkTimer < 0) {
      this.checkTimer = 0;
      this.animationDirection = -1;
    }
    this.updateAnim();
  }
  public override hitObject(param1: any): any {
  }
}
