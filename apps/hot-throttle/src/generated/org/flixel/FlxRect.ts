// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxRect.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { FlxPoint } from "./FlxPoint.ts";

export class FlxRect extends FlxPoint {
  public width: any = NaN;
  public height: any = NaN;
  static override toString(): string { return "[class FlxRect]"; }
  constructor(param1: any = 0, param2: any = 0, param3: any = 0, param4: any = 0) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    super(param1, param2);
    this.width = Number(param3);
    this.height = Number(param4);
  }
  public get bottom(): any {
    return Number(this.y + this.height);
  }
  public get top(): any {
    return Number(this.y);
  }
  public get left(): any {
    return Number(this.x);
  }
  public get right(): any {
    return Number(this.x + this.width);
  }
}
