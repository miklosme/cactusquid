// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxPoint.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, getClassByName } from "@cactusquid/flixel";

export class FlxPoint {
  public x: any = NaN;
  public y: any = NaN;
  static toString(): string { return "[class FlxPoint]"; }
  constructor(param1: any = 0, param2: any = 0) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.x = Number(param1);
    this.y = Number(param2);
  }
  public toString(): any {
    return as3CoerceString((getClassByName("FlxU") as any).getClassName(this, true));
  }
}
