// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxButton.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { MouseEvent, as3As, as3Bind, as3Int, getClassByName } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";
import { FlxGroup } from "./FlxGroup.ts";
import { FlxSprite } from "./FlxSprite.ts";

export class FlxButton extends FlxGroup {
  protected _on: any = null;
  protected _offT: any = null;
  protected _initialized: any = false;
  protected _onT: any = null;
  protected _pressed: any = false;
  protected _callback: any = null;
  protected _off: any = null;
  protected _onToggle: any = false;
  protected _sf: any = null;
  static override toString(): string { return "[class FlxButton]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super();
    this.x = Number(param1);
    this.y = Number(param2);
    this.width = 100;
    this.height = 20;
    this._off = new (FlxSprite as any)().createGraphic(this.width, this.height, 4286545791);
    this.add(this._off, true);
    this._on = new (FlxSprite as any)().createGraphic(this.width, this.height, 4294967295);
    this.add(this._on, true);
    this._offT = null;
    this._onT = null;
    this._callback = param3;
    this._onToggle = false;
    this._pressed = false;
    this._initialized = false;
    this._sf = null;
  }
  protected onMouseUp(param1: any): any {
    if (!this.exists || !this.visible || !this.active || !FlxG.mouse.justReleased() || this._callback == null) {
      return;
    }
    if (this.overlapsPoint(FlxG.mouse.screenX, FlxG.mouse.screenY)) {
      this._callback();
    }
  }
  public override update(): any {
    if (!this._initialized) {
      if (FlxG.stage != null) {
        FlxG.stage.addEventListener(MouseEvent.MOUSE_UP, as3Bind(this, "onMouseUp"));
        this._initialized = true;
      }
    }
    super.update();
    this.visibility(false);
    if (this.overlapsPoint(FlxG.mouse.screenX, FlxG.mouse.screenY)) {
      if (!FlxG.mouse.pressed()) {
        this._pressed = false;
      } else if (!this._pressed) {
        this._pressed = true;
      }
      this.visibility(!this._pressed);
    }
    if (this._onToggle) {
      this.visibility(this._off.visible);
    }
  }
  protected visibility(param1: any): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    if (param1) {
      this._off.visible = false;
      if (this._offT != null) {
        this._offT.visible = false;
      }
      this._on.visible = true;
      if (this._onT != null) {
        this._onT.visible = true;
      }
    } else {
      this._on.visible = false;
      if (this._onT != null) {
        this._onT.visible = false;
      }
      this._off.visible = true;
      if (this._offT != null) {
        this._offT.visible = true;
      }
    }
  }
  public get on(): any {
    return Boolean(this._onToggle);
  }
  public loadGraphic(param1: any, param2: any = null): any {
    this._off = as3As(this.replace(this._off, param1), FlxSprite);
    if (param2 == null) {
      if (this._on != this._off) {
        this.remove(this._on);
      }
      this._on = this._off;
    } else {
      this._on = as3As(this.replace(this._on, param2), FlxSprite);
    }
    this._off.scrollFactor = this.scrollFactor;
    this._on.scrollFactor = this.scrollFactor;
    this.width = Number(this._off.width);
    this.height = Number(this._off.height);
    this.refreshHulls();
    return this;
  }
  public loadText(param1: any, param2: any = null): any {
    if (param1 != null) {
      if (this._offT == null) {
        this._offT = param1;
        this.add(this._offT);
      } else {
        this._offT = as3As(this.replace(this._offT, param1), (getClassByName("FlxText") as any));
      }
    }
    if (param2 == null) {
      this._onT = this._offT;
    } else if (this._onT == null) {
      this._onT = param2;
      this.add(this._onT);
    } else {
      this._onT = as3As(this.replace(this._onT, param2), (getClassByName("FlxText") as any));
    }
    this._offT.scrollFactor = this.scrollFactor;
    this._onT.scrollFactor = this.scrollFactor;
    return this;
  }
  public override destroy(): any {
    if (FlxG.stage != null) {
      FlxG.stage.removeEventListener(MouseEvent.MOUSE_UP, as3Bind(this, "onMouseUp"));
    }
  }
  public set on(param1: any) {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    this._onToggle = Boolean(param1);
  }
}
