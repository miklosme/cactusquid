// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Sprite, getClassByName } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";

export class FlxState extends Sprite {
  public static screen: any = null;
  public static bgColor: any = 0;
  public defaultGroup: any = null;
  static override toString(): string { return "[class FlxState]"; }
  constructor() {
    super();
    this.defaultGroup = new ((getClassByName("FlxGroup") as any) as any)();
    if (FlxState.screen == null) {
      FlxState.screen = new ((getClassByName("FlxSprite") as any) as any)();
      FlxState.screen.createGraphic(FlxG.width, FlxG.height, 0, true);
      FlxState.screen.origin.x = FlxState.screen.origin.y = 0;
      FlxState.screen.antialiasing = true;
    }
  }
  public add(param1: any): any {
    return this.defaultGroup.add(param1);
  }
  public preProcess(): any {
    FlxState.screen.fill(FlxState.bgColor);
  }
  public collide(): any {
    this.defaultGroup.collide();
  }
  public render(): any {
    this.defaultGroup.render();
  }
  public update(): any {
    this.defaultGroup.update();
  }
  public destroy(): any {
    this.defaultGroup.destroy();
  }
  public create(): any {
  }
  public postProcess(): any {
  }
}
