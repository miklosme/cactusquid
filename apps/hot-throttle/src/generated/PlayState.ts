// Generated from decompiled/hot-throttle/scripts/PlayState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AS3Array, GlobalVarContainer, TweenLite, as3As, as3Bind, as3CoerceString, as3Global, as3Int, as3SortOn, getClassByName } from "@cactusquid/flixel";
import { PlayState_ASBugSprite, PlayState_ASBugSprite2, PlayState_CityMap16, PlayState_CityMap32, PlayState_CityTiles16, PlayState_CityTiles32, PlayState_JunkYardTiles32, PlayState_JunkYardTiles64, PlayState_JunkyardMap32, PlayState_JunkyardMap64, PlayState_LevelOneMusic, PlayState_LevelTwoMusic } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { LevelLoader } from "./LevelLoader.ts";
import { MenuState } from "./MenuState.ts";
import { ParticleGenerator } from "./ParticleGenerator.ts";
import { RaceManager } from "./RaceManager.ts";

export class PlayState extends FlxState {
  public tiles64: any = null;
  public lyrSprites: any = null;
  public lyrFG: any = null;
  private loader: any = null;
  public movingObstacles: any = null;
  public trafficLight: any = null;
  public environment: any = null;
  public runner: any = null;
  private scoreUpdateTick: any = 0;
  private JunkyardMap32: any = PlayState_JunkyardMap32;
  public lyrHUD: any = null;
  private ASBugSprite: any = PlayState_ASBugSprite;
  public tempObstacles: any = null;
  public cursor: any = null;
  private CityTiles16: any = PlayState_CityTiles16;
  private raceFinished: any = false;
  public tiles16: any = null;
  public lyrGround: any = null;
  private framesSinceFPSCalculation: any = NaN;
  public mainThemeMusic: any = null;
  public lyrStage: any = null;
  private JunkYardTiles32: any = PlayState_JunkYardTiles32;
  public numCheckpoints: any = 0;
  private scoreLabel: any = null;
  public lyrBG: any = null;
  public tilesTop: any = null;
  public waypoints: any = null;
  private JunkyardMap64: any = PlayState_JunkyardMap64;
  private CityTiles32: any = PlayState_CityTiles32;
  private lapTimeDisplay: any = null;
  private portrait: any = null;
  private raceManager: any = null;
  private stateAnnouncer: any = null;
  private fpsDisplay: any = null;
  public tilesTop2: any = null;
  public tiles32: any = null;
  private CityMap16: any = PlayState_CityMap16;
  private LevelTwoMusic: any = PlayState_LevelTwoMusic;
  private ASBugSprite2: any = PlayState_ASBugSprite2;
  public racers: any = null;
  public zoom: any = 2;
  public obstacles: any = null;
  public currentCheckpoint: any = 0;
  public asBug: any = null;
  private LevelOneMusic: any = PlayState_LevelOneMusic;
  private finishCountdown: any = 3;
  private JunkYardTiles64: any = PlayState_JunkYardTiles64;
  private timeSinceFPSCalculation: any = NaN;
  private CityMap32: any = PlayState_CityMap32;
  public particleGenerator: any = null;
  private debugDisplay: any = null;
  private rankDisplay: any = null;
  private scoreValue: any = null;
  static override toString(): string { return "[class PlayState]"; }
  constructor() {
    super();
  }
  public clickedASBug(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_gameplay");
  }
  public LoadLevel(): any {
    this.loader.load(GameData.currentLevel);
  }
  public hideAnnoucnements(): any {
    this.lapTimeDisplay.alpha = 0;
  }
  public updateScore(): any {
    this.scoreUpdateTick -= FlxG.elapsed;
    if (this.scoreUpdateTick <= 0) {
      this.scoreUpdateTick = 0.1;
      this.scoreValue.x = 19;
      this.scoreValue.setCommaFormattedNumbers(GameData.score);
      this.scoreLabel.x = this.scoreValue.x + this.scoreValue.frameWidth + 2;
    }
  }
  private calcFPS(): any {
    this.timeSinceFPSCalculation += FlxG.elapsed;
    ++this.framesSinceFPSCalculation;
    if (this.timeSinceFPSCalculation > 0.1) {
      this.fpsDisplay.text = FlxU.floor(this.framesSinceFPSCalculation / this.timeSinceFPSCalculation) + " fps";
      this.framesSinceFPSCalculation = Number(this.timeSinceFPSCalculation = 0);
    }
  }
  public LoadLevelOne(): any {
    var _loc1_: any = 0;
    FlxState.bgColor = 4284630174;
    this.tiles16 = new ((getClassByName("FlxTilemap") as any) as any)();
    this.tiles16.loadMap(new (this.CityMap16 as any)(), this.CityTiles16, 16, 16);
    this.lyrStage.add(this.tiles16);
    this.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
    this.tiles32.loadMap(new (this.CityMap32 as any)(), this.CityTiles32, 32, 32);
    this.lyrStage.add(this.tiles32);
    _loc1_ = 0;
    while (_loc1_ < 14) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(48 + _loc1_ * 160, 16)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(48, 16 + _loc1_ * 96)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(48 + 160 * 14, 16 + _loc1_ * 96)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(48 + _loc1_ * 160, 16 + 12 * 96)));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 3) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(536 + _loc1_ * 160, 304)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(536 + _loc1_ * 160, 400)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(536 + _loc1_ * 160, 496)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1800 + _loc1_ * 160, 976)));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 4) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1176, 112 + _loc1_ * 96)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1640, 304 + _loc1_ * 96)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1800, 304 + _loc1_ * 96)));
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1960, 304 + _loc1_ * 96)));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 4) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1480 + _loc1_ * 160, 688)));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 3) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(1320, 688 + _loc1_ * 96)));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 5) {
      this.environment.add(this.lyrSprites.add(new ((getClassByName("House") as any) as any)(360 + _loc1_ * 160, 880)));
      _loc1_++;
    }
    this.environment.add(this.lyrFG.add(new ((getClassByName("House") as any) as any)(1800, 1072)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1060, 272)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1104, 608)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1488, 624)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1472, 256)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(2192, 256)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(2192, 912)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1648, 944)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(1648, 1204)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(260, 1104)));
    this.waypoints.push(this.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(270, 256)));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1060, 272, 90));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1104, 608, 0, 1, -1));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1488, 624, 270, 1, -1));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1472, 256));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(2192, 256, 90));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(2192, 912, 180));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1648, 944, 90, 1, -1));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1648, 1134, 180));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(260, 1104, -90));
    this.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(270, 256, 0));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(1448, 480)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(1488, 480)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(1448, 384)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(1488, 384)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(2128, 480)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(2256, 608)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(2128, 736)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(208, 976)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(328, 976)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Bike") as any) as any)(416, 144)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Bike") as any) as any)(1136, 208)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Bike") as any) as any)(1352, 144)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Bike") as any) as any)(2248, 224 - 32)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Bike") as any) as any)(2248, 256 - 32)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Bike") as any) as any)(2248, 288 - 32)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Bike") as any) as any)(592, 1024)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(736, 144)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(976, 144)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(1904, 848)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(1928, 848)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(1952, 848)));
    this.obstacles.add(this.lyrSprites.add(new ((getClassByName("Trash") as any) as any)(1904, 848)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(232, 720)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(232, 752)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(232, 783)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(360, 720)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(360, 752)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Trash") as any) as any)(360, 784)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1032 - 16, 448)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1352 - 16, 528)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1464 - 16, 176)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1792 - 16, 176)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(2264 - 16, 416)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(2152 - 16, 544)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1840 - 16, 848)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(1488 - 16, 1040)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(744 - 16, 1040)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(352 - 16, 1024)));
    this.movingObstacles.add(this.lyrFG.add(new ((getClassByName("Woman") as any) as any)(1616, 416)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(1048, 544)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(1088, 544)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(1128, 544)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(2160, 784)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(2200, 784)));
    this.obstacles.add(this.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(2240, 784)));
    this.lyrFG.add(new ((getClassByName("Goal") as any) as any)(216, 440));
    this.lyrFG.add(new ((getClassByName("Goal") as any) as any)(320, 440));
    this.lyrFG.add(new ((getClassByName("Goal") as any) as any)(424, 440));
    var _loc2_: any = 1;
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(480, 192, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(480, 224, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(480, 256, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(512, 192, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(512, 224, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(512, 256, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(544, 224, this.waypoints, this.particleGenerator, _loc2_++)));
    this.racers.add(this.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(544, 256, this.waypoints, this.particleGenerator, _loc2_++)));
    this.runner = new ((getClassByName("Runner") as any) as any)(544, 192, this.waypoints, this.particleGenerator, this.lyrFG, this);
    this.racers.add(this.lyrFG.add(this.runner));
  }
  public getPositionText(param1: any): any {
    var _loc2_: any = as3CoerceString(param1.position);
    if (param1.position == 1) {
      _loc2_ += "st";
    } else if (param1.position == 2) {
      _loc2_ += "nd";
    } else if (param1.position == 3) {
      _loc2_ += "rd";
    } else {
      _loc2_ += "th";
    }
    return as3CoerceString(_loc2_);
  }
  public racerHitObstacle(param1: any, param2: any): any {
    if ((as3As(param1, (getClassByName("BEObj") as any))).beType == 1) {
      (as3As(param1, (getClassByName("Runner") as any))).obstacleCollide(as3As(param2, (getClassByName("Obstacle") as any)));
      (as3As(param2, (getClassByName("Obstacle") as any))).runnerCollide(as3As(param1, (getClassByName("Runner") as any)));
    } else {
      (as3As(param2, (getClassByName("Runner") as any))).obstacleCollide(as3As(param1, (getClassByName("Obstacle") as any)));
      (as3As(param1, (getClassByName("Obstacle") as any))).runnerCollide(as3As(param2, (getClassByName("Runner") as any)));
    }
  }
  public racerHitRacer(param1: any, param2: any): any {
    (as3As(param1, (getClassByName("Runner") as any))).racerCollide(as3As(param2, (getClassByName("Runner") as any)));
    (as3As(param2, (getClassByName("Runner") as any))).racerCollide(as3As(param1, (getClassByName("Runner") as any)));
  }
  public override update(): any {
    var _loc1_: any = 0;
    var _loc2_: any = 0;
    super.update();
    this.updateScore();
    as3SortOn(this.lyrFG.members, "yHeight", (AS3Array.NUMERIC ?? 0) | (AS3Array.ASCENDING ?? 0));
    this.raceManager.update();
    if (this.trafficLight.go == true && this.trafficLight.exists && this.trafficLight.started == false) {
      if (GameData.playMusic) {
        if (GameData.currentLevel == 2 || GameData.currentLevel == 5) {
          GameData.loopedSound = FlxG.play(this.LevelTwoMusic, 1.4, true);
        } else if (GameData.currentLevel != 2) {
          GameData.loopedSound = FlxG.play(this.LevelOneMusic, 1.4, true);
        }
      }
      _loc1_ = 0;
      while (_loc1_ < this.racers.members.length) {
        this.racers.members[_loc1_].start = true;
        _loc1_++;
      }
      this.trafficLight.started = true;
    }
    FlxU.collide(this.environment, this.racers);
    FlxU.collide(this.environment, this.movingObstacles);
    FlxU.overlap(this.racers, this.racers, as3Bind(this, "racerHitRacer"));
    FlxU.overlap(this.racers, this.obstacles, as3Bind(this, "racerHitObstacle"));
    if (FlxG.keys.justPressed("ESCAPE")) {
      FlxG.state = new (MenuState as any)();
    }
    if (FlxG.keys.justPressed("ZERO")) {
      FlxG.clearLog();
    }
    if (FlxG.keys.justPressed("F")) {
      if (this.fpsDisplay.alpha < 0.5) {
        this.fpsDisplay.alpha = 1;
      } else {
        this.fpsDisplay.alpha = 0;
      }
    }
    this.debugDisplay.text = "LAP " + this.runner.currentLap;
    this.calcFPS();
    this.rankDisplay.text = this.getPositionText(this.runner);
    if (this.runner.didLap == true) {
      if (this.runner.currentLap < this.runner.raceLaps) {
        this.stateAnnouncer.setAnnouncement("LAP " + this.runner.currentLap);
        FlxG.play(Assets.SndCheckpoint);
      } else if (this.runner.currentLap == this.runner.raceLaps) {
        this.stateAnnouncer.setAnnouncement("FINAL LAP");
        FlxG.play(Assets.SndCheckpoint);
      } else if (this.runner.currentLap > this.runner.raceLaps) {
        this.stateAnnouncer.setAnnouncement("RACE OVER");
        this.raceFinished = true;
        GameData.updateTrackStats(GameData.currentLevel, this.runner.position, this.runner.totalTime, this.runner.bestLapTime);
        ++GameData.currentLevel;
        GameData.lastBestLap = Number(this.runner.bestLapTime);
        GameData.lastPosition = as3Int(this.runner.position);
        as3Global.camera.stop();
        FlxG.play(Assets.SndWin);
      }
      this.lapTimeDisplay.text = "LAP TIME: " + this.runner.lastLapTime.toPrecision(4) + " SEC";
      this.lapTimeDisplay.alpha = 1;
      TweenLite.delayedCall(2, as3Bind(this, "hideAnnoucnements"));
    }
    if (this.raceFinished == true) {
      this.finishCountdown -= FlxG.elapsed;
      if (this.finishCountdown <= 0) {
        GameData.finishedRace(this.racers.members);
        _loc2_ = as3Int(6 - this.runner.position);
        if (_loc2_ < 2) {
          _loc2_ = 2;
        }
        GameData.upgradePoints += _loc2_;
        if (GameData.loopedSound != null) {
          GameData.loopedSound.stop();
        }
        GameData.gotoLevelOutro();
      }
    }
  }
  public override create(): any {
    FlxG.flash.start(4294967295, 0.3);
    GameData.loopedSound == null;
    GameData.playstate = this;
    GameData.finishedRacers = 0;
    this.lyrBG = new ((getClassByName("FlxGroup") as any) as any)();
    this.lyrBG.moves = true;
    this.lyrGround = new ((getClassByName("FlxGroup") as any) as any)();
    this.lyrGround.moves = true;
    this.lyrStage = new ((getClassByName("FlxGroup") as any) as any)();
    this.lyrSprites = new ((getClassByName("FlxGroup") as any) as any)();
    this.lyrFG = new ((getClassByName("FlxGroup") as any) as any)();
    this.lyrHUD = new ((getClassByName("FlxGroup") as any) as any)();
    this.racers = new ((getClassByName("FlxGroup") as any) as any)();
    this.obstacles = new ((getClassByName("FlxGroup") as any) as any)();
    this.movingObstacles = new ((getClassByName("FlxGroup") as any) as any)();
    this.tempObstacles = new ((getClassByName("FlxGroup") as any) as any)();
    this.particleGenerator = new (ParticleGenerator as any)(this, 150);
    this.particleGenerator.init();
    this.environment = new ((getClassByName("FlxGroup") as any) as any)();
    this.waypoints = new (Array as any)();
    this.loader = new (LevelLoader as any)(this);
    this.LoadLevel();
    this.obstacles.add(this.movingObstacles);
    this.raceManager = new (RaceManager as any)(this.racers, this.waypoints);
    this.stateAnnouncer = new ((getClassByName("StateAnnouncer") as any) as any)(0, 83);
    this.lyrHUD.add(this.stateAnnouncer);
    as3Global.camera = new ((getClassByName("Camera") as any) as any)(this.runner.x, this.runner.y, this.runner);
    as3Global.camera.maxWidth = -48 + this.tiles32.widthInTiles * 32;
    as3Global.camera.maxHeight = -32 + this.tiles32.heightInTiles * 32;
    this.lyrSprites.add(as3Global.camera);
    this.portrait = new ((getClassByName("Portrait") as any) as any)(320, 12, this.runner, this.lyrHUD);
    this.lyrHUD.add(this.portrait);
    this.cursor = new ((getClassByName("Cursor") as any) as any)();
    this.lyrHUD.add(this.cursor);
    this.rankDisplay = new ((getClassByName("FlxText") as any) as any)(10, 10, 80).setFormat(null, 8, 16777215, "left", 0);
    this.rankDisplay.alpha = 1;
    this.rankDisplay.shadow = 1;
    this.rankDisplay.size = 16;
    this.rankDisplay.scrollFactor.x = this.rankDisplay.scrollFactor.y = 0;
    this.lyrHUD.add(this.rankDisplay);
    this.fpsDisplay = new ((getClassByName("FlxText") as any) as any)(10, 48, 40).setFormat(null, 8, 16777215, "left", 0);
    this.fpsDisplay.scrollFactor.x = this.fpsDisplay.scrollFactor.y = 0;
    this.fpsDisplay.alpha = 0;
    this.framesSinceFPSCalculation = Number(this.timeSinceFPSCalculation = 0);
    this.lyrHUD.add(this.fpsDisplay);
    this.debugDisplay = new ((getClassByName("FlxText") as any) as any)(10, 34, 80).setFormat(null, 8, 16777215, "left", 0);
    this.debugDisplay.alpha = 1;
    this.debugDisplay.shadow = 1;
    this.debugDisplay.color = 4291624959;
    this.debugDisplay.scrollFactor.x = this.debugDisplay.scrollFactor.y = 0;
    this.lyrHUD.add(this.debugDisplay);
    this.scoreLabel = new ((getClassByName("FlxText") as any) as any)(10, 11, 90).setFormat(null, 8, 4291624959, "left", 0);
    this.scoreLabel.scrollFactor.x = this.scoreLabel.scrollFactor.y = 0;
    this.scoreLabel.alpha = 1;
    this.scoreLabel.shadow = 1;
    this.scoreLabel.text = "POINTS";
    this.lyrHUD.add(this.scoreLabel);
    this.scoreValue = new ((getClassByName("FlxText") as any) as any)(50, 10, 200).setFormat(null, 16, 4294967295, "right", 0);
    this.scoreValue.scrollFactor.x = this.scoreValue.scrollFactor.y = 0;
    this.scoreValue.shadow = 1;
    this.scoreValue.setCommaFormattedNumbers(GameData.score);
    this.lyrHUD.add(this.scoreValue);
    this.asBug = new ((getClassByName("FlxButton") as any) as any)(20, 285, as3Bind(this, "clickedASBug"));
    this.asBug.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ASBugSprite), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ASBugSprite2));
    this.asBug.scrollFactor.x = this.asBug.scrollFactor.y = 0;
    this.asBug.x = 198 - this.asBug.width / 2;
    this.lyrHUD.add(this.asBug);
    this.lapTimeDisplay = new ((getClassByName("FlxText") as any) as any)(0, 270, 400).setFormat(null, 8, 16777215, "center", 0);
    this.lapTimeDisplay.scrollFactor.x = this.lapTimeDisplay.scrollFactor.y = 0;
    this.lapTimeDisplay.alpha = 0;
    this.lapTimeDisplay.shadow = 1;
    this.lyrHUD.add(this.lapTimeDisplay);
    this.trafficLight = new ((getClassByName("TrafficLight") as any) as any)(300, 84, this.lyrHUD);
    this.lyrHUD.add(this.trafficLight);
    var _loc1_: any = 0;
    while (_loc1_ < 25) {
      this.tempObstacles.add(this.lyrFG.add(new ((getClassByName("TempObstacle") as any) as any)(0, 0, this.particleGenerator)));
      _loc1_++;
    }
    this.movingObstacles.add(this.tempObstacles);
    this.add(this.lyrBG);
    this.add(this.lyrStage);
    this.add(this.lyrGround);
    this.add(this.lyrFG);
    this.add(this.lyrSprites);
    this.add(this.lyrHUD);
  }
}
