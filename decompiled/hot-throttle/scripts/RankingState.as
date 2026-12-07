package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import org.flixel.*;
   
   public class RankingState extends FlxState
   {
      
      public var playerRankText:FlxText;
      
      private var displayedStandings:Boolean = false;
      
      public var tilesTwo:FlxSprite;
      
      public var nextLineCount:Number = 0.5;
      
      private var ImgMoreGames:Class = RankingState_ImgMoreGames;
      
      private var i:int = 0;
      
      public var borderTwo:FlxSprite;
      
      private var ImgMoreGames2:Class = RankingState_ImgMoreGames2;
      
      private var instruct:FlxText;
      
      public var pointText:FlxText;
      
      private var ImgPlacementBorderTwo:Class = RankingState_ImgPlacementBorderTwo;
      
      private var totalElapsed:Number = 0;
      
      private var ImgCheckerTile:Class = RankingState_ImgCheckerTile;
      
      public var tilesOne:FlxSprite;
      
      public var titleText:FlxText;
      
      public var centerBorder:FlxSprite;
      
      public var borderOne:FlxSprite;
      
      public var moreGames:FlxButton;
      
      public var playerRank:int = 0;
      
      public var rankText:FlxText;
      
      public var playerPointText:FlxText;
      
      private var ImgPlacementBorderOne:Class = RankingState_ImgPlacementBorderOne;
      
      public function RankingState()
      {
         super();
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_scores");
      }
      
      public function animateStandings() : void
      {
         this.nextLineCount -= FlxG.elapsed;
         if(this.nextLineCount < 0)
         {
            this.nextLineCount = 0.2;
            GameData.contestants.sortOn("totalPoints",Array.NUMERIC | Array.DESCENDING);
            if(this.i < GameData.contestants.length)
            {
               this.rankText.text += this.i + 1 + ".  " + GameData.contestants[this.i].name + "\n";
               this.pointText.text += GameData.contestants[this.i].totalPoints + "\n";
               if(GameData.contestants[this.i].id == 0)
               {
                  this.playerRank = this.i + 1;
                  this.playerRankText.text += this.i + 1 + ".  " + GameData.contestants[this.i].name + "\n";
                  this.playerPointText.text += GameData.contestants[this.i].totalPoints + "\n";
               }
               else
               {
                  this.playerRankText.text += "\n";
                  this.playerPointText.text += "\n";
               }
               ++this.i;
            }
            else
            {
               this.displayedStandings = true;
               if(GameData.currentLevel <= 5)
               {
                  if(this.playerRank < 4)
                  {
                     this.instruct.text = "THAT\'S THE SPIRIT!";
                  }
                  else if(GameData.currentLevel < 4)
                  {
                     this.instruct.text = "GET IN THE TOP 3 TO STAY IN THE RACE!";
                  }
                  else if(GameData.currentLevel < 6)
                  {
                     this.instruct.text = "DISQUALIFIED FROM NEXT RACE!";
                  }
                  else if(GameData.currentLevel == 6)
                  {
                     this.instruct.text = "TOUGH LUCK, SON!";
                  }
               }
               if(GameData.currentLevel == 6 && this.playerRank < 4)
               {
                  this.instruct.text = "YOU\'RE A WINNER!";
               }
            }
            FlxState.bgColor = 4285136025;
            GameData.contestants.sortOn("id",Array.NUMERIC | Array.ASCENDEING);
         }
      }
      
      override public function create() : void
      {
         this.tilesOne = new FlxSprite(0,0,this.ImgCheckerTile);
         this.tilesTwo = new FlxSprite(-416,0,this.ImgCheckerTile);
         this.tilesOne.velocity.x = this.tilesTwo.velocity.x = 40;
         add(this.tilesOne);
         add(this.tilesTwo);
         this.centerBorder = new FlxSprite(0,0,this.ImgPlacementBorderTwo);
         add(this.centerBorder);
         this.borderOne = new FlxSprite(0,0,this.ImgPlacementBorderOne);
         this.borderTwo = new FlxSprite(-400,0,this.ImgPlacementBorderOne);
         this.borderTwo.y = 300 - this.borderTwo.height;
         add(this.borderOne);
         add(this.borderTwo);
         this.titleText = new FlxText(90,24,220,"TOURNAMENT STANDINGS");
         if(GameData.currentLevel == 6)
         {
            this.titleText.text = "FINAL\nSTANDINGS";
         }
         this.titleText.size = 16;
         this.titleText.shadow = 1;
         this.titleText.color = 4294967295;
         this.titleText.alignment = "center";
         add(this.titleText);
         this.rankText = new FlxText(90,74,220,"");
         this.rankText.size = 16;
         this.rankText.shadow = 1;
         this.pointText = new FlxText(90,74,220,"");
         this.pointText.size = 16;
         this.pointText.alignment = "right";
         this.pointText.shadow = 1;
         this.playerRankText = new FlxText(90,74,220,"");
         this.playerRankText.size = 16;
         this.playerRankText.shadow = 1;
         this.playerPointText = new FlxText(90,74,220,"");
         this.playerPointText.size = 16;
         this.playerPointText.alignment = "right";
         this.playerPointText.shadow = 1;
         this.instruct = new FlxText(0,258,398,"");
         this.instruct.size = 8;
         this.instruct.alignment = "center";
         this.instruct.shadow = 1;
         this.instruct.alpha = 0;
         add(this.instruct);
         this.moreGames = new FlxButton(20,300,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames2),new FlxSprite(0,0,this.ImgMoreGames));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         this.moreGames.x = 200 - this.moreGames.width / 2;
         this.moreGames.y -= this.moreGames.height + 4;
         add(this.moreGames);
         add(this.rankText);
         add(this.pointText);
         add(this.playerRankText);
         add(this.playerPointText);
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if(FlxG.keys.pressedAnyKey())
         {
            if(GameData.currentLevel >= 4 && this.playerRank > 3)
            {
               GameData.stopLoopedSound();
               FlxG.state = new LoseCutscene();
            }
            else if(GameData.currentLevel == 6)
            {
               GameData.stopLoopedSound();
               FlxG.state = new WinCutscene1();
            }
            else
            {
               FlxG.state = new UpgradeState();
            }
         }
         if(this.tilesOne.x >= 416)
         {
            this.tilesOne.x -= 2 * 416;
         }
         if(this.tilesTwo.x >= 416)
         {
            this.tilesTwo.x -= 2 * 416;
         }
         this.animateStandings();
         if(this.displayedStandings)
         {
            this.instruct.alpha = 1;
            this.instruct.color = this.playerRankText.color;
         }
         var _loc1_:Array = ColorUtil.hsvToRgb(50,this.nextLineCount * 300,255);
         this.playerRankText.color = this.playerPointText.color = ColorUtil.rgb(_loc1_[0],_loc1_[1],_loc1_[2]);
         super.update();
      }
   }
}

