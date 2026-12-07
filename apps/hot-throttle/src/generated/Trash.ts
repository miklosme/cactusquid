// Generated from decompiled/hot-throttle/scripts/Trash.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Trash_ImgTrash } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { Obstacle } from "./Obstacle.ts";

export class Trash extends Obstacle {
  private knocked: any = false;
  private ImgTrash: any = Trash_ImgTrash;
  static override toString(): string { return "[class Trash]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgTrash, false, false, 16);
    as3Global._restart = 0;
    this.solid = true;
    this.fixed = true;
    this.alpha = 1;
    this.offset.x = 1;
    this.offset.y = 8;
    this.width = 6;
    this.height = 8;
    this.x += this.offset.x;
    this.y += this.offset.y;
    this.addAnimation("idle", [0]);
    this.addAnimation("knocked", [1]);
    this.play("idle");
  }
  public override update(): any {
    super.update();
    this.yHeight += 8;
  }
  public override runnerCollide(param1: any = null): any {
    if (this.knocked == false) {
      this.play("knocked");
      this.knocked = true;
      FlxG.play(Assets.SndTrashCan);
    }
  }
}
