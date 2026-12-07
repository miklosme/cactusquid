// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxFactory.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Bitmap, BitmapData, Event, MouseEvent, MovieClip, Sprite, StageAlign, StageScaleMode, TextField, TextFormat, URLRequest, as3Bind, getClassByName, navigateToURL } from "@cactusquid/flixel";

export class FlxFactory extends MovieClip {
  public myURL: any = null;
  protected _bits: any = null;
  public className: any = null;
  protected _bmpBar: any = null;
  public _buffer: any = null;
  static override toString(): string { return "[class FlxFactory]"; }
  constructor() {
    var tmp: any = null;
    var re: any = null;
    var fmt: any = null;
    var txt: any = null;
    super();
    this.stop();
    this.stage.scaleMode = StageScaleMode.NO_BORDER;
    this.stage.align = StageAlign.TOP_LEFT;
    try {
      throw new (Error as any)("Setting global debug flag...");
    } catch (e: any) {
      re = /\[.*:[0-9]+\]/;
      (getClassByName("FlxG") as any).debug = Boolean(re.test((e?.getStackTrace ? e.getStackTrace() : "")));
    }
    if (!(getClassByName("FlxG") as any).debug && this.myURL != null && this.myURL.length > 0) {
      tmp = new (Bitmap as any)(new (BitmapData as any)(this.stage.stageWidth, this.stage.stageHeight, true, 4294967295));
      this.addChild(tmp);
      fmt = new (TextFormat as any)();
      fmt.color = 4294967295;
      fmt.size = 16;
      fmt.align = "center";
      fmt.bold = true;
      txt = new (TextField as any)();
      txt.width = tmp.width - 16;
      txt.height = tmp.height - 16;
      txt.y = 8;
      txt.multiline = true;
      txt.wordWrap = true;
      txt.defaultTextFormat = fmt;
      txt.text = "Hi there!  It looks like somebody copied this game without my permission.  If you would like to play it at my site with NO annoying ads, just click anywhere, or copy-paste this URL into your browser.\n\n" + this.myURL + "\n\nThanks, and have fun!";
      this.addChild(txt);
      txt.addEventListener(MouseEvent.CLICK, as3Bind(this, "goToMyURL"));
      tmp.addEventListener(MouseEvent.CLICK, as3Bind(this, "goToMyURL"));
      return;
    }
    this._buffer = new (Sprite as any)();
    this._buffer.scaleX = 2;
    this._buffer.scaleY = 2;
    this.addChild(this._buffer);
    this.addEventListener(Event.ENTER_FRAME, as3Bind(this, "onEnterFrame"));
  }
  private goToMyURL(param1: any = null): any {
    navigateToURL(new (URLRequest as any)("http://" + this.myURL));
  }
  protected onEnterFrame(param1: any): any {
    var _loc2_: any = 0;
    this.graphics.clear();
    if (this.framesLoaded == this.totalFrames) {

    }
  }
}
