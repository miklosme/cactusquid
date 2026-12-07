package
{
   import com.adultswim.Preroll.*;
   import flash.net.*;
   import org.flixel.*;
   
   public class GameData
   {
      
      public static var contestants:Array;
      
      public static var names:Array;
      
      public static var SaveData:SharedObject = SharedObject.getLocal("userData");
      
      public static var firstPlay:Boolean = false;
      
      public static var Tracks:Array = null;
      
      public static var numTracks:int = 5;
      
      public static var singleRace:Boolean = false;
      
      public static var currentLevel:int = 1;
      
      public static var score:Number = 0;
      
      public static var stylePoints:int = 0;
      
      public static var bonusPoints:int = 0;
      
      public static var loopedSound:FlxSound = null;
      
      public static var playMusic:Boolean = true;
      
      public static var fromPreloader:Boolean = true;
      
      public static var skipCutscenes:Boolean = false;
      
      public static var playstate:PlayState = null;
      
      public static var headState:int = 0;
      
      public static var shouldersState:int = 0;
      
      public static var legState:int = 0;
      
      public static var upgradePoints:int = 0;
      
      public static var lastBestLap:Number = 0;
      
      public static var lastPosition:int = 1;
      
      public static var finishedRacers:int = 0;
      
      public function GameData()
      {
         super();
      }
      
      public static function jumpToAdultSwim(param1:String) : void
      {
         var _loc2_:String = "http://games.adultswim.com";
         var _loc3_:String = "";
         var _loc4_:URLVariables = new URLVariables();
         _loc4_.cid = "GAME_Ext_" + "hotthrottle" + "_" + GlobalVarContainer.vars.strDomain + "_" + param1;
         FlxU.openURL("http://games.adultswim.com");
      }
      
      public static function gotoLevelOutro() : void
      {
         if(skipCutscenes == true)
         {
            FlxG.state = new PodiumState();
         }
         else if(currentLevel == 2)
         {
            FlxG.state = new CityOutroCutscene();
         }
         else if(currentLevel == 3)
         {
            FlxG.state = new JunkyardCutscene();
         }
         else if(currentLevel == 4)
         {
            FlxG.state = new BeachOutroCutscene();
         }
         else if(currentLevel == 5)
         {
            FlxG.state = new FacilityOutroCutscene();
         }
         else if(currentLevel == 6)
         {
            FlxG.state = new ForestOutroCutscene();
         }
         else
         {
            FlxG.state = new MenuState();
         }
      }
      
      public static function gotoNextLevel() : void
      {
         if(GameData.playMusic && GameData.loopedSound != null)
         {
            GameData.loopedSound.stop();
            GameData.loopedSound.survive = false;
         }
         if(skipCutscenes == true)
         {
            FlxG.state = new PlayState();
         }
         else if(currentLevel == 1)
         {
            FlxG.state = new CityIntroCutscene();
         }
         else if(currentLevel == 2)
         {
            FlxG.state = new JunkyardIntroCutscene();
         }
         else if(currentLevel == 3)
         {
            FlxG.state = new BeachCutscene();
         }
         else if(currentLevel == 4)
         {
            FlxG.state = new FacilityCutscene();
         }
         else if(currentLevel == 5)
         {
            FlxG.state = new ForestIntroCutscene();
         }
         else
         {
            FlxG.state = new MenuState();
         }
      }
      
      public static function updateTrackStats(param1:int, param2:int, param3:Number, param4:Number) : void
      {
         if(Tracks != null)
         {
            if(param2 < Tracks[param1 - 1].bestPlace)
            {
               Tracks[param1 - 1].bestPlace = param2;
            }
            if(param3 < Tracks[param1 - 1].bestTime)
            {
               Tracks[param1 - 1].bestTime = param3;
            }
            if(param4 < Tracks[param1 - 1].bestLap)
            {
               Tracks[param1 - 1].bestLap = param4;
            }
            if(param2 <= 3)
            {
               Tracks[param1 - 1].unlocked = true;
            }
            SaveData.data.bestPlaces[param1 - 1] = Tracks[param1 - 1].bestPlace;
            SaveData.data.bestLaps[param1 - 1] = Tracks[param1 - 1].bestLap;
            SaveData.data.bestTimes[param1 - 1] = Tracks[param1 - 1].bestTime;
            SaveData.data.unlocks[param1 - 1] = Tracks[param1 - 1].unlocked;
            SaveData.flush();
         }
      }
      
      public static function stopLoopedSound() : void
      {
         if(loopedSound != null)
         {
            loopedSound.stop();
            loopedSound.survive = false;
         }
      }
      
      public static function generateNames() : void
      {
         names = new Array();
         names.push("PLAYER");
         names.push("MITCH");
         names.push("DAN");
         names.push("CODY");
         names.push("JOE");
         names.push("MIKE");
         names.push("MICK");
         names.push("ROCKY");
         names.push("DAVE");
         names.push("NICK");
         names.push("ED");
         names.push("DEAN");
      }
      
      public static function reset() : void
      {
         GameData.initTrackData();
         GameData.initContestants();
         GameData.currentLevel = 1;
         GameData.singleRace = false;
         GameData.headState = GameData.shouldersState = GameData.legState = 0;
      }
      
      public static function initContestants() : void
      {
         var _loc2_:RaceProfile = null;
         var _loc1_:int = 0;
         generateNames();
         contestants = new Array();
         score = stylePoints = bonusPoints = 0;
         _loc1_ = 0;
         while(_loc1_ < 9)
         {
            _loc2_ = new RaceProfile();
            _loc2_.id = _loc1_;
            _loc2_.name = names[_loc1_];
            _loc2_.totalPoints = 0;
            contestants.push(_loc2_);
            _loc1_++;
         }
      }
      
      public static function submitScore() : void
      {
         var _loc1_:int = GameData.score;
         hi_score.submit("3853",_loc1_);
      }
      
      public static function finishedRace(param1:Array) : void
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         _loc2_ = 0;
         while(_loc2_ < param1.length)
         {
            contestants[param1[_loc2_].id].lastRacePosition = param1[_loc2_].position;
            _loc3_ = 6 - param1[_loc2_].position;
            if(_loc3_ < 0)
            {
               _loc3_ = 0;
            }
            contestants[param1[_loc2_].id].totalPoints += _loc3_;
            _loc2_++;
         }
      }
      
      public static function initTrackData() : void
      {
         var _loc1_:int = 0;
         if(SaveData.data.bestLaps == null)
         {
            SaveData.data.bestLaps = new Array();
            SaveData.data.bestTimes = new Array();
            SaveData.data.bestPlaces = new Array();
            SaveData.data.unlocks = new Array();
            _loc1_ = 0;
            while(_loc1_ < numTracks)
            {
               SaveData.data.bestLaps.push(9999);
               SaveData.data.bestTimes.push(9999);
               SaveData.data.bestPlaces.push(9);
               SaveData.data.unlocks.push(false);
               _loc1_++;
            }
            firstPlay = true;
         }
         SaveData.flush();
         if(Tracks == null)
         {
            Tracks = new Array();
            _loc1_ = 0;
            while(_loc1_ < numTracks)
            {
               Tracks.push(new TrackData());
               Tracks[_loc1_].bestLap = SaveData.data.bestLaps[_loc1_];
               Tracks[_loc1_].bestPlace = SaveData.data.bestPlaces[_loc1_];
               Tracks[_loc1_].bestTime = SaveData.data.bestTimes[_loc1_];
               Tracks[_loc1_].unlocked = SaveData.data.unlocks[_loc1_];
               _loc1_++;
            }
         }
      }
   }
}

