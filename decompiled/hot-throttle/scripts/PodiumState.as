package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import org.flixel.*;
   
   public class PodiumState extends FlxState
   {
      
      private var ImgWinner:Class = PodiumState_ImgWinner;
      
      public var topBar:FlxSprite;
      
      private var ImgMoreGames:Class = PodiumState_ImgMoreGames;
      
      public var bgClouds1:FlxSprite;
      
      public var bgClouds2:FlxSprite;
      
      private var ImgMoreGames2:Class = PodiumState_ImgMoreGames2;
      
      public var winners:FlxGroup;
      
      private var totalElapsed:Number = 0;
      
      public var podiumFG:FlxSprite;
      
      private var ImgPodiumFG:Class = PodiumState_ImgPodiumFG;
      
      public var lapTimeDisplay:FlxText;
      
      private var ImgBGClouds:Class = PodiumState_ImgBGClouds;
      
      public var bottomBar:FlxSprite;
      
      public var moreGames:FlxButton;
      
      private var ImgLetterboxes:Class = PodiumState_ImgLetterboxes;
      
      public var yellowCloud2:FlxSprite;
      
      public var burning:FlxText;
      
      public var enthusiasm:FlxText;
      
      public var debugText:FlxText;
      
      private var InterstitialMusic:Class = PodiumState_InterstitialMusic;
      
      private var ImgYellowCloud:Class = PodiumState_ImgYellowCloud;
      
      public var yellowCloud1:FlxSprite;
      
      public function PodiumState()
      {
         super();
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         GameData.contestants.sortOn("lastRacePosition",Array.NUMERIC | Array.ASCENDEING);
         this.lapTimeDisplay = new FlxText(10,270,390).setFormat(null,8,16777215,"left",0);
         this.lapTimeDisplay.scrollFactor.x = this.lapTimeDisplay.scrollFactor.y = 0;
         this.lapTimeDisplay.alpha = 1;
         this.lapTimeDisplay.shadow = 1;
         this.genStatsString();
         this.debugText = new FlxText(10,10,200,"");
         _loc1_ = 0;
         while(_loc1_ < GameData.contestants.length)
         {
            this.debugText.text += _loc1_ + 1 + ". " + GameData.contestants[_loc1_].name + "\n";
            _loc1_++;
         }
         FlxState.bgColor = 4285136025;
         this.yellowCloud1 = new FlxSprite(0,0,this.ImgYellowCloud);
         this.yellowCloud2 = new FlxSprite(-400,0,this.ImgYellowCloud);
         this.yellowCloud1.velocity.x = this.yellowCloud2.velocity.x = -30;
         this.bgClouds1 = new FlxSprite(0,0,this.ImgBGClouds);
         this.bgClouds2 = new FlxSprite(400,0,this.ImgBGClouds);
         this.bgClouds1.velocity.x = this.bgClouds2.velocity.x = -65;
         this.podiumFG = new FlxSprite(0,0,this.ImgPodiumFG);
         add(this.yellowCloud1);
         add(this.yellowCloud2);
         add(this.bgClouds1);
         add(this.bgClouds2);
         this.winners = new FlxGroup();
         this.winners.add(add(new PodiumWinner(167,61,GameData.contestants[0].name)));
         this.winners.add(add(new PodiumWinner(218,76,GameData.contestants[1].name)));
         this.winners.add(add(new PodiumWinner(110,86,GameData.contestants[2].name)));
         add(this.winners.members[0].name);
         add(this.winners.members[1].name);
         add(this.winners.members[2].name);
         add(this.podiumFG);
         _loc1_ = 0;
         while(_loc1_ < 60)
         {
            add(new Confetti(0,50,true));
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 25)
         {
            add(new Confetti(0,0));
            _loc1_++;
         }
         this.topBar = new FlxSprite(0,-15);
         this.topBar.loadGraphic(this.ImgLetterboxes,false);
         add(this.topBar);
         this.bottomBar = new FlxSprite(-400,240);
         this.bottomBar.loadGraphic(this.ImgLetterboxes,false);
         add(this.bottomBar);
         add(this.lapTimeDisplay);
         this.moreGames = new FlxButton(297,15,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames),new FlxSprite(0,0,this.ImgMoreGames2));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         this.moreGames.y = 300 - 9 - this.moreGames.height;
         add(this.moreGames);
         if(GameData.playMusic)
         {
            GameData.stopLoopedSound();
            GameData.loopedSound = FlxG.play(this.InterstitialMusic,1,true);
            GameData.loopedSound.survive = true;
         }
         GameData.contestants.sortOn("id",Array.NUMERIC | Array.ASCENDEING);
      }
      
      public function genStatsString() : void
      {
         if(GameData.lastPosition == 1)
         {
            this.lapTimeDisplay.text = "1ST ";
         }
         else if(GameData.lastPosition == 2)
         {
            this.lapTimeDisplay.text = "2ND ";
         }
         else if(GameData.lastPosition == 3)
         {
            this.lapTimeDisplay.text = "3RD ";
         }
         else
         {
            this.lapTimeDisplay.text = GameData.lastPosition + "TH ";
         }
         this.lapTimeDisplay.text += "PLACE\n";
         this.lapTimeDisplay.text += "BEST LAP: " + GameData.lastBestLap.toPrecision(4) + " SEC";
         this.lapTimeDisplay.alpha = 0;
         TweenLite.to(this.lapTimeDisplay,0.1,{
            "alpha":1,
            "delay":1.2
         });
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_levelcomplete");
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if(FlxG.keys.pressedAnyKey())
         {
            if(GameData.singleRace)
            {
               --GameData.currentLevel;
               FlxG.state = new MapSelect();
            }
            else
            {
               FlxG.state = new RankingState();
            }
         }
         if(this.bgClouds1.x < -400)
         {
            this.bgClouds1.x += 800;
         }
         if(this.bgClouds2.x < -400)
         {
            this.bgClouds2.x += 800;
         }
         if(this.yellowCloud1.x < -400)
         {
            this.yellowCloud1.x += 800;
         }
         if(this.yellowCloud2.x < -400)
         {
            this.yellowCloud2.x += 800;
         }
         super.update();
      }
   }
}

