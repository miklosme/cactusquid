// Generated from decompiled/hot-throttle/scripts/StateAnnouncer.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, as3Int, as3Uint } from "@cactusquid/flixel";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxText } from "./org/flixel/FlxText.ts";

export class StateAnnouncer extends FlxText {
  private blinkFrequency: any = 0.3;
  private doBlink: any = true;
  private announceTime: any = 0;
  private timeSinceBlink: any = 0;
  static override toString(): string { return "[class StateAnnouncer]"; }
  constructor(param1: any, param2: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2, 400);
    this.setFormat(null, 8, 16777215, "center", 0);
    this.alpha = 0;
    this.shadow = 1;
    this.size = 32;
    this.scrollFactor.x = Number(this.scrollFactor.y = 0);
  }
  public setAnnouncement(param1: any, param2: any = true, param3: any = 0.3): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "boolean") param2 = Boolean(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    this.announceTime = 0;
    this.color = as3Uint(ColorUtil.rgb(255, 220, 0));
    this.text = as3CoerceString(param1);
    this.alpha = 1;
    this.doBlink = Boolean(param2);
    this.blinkFrequency = Number(param3);
    this.timeSinceBlink = 0;
  }
  public override update(): any {
    super.update();
    this.announceTime += FlxG.elapsed;
    if (this.doBlink) {
      this.timeSinceBlink += FlxG.elapsed;
      if (this.timeSinceBlink > this.blinkFrequency) {
        if (this.alpha > 0) {
          this.alpha = 0;
        } else {
          this.alpha = 1;
        }
        this.timeSinceBlink = 0;
      }
    }
    if (this.announceTime > 2.4) {
      this.alpha = 0;
    }
  }
}
