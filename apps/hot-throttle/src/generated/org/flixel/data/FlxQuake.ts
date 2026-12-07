// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxQuake.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { FlxG } from "../FlxG.ts";

export class FlxQuake {
  public y: any = 0;
  protected _timer: any = NaN;
  protected _intensity: any = NaN;
  public x: any = 0;
  protected _zoom: any = 0;
  static toString(): string { return "[class FlxQuake]"; }
  constructor(param1: any) {
    param1 = as3Uint(param1);
    this._zoom = as3Uint(param1);
    this.start(0);
  }
  public update(): any {
    if (this._timer > 0) {
      this._timer -= FlxG.elapsed;
      if (this._timer <= 0) {
        this._timer = 0;
        this.x = 0;
        this.y = 0;
      } else {
        this.x = as3Int((Math.random() * this._intensity * FlxG.width * 2 - this._intensity * FlxG.width) * this._zoom);
        this.y = as3Int((Math.random() * this._intensity * FlxG.height * 2 - this._intensity * FlxG.height) * this._zoom);
      }
    }
  }
  public start(param1: any = 0.05, param2: any = 0.5): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.stop();
    this._intensity = Number(param1);
    this._timer = Number(param2);
  }
  public stop(): any {
    this.x = 0;
    this.y = 0;
    this._intensity = 0;
    this._timer = 0;
  }
}
