// Generated from decompiled/hot-throttle/scripts/GameData.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, SharedObject, URLVariables, as3CoerceString, as3Int, getClassByName } from "@cactusquid/flixel";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxU } from "./org/flixel/FlxU.ts";

export class GameData {
  public static contestants: any = null;
  public static names: any = null;
  public static SaveData: any = SharedObject.getLocal("userData");
  public static firstPlay: any = false;
  public static Tracks: any = null;
  public static numTracks: any = 5;
  public static singleRace: any = false;
  public static currentLevel: any = 1;
  public static score: any = 0;
  public static stylePoints: any = 0;
  public static bonusPoints: any = 0;
  public static loopedSound: any = null;
  public static playMusic: any = true;
  public static fromPreloader: any = true;
  public static skipCutscenes: any = false;
  public static playstate: any = null;
  public static headState: any = 0;
  public static shouldersState: any = 0;
  public static legState: any = 0;
  public static upgradePoints: any = 0;
  public static lastBestLap: any = 0;
  public static lastPosition: any = 1;
  public static finishedRacers: any = 0;
  static toString(): string { return "[class GameData]"; }
  constructor() {
  }
  public static jumpToAdultSwim(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var _loc2_: any = "http://games.adultswim.com";
    var _loc3_: any = "";
    var _loc4_: any = new (URLVariables as any)();
    _loc4_.cid = "GAME_Ext_" + "hotthrottle" + "_" + GlobalVarContainer.vars.strDomain + "_" + param1;
    FlxU.openURL("http://games.adultswim.com");
  }
  public static gotoLevelOutro(): any {
    if (GameData.skipCutscenes == true) {
      FlxG.state = new ((getClassByName("PodiumState") as any) as any)();
    } else if (GameData.currentLevel == 2) {
      FlxG.state = new ((getClassByName("CityOutroCutscene") as any) as any)();
    } else if (GameData.currentLevel == 3) {
      FlxG.state = new ((getClassByName("JunkyardCutscene") as any) as any)();
    } else if (GameData.currentLevel == 4) {
      FlxG.state = new ((getClassByName("BeachOutroCutscene") as any) as any)();
    } else if (GameData.currentLevel == 5) {
      FlxG.state = new ((getClassByName("FacilityOutroCutscene") as any) as any)();
    } else if (GameData.currentLevel == 6) {
      FlxG.state = new ((getClassByName("ForestOutroCutscene") as any) as any)();
    } else {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
  }
  public static gotoNextLevel(): any {
    if (GameData.playMusic && GameData.loopedSound != null) {
      GameData.loopedSound.stop();
      GameData.loopedSound.survive = false;
    }
    if (GameData.skipCutscenes == true) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
    } else if (GameData.currentLevel == 1) {
      FlxG.state = new ((getClassByName("CityIntroCutscene") as any) as any)();
    } else if (GameData.currentLevel == 2) {
      FlxG.state = new ((getClassByName("JunkyardIntroCutscene") as any) as any)();
    } else if (GameData.currentLevel == 3) {
      FlxG.state = new ((getClassByName("BeachCutscene") as any) as any)();
    } else if (GameData.currentLevel == 4) {
      FlxG.state = new ((getClassByName("FacilityCutscene") as any) as any)();
    } else if (GameData.currentLevel == 5) {
      FlxG.state = new ((getClassByName("ForestIntroCutscene") as any) as any)();
    } else {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
  }
  public static updateTrackStats(param1: any, param2: any, param3: any, param4: any): any {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    if (typeof param3 !== "number") param3 = Number(param3);
    if (typeof param4 !== "number") param4 = Number(param4);
    if (GameData.Tracks != null) {
      if (param2 < GameData.Tracks[param1 - 1].bestPlace) {
        GameData.Tracks[param1 - 1].bestPlace = param2;
      }
      if (param3 < GameData.Tracks[param1 - 1].bestTime) {
        GameData.Tracks[param1 - 1].bestTime = param3;
      }
      if (param4 < GameData.Tracks[param1 - 1].bestLap) {
        GameData.Tracks[param1 - 1].bestLap = param4;
      }
      if (param2 <= 3) {
        GameData.Tracks[param1 - 1].unlocked = true;
      }
      GameData.SaveData.data.bestPlaces[param1 - 1] = GameData.Tracks[param1 - 1].bestPlace;
      GameData.SaveData.data.bestLaps[param1 - 1] = GameData.Tracks[param1 - 1].bestLap;
      GameData.SaveData.data.bestTimes[param1 - 1] = GameData.Tracks[param1 - 1].bestTime;
      GameData.SaveData.data.unlocks[param1 - 1] = GameData.Tracks[param1 - 1].unlocked;
      GameData.SaveData.flush();
    }
  }
  public static stopLoopedSound(): any {
    if (GameData.loopedSound != null) {
      GameData.loopedSound.stop();
      GameData.loopedSound.survive = false;
    }
  }
  public static generateNames(): any {
    GameData.names = new (Array as any)();
    GameData.names.push("PLAYER");
    GameData.names.push("MITCH");
    GameData.names.push("DAN");
    GameData.names.push("CODY");
    GameData.names.push("JOE");
    GameData.names.push("MIKE");
    GameData.names.push("MICK");
    GameData.names.push("ROCKY");
    GameData.names.push("DAVE");
    GameData.names.push("NICK");
    GameData.names.push("ED");
    GameData.names.push("DEAN");
  }
  public static reset(): any {
    GameData.initTrackData();
    GameData.initContestants();
    GameData.currentLevel = 1;
    GameData.singleRace = false;
    GameData.headState = as3Int(GameData.shouldersState = as3Int(GameData.legState = 0));
  }
  public static initContestants(): any {
    var _loc2_: any = null;
    var _loc1_: any = 0;
    GameData.generateNames();
    GameData.contestants = new (Array as any)();
    GameData.score = Number(GameData.stylePoints = as3Int(GameData.bonusPoints = 0));
    _loc1_ = 0;
    while (_loc1_ < 9) {
      _loc2_ = new ((getClassByName("RaceProfile") as any) as any)();
      _loc2_.id = as3Int(_loc1_);
      _loc2_.name = as3CoerceString(GameData.names[_loc1_]);
      _loc2_.totalPoints = 0;
      GameData.contestants.push(_loc2_);
      _loc1_++;
    }
  }
  public static submitScore(): any {
    var _loc1_: any = as3Int(GameData.score);
    (getClassByName("hi_score") as any).submit("3853", _loc1_);
  }
  public static finishedRace(param1: any): any {
    var _loc2_: any = 0;
    var _loc3_: any = 0;
    _loc2_ = 0;
    while (_loc2_ < param1.length) {
      GameData.contestants[param1[_loc2_].id].lastRacePosition = param1[_loc2_].position;
      _loc3_ = as3Int(6 - param1[_loc2_].position);
      if (_loc3_ < 0) {
        _loc3_ = 0;
      }
      GameData.contestants[param1[_loc2_].id].totalPoints += _loc3_;
      _loc2_++;
    }
  }
  public static initTrackData(): any {
    var _loc1_: any = 0;
    if (GameData.SaveData.data.bestLaps == null) {
      GameData.SaveData.data.bestLaps = new (Array as any)();
      GameData.SaveData.data.bestTimes = new (Array as any)();
      GameData.SaveData.data.bestPlaces = new (Array as any)();
      GameData.SaveData.data.unlocks = new (Array as any)();
      _loc1_ = 0;
      while (_loc1_ < GameData.numTracks) {
        GameData.SaveData.data.bestLaps.push(9999);
        GameData.SaveData.data.bestTimes.push(9999);
        GameData.SaveData.data.bestPlaces.push(9);
        GameData.SaveData.data.unlocks.push(false);
        _loc1_++;
      }
      GameData.firstPlay = true;
    }
    GameData.SaveData.flush();
    if (GameData.Tracks == null) {
      GameData.Tracks = new (Array as any)();
      _loc1_ = 0;
      while (_loc1_ < GameData.numTracks) {
        GameData.Tracks.push(new ((getClassByName("TrackData") as any) as any)());
        GameData.Tracks[_loc1_].bestLap = GameData.SaveData.data.bestLaps[_loc1_];
        GameData.Tracks[_loc1_].bestPlace = GameData.SaveData.data.bestPlaces[_loc1_];
        GameData.Tracks[_loc1_].bestTime = GameData.SaveData.data.bestTimes[_loc1_];
        GameData.Tracks[_loc1_].unlocked = GameData.SaveData.data.unlocks[_loc1_];
        _loc1_++;
      }
    }
  }
}
