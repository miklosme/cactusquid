// Generated from decompiled/hot-throttle/scripts/TrafficLight.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3Global, as3Int } from "@cactusquid/flixel";
import { TrafficLight_ImgLetterboxes, TrafficLight_ImgTrafficLight, TrafficLight_SndDone, TrafficLight_SndTick } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class TrafficLight extends FlxSprite {
  public started: any = false;
  public elapsed: any = 0;
  private SndTick: any = TrafficLight_SndTick;
  public layer: any = null;
  protected SndShoot: any = null;
  public currentState: any = 0;
  private ImgTrafficLight: any = TrafficLight_ImgTrafficLight;
  public bottomBar: any = null;
  private SndDone: any = TrafficLight_SndDone;
  public go: any = false;
  private ImgLetterboxes: any = TrafficLight_ImgLetterboxes;
  public topBar: any = null;
  static override toString(): string { return "[class TrafficLight]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgTrafficLight, false, false, 48);
    as3Global._restart = 0;
    this.layer = param3;
    this.scrollFactor.x = Number(this.scrollFactor.y = 0);
    TweenLite.to(this, 0.6, { "y": this.y });
    this.y += 200;
    this.topBar = new (FlxSprite as any)(0, 0);
    this.topBar.loadGraphic(this.ImgLetterboxes, false);
    this.topBar.scrollFactor = this.scrollFactor;
    this.layer.add(this.topBar);
    this.bottomBar = new (FlxSprite as any)(-400, 225);
    this.bottomBar.loadGraphic(this.ImgLetterboxes, false);
    this.bottomBar.scrollFactor = this.scrollFactor;
    this.layer.add(this.bottomBar);
    this.addAnimation("Prep", [0], 1);
    this.addAnimation("3", [1], 1);
    this.addAnimation("2", [2], 1);
    this.addAnimation("1", [3], 1);
    this.play("Prep");
    this.solid = false;
    this.fixed = true;
  }
  public override update(): any {
    this.elapsed += FlxG.elapsed;
    if (this.elapsed > 1) {
      ++this.currentState;
      this.elapsed = 0;
      switch (this.currentState) {
        case 1:
          this.play("3");
          FlxG.play(this.SndTick);
          break;
        case 2:
          this.play("2");
          FlxG.play(this.SndTick);
          break;
        case 3:
          this.play("1");
          FlxG.play(this.SndDone);
          this.go = true;
          TweenLite.to(this.topBar, 1.4, { "y": this.topBar.y - 100 });
          TweenLite.to(this.bottomBar, 1.4, { "y": this.bottomBar.y + this.bottomBar.height + 100 });
          TweenLite.to(this, 1.3, { "y": this.y - 230 });
          break;
        case 4:
          this.exists = false;
          this.dead = true;
      }
    }
    super.update();
  }
}
