// Generated from decompiled/hot-throttle/scripts/Buff.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Buff_ImgBuff } from "./embeds.ts";
import { Obstacle } from "./Obstacle.ts";

export class Buff extends Obstacle {
  public angryTime: any = 0;
  private ImgBuff: any = Buff_ImgBuff;
  public walkSpeed: any = 64;
  static override toString(): string { return "[class Buff]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgBuff, true, true, 32, 48);
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.velocity.x = Number(this.walkSpeed);
    this.addAnimation("walk", [0, 1, 2, 3], 10);
    this.play("walk");
  }
  public override runnerCollide(param1: any = null): any {
  }
  public override hitObject(param1: any): any {
    if (param1.fixed == true) {
      this.velocity.x = Number(-this.velocity.x);
      if (this.velocity.x < 0) {
        this.facing = as3Uint(Buff.LEFT);
      } else {
        this.facing = as3Uint(Buff.RIGHT);
      }
    }
  }
  public override update(): any {
    super.update();
  }
  public override preCollide(param1: any): any {
    if (param1.width == 33 && param1.height == 38) {
      this.collideLeft = Boolean(this.collideRight = false);
    } else {
      this.collideLeft = Boolean(this.collideRight = true);
    }
    super.preCollide(param1);
  }
}
