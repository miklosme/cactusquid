// Generated from decompiled/hot-throttle/scripts/ParticleGenerator.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3As, as3Global, as3Int, as3Uint, getClassByName } from "@cactusquid/flixel";
import { ParticleGenerator_ImgBigSmoke, ParticleGenerator_ImgBlood, ParticleGenerator_ImgPuff, ParticleGenerator_ImgSmoke, ParticleGenerator_ImgSplat } from "./embeds.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class ParticleGenerator {
  private ImgSmoke: any = ParticleGenerator_ImgSmoke;
  private ImgPuff: any = ParticleGenerator_ImgPuff;
  private ImgBlood: any = ParticleGenerator_ImgBlood;
  private ImgBigSmoke: any = ParticleGenerator_ImgBigSmoke;
  public bigSmokeAnimationIndex: any = 0;
  public currentParticle: any = 0;
  public maxParticles: any = 0;
  public bloodAnimationIndex: any = 0;
  public poofAnimationIndex: any = 0;
  public particles: any = null;
  public splatAnimationIndex: any = 0;
  public game: any = null;
  public smokeAnimationIndex: any = 0;
  private ImgSplat: any = ParticleGenerator_ImgSplat;
  static toString(): string { return "[class ParticleGenerator]"; }
  constructor(param1: any, param2: any) {
    param2 = as3Int(param2);
    this.game = param1;
    this.particles = new ((getClassByName("FlxGroup") as any) as any)();
    this.particles.solid = false;
    this.maxParticles = as3Int(param2);
    this.currentParticle = 0;
  }
  public update(): any {
  }
  private particleHitBlock(param1: any, param2: any): any {
    param1.hurt(8);
  }
  public init(): any {
    var _loc2_: any = null;
    var _loc1_: any = 0;
    while (_loc1_ < this.maxParticles) {
      _loc2_ = new ((getClassByName("Particle") as any) as any)();
      _loc2_.loadGraphic(this.ImgBlood, true, false, 32);
      _loc2_.solid = false;
      _loc2_.width = Number(_loc2_.height = 16);
      _loc2_.addAnimation("idle", [3]);
      this.bloodAnimationIndex = as3Uint(_loc2_.addAnimation("blood", [0, 1, 2, 3], 8 + FlxU.random() * 8, false));
      this.poofAnimationIndex = as3Uint(_loc2_.addAnimation("poof", [0, 1, 2, 3, 4, 5, 6, 7, 8], 8 + FlxU.random() * 18, false));
      this.smokeAnimationIndex = as3Uint(_loc2_.addAnimation("smoke", [0, 1, 2, 3, 4, 5], 18, false));
      this.bigSmokeAnimationIndex = as3Uint(_loc2_.addAnimation("bigsmoke", [0, 1, 2, 3, 4, 5, 6, 7], 18, false));
      this.splatAnimationIndex = as3Uint(_loc2_.addAnimation("splat", [0, 1, 2, 3, 4, 5, 6, 7], 10, false));
      this.particles.add(this.game.lyrGround.add(_loc2_));
      _loc1_++;
    }
  }
  public generate(param1: any, param2: any, param3: any, param4: any, param5: any = 0, param6: any = 0, param7: any = 0, param8: any = 0, param9: any = 4294967295, param10: any = false): any {
    param1 = as3Int(param1);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (typeof param5 !== "number") param5 = Number(param5);
    if (typeof param6 !== "number") param6 = Number(param6);
    if (typeof param7 !== "number") param7 = Number(param7);
    if (typeof param8 !== "number") param8 = Number(param8);
    param9 = as3Uint(param9);
    if (typeof param10 !== "boolean") param10 = Boolean(param10);
    var _loc11_: any = null;
    var _loc12_: any = 0;
    while (_loc12_ < param1) {
      _loc11_ = as3As(this.particles.getFirstAvail(), (getClassByName("Particle") as any));
      _loc11_.reset(param3, param4);
      _loc11_.velocity.x = _loc11_.velocity.y = _loc11_.drag.x = 0;
      _loc11_.exists = true;
      _loc11_.color = 4294967295;
      _loc11_.alpha = 1;
      if (param2 == (getClassByName("ParticlePattern") as any).BASIC_BLOOD) {
        _loc11_.type = (getClassByName("ParticleType") as any).BLOOD;
        _loc11_.loadGraphic(this.ImgBlood, true, false, 32);
        _loc11_.width = Number(_loc11_.height = 16);
        _loc11_.setAnimationFramerate(as3Global.bloodAnimationIndexIndex, 8 + FlxU.random() * 18);
        _loc11_.x += -2 + FlxU.randomInt(4);
        _loc11_.y += -2 + FlxU.randomInt(4);
        _loc11_.velocity.x = -120 + FlxU.random() * 240;
        _loc11_.velocity.y = 30 - FlxU.random() * 160;
        _loc11_.drag.x = 15;
        _loc11_.acceleration.y = 420;
        _loc11_.blend = "normal";
        _loc11_.play("idle");
        _loc11_.currentAnimation = "blood";
        _loc11_.alpha = 1;
        _loc11_.alphaVel = -0.9;
      } else if (param2 == (getClassByName("ParticlePattern") as any).BASIC_POOF) {
        _loc11_.type = (getClassByName("ParticleType") as any).POOF;
        _loc11_.loadGraphic(this.ImgPuff, true, false, 32);
        _loc11_.setAnimationFramerate(this.poofAnimationIndex, 8 + FlxU.random() * 18);
        _loc11_.x += -6 + FlxU.randomInt(12);
        _loc11_.y += -6 + FlxU.randomInt(12);
        _loc11_.velocity.x = -100 + FlxU.random() * 200;
        _loc11_.velocity.y = -100 + FlxU.random() * 200;
        _loc11_.acceleration.y = -100;
        _loc11_.maxVelocity.y = 400;
        _loc11_.angularVelocity = Number(-150 + FlxU.random() * 300);
        _loc11_.alphaVel = Number(-0.8 - FlxU.random() * 0.7);
        _loc11_.play("idle");
        _loc11_.currentAnimation = "poof";
        _loc11_.drag.x = 5;
      } else if (param2 == (getClassByName("ParticlePattern") as any).RUN_SMOKE) {
        _loc11_.type = (getClassByName("ParticleType") as any).SMOKE;
        _loc11_.loadGraphic(this.ImgSmoke, true, false, 16, 16);
        _loc11_.setAnimationFramerate(this.smokeAnimationIndex, 13 + FlxU.random() * 5);
        _loc11_.deadOnFinished = true;
        _loc11_.play("idle");
        _loc11_.currentAnimation = "smoke";
        _loc11_.drag.x = 5;
        _loc11_.finished = false;
      } else if (param2 == (getClassByName("ParticlePattern") as any).BIG_SMOKE) {
        _loc11_.type = (getClassByName("ParticleType") as any).BIGSMOKE;
        _loc11_.loadGraphic(this.ImgBigSmoke, true, false, 24, 25);
        _loc11_.setAnimationFramerate(this.smokeAnimationIndex, 13 + FlxU.random() * 5);
        _loc11_.deadOnFinished = true;
        _loc11_.play("idle");
        _loc11_.currentAnimation = "bigsmoke";
        _loc11_.drag.x = 5;
        _loc11_.finished = false;
      } else if (param2 == (getClassByName("ParticlePattern") as any).SPLAT) {
        _loc11_.type = ((getClassByName("ParticleType") as any) as any).SLAT;
        _loc11_.loadGraphic(this.ImgSplat, true, false, 26, 24);
        _loc11_.x -= 13;
        _loc11_.y -= 12;
        _loc11_.velocity.x = param5 - 200 + FlxU.random() * 400;
        _loc11_.velocity.y = param6 - 200 + FlxU.random() * 400;
        _loc11_.setAnimationFramerate(this.smokeAnimationIndex, 13 + FlxU.random() * 5);
        _loc11_.deadOnFinished = true;
        _loc11_.play("idle");
        _loc11_.currentAnimation = "splat";
        _loc11_.color = as3Uint(param9);
        _loc11_.drag.x = 5;
        _loc11_.finished = false;
      }
      ++this.currentParticle;
      if (this.currentParticle >= this.maxParticles) {
        this.currentParticle = 0;
      }
      _loc12_++;
    }
  }
}
