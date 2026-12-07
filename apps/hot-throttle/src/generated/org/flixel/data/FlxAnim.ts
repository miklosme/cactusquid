// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxAnim.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3String } from "@cactusquid/flixel";

export class FlxAnim {
  public delay: any = NaN;
  public frames: any = null;
  public loopFrame: any = 0;
  public looped: any = false;
  public name: any = null;
  static toString(): string { return "[class FlxAnim]"; }
  constructor(param1: any, param2: any, param3: any = 0, param4: any = true, param5: any = 0) {
    if (param1 != null && typeof param1 !== "string") param1 = as3String(param1);
    this.name = param1;
    this.delay = 0;
    if (param3 > 0) {
      this.delay = 1 / param3;
    }
    this.frames = param2;
    this.looped = param4;
    this.loopFrame = param5;
  }
}
