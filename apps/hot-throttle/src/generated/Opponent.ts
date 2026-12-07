// Generated from decompiled/hot-throttle/scripts/Opponent.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global } from "@cactusquid/flixel";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { Runner } from "./Runner.ts";

export class Opponent extends Runner {
  public skill: any = 0;
  public my_accel: any = 0.08;
  public stun_time: any = 0;
  static override toString(): string { return "[class Opponent]"; }
  constructor(param1: any, param2: any, param3: any, param4: any, param5: any = 0) {
    super(param1, param2, param3, param4);
    this.my_accel = (0.08 + FlxU.random() * 0.03) * 40;
    this.skill = FlxU.random() * 35;
    this.waypoint_distance_threshold = 150;
    this.human = false;
    this.id = param5;
    this.beType = 1;
    this.finishedRace = false;
    this.maxHits = 10;
  }
  public override updateInput(): any {
    var _loc1_: any = Math.atan2(this.target_y - this.y, this.target_x - this.x);
    this.motion_add(_loc1_, (5 + this.run_level) * (79 + this.skill) * FlxG.elapsed);
    if (this.velocity.x < 0) {
      this.facing = as3Global.LEFT;
    } else {
      this.facing = as3Global.RIGHT;
    }
  }
  public override hitObject(param1: any): any {
    super.hitObject(param1);
  }
}
