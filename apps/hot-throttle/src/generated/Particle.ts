// Generated from decompiled/hot-throttle/scripts/Particle.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Bind, as3CoerceString, as3Uint } from "@cactusquid/flixel";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { ParticleType } from "./ParticleType.ts";

export class Particle extends FlxSprite {
  public lifetime: any = 99999;
  public currentAnimation: any = "none";
  public scaleVel: any = 0;
  public deadOnFinished: any = false;
  public type: any = null;
  public alphaVel: any = 0;
  static override toString(): string { return "[class Particle]"; }
  constructor() {
    super();
    this.exists = false;
    this.type = ParticleType.BLOOD;
    this.addAnimationCallback(as3Bind(this, "animationChanged"));
  }
  public override hurt(param1: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (this.dead) {
      return;
    }
    if (this.type == ParticleType.BLOOD) {
      this.velocity.y = 0;
      this.acceleration.y = 0;
      this.dead = true;
    }
  }
  public override update(): any {
    if (this.dead && this.finished) {
      this.exists = false;
    }
    if (this.finished && this.deadOnFinished) {
      this.exists = false;
    }
    this.lifetime -= FlxG.elapsed;
    if (this.lifetime <= 0) {
      this.dead = true;
    }
    if (this.x - this.origin.x < -40 || this.x - this.origin.x > FlxG.width / 3 + 40) {
      this.dead = true;
    }
    if (this.y - this.origin.y < -40) {
      this.dead = true;
    }
    if (this.alphaVel < -0.0001 || this.alphaVel > 0.0001) {
      this.alpha += this.alphaVel * FlxG.elapsed;
    }
    if (this.alpha < -0.1) {
      this.dead = true;
    }
    this.play(this.currentAnimation);
    this.x -= FlxG.worldSpeed * FlxG.elapsed;
    super.update();
  }
  public animationChanged(param1: any = "anim", param2: any = 12, param3: any = 2): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    param2 = as3Uint(param2);
    param3 = as3Uint(param3);
    if (this.finished) {
      if (param1 != "blood") {
        if (param1 == "poof") {

        }
      }
    }
  }
}
