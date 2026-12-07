// Generated from decompiled/hot-throttle/scripts/Obstacle.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Obstacle_ImgWaypoint } from "./embeds.ts";
import { BEObj } from "./BEObj.ts";

export class Obstacle extends BEObj {
  private ImgWaypoint: any = Obstacle_ImgWaypoint;
  public obstacleType: any = 0;
  static override toString(): string { return "[class Obstacle]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgWaypoint, false, false, 32);
    as3Global._restart = 0;
    this.alpha = 0;
    this.obstacleType = 0;
    this.solid = true;
    this.fixed = true;
  }
  public override hitRight(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public override hitTop(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public override hitBottom(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public override hitLeft(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public hitObject(param1: any): any {
  }
  public runnerCollide(param1: any = null): any {
  }
  public obstacleCollide(param1: any): any {
  }
}
