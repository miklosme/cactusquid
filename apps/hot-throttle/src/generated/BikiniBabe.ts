// Generated from decompiled/hot-throttle/scripts/BikiniBabe.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { BikiniBabe_ImgBikiniWalk1, BikiniBabe_ImgBikiniWalk2, BikiniBabe_ImgBikiniWalk3, BikiniBabe_ImgFatsoWalk } from "./embeds.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Obstacle } from "./Obstacle.ts";

export class BikiniBabe extends Obstacle {
  private ImgBikiniWalk1: any = BikiniBabe_ImgBikiniWalk1;
  private ImgBikiniWalk2: any = BikiniBabe_ImgBikiniWalk2;
  private ImgBikiniWalk3: any = BikiniBabe_ImgBikiniWalk3;
  public babeType: any = 0;
  public angryTime: any = 0;
  private ImgFatsoWalk: any = BikiniBabe_ImgFatsoWalk;
  public walkSpeed: any = 48;
  static override toString(): string { return "[class BikiniBabe]"; }
  constructor(param1: any, param2: any, param3: any = 0) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    super(param1, param2);
    if (param3 == 0) {
      this.babeType = as3Int(FlxU.randomInt(2));
      if (this.babeType == 0) {
        this.loadGraphic(this.ImgBikiniWalk1, true, true, 33, 38);
      } else if (this.babeType == 1) {
        this.loadGraphic(this.ImgBikiniWalk2, true, true, 33, 38);
      } else if (this.babeType == 2) {
        this.loadGraphic(this.ImgBikiniWalk3, true, true, 33, 38);
      }
    } else {
      this.loadGraphic(this.ImgFatsoWalk, true, true, 32, 38);
    }
    this.solid = true;
    this.fixed = false;
    this.alpha = 1;
    this.x -= 36;
    this.y -= 2;
    this.velocity.x = Number(this.walkSpeed * Math.pow(-1, 1 + FlxU.randomInt(1)));
    if (this.velocity.x < 0) {
      this.facing = as3Uint(BikiniBabe.LEFT);
    } else {
      this.facing = as3Uint(BikiniBabe.RIGHT);
    }
    this.addAnimation("walk", [0, 1, 2, 3, 4, 5, 6, 7], 12);
    this.play("walk");
  }
  public override update(): any {
    super.update();
  }
  public override hitObject(param1: any): any {
    this.velocity.x = Number(-this.velocity.x);
    if (this.velocity.x < 0) {
      this.facing = as3Uint(BikiniBabe.LEFT);
    } else {
      this.facing = as3Uint(BikiniBabe.RIGHT);
    }
  }
  public override runnerCollide(param1: any = null): any {
  }
}
