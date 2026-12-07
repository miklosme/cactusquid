// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxMouse.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, getClassByName } from "@cactusquid/flixel";
import { FlxMouse_ImgDefaultCursor } from "../../../embeds.ts";
import { FlxG } from "../FlxG.ts";

export class FlxMouse {
  protected ImgDefaultCursor: any = FlxMouse_ImgDefaultCursor;
  protected _out: any = false;
  public cursor: any = null;
  public screenY: any = 0;
  protected _last: any = 0;
  public x: any = 0;
  public y: any = 0;
  protected _current: any = 0;
  public screenX: any = 0;
  static toString(): string { return "[class FlxMouse]"; }
  constructor() {
    this.x = 0;
    this.y = 0;
    this.screenX = 0;
    this.screenY = 0;
    this._current = 0;
    this._last = 0;
    this.cursor = null;
    this._out = false;
  }
  public hide(): any {
    if (this.cursor != null) {
      this.cursor.visible = false;
      this._out = false;
    }
  }
  public update(param1: any, param2: any, param3: any, param4: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    this.screenX = as3Int(param1);
    this.screenY = as3Int(param2);
    this.x = as3Int(this.screenX - (getClassByName("FlxU") as any).floor(param3));
    this.y = as3Int(this.screenY - (getClassByName("FlxU") as any).floor(param4));
    if (this.cursor != null) {
      this.cursor.x = this.x;
      this.cursor.y = this.y;
    }
    if (this._last == -1 && this._current == -1) {
      this._current = 0;
    } else if (this._last == 2 && this._current == 2) {
      this._current = 1;
    }
    this._last = as3Int(this._current);
  }
  public reset(): any {
    this._current = 0;
    this._last = 0;
  }
  public justReleased(): any {
    return this._current == -1;
  }
  public handleMouseOver(param1: any): any {
    if (this.cursor != null) {
      this.cursor.visible = this._out;
      this.update(FlxG.stage.mouseX, FlxG.stage.mouseY, 0, 0);
    }
    param1.updateAfterEvent();
  }
  public handleMouseDown(param1: any): any {
    if (this._current > 0) {
      this._current = 1;
    } else {
      this._current = 2;
    }
    param1.updateAfterEvent();
  }
  public pressed(): any {
    return this._current > 0;
  }
  public justPressed(): any {
    return this._current == 2;
  }
  public load(param1: any, param2: any = 0, param3: any = 0): any {
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    if (param1 == null) {
      param1 = this.ImgDefaultCursor;
    }
    this.cursor = new ((getClassByName("FlxSprite") as any) as any)(this.screenX, this.screenY, param1);
    this.cursor.offset.x = param2;
    this.cursor.offset.y = param3;
  }
  public handleMouseUp(param1: any): any {
    if (this._current > 0) {
      this._current = -1;
    } else {
      this._current = 0;
    }
    param1.updateAfterEvent();
  }
  public handleMouseOut(param1: any): any {
    if (this.cursor != null) {
      this._out = Boolean(this.cursor.visible);
      this.cursor.visible = false;
      this.update(FlxG.stage.mouseX, FlxG.stage.mouseY, 0, 0);
      param1.updateAfterEvent();
    }
  }
  public show(param1: any = null, param2: any = 0, param3: any = 0): any {
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    this._out = true;
    if (param1 != null) {
      this.load(param1, param2, param3);
    } else if (this.cursor != null) {
      this.cursor.visible = true;
    } else {
      this.load(null);
    }
  }
  public unload(): any {
    if (this.cursor != null) {
      if (this.cursor.visible) {
        this.load(null);
      } else {
        this.cursor = null;
      }
    }
  }
}
