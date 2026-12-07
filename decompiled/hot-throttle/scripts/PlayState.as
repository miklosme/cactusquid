package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import org.flixel.*;
   
   public class PlayState extends FlxState
   {
      
      public var tiles64:FlxTilemap;
      
      public var lyrSprites:FlxGroup;
      
      public var lyrFG:FlxGroup;
      
      private var loader:LevelLoader;
      
      public var movingObstacles:FlxGroup;
      
      public var trafficLight:TrafficLight;
      
      public var environment:FlxGroup;
      
      public var runner:Runner;
      
      private var scoreUpdateTick:Number = 0;
      
      private var JunkyardMap32:Class = PlayState_JunkyardMap32;
      
      public var lyrHUD:FlxGroup;
      
      private var ASBugSprite:Class = PlayState_ASBugSprite;
      
      public var tempObstacles:FlxGroup;
      
      public var cursor:Cursor;
      
      private var CityTiles16:Class = PlayState_CityTiles16;
      
      private var raceFinished:Boolean = false;
      
      public var tiles16:FlxTilemap;
      
      public var lyrGround:FlxGroup;
      
      private var framesSinceFPSCalculation:Number;
      
      public var mainThemeMusic:FlxSound;
      
      public var lyrStage:FlxGroup;
      
      private var JunkYardTiles32:Class = PlayState_JunkYardTiles32;
      
      public var numCheckpoints:int = 0;
      
      private var scoreLabel:FlxText = null;
      
      public var lyrBG:FlxGroup;
      
      public var tilesTop:FlxTilemap;
      
      public var waypoints:Array;
      
      private var JunkyardMap64:Class = PlayState_JunkyardMap64;
      
      private var CityTiles32:Class = PlayState_CityTiles32;
      
      private var lapTimeDisplay:FlxText = null;
      
      private var portrait:Portrait;
      
      private var raceManager:RaceManager;
      
      private var stateAnnouncer:StateAnnouncer;
      
      private var fpsDisplay:FlxText = null;
      
      public var tilesTop2:FlxTilemap;
      
      public var tiles32:FlxTilemap;
      
      private var CityMap16:Class = PlayState_CityMap16;
      
      private var LevelTwoMusic:Class = PlayState_LevelTwoMusic;
      
      private var ASBugSprite2:Class = PlayState_ASBugSprite2;
      
      public var racers:FlxGroup;
      
      public var zoom:Number = 2;
      
      public var obstacles:FlxGroup;
      
      public var currentCheckpoint:int = 0;
      
      public var asBug:FlxButton;
      
      private var LevelOneMusic:Class = PlayState_LevelOneMusic;
      
      private var finishCountdown:Number = 3;
      
      private var JunkYardTiles64:Class = PlayState_JunkYardTiles64;
      
      private var timeSinceFPSCalculation:Number;
      
      private var CityMap32:Class = PlayState_CityMap32;
      
      public var particleGenerator:ParticleGenerator;
      
      private var debugDisplay:FlxText = null;
      
      private var rankDisplay:FlxText = null;
      
      private var scoreValue:FlxText = null;
      
      public function PlayState()
      {
         super();
      }
      
      public function clickedASBug() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_gameplay");
      }
      
      public function LoadLevel() : void
      {
         this.loader.load(GameData.currentLevel);
      }
      
      public function hideAnnoucnements() : void
      {
         this.lapTimeDisplay.alpha = 0;
      }
      
      public function updateScore() : void
      {
         this.scoreUpdateTick -= FlxG.elapsed;
         if(this.scoreUpdateTick <= 0)
         {
            this.scoreUpdateTick = 0.1;
            this.scoreValue.x = 19;
            this.scoreValue.setCommaFormattedNumbers(GameData.score);
            this.scoreLabel.x = this.scoreValue.x + this.scoreValue.frameWidth + 2;
         }
      }
      
      private function calcFPS() : void
      {
         this.timeSinceFPSCalculation += FlxG.elapsed;
         ++this.framesSinceFPSCalculation;
         if(this.timeSinceFPSCalculation > 0.1)
         {
            this.fpsDisplay.text = FlxU.floor(this.framesSinceFPSCalculation / this.timeSinceFPSCalculation) + " fps";
            this.framesSinceFPSCalculation = this.timeSinceFPSCalculation = 0;
         }
      }
      
      public function LoadLevelOne() : void
      {
         var _loc1_:int = 0;
         FlxState.bgColor = 4284630174;
         this.tiles16 = new FlxTilemap();
         this.tiles16.loadMap(new this.CityMap16(),this.CityTiles16,16,16);
         this.lyrStage.add(this.tiles16);
         this.tiles32 = new FlxTilemap();
         this.tiles32.loadMap(new this.CityMap32(),this.CityTiles32,32,32);
         this.lyrStage.add(this.tiles32);
         _loc1_ = 0;
         while(_loc1_ < 14)
         {
            this.environment.add(this.lyrSprites.add(new House(48 + _loc1_ * 160,16)));
            this.environment.add(this.lyrSprites.add(new House(48,16 + _loc1_ * 96)));
            this.environment.add(this.lyrSprites.add(new House(48 + 160 * 14,16 + _loc1_ * 96)));
            this.environment.add(this.lyrSprites.add(new House(48 + _loc1_ * 160,16 + 12 * 96)));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 3)
         {
            this.environment.add(this.lyrSprites.add(new House(536 + _loc1_ * 160,304)));
            this.environment.add(this.lyrSprites.add(new House(536 + _loc1_ * 160,400)));
            this.environment.add(this.lyrSprites.add(new House(536 + _loc1_ * 160,496)));
            this.environment.add(this.lyrSprites.add(new House(1800 + _loc1_ * 160,976)));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 4)
         {
            this.environment.add(this.lyrSprites.add(new House(1176,112 + _loc1_ * 96)));
            this.environment.add(this.lyrSprites.add(new House(1640,304 + _loc1_ * 96)));
            this.environment.add(this.lyrSprites.add(new House(1800,304 + _loc1_ * 96)));
            this.environment.add(this.lyrSprites.add(new House(1960,304 + _loc1_ * 96)));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 4)
         {
            this.environment.add(this.lyrSprites.add(new House(1480 + _loc1_ * 160,688)));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 3)
         {
            this.environment.add(this.lyrSprites.add(new House(1320,688 + _loc1_ * 96)));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 5)
         {
            this.environment.add(this.lyrSprites.add(new House(360 + _loc1_ * 160,880)));
            _loc1_++;
         }
         this.environment.add(this.lyrFG.add(new House(1800,1072)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1060,272)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1104,608)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1488,624)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1472,256)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(2192,256)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(2192,912)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1648,944)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(1648,1204)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(260,1104)));
         this.waypoints.push(this.lyrStage.add(new WayPoint(270,256)));
         this.lyrStage.add(new RoadArrow(1060,272,90));
         this.lyrStage.add(new RoadArrow(1104,608,0,1,-1));
         this.lyrStage.add(new RoadArrow(1488,624,270,1,-1));
         this.lyrStage.add(new RoadArrow(1472,256));
         this.lyrStage.add(new RoadArrow(2192,256,90));
         this.lyrStage.add(new RoadArrow(2192,912,180));
         this.lyrStage.add(new RoadArrow(1648,944,90,1,-1));
         this.lyrStage.add(new RoadArrow(1648,1134,180));
         this.lyrStage.add(new RoadArrow(260,1104,-90));
         this.lyrStage.add(new RoadArrow(270,256,0));
         this.obstacles.add(this.lyrFG.add(new Barricade(1448,480)));
         this.obstacles.add(this.lyrFG.add(new Barricade(1488,480)));
         this.obstacles.add(this.lyrFG.add(new Barricade(1448,384)));
         this.obstacles.add(this.lyrFG.add(new Barricade(1488,384)));
         this.obstacles.add(this.lyrFG.add(new Barricade(2128,480)));
         this.obstacles.add(this.lyrFG.add(new Barricade(2256,608)));
         this.obstacles.add(this.lyrFG.add(new Barricade(2128,736)));
         this.obstacles.add(this.lyrFG.add(new Barricade(208,976)));
         this.obstacles.add(this.lyrFG.add(new Barricade(328,976)));
         this.obstacles.add(this.lyrSprites.add(new Bike(416,144)));
         this.obstacles.add(this.lyrSprites.add(new Bike(1136,208)));
         this.obstacles.add(this.lyrSprites.add(new Bike(1352,144)));
         this.obstacles.add(this.lyrFG.add(new Bike(2248,224 - 32)));
         this.obstacles.add(this.lyrFG.add(new Bike(2248,256 - 32)));
         this.obstacles.add(this.lyrFG.add(new Bike(2248,288 - 32)));
         this.obstacles.add(this.lyrFG.add(new Bike(592,1024)));
         this.obstacles.add(this.lyrSprites.add(new Trash(736,144)));
         this.obstacles.add(this.lyrSprites.add(new Trash(976,144)));
         this.obstacles.add(this.lyrSprites.add(new Trash(1904,848)));
         this.obstacles.add(this.lyrSprites.add(new Trash(1928,848)));
         this.obstacles.add(this.lyrSprites.add(new Trash(1952,848)));
         this.obstacles.add(this.lyrSprites.add(new Trash(1904,848)));
         this.obstacles.add(this.lyrFG.add(new Trash(232,720)));
         this.obstacles.add(this.lyrFG.add(new Trash(232,752)));
         this.obstacles.add(this.lyrFG.add(new Trash(232,783)));
         this.obstacles.add(this.lyrFG.add(new Trash(360,720)));
         this.obstacles.add(this.lyrFG.add(new Trash(360,752)));
         this.obstacles.add(this.lyrFG.add(new Trash(360,784)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1032 - 16,448)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1352 - 16,528)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1464 - 16,176)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1792 - 16,176)));
         this.obstacles.add(this.lyrFG.add(new Hatman(2264 - 16,416)));
         this.obstacles.add(this.lyrFG.add(new Hatman(2152 - 16,544)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1840 - 16,848)));
         this.obstacles.add(this.lyrFG.add(new Hatman(1488 - 16,1040)));
         this.obstacles.add(this.lyrFG.add(new Hatman(744 - 16,1040)));
         this.obstacles.add(this.lyrFG.add(new Hatman(352 - 16,1024)));
         this.movingObstacles.add(this.lyrFG.add(new Woman(1616,416)));
         this.obstacles.add(this.lyrFG.add(new Pickup(1048,544)));
         this.obstacles.add(this.lyrFG.add(new Pickup(1088,544)));
         this.obstacles.add(this.lyrFG.add(new Pickup(1128,544)));
         this.obstacles.add(this.lyrFG.add(new Pickup(2160,784)));
         this.obstacles.add(this.lyrFG.add(new Pickup(2200,784)));
         this.obstacles.add(this.lyrFG.add(new Pickup(2240,784)));
         this.lyrFG.add(new Goal(216,440));
         this.lyrFG.add(new Goal(320,440));
         this.lyrFG.add(new Goal(424,440));
         var _loc2_:* = 1;
         this.racers.add(this.lyrFG.add(new Opponent(480,192,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(480,224,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(480,256,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(512,192,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(512,224,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(512,256,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(544,224,this.waypoints,this.particleGenerator,_loc2_++)));
         this.racers.add(this.lyrFG.add(new Opponent(544,256,this.waypoints,this.particleGenerator,_loc2_++)));
         this.runner = new Runner(544,192,this.waypoints,this.particleGenerator,this.lyrFG,this);
         this.racers.add(this.lyrFG.add(this.runner));
      }
      
      public function getPositionText(param1:Runner) : String
      {
         var _loc2_:String = param1.position;
         if(param1.position == 1)
         {
            _loc2_ += "st";
         }
         else if(param1.position == 2)
         {
            _loc2_ += "nd";
         }
         else if(param1.position == 3)
         {
            _loc2_ += "rd";
         }
         else
         {
            _loc2_ += "th";
         }
         return _loc2_;
      }
      
      public function racerHitObstacle(param1:FlxObject, param2:FlxObject) : void
      {
         if((param1 as BEObj).beType == 1)
         {
            (param1 as Runner).obstacleCollide(param2 as Obstacle);
            (param2 as Obstacle).runnerCollide(param1 as Runner);
         }
         else
         {
            (param2 as Runner).obstacleCollide(param1 as Obstacle);
            (param1 as Obstacle).runnerCollide(param2 as Runner);
         }
      }
      
      public function racerHitRacer(param1:FlxObject, param2:FlxObject) : void
      {
         (param1 as Runner).racerCollide(param2 as Runner);
         (param2 as Runner).racerCollide(param1 as Runner);
      }
      
      override public function update() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         super.update();
         this.updateScore();
         this.lyrFG.members.sortOn("yHeight",Array.NUMERIC | Array.ASCENDING);
         this.raceManager.update();
         if(this.trafficLight.go == true && this.trafficLight.exists && this.trafficLight.started == false)
         {
            if(GameData.playMusic)
            {
               if(GameData.currentLevel == 2 || GameData.currentLevel == 5)
               {
                  GameData.loopedSound = FlxG.play(this.LevelTwoMusic,1.4,true);
               }
               else if(GameData.currentLevel != 2)
               {
                  GameData.loopedSound = FlxG.play(this.LevelOneMusic,1.4,true);
               }
            }
            _loc1_ = 0;
            while(_loc1_ < this.racers.members.length)
            {
               this.racers.members[_loc1_].start = true;
               _loc1_++;
            }
            this.trafficLight.started = true;
         }
         FlxU.collide(this.environment,this.racers);
         FlxU.collide(this.environment,this.movingObstacles);
         FlxU.overlap(this.racers,this.racers,this.racerHitRacer);
         FlxU.overlap(this.racers,this.obstacles,this.racerHitObstacle);
         if(FlxG.keys.justPressed("ESCAPE"))
         {
            FlxG.state = new MenuState();
         }
         if(FlxG.keys.justPressed("ZERO"))
         {
            FlxG.clearLog();
         }
         if(FlxG.keys.justPressed("F"))
         {
            if(this.fpsDisplay.alpha < 0.5)
            {
               this.fpsDisplay.alpha = 1;
            }
            else
            {
               this.fpsDisplay.alpha = 0;
            }
         }
         this.debugDisplay.text = "LAP " + this.runner.currentLap;
         this.calcFPS();
         this.rankDisplay.text = this.getPositionText(this.runner);
         if(this.runner.didLap == true)
         {
            if(this.runner.currentLap < this.runner.raceLaps)
            {
               this.stateAnnouncer.setAnnouncement("LAP " + this.runner.currentLap);
               FlxG.play(Assets.SndCheckpoint);
            }
            else if(this.runner.currentLap == this.runner.raceLaps)
            {
               this.stateAnnouncer.setAnnouncement("FINAL LAP");
               FlxG.play(Assets.SndCheckpoint);
            }
            else if(this.runner.currentLap > this.runner.raceLaps)
            {
               this.stateAnnouncer.setAnnouncement("RACE OVER");
               this.raceFinished = true;
               GameData.updateTrackStats(GameData.currentLevel,this.runner.position,this.runner.totalTime,this.runner.bestLapTime);
               ++GameData.currentLevel;
               GameData.lastBestLap = this.runner.bestLapTime;
               GameData.lastPosition = this.runner.position;
               camera.stop();
               FlxG.play(Assets.SndWin);
            }
            this.lapTimeDisplay.text = "LAP TIME: " + this.runner.lastLapTime.toPrecision(4) + " SEC";
            this.lapTimeDisplay.alpha = 1;
            TweenLite.delayedCall(2,this.hideAnnoucnements);
         }
         if(this.raceFinished == true)
         {
            this.finishCountdown -= FlxG.elapsed;
            if(this.finishCountdown <= 0)
            {
               GameData.finishedRace(this.racers.members);
               _loc2_ = 6 - this.runner.position;
               if(_loc2_ < 2)
               {
                  _loc2_ = 2;
               }
               GameData.upgradePoints += _loc2_;
               if(GameData.loopedSound != null)
               {
                  GameData.loopedSound.stop();
               }
               GameData.gotoLevelOutro();
            }
         }
      }
      
      override public function create() : void
      {
         FlxG.flash.start(4294967295,0.3);
         GameData.loopedSound == null;
         GameData.playstate = this;
         GameData.finishedRacers = 0;
         this.lyrBG = new FlxGroup();
         this.lyrBG.moves = true;
         this.lyrGround = new FlxGroup();
         this.lyrGround.moves = true;
         this.lyrStage = new FlxGroup();
         this.lyrSprites = new FlxGroup();
         this.lyrFG = new FlxGroup();
         this.lyrHUD = new FlxGroup();
         this.racers = new FlxGroup();
         this.obstacles = new FlxGroup();
         this.movingObstacles = new FlxGroup();
         this.tempObstacles = new FlxGroup();
         this.particleGenerator = new ParticleGenerator(this,150);
         this.particleGenerator.init();
         this.environment = new FlxGroup();
         this.waypoints = new Array();
         this.loader = new LevelLoader(this);
         this.LoadLevel();
         this.obstacles.add(this.movingObstacles);
         this.raceManager = new RaceManager(this.racers,this.waypoints);
         this.stateAnnouncer = new StateAnnouncer(0,83);
         this.lyrHUD.add(this.stateAnnouncer);
         camera = new Camera(this.runner.x,this.runner.y,this.runner);
         camera.maxWidth = -48 + this.tiles32.widthInTiles * 32;
         camera.maxHeight = -32 + this.tiles32.heightInTiles * 32;
         this.lyrSprites.add(camera);
         this.portrait = new Portrait(320,12,this.runner,this.lyrHUD);
         this.lyrHUD.add(this.portrait);
         this.cursor = new Cursor();
         this.lyrHUD.add(this.cursor);
         this.rankDisplay = new FlxText(10,10,80).setFormat(null,8,16777215,"left",0);
         this.rankDisplay.alpha = 1;
         this.rankDisplay.shadow = 1;
         this.rankDisplay.size = 16;
         this.rankDisplay.scrollFactor.x = this.rankDisplay.scrollFactor.y = 0;
         this.lyrHUD.add(this.rankDisplay);
         this.fpsDisplay = new FlxText(10,48,40).setFormat(null,8,16777215,"left",0);
         this.fpsDisplay.scrollFactor.x = this.fpsDisplay.scrollFactor.y = 0;
         this.fpsDisplay.alpha = 0;
         this.framesSinceFPSCalculation = this.timeSinceFPSCalculation = 0;
         this.lyrHUD.add(this.fpsDisplay);
         this.debugDisplay = new FlxText(10,34,80).setFormat(null,8,16777215,"left",0);
         this.debugDisplay.alpha = 1;
         this.debugDisplay.shadow = 1;
         this.debugDisplay.color = 4291624959;
         this.debugDisplay.scrollFactor.x = this.debugDisplay.scrollFactor.y = 0;
         this.lyrHUD.add(this.debugDisplay);
         this.scoreLabel = new FlxText(10,11,90).setFormat(null,8,4291624959,"left",0);
         this.scoreLabel.scrollFactor.x = this.scoreLabel.scrollFactor.y = 0;
         this.scoreLabel.alpha = 1;
         this.scoreLabel.shadow = 1;
         this.scoreLabel.text = "POINTS";
         this.lyrHUD.add(this.scoreLabel);
         this.scoreValue = new FlxText(50,10,200).setFormat(null,16,4294967295,"right",0);
         this.scoreValue.scrollFactor.x = this.scoreValue.scrollFactor.y = 0;
         this.scoreValue.shadow = 1;
         this.scoreValue.setCommaFormattedNumbers(GameData.score);
         this.lyrHUD.add(this.scoreValue);
         this.asBug = new FlxButton(20,285,this.clickedASBug);
         this.asBug.loadGraphic(new FlxSprite(0,0,this.ASBugSprite),new FlxSprite(0,0,this.ASBugSprite2));
         this.asBug.scrollFactor.x = this.asBug.scrollFactor.y = 0;
         this.asBug.x = 198 - this.asBug.width / 2;
         this.lyrHUD.add(this.asBug);
         this.lapTimeDisplay = new FlxText(0,270,400).setFormat(null,8,16777215,"center",0);
         this.lapTimeDisplay.scrollFactor.x = this.lapTimeDisplay.scrollFactor.y = 0;
         this.lapTimeDisplay.alpha = 0;
         this.lapTimeDisplay.shadow = 1;
         this.lyrHUD.add(this.lapTimeDisplay);
         this.trafficLight = new TrafficLight(300,84,this.lyrHUD);
         this.lyrHUD.add(this.trafficLight);
         var _loc1_:int = 0;
         while(_loc1_ < 25)
         {
            this.tempObstacles.add(this.lyrFG.add(new TempObstacle(0,0,this.particleGenerator)));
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
}

