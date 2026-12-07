package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import flash.net.*;
   import org.flixel.*;
   
   public class LoseCutscene2 extends FlxState
   {
      
      public static var dialog:Array;
      
      public var finalScore:FlxText;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      public var miniMenu:int = 0;
      
      private var ImgTalkers:Class = LoseCutscene2_ImgTalkers;
      
      private var totalElapsed:Number = 0;
      
      public var submitScore:FlxText;
      
      private var rightHead:FlxSprite;
      
      private var scrollText:ScrollingText;
      
      private var leftHeead:FlxSprite;
      
      public var scoreText:FlxText;
      
      private var ImgBG:Class = LoseCutscene2_ImgBG;
      
      public var menuSelection:int = 0;
      
      public var bottomBar:FlxSprite;
      
      public var retryTournament:FlxText;
      
      public var topBar:FlxSprite;
      
      public var mainMenu:FlxText;
      
      public function LoseCutscene2()
      {
         super();
      }
      
      private function onFade() : void
      {
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if(this.state <= 1)
         {
            if(Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed()))
            {
               if(this.state == 1)
               {
                  this.nextState();
               }
               else
               {
                  TweenLite.killTweensOf(this.scoreText,true);
                  TweenLite.killTweensOf(this.finalScore,true);
                  this.nextState();
               }
            }
         }
         else if(this.state >= 2)
         {
            if(Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP")))
            {
               --this.menuSelection;
               if(this.menuSelection < 0)
               {
                  this.menuSelection = 0;
               }
               else
               {
                  FlxG.play(Assets.SndMenuChange);
               }
            }
            if(Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN")))
            {
               ++this.menuSelection;
               if(this.menuSelection > 2)
               {
                  this.menuSelection = 2;
               }
               else
               {
                  FlxG.play(Assets.SndMenuChange);
               }
            }
            if(Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X")))
            {
               this.leaveScene();
            }
         }
         if(FlxG.keys.ESCAPE)
         {
            FlxG.state = new MenuState();
         }
         leftHead.y = 10 + 6 * Math.sin(2 * this.totalElapsed);
         this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
         this.streetBG.y = 0 + 3 * Math.sin(1.1 * this.totalElapsed + 1.4);
         this.mainMenu.color = this.submitScore.color = this.retryTournament.color = 4289374890;
         if(this.menuSelection == 0)
         {
            this.mainMenu.color = 4294967295;
         }
         if(this.menuSelection == 1)
         {
            this.submitScore.color = 4294967295;
         }
         if(this.menuSelection == 2)
         {
            this.retryTournament.color = 4294967295;
         }
         super.update();
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxG.flash.start(4294967295,0.24);
         this.initDialog();
         this.streetBG = new FlxSprite(0,40,this.ImgBG);
         add(this.streetBG);
         leftHead = new FlxSprite();
         leftHead.loadGraphic(this.ImgTalkers,false,false,400);
         leftHead.addAnimation("idle",[2,3],3);
         leftHead.addAnimation("angry",[4]);
         leftHead.play("idle");
         leftHead.x = 0;
         add(leftHead);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("idle",[0,1],5);
         this.rightHead.x = 400;
         this.rightHead.play("idle");
         add(this.rightHead);
         this.topBar = new FlxSprite(0,-38);
         this.topBar.loadGraphic(Assets.ImgLetterboxes,false);
         this.topBar.color = 0;
         add(this.topBar);
         this.bottomBar = new FlxSprite(-400,290);
         this.bottomBar.loadGraphic(Assets.ImgLetterboxes,false);
         this.bottomBar.color = 0;
         add(this.bottomBar);
         this.finalScore = new FlxText(12,25,200,"YOU LOST");
         this.finalScore.size = 16;
         this.finalScore.shadow = 1;
         this.finalScore.alignment = "left";
         this.finalScore.color = 4290445277;
         this.finalScore.alpha = 0;
         add(this.finalScore);
         this.scoreText = new FlxText(this.finalScore.x,this.finalScore.y + 22,200,"poo");
         this.scoreText.size = 8;
         this.scoreText.setCommaFormattedNumbers(GameData.score);
         this.scoreText.text += " pts";
         this.scoreText.shadow = 1;
         this.scoreText.alignment = "left";
         this.scoreText.color = 4294967295;
         this.scoreText.alpha = 0;
         add(this.scoreText);
         TweenLite.to(this.finalScore,0.2,{
            "alpha":1,
            "delay":0.9
         });
         TweenLite.to(this.scoreText,0.2,{
            "alpha":1,
            "delay":0.9,
            "onComplete":this.nextState
         });
         this.mainMenu = new FlxText(310,225 + 20,200,"MAIN MENU");
         this.mainMenu.size = 8;
         this.mainMenu.shadow = 1;
         this.mainMenu.alignment = "left";
         this.mainMenu.color = 4294967295;
         this.mainMenu.alpha = 0;
         add(this.mainMenu);
         this.submitScore = new FlxText(310,225 + 32,200,"MORE GAMES");
         this.submitScore.size = 8;
         this.submitScore.shadow = 1;
         this.submitScore.alignment = "left";
         this.submitScore.color = 4289374890;
         this.submitScore.alpha = 0;
         add(this.submitScore);
         this.retryTournament = new FlxText(310,225 + 44,200,"RETRY");
         this.retryTournament.size = 8;
         this.retryTournament.shadow = 1;
         this.retryTournament.alignment = "left";
         this.retryTournament.color = 4289374890;
         this.retryTournament.alpha = 0;
         add(this.retryTournament);
         this.scrollText = new ScrollingText(2,252,396,"");
         add(this.scrollText);
      }
      
      public function leaveScene() : void
      {
         if(GameData.loopedSound != null)
         {
            GameData.loopedSound.stop();
            GameData.loopedSound.survive = false;
         }
         if(this.menuSelection == 0)
         {
            FlxG.state = new MenuState();
         }
         else if(this.menuSelection == 1)
         {
            navigateToURL(new URLRequest("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_endingscreen"),"_parent");
            FlxG.state = new MenuState();
         }
         else if(this.menuSelection == 2)
         {
            GameData.reset();
            GameData.gotoNextLevel();
         }
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function nextState() : void
      {
         ++this.state;
         this.scrollText.clearBuffer();
         if(this.state == 2)
         {
            this.mainMenu.alpha = this.submitScore.alpha = this.retryTournament.alpha = 1;
            FlxG.play(Assets.SndBeerExplode);
         }
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("");
      }
   }
}

