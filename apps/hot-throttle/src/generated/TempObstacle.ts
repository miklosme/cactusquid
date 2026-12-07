// Generated from decompiled/hot-throttle/scripts/TempObstacle.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { TweenLite, as3Bind, as3Int, as3Uint } from "@cactusquid/flixel";
import { TempObstacle_ImgBottle, TempObstacle_ImgInventory, TempObstacle_ImgVomitPuddle } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { Obstacle } from "./Obstacle.ts";
import { ParticlePattern } from "./ParticlePattern.ts";

export class TempObstacle extends Obstacle {
  public vomiting: any = false;
  public spawnTimer: any = 0;
  private ImgBottle: any = TempObstacle_ImgBottle;
  public pgen: any = null;
  public lifeTime: any = 0;
  public spawnSplats: any = false;
  private ImgInventory: any = TempObstacle_ImgInventory;
  private ImgVomitPuddle: any = TempObstacle_ImgVomitPuddle;
  static override toString(): string { return "[class TempObstacle]"; }
  constructor(param1: any, param2: any, param3: any) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.obstacleType = 3;
    this.pgen = param3;
    this.loadGraphic(this.ImgInventory, false, false, 13, 12);
    this.addAnimation("puke", [0, 1, 2, 3], 15, false);
    this.addAnimation("unpuke", [3, 2, 1, 0], 15, false);
    this.addAnimation("bottle", [0, 1, 2, 3], 16, true);
    this.exists = false;
  }
  public createVomitPuddle(param1: any, param2: any, param3: any = 4294967295, param4: any = 10): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Uint(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    this.createItem(param1, param2, 4);
    this.loadGraphic(this.ImgVomitPuddle, true, true, 44, 32);
    this.obstacleType = 8;
    this.vomiting = true;
    this.angle = 0;
    this.velocity.x = Number(this.velocity.y = Number(this.acceleration.x = Number(this.acceleration.y = 0)));
    this.play("puke");
    this.color = as3Uint(param3);
    this.lifeTime = Number(param4 + 5);
    TweenLite.delayedCall(param4, as3Bind(this, "unVomit"));
  }
  public override update(): any {
    super.update();
    if (this.vomiting) {
      this.yHeight = 0;
    }
    this.lifeTime -= FlxG.elapsed;
    this.spawnTimer -= FlxG.elapsed;
    if (this.spawnSplats) {
      if (this.lifeTime <= 0) {
        this.beerDie();
      }
    }
    if (this.lifeTime < 0) {
      this.exists = false;
    }
    if (this.spawnTimer < 0) {
      this.spawnTimer = 0;
    }
  }
  public createBeer(param1: any, param2: any, param3: any, param4: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    this.createItem(param1, param2, 2);
    this.setVelocity(param3, param4);
    this.lifeTime = 0.7;
    this.spawnSplats = true;
    this.angularVelocity = 440;
    if (this.velocity.x < 0) {
      this.angularVelocity *= -1;
    }
    return undefined;
  }
  public knifeDie(param1: any = 0, param2: any = 0): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.pgen.generate(3, ParticlePattern.SPLAT, this.x, this.y, param1, param2, 0, 0, 4294901760);
    this.exists = false;
  }
  public override hitObject(param1: any): any {
  }
  public createBottle(param1: any, param2: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    this.createItem(param1, param2, 1);
    this.loadGraphic(this.ImgBottle, true, true, 11, 12);
    this.play("bottle");
    this.velocity.x = 360;
    this.velocity.y = -80;
    this.acceleration.y = 300;
    this.spawnSplats = true;
    this.lifeTime = 0.62;
  }
  public unVomit(): any {
    this.play("unpuke");
    TweenLite.delayedCall(0.4, as3Bind(this, "kill"));
  }
  public override runnerCollide(param1: any = null): any {
    if (this.spawnTimer <= 0 && (this.obstacleType != 4 && this.obstacleType != 8)) {
      if (this.spawnSplats == true) {
        this.beerDie(param1.velocity.x, param1.velocity.y);
        FlxG.play(Assets.SndBeerExplode);
      } else if (this.frame == 2) {
        this.beerDie(param1.velocity.x, param1.velocity.y);
        FlxG.play(Assets.SndBeerExplode);
      } else if (this.frame == 4) {
        this.knifeDie(param1.velocity.x, param1.velocity.y);
        FlxG.play(Assets.SndBeerExplode);
      }
    }
  }
  public createItem(param1: any, param2: any, param3: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    param3 = as3Int(param3);
    if (param3 > 0) {
      this.loadGraphic(this.ImgInventory, false, false, 13, 12);
      this.spawnSplats = false;
      this.lifeTime = 10;
      this.angularVelocity = 0;
      this.exists = true;
      this.alpha = 1;
      this.x = Number(param1);
      this.y = Number(param2);
      this.frame = as3Uint(param3);
      this.spawnTimer = 0.12;
      this.velocity.x = Number(this.velocity.y = 0);
      this.obstacleType = 3;
      this.color = 4294967295;
      this.vomiting = false;
    }
    return this;
  }
  public beerDie(param1: any = 0, param2: any = 0): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.pgen.generate(3, ParticlePattern.SPLAT, this.x, this.y, param1, param2, 0, 0, 4288602112);
    this.exists = false;
  }
  public override obstacleCollide(param1: any): any {
    this.exists = false;
  }
}
