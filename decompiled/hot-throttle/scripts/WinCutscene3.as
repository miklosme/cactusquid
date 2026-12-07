package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import flash.net.*;
   import org.flixel.*;
   
   public class WinCutscene3 extends FlxState
   {
      
      public static var dialog:Array;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var ImgTalkers:Class = WinCutscene3_ImgTalkers;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = WinCutscene3_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var scoreText:FlxText;
      
      public var submitScore:FlxText;
      
      private var leftHeead:FlxSprite;
      
      private var ImgBG:Class = WinCutscene3_ImgBG;
      
      public var menuSelection:int = 0;
      
      public var bottomBar:FlxSprite;
      
      private var endingText:FlxText;
      
      public var topBar:FlxSprite;
      
      public var mainMenu:FlxText;
      
      public function WinCutscene3()
      {
         super();
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("");
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if((this.state == 2 || this.state > 3) && this.totalElapsed > 0.5)
         {
            if(Boolean(FlxG.keys.justPressed("X")) || Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.mouse.justPressed()))
            {
               this.nextState();
            }
         }
         if(this.state == 4)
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
               if(this.menuSelection > 1)
               {
                  this.menuSelection = 1;
               }
               else
               {
                  FlxG.play(Assets.SndMenuChange);
               }
            }
         }
         if(FlxG.keys.ESCAPE)
         {
            FlxG.state = new MenuState();
         }
         if(this.state > 0)
         {
            leftHead.y = -320 + 6 * Math.sin(3 * this.totalElapsed);
            this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
            this.streetBG.y = -320 + 3 * Math.sin(1.4 * this.totalElapsed + 1.4);
         }
         this.mainMenu.color = this.submitScore.color = 4289374890;
         if(this.menuSelection == 0)
         {
            this.mainMenu.color = 4294967295;
         }
         if(this.menuSelection == 1)
         {
            this.submitScore.color = 4294967295;
         }
         super.update();
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxG.flash.start(4294967295,0.5);
         this.initDialog();
         this.streetBG = new FlxSprite(0,47,this.ImgBG);
         add(this.streetBG);
         leftHead = new FlxSprite();
         leftHead.loadGraphic(this.ImgTalkers,false,false,400);
         leftHead.addAnimation("idle",[0,1,2],14);
         leftHead.play("idle");
         leftHead.x = 0;
         leftHead.y = 50;
         add(leftHead);
         TweenLite.to(this.streetBG,5,{
            "y":-320,
            "delay":1,
            "ease":Quad.easeInOut,
            "onComplete":this.nextState
         });
         TweenLite.to(leftHead,5,{
            "y":-320,
            "delay":1,
            "ease":Quad.easeInOut
         });
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.x = 400;
         add(this.rightHead);
         this.endingText = new FlxText(25,55,350).setFormat(null,24,16777215,"center",0);
         this.endingText.shadow = 1;
         this.endingText.alpha = 0;
         this.endingText.text = "YOU ARE A REAL CAR.";
         this.scoreText = new FlxText(50,this.endingText.y + 30,300).setFormat(null,16,16777215,"center",0);
         this.scoreText.shadow = 1;
         this.scoreText.alpha = 0;
         this.scoreText.setCommaFormattedNumbers(GameData.score);
         this.scoreText.text += " points";
         this.mainMenu = new FlxText(310,190 + 20,200,"MORE GAMES");
         this.mainMenu.size = 8;
         this.mainMenu.alpha = 0;
         this.mainMenu.shadow = 1;
         this.mainMenu.alignment = "left";
         this.mainMenu.color = 4294967295;
         add(this.mainMenu);
         this.submitScore = new FlxText(310,190 + 32,200,"MAIN MENU");
         this.submitScore.size = 8;
         this.submitScore.alpha = 0;
         this.submitScore.shadow = 1;
         this.submitScore.alignment = "left";
         this.submitScore.color = 4289374890;
         add(this.submitScore);
         this.topBar = new FlxSprite(0,0);
         this.topBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.topBar);
         this.bottomBar = new FlxSprite(-400,252);
         this.bottomBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.bottomBar);
         this.scrollText = new ScrollingText(2,257,396,"");
         add(this.scrollText);
         add(this.endingText);
         add(this.scoreText);
         if(GameData.playMusic)
         {
            if(GameData.loopedSound != null)
            {
               GameData.stopLoopedSound();
            }
            GameData.loopedSound = FlxG.play(this.CutsceneMusic,1,true);
            GameData.loopedSound.survive = true;
         }
      }
      
      public function nextState() : void
      {
         ++this.state;
         this.scrollText.clearBuffer();
         if(this.state == 1)
         {
            TweenLite.to(this.scoreText,0.3,{
               "alpha":1,
               "delay":1.3,
               "onComplete":this.nextState()
            });
            TweenLite.to(this.endingText,0.3,{
               "alpha":1,
               "delay":1
            });
         }
         if(this.state == 3)
         {
            TweenLite.to(this.mainMenu,0.05,{
               "alpha":1,
               "onComplete":this.nextState()
            });
            TweenLite.to(this.submitScore,0.05,{"alpha":1});
         }
         if(this.state >= 5)
         {
            if(GameData.loopedSound != null)
            {
               GameData.loopedSound.stop();
               GameData.loopedSound.survive = false;
            }
            if(this.menuSelection == 0)
            {
               navigateToURL(new URLRequest("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_endingscreen"),"_parent");
               FlxG.state = new MenuState();
            }
            else if(this.menuSelection == 1)
            {
               FlxG.state = new MenuState();
            }
         }
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
   }
}

