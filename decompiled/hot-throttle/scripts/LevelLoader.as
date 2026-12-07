package
{
   import org.flixel.*;
   
   public class LevelLoader
   {
      
      private var JunkYardTiles32:Class = LevelLoader_JunkYardTiles32;
      
      private var BeachMap16:Class = LevelLoader_BeachMap16;
      
      private var ForestMap32:Class = LevelLoader_ForestMap32;
      
      private var FacilityMap16_top:Class = LevelLoader_FacilityMap16_top;
      
      private var FacilityMap64:Class = LevelLoader_FacilityMap64;
      
      private var JunkyardMap64:Class = LevelLoader_JunkyardMap64;
      
      private var CityTiles32:Class = LevelLoader_CityTiles32;
      
      private var FacilityObjectMap:Class = LevelLoader_FacilityObjectMap;
      
      private var JunkyardObjectMap:Class = LevelLoader_JunkyardObjectMap;
      
      private var BeachMap64:Class = LevelLoader_BeachMap64;
      
      private var BeachObjectMap:Class = LevelLoader_BeachObjectMap;
      
      private var FacilityTiles16:Class = LevelLoader_FacilityTiles16;
      
      private var BeachTiles16:Class = LevelLoader_BeachTiles16;
      
      private var CityMap16:Class = LevelLoader_CityMap16;
      
      private var BeachMap32:Class = LevelLoader_BeachMap32;
      
      private var JunkyardMap32:Class = LevelLoader_JunkyardMap32;
      
      private var FacilityMap32:Class = LevelLoader_FacilityMap32;
      
      private var FacilityTiles64:Class = LevelLoader_FacilityTiles64;
      
      private var playState:PlayState = null;
      
      private var BeachTiles64:Class = LevelLoader_BeachTiles64;
      
      private var ForestTiles64_2:Class = LevelLoader_ForestTiles64_2;
      
      private var FacilityTopMap32:Class = LevelLoader_FacilityTopMap32;
      
      private var ForestMap64_1:Class = LevelLoader_ForestMap64_1;
      
      private var ForestTiles64_1:Class = LevelLoader_ForestTiles64_1;
      
      private var CityObjectMap:Class = LevelLoader_CityObjectMap;
      
      private var ForestTiles32:Class = LevelLoader_ForestTiles32;
      
      private var ForestMap64_2:Class = LevelLoader_ForestMap64_2;
      
      private var CityTiles16:Class = LevelLoader_CityTiles16;
      
      private var BeachTiles32:Class = LevelLoader_BeachTiles32;
      
      private var ForestMap64_1_top:Class = LevelLoader_ForestMap64_1_top;
      
      private var ForestMap64_2_top:Class = LevelLoader_ForestMap64_2_top;
      
      private var ForestObjectMap:Class = LevelLoader_ForestObjectMap;
      
      private var JunkYardTiles64:Class = LevelLoader_JunkYardTiles64;
      
      private var CityMap32:Class = LevelLoader_CityMap32;
      
      private var FacilityTiles32:Class = LevelLoader_FacilityTiles32;
      
      private var FacilityMap16:Class = LevelLoader_FacilityMap16;
      
      public function LevelLoader(param1:PlayState)
      {
         super();
         this.playState = param1;
      }
      
      public function load(param1:int) : void
      {
         if(param1 == 1)
         {
            FlxState.bgColor = 4284630174;
            this.playState.lyrStage.add(new RoadArrow(1060,272,90));
            this.playState.lyrStage.add(new RoadArrow(1104,608,0,1,-1));
            this.playState.lyrStage.add(new RoadArrow(1488,624,270,1,-1));
            this.playState.lyrStage.add(new RoadArrow(1472,256));
            this.playState.lyrStage.add(new RoadArrow(2192,256,90));
            this.playState.lyrStage.add(new RoadArrow(2192,912,180));
            this.playState.lyrStage.add(new RoadArrow(1648,944,90,1,-1));
            this.playState.lyrStage.add(new RoadArrow(1648,1134,180));
            this.playState.lyrStage.add(new RoadArrow(260,1104,-90));
            this.playState.lyrStage.add(new RoadArrow(270,256,0));
            this.playState.movingObstacles.add(this.playState.lyrFG.add(new Woman(1616,416)));
            this.playState.tiles16 = new FlxTilemap();
            this.playState.tiles16.loadMap(new this.CityMap16(),this.CityTiles16,16,16);
            this.playState.lyrStage.add(this.playState.tiles16);
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.loadMap(new this.CityMap32(),this.CityTiles32,32,32);
            this.playState.lyrStage.add(this.playState.tiles32);
            this.loadObjects(new this.CityObjectMap());
         }
         if(param1 == 2)
         {
            FlxState.bgColor = 4287708734;
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.drawIndex = 0;
            this.playState.tiles32.loadMap(new this.JunkyardMap32(),this.JunkYardTiles32,32,32);
            this.playState.lyrStage.add(this.playState.tiles32);
            this.playState.tiles64 = new FlxTilemap();
            this.playState.tiles64.drawIndex = 0;
            this.playState.tiles64.loadMap(new this.JunkyardMap64(),this.JunkYardTiles64,64,64);
            this.playState.lyrStage.add(this.playState.tiles64);
            this.loadObjects(new this.JunkyardObjectMap());
         }
         if(param1 == 3)
         {
            FlxState.bgColor = 4293635569;
            this.playState.tiles64 = new FlxTilemap();
            this.playState.tiles64.drawIndex = 0;
            this.playState.tiles64.loadMap(new this.BeachMap64(),this.BeachTiles64,64,64);
            this.playState.lyrStage.add(this.playState.tiles64);
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.drawIndex = 0;
            this.playState.tiles32.loadMap(new this.BeachMap32(),this.BeachTiles32,32,32);
            this.playState.lyrStage.add(this.playState.tiles32);
            this.playState.tiles16 = new FlxTilemap();
            this.playState.tiles16.drawIndex = 0;
            this.playState.tiles16.loadMap(new this.BeachMap16(),this.BeachTiles16,16,16);
            this.playState.lyrStage.add(this.playState.tiles16);
            this.loadObjects(new this.BeachObjectMap());
         }
         if(param1 == 4)
         {
            FlxState.bgColor = 4293635569;
            this.playState.tiles64 = new FlxTilemap();
            this.playState.tiles64.drawIndex = 0;
            this.playState.tiles64.loadMap(new this.FacilityMap64(),this.FacilityTiles64,64,64);
            this.playState.lyrStage.add(this.playState.tiles64);
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.drawIndex = 0;
            this.playState.tiles32.loadMap(new this.FacilityMap32(),this.FacilityTiles32,32,32);
            this.playState.lyrStage.add(this.playState.tiles32);
            this.playState.tiles16 = new FlxTilemap();
            this.playState.tiles16.drawIndex = 0;
            this.playState.tiles16.loadMap(new this.FacilityMap16(),this.FacilityTiles16,16,16);
            this.playState.lyrStage.add(this.playState.tiles16);
            this.loadObjects(new this.FacilityObjectMap());
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.drawIndex = 0;
            this.playState.tiles32.loadMap(new this.FacilityTopMap32(),this.FacilityTiles32,32,32);
            this.playState.lyrSprites.add(this.playState.tiles32);
            this.playState.tilesTop = new FlxTilemap();
            this.playState.tilesTop.drawIndex = 0;
            this.playState.tilesTop.loadMap(new this.FacilityMap16_top(),this.FacilityTiles16,16,16);
            this.playState.lyrSprites.add(this.playState.tilesTop);
         }
         if(param1 == 5)
         {
            FlxState.bgColor = 4283307049;
            this.playState.tiles32 = new FlxTilemap();
            this.playState.tiles32.drawIndex = 0;
            this.playState.tiles32.loadMap(new this.ForestMap32(),this.ForestTiles32,32,32);
            this.playState.lyrStage.add(this.playState.tiles32);
            this.playState.tiles64 = new FlxTilemap();
            this.playState.tiles64.drawIndex = 0;
            this.playState.tiles64.loadMap(new this.ForestMap64_1(),this.ForestTiles64_1,64,64);
            this.playState.lyrStage.add(this.playState.tiles64);
            this.playState.tiles16 = new FlxTilemap();
            this.playState.tiles16.drawIndex = 0;
            this.playState.tiles16.loadMap(new this.ForestMap64_2(),this.ForestTiles64_2,64,64);
            this.playState.lyrStage.add(this.playState.tiles16);
            this.loadObjects(new this.ForestObjectMap());
            this.playState.tilesTop = new FlxTilemap();
            this.playState.tilesTop.drawIndex = 0;
            this.playState.tilesTop.loadMap(new this.ForestMap64_2_top(),this.ForestTiles64_2,64,64);
            this.playState.lyrSprites.add(this.playState.tilesTop);
            this.playState.tilesTop2 = new FlxTilemap();
            this.playState.tilesTop2.drawIndex = 0;
            this.playState.tilesTop2.loadMap(new this.ForestMap64_1_top(),this.ForestTiles64_1,64,64);
            this.playState.lyrSprites.add(this.playState.tilesTop2);
         }
      }
      
      public function loadObjects(param1:String) : void
      {
         var _loc4_:Array = null;
         var _loc2_:int = 0;
         var _loc3_:Array = param1.split("\n");
         _loc2_ = 0;
         while(_loc2_ < _loc3_.length)
         {
            _loc4_ = _loc3_[_loc2_].split(",");
            if(_loc4_[0] == "objWayPoint")
            {
               this.playState.waypoints.push(this.playState.lyrStage.add(new WayPoint(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objGoal")
            {
               if(GameData.currentLevel == 5)
               {
                  this.playState.lyrFG.add(new Goal(_loc4_[1],_loc4_[2],1));
               }
               else
               {
                  this.playState.lyrFG.add(new Goal(_loc4_[1],_loc4_[2]));
               }
            }
            if(_loc4_[0] == "objHouse")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new House(_loc4_[1] - 78,_loc4_[2] - 80)));
            }
            if(_loc4_[0] == "objHatman")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Hatman(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objPowerUp")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Pickup(_loc4_[1] - 10,_loc4_[2] - 8)));
            }
            if(_loc4_[0] == "objFenceHor")
            {
               this.playState.environment.add(this.playState.lyrStage.add(new FenceHor(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objFenceVert")
            {
               this.playState.environment.add(this.playState.lyrStage.add(new FenceVert(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objFence2Hor")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new FenceHor(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objFence2Vert")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new FenceVert(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objGate")
            {
               this.playState.lyrFG.add(new Gate(_loc4_[1],_loc4_[2]));
            }
            if(_loc4_[0] == "objGate2")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new Gate(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objSmallHouse")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new SmallHouse(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objContainer")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new Container(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objBike")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Bike(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objBarricade")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Barricade(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objTrash")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Trash(_loc4_[1] - 8,_loc4_[2] - 16)));
            }
            if(_loc4_[0] == "objSnapClam")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new SnapClam(_loc4_[1] - 8,_loc4_[2] - 16)));
            }
            if(_loc4_[0] == "objEmptySunchair")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new BeachObstacle(_loc4_[1] - 8,_loc4_[2] - 16)));
            }
            if(_loc4_[0] == "objGirlInChair")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new BeachObstacle(_loc4_[1] - 8,_loc4_[2] - 16,1)));
            }
            if(_loc4_[0] == "objParasol")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new BeachObstacle(_loc4_[1] - 8,_loc4_[2] - 16,2)));
            }
            if(_loc4_[0] == "objBird")
            {
               this.playState.obstacles.add(this.playState.lyrSprites.add(new Bird(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objHorWall")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new Wall(_loc4_[1],_loc4_[2],96,32)));
            }
            if(_loc4_[0] == "objVertWall")
            {
               this.playState.environment.add(this.playState.lyrFG.add(new Wall(_loc4_[1],_loc4_[2],32,96)));
            }
            if(_loc4_[0] == "objHobo")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Hobo(_loc4_[1],_loc4_[2] - 24)));
            }
            if(_loc4_[0] == "objDrunkard")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Drunkard(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objBuff")
            {
               this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new Buff(_loc4_[1],_loc4_[2]))));
            }
            if(_loc4_[0] == "objDog")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new Dog(_loc4_[1],_loc4_[2],this.playState)));
            }
            if(_loc4_[0] == "objPukeBot")
            {
               this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new PukeBot(_loc4_[1],_loc4_[2]))));
            }
            if(_loc4_[0] == "objSmudgeBot")
            {
               this.playState.environment.add(this.playState.movingObstacles.add(this.playState.lyrFG.add(new SmudgeBot(_loc4_[1],_loc4_[2]))));
            }
            if(_loc4_[0] == "objCarrierBot")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new CarrierBot(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objSmokeBot")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new SmokeBot(_loc4_[1],_loc4_[2] - 48)));
            }
            if(_loc4_[0] == "objBabes")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new BikiniBabe(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objFatso")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new BikiniBabe(_loc4_[1],_loc4_[2],1)));
            }
            if(_loc4_[0] == "objMonster")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new Monster(_loc4_[1],_loc4_[2],this.playState)));
            }
            if(_loc4_[0] == "objDildoCreature")
            {
               this.playState.movingObstacles.add(this.playState.lyrFG.add(new Dildo(_loc4_[1],_loc4_[2],this.playState)));
            }
            if(_loc4_[0] == "objFlower")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Flower(_loc4_[1],_loc4_[2])));
            }
            if(_loc4_[0] == "objManInHole")
            {
               this.playState.obstacles.add(this.playState.lyrFG.add(new Flower(_loc4_[1],_loc4_[2],true)));
            }
            _loc2_++;
         }
         var _loc5_:* = 1;
         var _loc6_:int = 0;
         _loc2_ = 0;
         while(_loc2_ < _loc3_.length)
         {
            _loc4_ = _loc3_[_loc2_].split(",");
            if(_loc5_ < 9)
            {
               if(_loc4_[0] == "objOpponent")
               {
                  this.playState.racers.add(this.playState.lyrFG.add(new Opponent(_loc4_[1],_loc4_[2] - 16,this.playState.waypoints,this.playState.particleGenerator,_loc5_++)));
               }
            }
            if(_loc4_[0] == "objRunner")
            {
               this.playState.runner = new Runner(_loc4_[1],_loc4_[2] - 16,this.playState.waypoints,this.playState.particleGenerator,this.playState.lyrFG,this.playState);
               this.playState.racers.add(this.playState.lyrFG.add(this.playState.runner));
            }
            _loc2_++;
         }
      }
   }
}

