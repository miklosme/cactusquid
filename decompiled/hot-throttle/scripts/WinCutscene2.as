package
{
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class WinCutscene2 extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var ImgTalkers:Class = WinCutscene2_ImgTalkers;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = WinCutscene2_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var leftHeead:FlxSprite;
      
      private var ImgBG:Class = WinCutscene2_ImgBG;
      
      public var bottomBar:FlxSprite;
      
      public var topBar:FlxSprite;
      
      public function WinCutscene2()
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
         leftHead.y = 10 + 5 * Math.sin(8 * this.totalElapsed);
         this.rightHead.y = 10 + 6 * Math.sin(8 * this.totalElapsed);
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
            TweenLite.to(this.rightHead,0.48,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeInOut
            });
         }
         if(this.state == 2 || this.state == 4 || this.state == 6 || this.state == 8)
         {
            if(this.state == 4)
            {
               leftHead.play("player");
            }
            if(this.state == 6)
            {
               leftHead.play("idle");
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
         if(this.state == 3 || this.state == 5 || this.state == 7 || this.state == 9)
         {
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
         if(this.state == 10)
         {
            this.nextDialog();
         }
         if(this.state == 11)
         {
            FlxG.state = new WinCutscene3();
         }
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"OK, SO THIS IS THE FREAK\nTHAT WANTS TO BE A CAR, EH?\"");
         dialog.push("\"DOCTOR, PLEASE!\nTHE PATIENT IS STILL CONSCIOUS!\"");
         dialog.push("\"OH?\"");
         dialog.push("\"...\"");
         dialog.push("\"ARE YOU SURE? THIS PSYCHO\nLOOKS PRETTY OUT OF IT!\"");
         dialog.push("\"DOCTOR, WOULD YOU PLEASE\nSTART ACTING MORE PROFESSIONALLY?!\"");
         dialog.push("\"OH, WHO CARES? A NUTJOB IS A\nNUTJOB, NO TWO WAYS AROUND IT!\"");
         dialog.push("\"IF YOU\'RE AGAINST IT, WHY ARE YOU STILL\n GOING THROUGH WITH THE OPERATION?\"");
         dialog.push("\"SAME AS EVERYONE ELSE...\nI DO ANYTHING FOR MONEY!\"");
         dialog.push("\"CAN\'T WAIT TO GIVE THIS GUY HIS\nNEW EXHAUST PIPE... *SIGH*\"");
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
         leftHead.addAnimation("player",[4,5],5);
         leftHead.play("idle");
         leftHead.x = -400;
         add(leftHead);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("idle",[2,3],5);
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
      }
   }
}

