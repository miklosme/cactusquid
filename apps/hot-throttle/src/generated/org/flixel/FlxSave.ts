// Generated from decompiled/hot-throttle/scripts/org/flixel/FlxSave.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { SharedObject, SharedObjectFlushStatus, as3CoerceString, as3Uint } from "@cactusquid/flixel";
import { FlxG } from "./FlxG.ts";

export class FlxSave {
  protected _so: any = null;
  public data: any = null;
  public name: any = null;
  static toString(): string { return "[class FlxSave]"; }
  constructor() {
    this.name = null;
    this._so = null;
    this.data = null;
  }
  public read(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (this._so == null) {
      FlxG.log("WARNING: You must call FlxSave.bind()\nbefore calling FlxSave.read().");
      return null;
    }
    return this.data[param1];
  }
  public forceSave(param1: any = 0): any {
    param1 = as3Uint(param1);
    var status: any = null;
    var MinFileSize: any = as3Uint(param1);
    if (this._so == null) {
      FlxG.log("WARNING: You must call FlxSave.bind()\nbefore calling FlxSave.forceSave().");
      return false;
    }
    status = null;
    try {
      status = this._so.flush(MinFileSize);
    } catch (e: any) {
      FlxG.log("WARNING: There was a problem flushing\nthe shared object data from FlxSave.");
      return false;
    }
    return status == SharedObjectFlushStatus.FLUSHED;
  }
  public bind(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var Name: any = as3CoerceString(param1);
    this.name = null;
    this._so = null;
    this.data = null;
    this.name = as3CoerceString(Name);
    try {
      this._so = SharedObject.getLocal(this.name);
    } catch (e: any) {
      FlxG.log("WARNING: There was a problem binding to\nthe shared object data from FlxSave.");
      this.name = null;
      this._so = null;
      this.data = null;
      return false;
    }
    this.data = this._so.data;
    return true;
  }
  public erase(param1: any = 0): any {
    param1 = as3Uint(param1);
    if (this._so == null) {
      FlxG.log("WARNING: You must call FlxSave.bind()\nbefore calling FlxSave.erase().");
      return false;
    }
    this._so.clear();
    return Boolean(this.forceSave(param1));
  }
  public write(param1: any, param2: any, param3: any = 0): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    param3 = as3Uint(param3);
    if (this._so == null) {
      FlxG.log("WARNING: You must call FlxSave.bind()\nbefore calling FlxSave.write().");
      return false;
    }
    this.data[param1] = param2;
    return Boolean(this.forceSave(param3));
  }
}
