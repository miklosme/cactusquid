// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxPoint.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { getClassByName } from "@cactusquid/flixel";

export class FlxPoint {
  public x: any = NaN;
  public y: any = NaN;
  static toString(): string { return "[class FlxPoint]"; }
  constructor(param1: any = 0, param2: any = 0) {
    this.x = param1;
    this.y = param2;
  }
  public toString(): any {
    return (getClassByName("FlxU") as any).getClassName(this, true);
  }
}
