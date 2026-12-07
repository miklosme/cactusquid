// Generated from decompiled/hot-throttle/scripts/Runner.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3As, as3Global, as3Int, as3Uint, getClassByName } from "@cactusquid/flixel";
import { Runner_ImgArrow, Runner_ImgHitWall, Runner_ImgRunning1, Runner_ImgRunning2_1, Runner_ImgRunning3_1, Runner_ImgRunning4_1, Runner_SndEn1, Runner_SndEn2, Runner_SndEn3, Runner_SndEn4, Runner_SndEn5, Runner_SndEn6, Runner_SndEn7, Runner_SndEn8, Runner_SndEn9, Runner_SndOuch1, Runner_SndOuch2, Runner_SndOuch3, Runner_SndOuch4, Runner_imgWin } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { BEObj } from "./BEObj.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { Inventory } from "./Inventory.ts";
import { ParticlePattern } from "./ParticlePattern.ts";

export class Runner extends BEObj {
  private SndOuch4: any = Runner_SndOuch4;
  private SndOuch2: any = Runner_SndOuch2;
  private ImgRunning3_1: any = Runner_ImgRunning3_1;
  private ImgRunning1: any = Runner_ImgRunning1;
  private imgWin: any = Runner_imgWin;
  public id: any = 0;
  public lastSound: any = null;
  public soundWait: any = 0;
  private ImgArrow: any = Runner_ImgArrow;
  public position: any = 0;
  public engineSounds: any = null;
  public nextSmokeEmit: any = 0;
  public totalTime: any = 0;
  public human: any = true;
  private ImgRunning2_1: any = Runner_ImgRunning2_1;
  public target_y: any = NaN;
  public target_x: any = NaN;
  public currentLapTime: any = 0;
  public move_speed: any = 0;
  public inventory: any = null;
  public currentLap: any = 1;
  public finishedRace: any = false;
  public target_waypoint_id: any = 0;
  public start: any = false;
  public racerCenter: any = null;
  public bestLapTime: any = 9999;
  public currentAnimationIndex: any = 0;
  public last_waypoint: any = null;
  public raceCompletion: any = 0;
  public waypoints: any = null;
  public lastLapTime: any = 0;
  public didLap: any = false;
  private SndEn1: any = Runner_SndEn1;
  private SndEn2: any = Runner_SndEn2;
  private SndEn3: any = Runner_SndEn3;
  private SndEn4: any = Runner_SndEn4;
  private SndEn5: any = Runner_SndEn5;
  private SndEn6: any = Runner_SndEn6;
  private SndEn7: any = Runner_SndEn7;
  private SndEn8: any = Runner_SndEn8;
  private SndEn9: any = Runner_SndEn9;
  public playerArrow: any = null;
  public raceLaps: any = 4;
  public waypoint_distance_threshold: any = 59;
  public playState: any = null;
  public maxHits: any = 10;
  private ImgRunning4_1: any = Runner_ImgRunning4_1;
  public run_level: any = 1;
  private ImgHitWall: any = Runner_ImgHitWall;
  public time_until_next_level: any = 500;
  public move_angle: any = 0;
  public particleGenerator: any = null;
  public ouchSounds: any = null;
  public target_waypoint: any = null;
  public hit_time: any = 0;
  private SndOuch1: any = Runner_SndOuch1;
  private SndOuch3: any = Runner_SndOuch3;
  static override toString(): string { return "[class Runner]"; }
  constructor(param1: any, param2: any, param3: any, param4: any, param5: any = null, param6: any = null) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgRunning1, true, true, 33, 38);
    as3Global._restart = 0;
    this.solid = true;
    this.racerCenter = new (FlxPoint as any)();
    this.racerCenter.x = this.width / 2;
    this.racerCenter.y = 3 * this.height / 4;
    this.waypoints = param3;
    this.target_waypoint = param3[this.target_waypoint_id];
    this.last_waypoint = param3[param3.length - 1];
    this.target_x = Number(this.target_waypoint.x);
    this.target_y = Number(this.target_waypoint.y);
    this.particleGenerator = param4;
    this.position = 1;
    this.beType = 1;
    if (param5 != null) {
      this.playerArrow = new (FlxSprite as any)(this.x, this.y, this.ImgArrow);
      this.playerArrow.color = 16711680;
      this.playerArrow.origin.x = 16;
      this.playerArrow.alpha = 0;
      this.inventory = param5.add(new (Inventory as any)(this, param5));
      param5.add(this.playerArrow);
      this.playState = param6;
    }
    this.addAnimation("hitwall", [0, 1, 2, 3], 4);
    this.addAnimation("run2", [0, 1, 2, 3, 4, 5, 6, 7], 15);
    this.addAnimation("finished", [0, 1, 2, 3], 15);
    this.addAnimation("run3", [0, 1, 2, 3, 4, 5], 15);
    this.addAnimation("run4", [0, 1, 2, 3, 4, 5, 6, 7, 8], 15);
    this.currentAnimationIndex = as3Uint(this.addAnimation("run", [0, 1, 2, 3, 4, 5, 6, 7], 15));
    this.waypoint_distance_threshold = 250;
    this.engineSounds = new (Array as any)();
    this.engineSounds.push(this.SndEn1);
    this.engineSounds.push(this.SndEn2);
    this.engineSounds.push(this.SndEn3);
    this.engineSounds.push(this.SndEn4);
    this.engineSounds.push(this.SndEn5);
    this.engineSounds.push(this.SndEn6);
    this.engineSounds.push(this.SndEn7);
    this.engineSounds.push(this.SndEn9);
    this.engineSounds.push(this.SndEn9);
    this.ouchSounds = new (Array as any)();
    this.ouchSounds.push(this.SndOuch1);
    this.ouchSounds.push(this.SndOuch2);
    this.ouchSounds.push(this.SndOuch3);
    this.ouchSounds.push(this.SndOuch4);
    this.move_speed = 0;
    this.currentLapTime = Number(this.totalTime = 0);
  }
  public playOuchSound(): any {
    if (this.lastSound != null) {
      if (this.lastSound.playing) {
        this.lastSound.destroy();
      }
      this.lastSound = FlxG.play(this.ouchSounds[FlxU.randomInt(this.ouchSounds.length - 1)]);
    }
  }
  public racerCollide(param1: any): any {
    if (FlxU.point_distance(this.x + this.racerCenter.x, this.y + this.racerCenter.y, param1.x + param1.racerCenter.x, param1.y + param1.racerCenter.y) < 23) {
      if (this.human) {
        if (this.soundWait <= 0) {
          this.soundWait = 0.2;
          FlxG.play(this.ouchSounds[FlxU.randomInt(this.ouchSounds.length - 1)]);
        }
      }
      this.motion_add(Math.atan2(this.y - param1.y, this.x - param1.x), 20);
      this.hit_time = Number(0.1 + FlxU.random() * 0.15);
    }
  }
  public updateEngineSoudn(): any {
    if (this.move_speed > 0) {
      if (this.lastSound != null) {
        if (this.lastSound.playing == false) {
          this.lastSound = FlxG.play(this.engineSounds[FlxU.randomInt(this.engineSounds.length - 1)]);
        }
      } else {
        this.lastSound = FlxG.play(this.SndEn1);
      }
    } else if (this.lastSound != null && this.lastSound.playing) {
      this.lastSound.destroy();
    }
  }
  public useItem(): any {
    var _loc1_: any = as3Int(this.inventory.pop());
    (as3As(this.playState.tempObstacles.getFirstAvail(), (getClassByName("TempObstacle") as any))).createItem(this.x + this.racerCenter.x, this.y + this.racerCenter.y, this.inventory.pop());
  }
  public updateScore(): any {
    if (this.move_speed > 0 && this.position <= 8 && this.hit_time <= 0 && GameData.finishedRacers < 3) {
      if (this.run_level == 2) {
        GameData.score += 500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
      }
      if (this.run_level == 3) {
        GameData.score += 1500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
      }
      if (this.run_level == 4) {
        GameData.score += 2000 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
      }
      if (this.run_level == 5) {
        GameData.score += 2500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
      }
    }
  }
  public override hitRight(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public override hitLeft(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public updateInput(): any {
    this.updateEngineSoudn();
    if (FlxG.keys.justPressed("X")) {
      if (this.inventory != null) {
        this.inventory.useItem();
      }
    }
    if (FlxG.keys.justPressed("C")) {
      if (this.inventory != null) {
        this.inventory.swap();
      }
    }
    if (FlxG.keys.LEFT) {
      this.facing = as3Uint(Runner.LEFT);
      this.motion_add(Math.PI, (5 + this.run_level) * 110 * FlxG.elapsed);
    }
    if (FlxG.keys.RIGHT) {
      this.facing = as3Uint(Runner.RIGHT);
      this.motion_add(0, (5 + this.run_level) * 110 * FlxG.elapsed);
    }
    if (FlxG.keys.UP) {
      this.motion_add(3 * Math.PI / 2, (5 + this.run_level) * 110 * FlxG.elapsed);
    }
    if (FlxG.keys.DOWN) {
      this.motion_add(Math.PI / 2, (5 + this.run_level) * 110 * FlxG.elapsed);
    }
  }
  public capSpeed(): any {
    if (this.move_speed > (4 + this.run_level) * 40) {
      this.move_speed = Number((4 + this.run_level) * 40);
    }
  }
  public updateMovement(): any {
    if (this.move_speed > 0 && !FlxG.keys.UP && !FlxG.keys.DOWN && !FlxG.keys.LEFT && !FlxG.keys.RIGHT && this.human == true && this.currentLap <= this.raceLaps) {
      this.move_speed -= 380 * FlxG.elapsed;
    } else if (this.currentLap > this.raceLaps) {
      if (this.human) {
        this.move_speed -= 200 * FlxG.elapsed;
      } else {
        this.move_speed -= 600 * FlxG.elapsed;
      }
    }
    if (this.move_speed < 0) {
      this.move_speed = 0;
    }
    this.capSpeed();
    this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
    this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
  }
  public override hitBottom(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public motion_add(param1: any, param2: any): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    this.velocity.x = Number(Math.cos(this.move_angle) * this.move_speed);
    this.velocity.y = Number(Math.sin(this.move_angle) * this.move_speed);
    this.velocity.x += Math.cos(param1) * 1.1 * param2;
    this.velocity.y += Math.sin(param1) * 1.1 * param2;
    this.move_angle = Number(Math.atan2(this.velocity.y, this.velocity.x));
    this.move_speed = Number(Math.sqrt(Math.pow(this.velocity.x, 2) + Math.pow(this.velocity.y, 2)));
  }
  public updateRunLevel(): any {
    this.time_until_next_level -= this.move_speed * FlxG.elapsed;
    if (this.time_until_next_level <= 0 && this.run_level < 4) {
      ++this.run_level;
      if (this.human) {
        if (FlxU.randomInt(10) > 4) {
          FlxG.play(Assets.SndLevelUp);
        } else {
          FlxG.play(Assets.SndLevelUp2);
        }
      }
      this.time_until_next_level = 500;
      this.updateRunAnimation();
      this.particleGenerator.generate(5, ParticlePattern.SPLAT, this.x + this.racerCenter.x, this.y + this.racerCenter.y, 0, 0, 0, 0, 4286078551);
    } else if (this.time_until_next_level <= 0) {
      this.time_until_next_level = 100;
    }
    if (this.hit_time > 0) {
      this.hit_time -= FlxG.elapsed;
      if (this.hit_time <= 0) {
        this.updateRunAnimation();
      }
    } else {
      this.setAnimationFramerate(this.currentAnimationIndex, this.move_speed * 0.08);
    }
  }
  public obstacleCollide(param1: any): any {
    if (param1.obstacleType == 0 || param1.obstacleType == 3 || param1.obstacleType == 4) {
      if (param1.obstacleType == 4) {
        if ((as3As(param1, (getClassByName("TempObstacle") as any))).spawnTimer > 0) {
          return;
        }
      }
      if ((param1.obstacleType == 3 || param1.obstacleType == 8) && param1.exists) {
        if ((as3As(param1, (getClassByName("TempObstacle") as any))).spawnTimer > 0) {
          return;
        }
        if (this.human == false && this.finishedRace == false && GameData.finishedRacers < 3 && this.maxHits > 0) {
          GameData.score += 4000 + GameData.headState * 351;
          --this.maxHits;
        }
        --this.run_level;
        --this.run_level;
        if (this.run_level == 0) {
          this.run_level = 1;
        }
        this.move_speed = 1;
        this.run_level -= 3;
        if (this.run_level <= 0) {
          this.run_level = 1;
        }
        as3Global.time_until_next_level_next_level = 500;
        if (this.hit_time <= 0 && this.finishedRace == false) {
          this.loadGraphic(this.ImgHitWall, true, true, 33, 38);
        }
        this.hit_time = 0.4;
        if (param1.obstacleType == 3) {
          param1.exists = false;
        }
      } else {
        if (this.hit_time <= 0 && this.finishedRace == false) {
          this.loadGraphic(this.ImgHitWall, true, true, 33, 38);
          this.playOuchSound();
        }
        this.hit_time = 0.2;
      }
      this.time_until_next_level += 1.2 * this.move_speed * FlxG.elapsed;
      if (this.time_until_next_level > 500) {
        this.time_until_next_level = 500;
        --this.run_level;
        if (this.run_level == 0) {
          this.run_level = 1;
        }
      }
      if (!this.finishedRace && this.hit_time <= 0) {
        this.play("run", true);
      }
      this.setAnimationFramerate(this.currentAnimationIndex, 60);
    } else if (param1.obstacleType == 1) {
      if (param1.alpha > 0) {
        if (this.inventory != null) {
          this.inventory.push();
        }
        (as3As(param1, (getClassByName("Pickup") as any))).pickedUp(this);
        this.particleGenerator.generate(3, ParticlePattern.SPLAT, param1.x, param1.y, 0, 0, 0, 0, 4286078551);
      }
    }
  }
  public hitObject(param1: any): any {
    if (this.hit_time <= 0 && this.finishedRace == false) {
      this.loadGraphic(this.ImgHitWall, true, true, 33, 38);
      if (this.soundWait <= 0) {
        this.playOuchSound();
        this.soundWait = 0.3;
        if (this.human) {
          FlxG.play(Assets.SndHitWall);
        }
      }
    }
    this.hit_time = 0.25;
    this.time_until_next_level += 100 * this.move_speed / 40;
    if (this.time_until_next_level > 500) {
      this.time_until_next_level = 500;
      --this.run_level;
      if (this.run_level == 0) {
        this.run_level = 1;
      }
    }
    if (!this.finishedRace && this.hit_time <= 0) {
      this.play("run", true);
    }
    this.setAnimationFramerate(this.currentAnimationIndex, 60);
  }
  public updateRunAnimation(): any {
    if (this.finishedRace == false) {
      if (this.run_level == 1) {
        this.loadGraphic(this.ImgRunning1, true, true, 33, 38);
      }
      if (this.run_level == 2) {
        this.loadGraphic(this.ImgRunning2_1, true, true, 33, 38);
      }
      if (this.run_level == 3) {
        this.loadGraphic(this.ImgRunning3_1, true, true, 33, 38);
      }
      if (this.run_level == 4) {
        this.loadGraphic(this.ImgRunning4_1, true, true, 33, 38);
      }
    }
  }
  public override hitTop(param1: any, param2: any): any {
    if (typeof param2 !== "number") param2 = Number(param2);
    this.hitObject(param1);
  }
  public override update(): any {
    this.didLap = false;
    this.currentLapTime += FlxG.elapsed;
    this.totalTime += FlxG.elapsed;
    this.soundWait -= FlxG.elapsed;
    if (this.soundWait < 0) {
      this.soundWait = 0;
    }
    if (this.start == false) {
      super.update();
      return;
    }
    this.updateRunLevel();
    this.updateWayPoints();
    if (this.currentLap <= this.raceLaps) {
      this.updateInput();
    } else if (this.finishedRace == false && this.move_speed <= 0.2) {
      this.finishedRace = true;
      this.loadGraphic(this.imgWin, true, true, 33, 38);
      this.play("finished", true);
      ++GameData.finishedRacers;
    }
    this.updateMovement();
    if (this.human) {
      this.updateScore();
    }
    if (!this.finishedRace && this.hit_time <= 0) {
      this.play("run");
    }
    this.nextSmokeEmit -= FlxG.elapsed;
    if (this.move_speed > 80 && this.nextSmokeEmit <= 0) {
      if (this.facing == Runner.RIGHT) {
        this.particleGenerator.generate(1, ParticlePattern.RUN_SMOKE, this.x, this.y + 24);
      }
      if (this.facing == Runner.LEFT) {
        this.particleGenerator.generate(1, ParticlePattern.RUN_SMOKE, this.x + 16, this.y + 22);
      }
      this.nextSmokeEmit = Number(0.02 + FlxU.random() * 0.1);
    }
    super.update();
    if (this.playerArrow != null) {
      this.playerArrow.x = this.x;
      this.playerArrow.y = this.y;
      this.playerArrow.alpha = 1;
      this.playerArrow.angle = this.move_angle * 57.295;
    }
    if (this.inventory != null) {
      this.inventory.update();
    }
  }
  public updateWayPoints(): any {
    if (FlxG.getDistance(this.x, this.y, this.target_x, this.target_y) < this.waypoint_distance_threshold) {
      this.last_waypoint = this.target_waypoint;
      ++this.target_waypoint_id;
      if (this.target_waypoint_id >= this.waypoints.length) {
        ++this.currentLap;
        if (this.currentLapTime > 1) {
          this.lastLapTime = Number(this.currentLapTime);
        }
        this.currentLapTime = 0;
        if (this.lastLapTime < this.bestLapTime) {
          this.bestLapTime = Number(this.lastLapTime);
        }
        this.didLap = true;
        this.target_waypoint_id = 0;
      }
      this.target_waypoint = this.waypoints[this.target_waypoint_id];
      this.target_x = Number(this.target_waypoint.x - 24 + FlxU.random() * 48);
      this.target_y = Number(this.target_waypoint.y - 24 + FlxU.random() * 48);
    }
    this.raceCompletion = Number(10000 * this.currentLap + 100 * this.target_waypoint_id - 100 * (FlxG.getDistance(this.x, this.y, this.target_x, this.target_y) / FlxG.getDistance(this.target_waypoint.x, this.target_waypoint.y, this.last_waypoint.x, this.last_waypoint.y)));
  }
}
