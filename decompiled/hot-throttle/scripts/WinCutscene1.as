package
{
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class WinCutscene1 extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var ImgTalkers:Class = WinCutscene1_ImgTalkers;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = WinCutscene1_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var leftHeead:FlxSprite;
      
      private var ImgBG:Class = WinCutscene1_ImgBG;
      
      public var bottomBar:FlxSprite;
      
      public var topBar:FlxSprite;
      
      public function WinCutscene1()
      {
         super();
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         continueDialog.alpha = 0;
         if(Boolean(this.scrollText.done) && this.state > 0)
         {
            if(Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed()))
            {
               this.nextState();
            }
            continueDialog.alpha = 1;
         }
         else if(Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3)
         {
            this.scrollText.showCompleteString();
         }
         if(FlxG.keys.ESCAPE)
         {
            FlxG.state = new MenuState();
         }
         leftHead.y = 28 + 5 * Math.sin(4.5 * this.totalElapsed);
         this.rightHead.y = 10 + 6 * Math.sin(7 * this.totalElapsed);
         if(this.state > 0)
         {
            this.streetBG.y = -5 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
         }
         super.update();
      }
      
      public function nextState() : void
      {
         ++this.state;
         this.scrollText.clearBuffer();
         if(this.state == 1)
         {
            TweenLite.to(leftHead,0.48,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeInOut
            });
         }
         if(this.state == 2 || this.state == 6 || this.state == 9)
         {
            if(this.state == 6)
            {
               this.rightHead.play("idle");
            }
            TweenLite.to(leftHead,0.48,{
               "x":-400,
               "ease":Linear.easeInOut
            });
            TweenLite.to(this.rightHead,0.48,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeInOut
            });
         }
         if(this.state == 4 || this.state == 8)
         {
            if(this.state == 8)
            {
               leftHead.play("cry");
            }
            TweenLite.to(leftHead,0.48,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeInOut
            });
            TweenLite.to(this.rightHead,0.48,{
               "x":400,
               "ease":Linear.easeInOut
            });
         }
         if(this.state == 3 || this.state == 5 || this.state == 7 || this.state == 10)
         {
            if(this.state == 3)
            {
               this.rightHead.play("cash");
            }
            this.nextDialog();
         }
         if(this.state == 11)
         {
            FlxG.state = new WinCutscene2();
         }
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"HONEY! YOU\'RE BACK!\nWHERE HAVE YOU BEEN?\"");
         dialog.push("\"I\'VE BEEN FULFILLING MY DESTINY!\nMY DREAMS HAVE FINALLY COME TRUE!\"");
         dialog.push("\"LOOK AT ALL THIS MONEY, BABE!\nI\'M RICHER THAN RICH!\"");
         dialog.push("\"THAT\'S WONDERFUL, HONEY! NOW WE\nWON\'T HAVE TO SELL THE HOUSE!\"");
         dialog.push("\"AND MAYBE WE CAN LET THE\nCHILDREN GO TO COLLEGE EVEN!\"");
         dialog.push("\"NO, WE\'LL SELL THE HOUSE ALRIGHT!\nI NEED SOME EXTRA CASH...\"");
         dialog.push("\"...FOR MY TRANSFORMATION!\"");
         dialog.push("\"BUT THE CHILDREN...\"");
         dialog.push("\"YOU CAN HAVE THEM!\nNEVER WANTED THEM ANYWAY!\"");
         dialog.push("\"THIS CAR AIN\'T SAFE FOR KIDS\nNO MORE, THAT\'S FOR SURE!\"");
      }
      
      private function onFade() : void
      {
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
         leftHead.addAnimation("idle",[0,1],4);
         leftHead.addAnimation("cry",[2,3],4);
         leftHead.play("idle");
         leftHead.x = -400;
         add(leftHead);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("idle",[4,5],5);
         this.rightHead.addAnimation("cash",[6,7],5.5);
         this.rightHead.x = 400;
         this.rightHead.play("idle");
         add(this.rightHead);
         TweenLite.to(this.streetBG,0.6,{
            "y":-5,
            "delay":0.4,
            "ease":Linear.easeOut,
            "onComplete":this.nextState
         });
         this.topBar = new FlxSprite(0,0);
         this.topBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.topBar);
         this.bottomBar = new FlxSprite(-400,252);
         this.bottomBar.loadGraphic(Assets.ImgLetterboxes,false);
         add(this.bottomBar);
         this.scrollText = new ScrollingText(2,257,396,"");
         add(this.scrollText);
         continueDialog = new FlxText(Assets.dialogFontX,Assets.dialogFontY,200,Assets.dialogContinueString).setFormat("DIALOGFONT",8,Assets.dialogContinueColor);
         continueDialog.alpha = 0;
         add(continueDialog);
         if(GameData.playMusic)
         {
            GameData.stopLoopedSound();
            GameData.loopedSound = FlxG.play(this.CutsceneMusic,1,true);
            GameData.loopedSound.survive = true;
         }
      }
   }
}

