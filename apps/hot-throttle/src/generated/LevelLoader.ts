// Generated from decompiled/hot-throttle/scripts/LevelLoader.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3CoerceString, as3Int, getClassByName } from "@cactusquid/flixel";
import { LevelLoader_BeachMap16, LevelLoader_BeachMap32, LevelLoader_BeachMap64, LevelLoader_BeachObjectMap, LevelLoader_BeachTiles16, LevelLoader_BeachTiles32, LevelLoader_BeachTiles64, LevelLoader_CityMap16, LevelLoader_CityMap32, LevelLoader_CityObjectMap, LevelLoader_CityTiles16, LevelLoader_CityTiles32, LevelLoader_FacilityMap16, LevelLoader_FacilityMap16_top, LevelLoader_FacilityMap32, LevelLoader_FacilityMap64, LevelLoader_FacilityObjectMap, LevelLoader_FacilityTiles16, LevelLoader_FacilityTiles32, LevelLoader_FacilityTiles64, LevelLoader_FacilityTopMap32, LevelLoader_ForestMap32, LevelLoader_ForestMap64_1, LevelLoader_ForestMap64_1_top, LevelLoader_ForestMap64_2, LevelLoader_ForestMap64_2_top, LevelLoader_ForestObjectMap, LevelLoader_ForestTiles32, LevelLoader_ForestTiles64_1, LevelLoader_ForestTiles64_2, LevelLoader_JunkYardTiles32, LevelLoader_JunkYardTiles64, LevelLoader_JunkyardMap32, LevelLoader_JunkyardMap64, LevelLoader_JunkyardObjectMap } from "./embeds.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { GameData } from "./GameData.ts";

