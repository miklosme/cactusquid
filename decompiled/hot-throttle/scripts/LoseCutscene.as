package
{
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class LoseCutscene extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var ImgTalkers:Class = LoseCutscene_ImgTalkers;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = LoseCutscene_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var leftHeead:FlxSprite;
      
      private var ImgBG:Class = LoseCutscene_ImgBG;
      
      public var bottomBar:FlxSprite;
      
      public var topBar:FlxSprite;
      
      public function LoseCutscene()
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
         leftHead.y = 10 + 8 * Math.sin(3 * this.totalElapsed);
         this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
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
         else if(this.state > 1 && this.state < 7)
         {
            if(this.state == 3)
            {
               leftHead.play("fist");
            }
            if(this.state == 4)
            {
               leftHead.play("mourn");
            }
            if(this.state == 5)
            {
               leftHead.play("wave");
            }
            if(this.state == 6)
            {
               leftHead.play("idle");
            }
            this.nextDialog();
         }
         if(this.state == 7)
         {
            FlxG.state = new LoseCutscene2();
         }
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"THAT\'S IT... I LOST!\"");
         dialog.push("\"ALL MY DREAMS HAVE BEEN\nFOR NOTHING.\"");
         dialog.push("\"I TRIED SO HARD,\nAND SPENT SO MUCH TIME\"");
         dialog.push("\"I GUESS I\'LL NEVER BE A TRUE CAR!\"");
         dialog.push("\"FAREWELL TO HOPE AND AMBITION!\"");
         dialog.push("\"I GUESS I COULD GO\nBACK TO MY FAMILY\"");
         dialog.push("\"AND LIVE THE LIFE#OF A REGULAR LOSER...\"");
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
         leftHead.addAnimation("mourn",[2,3],4);
         leftHead.addAnimation("fist",[4,5],5);
         leftHead.addAnimation("wave",[6,7],5);
         leftHead.play("idle");
         leftHead.x = -400;
         add(leftHead);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("idle",[0,1],5);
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
            if(GameData.loopedSound != null)
            {
               GameData.stopLoopedSound();
            }
            GameData.loopedSound = FlxG.play(this.CutsceneMusic,1,true);
            GameData.loopedSound.survive = true;
         }
      }
   }
}

