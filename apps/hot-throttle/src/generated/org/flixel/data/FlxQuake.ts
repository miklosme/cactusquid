// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxQuake.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { FlxG } from "../FlxG.ts";

export class FlxQuake {
  public y: any = 0;
  protected _timer: any = NaN;
  protected _intensity: any = NaN;
  public x: any = 0;
  protected _zoom: any = 0;
  static toString(): string { return "[class FlxQuake]"; }
  constructor(param1: any) {
    this._zoom = param1;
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
        this.x = (Math.random() * this._intensity * FlxG.width * 2 - this._intensity * FlxG.width) * this._zoom;
        this.y = (Math.random() * this._intensity * FlxG.height * 2 - this._intensity * FlxG.height) * this._zoom;
      }
    }
  }
  public start(param1: any = 0.05, param2: any = 0.5): any {
    this.stop();
    this._intensity = param1;
    this._timer = param2;
  }
  public stop(): any {
    this.x = 0;
    this.y = 0;
    this._intensity = 0;
    this._timer = 0;
  }
}
