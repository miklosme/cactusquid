// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxConsole.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AntiAliasType, Bitmap, BitmapData, GridFitType, Sprite, TextField, TextFormat, as3CoerceString, as3Int, as3Trace, as3Uint, getClassByName } from "@cactusquid/flixel";

export class FlxConsole extends Sprite {
  protected _lines: any = null;
  public lastElapsed: any = NaN;
  protected _text: any = null;
  protected _fpsUpdate: any = false;
  protected _console: any = null;
  protected _Y: any = NaN;
  protected MAX_CONSOLE_LINES: any = 256;
  protected _curFPS: any = 0;
  protected _fps: any = null;
  protected _bx: any = 0;
  protected _by: any = 0;
  protected _fpsDisplay: any = null;
  protected _YT: any = NaN;
  protected _byt: any = 0;
  static override toString(): string { return "[class FlxConsole]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Uint(param1);
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    super();
    this.visible = false;
    this.x = Number(param1 * param3);
    this._by = as3Int(param2 * param3);
    this._byt = as3Int(this._by - (getClassByName("FlxG") as any).height * param3);
    this._YT = Number(this._Y = Number(this.y = Number(this._byt)));
    var _loc4_: any = new (Bitmap as any)(new (BitmapData as any)((getClassByName("FlxG") as any).width * param3, (getClassByName("FlxG") as any).height * param3, true, 2130706432));
    this.addChild(_loc4_);
    this._fps = new (Array as any)(8);
    this._curFPS = 0;
    this._fpsUpdate = true;
    this._text = new (TextField as any)();
    this._text.width = _loc4_.width;
    this._text.height = _loc4_.height;
    this._text.multiline = true;
    this._text.wordWrap = true;
    this._text.embedFonts = true;
    this._text.antiAliasType = AntiAliasType.NORMAL;
    this._text.gridFitType = GridFitType.PIXEL;
    this._text.defaultTextFormat = new (TextFormat as any)("system", 8, 16777215);
    this.addChild(this._text);
    this._fpsDisplay = new (TextField as any)();
    this._fpsDisplay.width = _loc4_.width;
    this._fpsDisplay.height = 20;
    this._fpsDisplay.multiline = true;
    this._fpsDisplay.wordWrap = true;
    this._fpsDisplay.embedFonts = true;
    this._fpsDisplay.antiAliasType = AntiAliasType.NORMAL;
    this._fpsDisplay.gridFitType = GridFitType.PIXEL;
    this._fpsDisplay.defaultTextFormat = new (TextFormat as any)("system", 16, 16777215, true, null, null, null, null, "right");
    this.addChild(this._fpsDisplay);
    this._lines = new (Array as any)();
  }
  public log(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var _loc2_: any = null;
    var _loc3_: any = 0;
    if (param1 == null) {
      param1 = "NULL";
    }
    as3Trace(param1);
    this._lines.push(param1);
    if (this._lines.length > this.MAX_CONSOLE_LINES) {
      this._lines.shift();
      _loc2_ = "";
      _loc3_ = 0;
      while (_loc3_ < this._lines.length) {
        _loc2_ += this._lines[_loc3_] + "\n";
        _loc3_++;
      }
      this._text.text = _loc2_;
    } else {
      this._text.appendText(param1 + "\n");
    }
    this._text.scrollV = this._text.height;
  }
  public update(): any {
    var _loc1_: any = 0;
    var _loc2_: any = 0;
    if (this.visible) {
      this._fps[this._curFPS] = 1 / this.lastElapsed;
      if (++this._curFPS >= this._fps.length) {
        this._curFPS = 0;
      }
      this._fpsUpdate = !this._fpsUpdate;
      if (this._fpsUpdate) {
        _loc1_ = 0;
        _loc2_ = 0;
        while (_loc2_ < this._fps.length) {
          _loc1_ = as3Uint(_loc1_ + (this._fps[_loc2_]));
          _loc2_++;
        }
        this._fpsDisplay.text = Math.floor(_loc1_ / this._fps.length) + " fps";
      }
    }
    if (this._Y < this._YT) {
      this._Y += (getClassByName("FlxG") as any).height * 10 * (getClassByName("FlxG") as any).elapsed;
    } else if (this._Y > this._YT) {
      this._Y -= (getClassByName("FlxG") as any).height * 10 * (getClassByName("FlxG") as any).elapsed;
    }
    if (this._Y > this._by) {
      this._Y = Number(this._by);
    } else if (this._Y < this._byt) {
      this._Y = Number(this._byt);
      this.visible = false;
    }
    this.y = Number(Math.floor(this._Y));
  }
  public clear(): any {
    this._text.text = "";
  }
  public toggle(): any {
    if (this._YT == this._by) {
      this._YT = Number(this._byt);
    } else {
      this._YT = Number(this._by);
      this.visible = true;
    }
  }
}
