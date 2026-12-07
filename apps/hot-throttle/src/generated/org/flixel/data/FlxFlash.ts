// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxFlash.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Uint } from "@cactusquid/flixel";
import { FlxG } from "../FlxG.ts";
import { FlxSprite } from "../FlxSprite.ts";

export class FlxFlash extends FlxSprite {
  protected _delay: any = NaN;
  protected _complete: any = null;
  static override toString(): string { return "[class FlxFlash]"; }
  constructor() {
    super();
    this.createGraphic(FlxG.width, FlxG.height, 0, true);
    this.scrollFactor.x = 0;
    this.scrollFactor.y = 0;
    this.exists = false;
  }
  public override update(): any {
    this.alpha -= FlxG.elapsed / this._delay;
    if (this.alpha <= 0) {
      this.exists = false;
      if (this._complete != null) {
        this._complete();
      }
    }
  }
  public start(param1: any = 4294967295, param2: any = 1, param3: any = null, param4: any = false): any {
    param1 = as3Uint(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    if (!param4 && this.exists) {
      return;
    }
    this.fill(param1);
    this._delay = Number(param2);
    this._complete = param3;
    this.alpha = 1;
    this.exists = true;
  }
  public stop(): any {
    this.exists = false;
  }
}
