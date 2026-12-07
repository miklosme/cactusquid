// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxKeyboard.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, as3Uint } from "@cactusquid/flixel";

export class FlxKeyboard {
  public RIGHT: any = false;
  protected _t: any = 256;
  public LEFT: any = false;
  public FOUR: any = false;
  public TWO: any = false;
  public CONTROL: any = false;
  public A: any = false;
  public B: any = false;
  public C: any = false;
  public D: any = false;
  public E: any = false;
  public ONE: any = false;
  public G: any = false;
  public H: any = false;
  public I: any = false;
  public J: any = false;
  public K: any = false;
  public F: any = false;
  public N: any = false;
  public O: any = false;
  public Q: any = false;
  public R: any = false;
  public S: any = false;
  public T: any = false;
  public U: any = false;
  public MINUS: any = false;
  public Y: any = false;
  public L: any = false;
  public Z: any = false;
  public QUOTE: any = false;
  public V: any = false;
  public X: any = false;
  public P: any = false;
  public SHIFT: any = false;
  public SLASH: any = false;
  public BACKSPACE: any = false;
  public EIGHT: any = false;
  public W: any = false;
  public M: any = false;
  public THREE: any = false;
  public ESCAPE: any = false;
  public SEMICOLON: any = false;
  public CAPSLOCK: any = false;
  protected _lookup: any = null;
  public PLUS: any = false;
  protected _map: any = null;
  public ZERO: any = false;
  public DOWN: any = false;
  public F1: any = false;
  public F2: any = false;
  public F3: any = false;
  public F4: any = false;
  public F5: any = false;
  public F6: any = false;
  public F7: any = false;
  public NINE: any = false;
  public F9: any = false;
  public ALT: any = false;
  public F8: any = false;
  public DELETE: any = false;
  public LBRACKET: any = false;
  public UP: any = false;
  public ENTER: any = false;
  public FIVE: any = false;
  public SIX: any = false;
  public COMMA: any = false;
  public PERIOD: any = false;
  public BACKSLASH: any = false;
  public F10: any = false;
  public F11: any = false;
  public F12: any = false;
  public SEVEN: any = false;
  public SPACE: any = false;
  public RBRACKET: any = false;
  static toString(): string { return "[class FlxKeyboard]"; }
  constructor() {
    var _loc1_: any = 0;
    this._lookup = new (Object as any)();
    this._map = new (Array as any)(this._t);
    _loc1_ = 65;
    while (_loc1_ <= 90) {
      this.addKey(String.fromCharCode(_loc1_), _loc1_);
      _loc1_++;
    }
    _loc1_ = 48;
    this.addKey("ZERO", _loc1_++);
    this.addKey("ONE", _loc1_++);
    this.addKey("TWO", _loc1_++);
    this.addKey("THREE", _loc1_++);
    this.addKey("FOUR", _loc1_++);
    this.addKey("FIVE", _loc1_++);
    this.addKey("SIX", _loc1_++);
    this.addKey("SEVEN", _loc1_++);
    this.addKey("EIGHT", _loc1_++);
    this.addKey("NINE", _loc1_++);
    _loc1_ = 1;
    while (_loc1_ <= 12) {
      this.addKey("F" + _loc1_, 111 + _loc1_);
      _loc1_++;
    }
    this.addKey("ESCAPE", 27);
    this.addKey("MINUS", 189);
    this.addKey("PLUS", 187);
    this.addKey("DELETE", 46);
    this.addKey("BACKSPACE", 8);
    this.addKey("LBRACKET", 219);
    this.addKey("RBRACKET", 221);
    this.addKey("BACKSLASH", 220);
    this.addKey("CAPSLOCK", 20);
    this.addKey("SEMICOLON", 186);
    this.addKey("QUOTE", 222);
    this.addKey("ENTER", 13);
    this.addKey("SHIFT", 16);
    this.addKey("COMMA", 188);
    this.addKey("PERIOD", 190);
    this.addKey("SLASH", 191);
    this.addKey("CONTROL", 17);
    this.addKey("ALT", 18);
    this.addKey("SPACE", 32);
    this.addKey("UP", 38);
    this.addKey("DOWN", 40);
    this.addKey("LEFT", 37);
    this.addKey("RIGHT", 39);
  }
  public handleKeyUp(param1: any): any {
    var _loc2_: any = this._map[param1.keyCode];
    if (_loc2_ == null) {
      return;
    }
    if (_loc2_.current > 0) {
      _loc2_.current = -1;
    } else {
      _loc2_.current = 0;
    }
    (this as any)[_loc2_.name] = false;
  }
  public pressed(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    return Boolean((this as any)[param1]);
  }
  public justReleased(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    return this._map[this._lookup[param1]].current == -1;
  }
  public handleKeyDown(param1: any): any {
    var _loc2_: any = this._map[param1.keyCode];
    if (_loc2_ == null) {
      return;
    }
    if (_loc2_.current > 0) {
      _loc2_.current = 1;
    } else {
      _loc2_.current = 2;
    }
    (this as any)[_loc2_.name] = true;
  }
  public reset(): any {
    var _loc2_: any = null;
    var _loc1_: any = 0;
    while (_loc1_ < this._t) {
      if (this._map[_loc1_] != null) {
        _loc2_ = this._map[_loc1_];
        (this as any)[_loc2_.name] = false;
        _loc2_.current = 0;
        _loc2_.last = 0;
      }
      _loc1_++;
    }
  }
  public pressedAnyKey(): any {
    var _loc1_: any = 0;
    _loc1_ = 0;
    while (_loc1_ < this._t) {
      if (this._map[_loc1_] != null) {
        if (this._map[_loc1_].current == 2) {
          return true;
        }
      }
      _loc1_++;
    }
    return false;
  }
  public justPressed(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    return this._map[this._lookup[param1]].current == 2;
  }
  public update(): any {
    var _loc2_: any = null;
    var _loc1_: any = 0;
    while (_loc1_ < this._t) {
      if (this._map[_loc1_] != null) {
        _loc2_ = this._map[_loc1_];
        if (_loc2_.last == -1 && _loc2_.current == -1) {
          _loc2_.current = 0;
        } else if (_loc2_.last == 2 && _loc2_.current == 2) {
          _loc2_.current = 1;
        }
        _loc2_.last = _loc2_.current;
      }
      _loc1_++;
    }
  }
  protected addKey(param1: any, param2: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    param2 = as3Uint(param2);
    this._lookup[param1] = param2;
    this._map[param2] = { "name": param1, "current": 0, "last": 0 };
  }
}
