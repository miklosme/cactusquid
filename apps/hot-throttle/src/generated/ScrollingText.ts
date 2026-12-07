// Generated from decompiled/hot-throttle/scripts/ScrollingText.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, as3Int, as3Uint } from "@cactusquid/flixel";
import { ScrollingText_SndChat } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxText } from "./org/flixel/FlxText.ts";

export class ScrollingText extends FlxText {
  public fullString: any = "";
  private SndChat: any = ScrollingText_SndChat;
  public characterCount: any = 0;
  public done: any = false;
  public clear: any = false;
  public timeSinceUpdate: any = 0;
  public FontDialog: any = "ScrollingText_FontDialog";
  public delta: any = 0.034;
  static override toString(): string { return "[class ScrollingText]"; }
  constructor(param1: any, param2: any, param3: any, param4: any = null) {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    param3 = as3Uint(param3);
    if (param4 !== null && typeof param4 !== "string") param4 = as3CoerceString(param4);
    super(param1, param2, param3, "");
    this.setFormat("Chicago_18pt_st", Assets.DialogFontSize, 4294967295, "center");
    this.fullString = as3CoerceString(param4);
  }
  public override update(): any {
    super.update();
    if (this.clear) {
      return;
    }
    this.timeSinceUpdate += FlxG.elapsed;
    if (this.timeSinceUpdate > this.delta) {
      ++this.characterCount;
      this.timeSinceUpdate = 0;
      if (this.characterCount >= this.fullString.length) {
        this.text = as3CoerceString(this.fullString);
        this.done = true;
      } else {
        this.text = as3CoerceString(this.fullString.substring(0, this.characterCount));
        FlxG.play(this.SndChat);
      }
    }
  }
  public clearBuffer(): any {
    this.text = "";
    this.done = false;
    this.clear = true;
  }
  public setString(param1: any = null): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    this.text = "";
    this.fullString = as3CoerceString(param1);
    this.timeSinceUpdate = 0;
    this.characterCount = 0;
    this.done = false;
    this.clear = false;
  }
  public showCompleteString(): any {
    this.characterCount = as3Int(this.fullString.length);
  }
}
