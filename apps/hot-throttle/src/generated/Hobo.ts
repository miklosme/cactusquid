// Generated from decompiled/hot-throttle/scripts/Hobo.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3As, as3Bind, as3Global, as3Int, getClassByName } from "@cactusquid/flixel";
import { Hobo_ImgHobo, Hobo_ImgHoboVomit } from "./embeds.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { Obstacle } from "./Obstacle.ts";

export class Hobo extends Obstacle {
  private ImgHoboVomit: any = Hobo_ImgHoboVomit;
  public nextVomit: any = 0;
  public angryTime: any = 0;
  private ImgHobo: any = Hobo_ImgHobo;
  public vomitTime: any = 0;
  static override toString(): string { return "[class Hobo]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgHobo, false, false, 32, 48);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.addAnimation("idle", [0, 1, 2, 3, 4, 5, 6, 7, 8], 20);
    this.addAnimation("vomit", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 18, false);
    TweenLite.delayedCall(1 + FlxU.random() * 2, as3Bind(this, "vomit"));
    this.play("idle");
  }
  public override destroy(): any {
    super.destroy();
    TweenLite.killDelayedCallsTo(as3Bind(this, "hoboPuke"));
    TweenLite.killDelayedCallsTo(as3Bind(this, "restoreHobo"));
  }
  public restoreHobo(): any {
    this.x += 8;
    TweenLite.delayedCall(1.7 + FlxU.random() * 1.65, as3Bind(this, "vomit"));
    this.loadGraphic(this.ImgHobo, false, false, 32, 48);
    this.play("idle");
  }
  public vomit(): any {
    this.loadGraphic(this.ImgHoboVomit, false, false, 48, 48);
    this.x -= 8;
    this.play("vomit");
    TweenLite.delayedCall(0.8, as3Bind(this, "restoreHobo"));
    TweenLite.delayedCall(0.4, as3Bind(this, "hoboPuke"));
  }
  public override update(): any {
    super.update();
  }
  public hoboPuke(): any {
    if (GameData.currentLevel == 2) {
      (as3As(GameData.playstate.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createVomitPuddle(this.x - 14, this.y + 29, 4294967040, 1);
    }
  }
  public override runnerCollide(param1: any = null): any {
  }
}
