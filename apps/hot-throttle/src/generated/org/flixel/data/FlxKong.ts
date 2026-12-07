// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxKong.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Event, Loader, Sprite, URLRequest, as3Bind, as3CoerceString } from "@cactusquid/flixel";

export class FlxKong extends Sprite {
  public API: any = null;
  static override toString(): string { return "[class FlxKong]"; }
  constructor() {
    super();
    this.API = null;
  }
  public init(): any {
    var _loc1_: any = (this.root.loaderInfo as any).parameters;
    var _loc2_: any = as3CoerceString(_loc1_.api_path || "http://www.kongregate.com/flash/API_AS3_Local.swf");
    var _loc3_: any = new (URLRequest as any)(_loc2_);
    var _loc4_: any = new (Loader as any)();
    _loc4_.contentLoaderInfo.addEventListener(Event.COMPLETE, as3Bind(this, "APILoaded"));
    _loc4_.load(_loc3_);
    this.addChild(_loc4_);
  }
  protected APILoaded(param1: any): any {
    this.API = param1.target.content;
    this.API.services.connect();
  }
}
