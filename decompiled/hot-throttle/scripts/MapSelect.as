package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import org.flixel.*;
   
   public class MapSelect extends FlxState
   {
      
      private var ImgJunkyarBG:Class = MapSelect_ImgJunkyarBG;
      
      private var raceTitle:FlxText;
      
      private var ImgMoreGames:Class = MapSelect_ImgMoreGames;
      
      private var ImgArrows:Class = MapSelect_ImgArrows;
      
      private var ImgTrophies:Class = MapSelect_ImgTrophies;
      
      private var totalElapsed:Number = 0;
      
      private var bestLapTime:FlxText;
      
      private var bestLapLabel:FlxText;
      
      private var bestRaceLabel:FlxText;
      
      private var minimap:FlxSprite;
      
      private var ImgFacilityBG:Class = MapSelect_ImgFacilityBG;
      
      private var trophy:FlxSprite;
      
      public var fadeSpeed:Number = 0.3;
      
      private var ImgTrackBorder:Class = MapSelect_ImgTrackBorder;
      
      private var bottomBorder:FlxSprite;
      
      private var raceOverlay:FlxSprite;
      
      private var leftArrow:FlxSprite;
      
      private var ImgBeachBG:Class = MapSelect_ImgBeachBG;
      
      private var bottomInfoText:FlxText;
      
      private var ImgMoreGames2:Class = MapSelect_ImgMoreGames2;
      
      private var rightArrow:FlxSprite;
      
      private var ImgMaps:Class = MapSelect_ImgMaps;
      
      private var raceBGs:Array;
      
      private var topBorder:FlxSprite;
      
      private var ImgForestBG:Class = MapSelect_ImgForestBG;
      
      public var inTransition:Boolean = false;
      
      private var ImgSplash:Class = MapSelect_ImgSplash;
      
      public var moreGames:FlxButton;
      
      private var bestRaceTime:FlxText;
      
      private var topInfoText:FlxText;
      
      private var ImgCityBG:Class = MapSelect_ImgCityBG;
      
      private var raceNames:Array;
      
      private var raceBG:FlxSprite;
      
      private var trophyText:FlxText;
      
      public function MapSelect()
      {
         super();
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_levelselect");
      }
      
      public function transitionDone() : void
      {
         this.inTransition = false;
         this.leftArrow.alpha = this.rightArrow.alpha = 1;
      }
      
      private function cycleLeft() : void
      {
         --GameData.currentLevel;
         if(GameData.currentLevel < 1)
         {
            GameData.currentLevel = 5;
         }
         this.transitionOut();
      }
      
      private function cycleRight() : void
      {
         ++GameData.currentLevel;
         if(GameData.currentLevel > 5)
         {
            GameData.currentLevel = 1;
         }
         this.transitionOut();
      }
      
      public function transitionOut(param1:Number = 0.3) : void
      {
         TweenLite.to(this.minimap,param1,{"x":this.minimap.x - 220});
         TweenLite.to(this.raceTitle,param1,{"x":this.raceTitle.x + 350});
         TweenLite.to(this.bestRaceLabel,param1,{"x":this.bestRaceLabel.x + 250});
         TweenLite.to(this.bestLapLabel,param1,{"x":this.bestLapLabel.x + 250});
         TweenLite.to(this.bestRaceTime,param1,{"x":this.bestRaceTime.x + 250});
         TweenLite.to(this.bestLapTime,param1,{"x":this.bestLapTime.x + 250});
         TweenLite.to(this.trophy,param1,{"x":this.trophy.x + 250});
         TweenLite.to(this.raceOverlay,param1,{
            "alpha":1,
            "onComplete":this.transitionIn
         });
         this.leftArrow.alpha = this.rightArrow.alpha = 0;
         this.inTransition = true;
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         this.minimap.y = 50 + 8 * Math.sin(2.4 * this.totalElapsed);
         this.leftArrow.x = 8 + 6 * Math.sin(7 * this.totalElapsed);
         this.rightArrow.x = 400 - 16 - 8 - 6 * Math.sin(7 * this.totalElapsed);
         if(this.inTransition == false)
         {
            if(Boolean(FlxG.keys.ENTER) || Boolean(FlxG.keys.X))
            {
               GameData.gotoNextLevel();
            }
            if(FlxG.keys.RIGHT)
            {
               this.cycleRight();
               FlxG.play(Assets.SndRevItUp,0.3,false,120);
            }
            else if(FlxG.keys.LEFT)
            {
               this.cycleLeft();
               FlxG.play(Assets.SndRevItUp,0.3,false,120);
            }
         }
         if(FlxG.keys.justPressed("ESCAPE"))
         {
            FlxG.state = new MenuState();
         }
         super.update();
      }
      
      public function transitionIn() : void
      {
         this.minimap.frame = GameData.currentLevel - 1;
         this.raceTitle.text = "\"" + this.raceNames[GameData.currentLevel - 1] + "\"";
         this.raceTitle.color = ColorUtil.hsv(FlxU.randomInt(255),50,255);
         this.raceBG.loadGraphic(this.raceBGs[GameData.currentLevel - 1]);
         if(GameData.Tracks[GameData.currentLevel - 1].bestPlace <= 9)
         {
            if(GameData.Tracks[GameData.currentLevel - 1].bestPlace == 1)
            {
               this.trophy.play("gold");
            }
            if(GameData.Tracks[GameData.currentLevel - 1].bestPlace == 2)
            {
               this.trophy.play("silver");
            }
            if(GameData.Tracks[GameData.currentLevel - 1].bestPlace == 3)
            {
               this.trophy.play("bronze");
            }
            this.bestRaceTime.text = FlxU.formatTime(GameData.Tracks[GameData.currentLevel - 1].bestTime);
            this.bestLapTime.text = FlxU.formatTime(GameData.Tracks[GameData.currentLevel - 1].bestLap);
         }
         else
         {
            this.trophy.play("locked");
            this.bestRaceTime.text = "N/A";
            this.bestLapTime.text = "N/A";
         }
         TweenLite.to(this.minimap,this.fadeSpeed,{
            "x":20,
            "onComplete":this.transitionDone
         });
         TweenLite.to(this.raceTitle,this.fadeSpeed,{"x":20});
         TweenLite.to(this.raceOverlay,this.fadeSpeed,{"alpha":0.5});
         TweenLite.to(this.bestRaceLabel,this.fadeSpeed,{"x":200});
         TweenLite.to(this.bestLapLabel,this.fadeSpeed,{"x":200});
         TweenLite.to(this.bestRaceTime,this.fadeSpeed,{"x":313});
         TweenLite.to(this.bestLapTime,this.fadeSpeed,{"x":313});
         TweenLite.to(this.trophy,this.fadeSpeed,{"x":200});
      }
      
      private function onFade() : void
      {
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxState.bgColor = 4294967295;
         FlxG.flash.start(4294967295,0.24);
         GameData.singleRace = true;
         this.raceBGs = new Array();
         this.raceBGs.push(this.ImgCityBG);
         this.raceBGs.push(this.ImgJunkyarBG);
         this.raceBGs.push(this.ImgBeachBG);
         this.raceBGs.push(this.ImgFacilityBG);
         this.raceBGs.push(this.ImgForestBG);
         this.raceNames = new Array();
         this.raceNames.push("JUSTICE CITY");
         this.raceNames.push("CRUMBUM JUNKYARD");
         this.raceNames.push("FATCAT BEACH");
         this.raceNames.push("ANDROID HQ");
         this.raceNames.push("BIZARRO WOODS");
         this.raceBG = new FlxSprite(0,0,this.raceBGs[0]);
         add(this.raceBG);
         this.raceOverlay = new FlxSprite(0,0);
         this.raceOverlay.createGraphic(400,300);
         this.raceOverlay.color = 0;
         this.raceOverlay.alpha = 0.5;
         add(this.raceOverlay);
         this.minimap = new FlxSprite(20,50);
         this.minimap.loadGraphic(this.ImgMaps,false,false,192);
         add(this.minimap);
         this.raceTitle = new FlxText(20,85,360).setFormat(null,24,4294967295,"right",0);
         this.raceTitle.text = this.raceNames[0];
         this.raceTitle.shadow = 1;
         add(this.raceTitle);
         this.bestRaceLabel = new FlxText(200,120,130,"BEST RACE:").setFormat(null,16,4294936712,"left",0);
         this.bestRaceLabel.shadow = 1;
         add(this.bestRaceLabel);
         this.bestLapLabel = new FlxText(200,this.bestRaceLabel.y + 18,130,"BEST LAP:").setFormat(null,16,4294936712,"left",0);
         this.bestLapLabel.shadow = 1;
         add(this.bestLapLabel);
         this.bestRaceTime = new FlxText(313,120,130,"blah").setFormat(null,16,4294936712,"left",0);
         this.bestRaceTime.shadow = 1;
         add(this.bestRaceTime);
         this.bestLapTime = new FlxText(313,this.bestRaceLabel.y + 18,130,"blah").setFormat(null,16,4294936712,"left",0);
         this.bestLapTime.shadow = 1;
         add(this.bestLapTime);
         this.trophy = new FlxSprite(200,this.bestLapLabel.y + 32);
         this.trophy.loadGraphic(this.ImgTrophies,true,false,24);
         this.trophy.addAnimation("locked",[0]);
         this.trophy.addAnimation("bronze",[1]);
         this.trophy.addAnimation("silver",[2]);
         this.trophy.addAnimation("gold",[3]);
         this.trophy.play("locked");
         add(this.trophy);
         this.leftArrow = new FlxSprite(8,150 - 8);
         this.leftArrow.loadGraphic(this.ImgArrows,true,false,16,32);
         add(this.leftArrow);
         this.rightArrow = new FlxSprite(400 - 16 - 8,150 - 8);
         this.rightArrow.loadGraphic(this.ImgArrows,true,false,16,32);
         this.rightArrow.addAnimation("right",[1]);
         this.rightArrow.play("right");
         add(this.rightArrow);
         this.topBorder = new FlxSprite(0,0,this.ImgTrackBorder);
         this.bottomBorder = new FlxSprite(-400,300 - this.topBorder.height,this.ImgTrackBorder);
         add(this.topBorder);
         add(this.bottomBorder);
         this.bottomInfoText = new FlxText(10,285,380,"ARROWS + X SELECTS                                                                 ESCAPE TO EXIT");
         this.bottomInfoText.shadow = 1;
         this.bottomInfoText.color = 4287137928;
         add(this.bottomInfoText);
         this.transitionOut(0);
         this.moreGames = new FlxButton(20,258,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames2),new FlxSprite(0,0,this.ImgMoreGames));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         this.moreGames.x = 200 - this.moreGames.width / 2;
         add(this.moreGames);
         FlxG.play(Assets.SndRevItUp,0.3,false,120);
      }
   }
}

