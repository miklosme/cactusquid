package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class CityIntroCutsceneTwo extends FlxState
   {
      
      public static var dialog:Array;
      
      private var skipCutscene:FlxText;
      
      private var timerStarted:Boolean = false;
      
      public var topBar:FlxSprite;
      
      private var ImgWinker:Class = CityIntroCutsceneTwo_ImgWinker;
      
      public var tilesTwo:FlxSprite;
      
      private var ImgMoreGames:Class = CityIntroCutsceneTwo_ImgMoreGames;
      
      private var timerCount:Number = 0;
      
      public var winker:FlxSprite;
      
      public var continueDialog:FlxText;
      
      private var state:Number = 0;
      
      private var totalElapsed:Number = 0;
      
      private var ImgCheckerTile:Class = CityIntroCutsceneTwo_ImgCheckerTile;
      
      public var tilesOne:FlxSprite;
      
      public var bottomBar:FlxSprite;
      
      private var scrollText:ScrollingText;
      
      private var ImgMoreGames2:Class = CityIntroCutsceneTwo_ImgMoreGames2;
      
      public var moreGames:FlxButton;
      
      private var SndWink:Class = CityIntroCutsceneTwo_SndWink;
      
      public function CityIntroCutsceneTwo()
      {
         super();
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"CARS RACE!\"");
         dialog.push("\"...\"");
      }
      
      public function nextState() : void
      {
         ++this.state;
         this.scrollText.clearBuffer();
         if(this.state == 1 || this.state == 2)
         {
            this.nextDialog();
         }
         if(this.state == 2)
         {
            TweenLite.delayedCall(0.5,this.nextState);
         }
         if(this.state == 3)
         {
            if(GameData.loopedSound != null)
            {
               GameData.loopedSound.stop();
               GameData.loopedSound.survive = false;
            }
            this.winker.play("wink");
            FlxG.play(this.SndWink);
            TweenLite.delayedCall(0.5,this.nextState);
         }
         if(this.state == 4)
         {
            FlxG.state = new PlayState();
         }
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxG.flash.start(4294967295,0.24);
         this.initDialog();
         this.tilesOne = new FlxSprite(0,0,this.ImgCheckerTile);
         this.tilesTwo = new FlxSprite(416,0,this.ImgCheckerTile);
         this.tilesOne.velocity.x = this.tilesTwo.velocity.x = -50;
         add(this.tilesOne);
         add(this.tilesTwo);
         this.winker = new FlxSprite(0,0);
         this.winker.loadGraphic(this.ImgWinker,true,false,400);
         this.winker.addAnimation("idle",[0]);
         this.winker.addAnimation("wink",[1]);
         this.winker.play("idle");
         add(this.winker);
         this.topBar = new FlxSprite(0,0);
         this.topBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.topBar);
         this.bottomBar = new FlxSprite(-400,252);
         this.bottomBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.bottomBar);
         this.scrollText = new ScrollingText(2,257,396,"");
         add(this.scrollText);
         this.continueDialog = new FlxText(Assets.dialogFontX,Assets.dialogFontY,200,Assets.dialogContinueString).setFormat("DIALOGFONT",8,Assets.dialogContinueColor);
         this.continueDialog.alpha = 0;
         add(this.continueDialog);
         this.skipCutscene = new FlxText(200,0,200,Assets.skipCutsceneString).setFormat("DIALOGFONT",8,4282664004,"right");
         this.skipCutscene.alpha = 1;
         add(this.skipCutscene);
         this.moreGames = new FlxButton(302,15,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames),new FlxSprite(0,0,this.ImgMoreGames2));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         add(this.moreGames);
         this.nextState();
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if(FlxG.keys.justPressed(Assets.skipKey))
         {
            FlxG.state = new PlayState();
            if(GameData.loopedSound)
            {
               GameData.loopedSound.stop();
            }
         }
         this.continueDialog.alpha = 0;
         if(Boolean(this.scrollText.done) && this.state > 0)
         {
            if(Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed()))
            {
               this.nextState();
            }
            this.continueDialog.alpha = 1;
         }
         else if(Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3)
         {
            this.scrollText.showCompleteString();
         }
         if(FlxG.keys.ESCAPE)
         {
            FlxG.state = new MenuState();
         }
         if(this.tilesOne.x < -416)
         {
            this.tilesOne.x = 416;
         }
         if(this.tilesTwo.x < -416)
         {
            this.tilesTwo.x = 416;
         }
         super.update();
      }
      
      private function onFade() : void
      {
      }
   }
}

