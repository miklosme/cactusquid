// Generated from decompiled/hot-throttle/scripts/Confetti.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Int, as3Uint } from "@cactusquid/flixel";
import { Confetti_ImgConfetti, Confetti_ImgConfettiSmall } from "./embeds.ts";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class Confetti extends FlxSprite {
  private tinted: any = true;
  private ImgConfetti: any = Confetti_ImgConfetti;
  private ImgConfettiSmall: any = Confetti_ImgConfettiSmall;
  static override toString(): string { return "[class Confetti]"; }
  constructor(param1: any, param2: any, param3: any = false, param4: any = true) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "boolean") param3 = Boolean(param3);
    if (typeof param4 !== "boolean") param4 = Boolean(param4);
    super(param1, param2);
    if (param3 == false) {
      this.loadGraphic(this.ImgConfetti, true, true, 48, 32);
      this.addAnimation("confetti", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 10);
    } else {
      this.loadGraphic(this.ImgConfettiSmall, true, true, 9);
      this.addAnimation("confetti", [0, 1, 2, 3, 4, 5], 10);
    }
    this.tinted = Boolean(param4);
    this.fixed = false;
    this.addAnimation("confetti", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 10);
    this.play("confetti");
    this.spawn();
  }
  public spawn(): any {
    var _loc1_: any = null;
    this.x = Number(FlxU.randomInt(420) - 10);
    this.y = Number(-FlxU.randomInt(340) - 60);
    if (this.tinted == true) {
      _loc1_ = ColorUtil.hsvToRgb(FlxU.randomInt(255), 50, 255);
      this.color = as3Uint(ColorUtil.rgb(_loc1_[0], _loc1_[1], _loc1_[2]));
    }
    this.velocity.y = Number(60 + FlxU.random() * 60);
    if (this.width < 20) {
      this.velocity.y *= 0.5;
    }
    this.setAnimationFramerate(0, 6 + FlxU.random() * 6);
  }
  public override update(): any {
    if (this.y > 300) {
      this.spawn();
    }
    this.play("confetti");
    super.update();
  }
}
