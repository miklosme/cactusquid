// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxRect.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { FlxPoint } from "./FlxPoint.ts";

export class FlxRect extends FlxPoint {
  public width: any = NaN;
  public height: any = NaN;
  static override toString(): string { return "[class FlxRect]"; }
  constructor(param1: any = 0, param2: any = 0, param3: any = 0, param4: any = 0) {
    super(param1, param2);
    this.width = param3;
    this.height = param4;
  }
  public get bottom(): any {
    return this.y + this.height;
  }
  public get top(): any {
    return this.y;
  }
  public get left(): any {
    return this.x;
  }
  public get right(): any {
    return this.x + this.width;
  }
}