export class LevelLoader {
  private JunkYardTiles32: any = LevelLoader_JunkYardTiles32;
  private BeachMap16: any = LevelLoader_BeachMap16;
  private ForestMap32: any = LevelLoader_ForestMap32;
  private FacilityMap16_top: any = LevelLoader_FacilityMap16_top;
  private FacilityMap64: any = LevelLoader_FacilityMap64;
  private JunkyardMap64: any = LevelLoader_JunkyardMap64;
  private CityTiles32: any = LevelLoader_CityTiles32;
  private FacilityObjectMap: any = LevelLoader_FacilityObjectMap;
  private JunkyardObjectMap: any = LevelLoader_JunkyardObjectMap;
  private BeachMap64: any = LevelLoader_BeachMap64;
  private BeachObjectMap: any = LevelLoader_BeachObjectMap;
  private FacilityTiles16: any = LevelLoader_FacilityTiles16;
  private BeachTiles16: any = LevelLoader_BeachTiles16;
  private CityMap16: any = LevelLoader_CityMap16;
  private BeachMap32: any = LevelLoader_BeachMap32;
  private JunkyardMap32: any = LevelLoader_JunkyardMap32;
  private FacilityMap32: any = LevelLoader_FacilityMap32;
  private FacilityTiles64: any = LevelLoader_FacilityTiles64;
  private playState: any = null;
  private BeachTiles64: any = LevelLoader_BeachTiles64;
  private ForestTiles64_2: any = LevelLoader_ForestTiles64_2;
  private FacilityTopMap32: any = LevelLoader_FacilityTopMap32;
  private ForestMap64_1: any = LevelLoader_ForestMap64_1;
  private ForestTiles64_1: any = LevelLoader_ForestTiles64_1;
  private CityObjectMap: any = LevelLoader_CityObjectMap;
  private ForestTiles32: any = LevelLoader_ForestTiles32;
  private ForestMap64_2: any = LevelLoader_ForestMap64_2;
  private CityTiles16: any = LevelLoader_CityTiles16;
  private BeachTiles32: any = LevelLoader_BeachTiles32;
  private ForestMap64_1_top: any = LevelLoader_ForestMap64_1_top;
  private ForestMap64_2_top: any = LevelLoader_ForestMap64_2_top;
  private ForestObjectMap: any = LevelLoader_ForestObjectMap;
  private JunkYardTiles64: any = LevelLoader_JunkYardTiles64;
  private CityMap32: any = LevelLoader_CityMap32;
  private FacilityTiles32: any = LevelLoader_FacilityTiles32;
  private FacilityMap16: any = LevelLoader_FacilityMap16;
  static toString(): string { return "[class LevelLoader]"; }
  constructor(param1: any) {
    this.playState = param1;
  }
  public load(param1: any): any {
    param1 = as3Int(param1);
    if (param1 == 1) {
      FlxState.bgColor = 4284630174;
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1060, 272, 90));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1104, 608, 0, 1, -1));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1488, 624, 270, 1, -1));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1472, 256));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(2192, 256, 90));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(2192, 912, 180));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1648, 944, 90, 1, -1));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(1648, 1134, 180));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(260, 1104, -90));
      this.playState.lyrStage.add(new ((getClassByName("RoadArrow") as any) as any)(270, 256, 0));
      this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("Woman") as any) as any)(1616, 416)));
      this.playState.tiles16 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles16.loadMap(new (this.CityMap16 as any)(), this.CityTiles16, 16, 16);
      this.playState.lyrStage.add(this.playState.tiles16);
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.loadMap(new (this.CityMap32 as any)(), this.CityTiles32, 32, 32);
      this.playState.lyrStage.add(this.playState.tiles32);
      this.loadObjects(new (this.CityObjectMap as any)());
    }
    if (param1 == 2) {
      FlxState.bgColor = 4287708734;
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.drawIndex = 0;
      this.playState.tiles32.loadMap(new (this.JunkyardMap32 as any)(), this.JunkYardTiles32, 32, 32);
      this.playState.lyrStage.add(this.playState.tiles32);
      this.playState.tiles64 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles64.drawIndex = 0;
      this.playState.tiles64.loadMap(new (this.JunkyardMap64 as any)(), this.JunkYardTiles64, 64, 64);
      this.playState.lyrStage.add(this.playState.tiles64);
      this.loadObjects(new (this.JunkyardObjectMap as any)());
    }
    if (param1 == 3) {
      FlxState.bgColor = 4293635569;
      this.playState.tiles64 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles64.drawIndex = 0;
      this.playState.tiles64.loadMap(new (this.BeachMap64 as any)(), this.BeachTiles64, 64, 64);
      this.playState.lyrStage.add(this.playState.tiles64);
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.drawIndex = 0;
      this.playState.tiles32.loadMap(new (this.BeachMap32 as any)(), this.BeachTiles32, 32, 32);
      this.playState.lyrStage.add(this.playState.tiles32);
      this.playState.tiles16 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles16.drawIndex = 0;
      this.playState.tiles16.loadMap(new (this.BeachMap16 as any)(), this.BeachTiles16, 16, 16);
      this.playState.lyrStage.add(this.playState.tiles16);
      this.loadObjects(new (this.BeachObjectMap as any)());
    }
    if (param1 == 4) {
      FlxState.bgColor = 4293635569;
      this.playState.tiles64 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles64.drawIndex = 0;
      this.playState.tiles64.loadMap(new (this.FacilityMap64 as any)(), this.FacilityTiles64, 64, 64);
      this.playState.lyrStage.add(this.playState.tiles64);
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.drawIndex = 0;
      this.playState.tiles32.loadMap(new (this.FacilityMap32 as any)(), this.FacilityTiles32, 32, 32);
      this.playState.lyrStage.add(this.playState.tiles32);
      this.playState.tiles16 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles16.drawIndex = 0;
      this.playState.tiles16.loadMap(new (this.FacilityMap16 as any)(), this.FacilityTiles16, 16, 16);
      this.playState.lyrStage.add(this.playState.tiles16);
      this.loadObjects(new (this.FacilityObjectMap as any)());
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.drawIndex = 0;
      this.playState.tiles32.loadMap(new (this.FacilityTopMap32 as any)(), this.FacilityTiles32, 32, 32);
      this.playState.lyrSprites.add(this.playState.tiles32);
      this.playState.tilesTop = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tilesTop.drawIndex = 0;
      this.playState.tilesTop.loadMap(new (this.FacilityMap16_top as any)(), this.FacilityTiles16, 16, 16);
      this.playState.lyrSprites.add(this.playState.tilesTop);
    }
    if (param1 == 5) {
      FlxState.bgColor = 4283307049;
      this.playState.tiles32 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles32.drawIndex = 0;
      this.playState.tiles32.loadMap(new (this.ForestMap32 as any)(), this.ForestTiles32, 32, 32);
      this.playState.lyrStage.add(this.playState.tiles32);
      this.playState.tiles64 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles64.drawIndex = 0;
      this.playState.tiles64.loadMap(new (this.ForestMap64_1 as any)(), this.ForestTiles64_1, 64, 64);
      this.playState.lyrStage.add(this.playState.tiles64);
      this.playState.tiles16 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tiles16.drawIndex = 0;
      this.playState.tiles16.loadMap(new (this.ForestMap64_2 as any)(), this.ForestTiles64_2, 64, 64);
      this.playState.lyrStage.add(this.playState.tiles16);
      this.loadObjects(new (this.ForestObjectMap as any)());
      this.playState.tilesTop = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tilesTop.drawIndex = 0;
      this.playState.tilesTop.loadMap(new (this.ForestMap64_2_top as any)(), this.ForestTiles64_2, 64, 64);
      this.playState.lyrSprites.add(this.playState.tilesTop);
      this.playState.tilesTop2 = new ((getClassByName("FlxTilemap") as any) as any)();
      this.playState.tilesTop2.drawIndex = 0;
      this.playState.tilesTop2.loadMap(new (this.ForestMap64_1_top as any)(), this.ForestTiles64_1, 64, 64);
      this.playState.lyrSprites.add(this.playState.tilesTop2);
    }
  }
  public loadObjects(param1: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    var _loc4_: any = null;
    var _loc2_: any = 0;
    var _loc3_: any = param1.split("\n");
    _loc2_ = 0;
    while (_loc2_ < _loc3_.length) {
      _loc4_ = _loc3_[_loc2_].split(",");
      if (_loc4_[0] == "objWayPoint") {
        this.playState.waypoints.push(this.playState.lyrStage.add(new ((getClassByName("WayPoint") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objGoal") {
        if (GameData.currentLevel == 5) {
          this.playState.lyrFG.add(new ((getClassByName("Goal") as any) as any)(_loc4_[1], _loc4_[2], 1));
        } else {
          this.playState.lyrFG.add(new ((getClassByName("Goal") as any) as any)(_loc4_[1], _loc4_[2]));
        }
      }
      if (_loc4_[0] == "objHouse") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("House") as any) as any)(_loc4_[1] - 78, _loc4_[2] - 80)));
      }
      if (_loc4_[0] == "objHatman") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Hatman") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objPowerUp") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Pickup") as any) as any)(_loc4_[1] - 10, _loc4_[2] - 8)));
      }
      if (_loc4_[0] == "objFenceHor") {
        this.playState.environment.add(this.playState.lyrStage.add(new ((getClassByName("FenceHor") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objFenceVert") {
        this.playState.environment.add(this.playState.lyrStage.add(new ((getClassByName("FenceVert") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objFence2Hor") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("FenceHor") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objFence2Vert") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("FenceVert") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objGate") {
        this.playState.lyrFG.add(new ((getClassByName("Gate") as any) as any)(_loc4_[1], _loc4_[2]));
      }
      if (_loc4_[0] == "objGate2") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("Gate") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objSmallHouse") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("SmallHouse") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objContainer") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("Container") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objBike") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Bike") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objBarricade") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Barricade") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objTrash") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Trash") as any) as any)(_loc4_[1] - 8, _loc4_[2] - 16)));
      }
      if (_loc4_[0] == "objSnapClam") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("SnapClam") as any) as any)(_loc4_[1] - 8, _loc4_[2] - 16)));
      }
      if (_loc4_[0] == "objEmptySunchair") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("BeachObstacle") as any) as any)(_loc4_[1] - 8, _loc4_[2] - 16)));
      }
      if (_loc4_[0] == "objGirlInChair") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("BeachObstacle") as any) as any)(_loc4_[1] - 8, _loc4_[2] - 16, 1)));
      }
      if (_loc4_[0] == "objParasol") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("BeachObstacle") as any) as any)(_loc4_[1] - 8, _loc4_[2] - 16, 2)));
      }
      if (_loc4_[0] == "objBird") {
        this.playState.obstacles.add(this.playState.lyrSprites.add(new ((getClassByName("Bird") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objHorWall") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("Wall") as any) as any)(_loc4_[1], _loc4_[2], 96, 32)));
      }
      if (_loc4_[0] == "objVertWall") {
        this.playState.environment.add(this.playState.lyrFG.add(new ((getClassByName("Wall") as any) as any)(_loc4_[1], _loc4_[2], 32, 96)));
      }
      if (_loc4_[0] == "objHobo") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Hobo") as any) as any)(_loc4_[1], _loc4_[2] - 24)));
      }
      if (_loc4_[0] == "objDrunkard") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Drunkard") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objBuff") {
        this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("Buff") as any) as any)(_loc4_[1], _loc4_[2]))));
      }
      if (_loc4_[0] == "objDog") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("Dog") as any) as any)(_loc4_[1], _loc4_[2], this.playState)));
      }
      if (_loc4_[0] == "objPukeBot") {
        this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("PukeBot") as any) as any)(_loc4_[1], _loc4_[2]))));
      }
      if (_loc4_[0] == "objSmudgeBot") {
        this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("SmudgeBot") as any) as any)(_loc4_[1], _loc4_[2]))));
      }
      if (_loc4_[0] == "objCarrierBot") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("CarrierBot") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objSmokeBot") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("SmokeBot") as any) as any)(_loc4_[1], _loc4_[2] - 48)));
      }
      if (_loc4_[0] == "objBabes") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("BikiniBabe") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objFatso") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("BikiniBabe") as any) as any)(_loc4_[1], _loc4_[2], 1)));
      }
      if (_loc4_[0] == "objMonster") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("Monster") as any) as any)(_loc4_[1], _loc4_[2], this.playState)));
      }
      if (_loc4_[0] == "objDildoCreature") {
        this.playState.movingObstacles.add(this.playState.lyrFG.add(new ((getClassByName("Dildo") as any) as any)(_loc4_[1], _loc4_[2], this.playState)));
      }
      if (_loc4_[0] == "objFlower") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Flower") as any) as any)(_loc4_[1], _loc4_[2])));
      }
      if (_loc4_[0] == "objManInHole") {
        this.playState.obstacles.add(this.playState.lyrFG.add(new ((getClassByName("Flower") as any) as any)(_loc4_[1], _loc4_[2], true)));
      }
      _loc2_++;
    }
    var _loc5_: any = 1;
    var _loc6_: any = 0;
    _loc2_ = 0;
    while (_loc2_ < _loc3_.length) {
      _loc4_ = _loc3_[_loc2_].split(",");
      if (_loc5_ < 9) {
        if (_loc4_[0] == "objOpponent") {
          this.playState.racers.add(this.playState.lyrFG.add(new ((getClassByName("Opponent") as any) as any)(_loc4_[1], _loc4_[2] - 16, this.playState.waypoints, this.playState.particleGenerator, _loc5_++)));
        }
      }
      if (_loc4_[0] == "objRunner") {
        this.playState.runner = new ((getClassByName("Runner") as any) as any)(_loc4_[1], _loc4_[2] - 16, this.playState.waypoints, this.playState.particleGenerator, this.playState.lyrFG, this.playState);
        this.playState.racers.add(this.playState.lyrFG.add(this.playState.runner));
      }
      _loc2_++;
    }
  }
}
