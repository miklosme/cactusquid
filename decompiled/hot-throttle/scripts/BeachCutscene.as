package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class BeachCutscene extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var skipCutscene:FlxText;
      
      private var ImgMoreGames2:Class = BeachCutscene_ImgMoreGames2;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = BeachCutscene_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var ImgTalkers:Class = BeachCutscene_ImgTalkers;
      
      private var ImgMoreGames:Class = BeachCutscene_ImgMoreGames;
      
      private var leftHeead:FlxSprite;
      
      public var bottomBar:FlxSprite;
      
      private var censoredPenis:FlxSprite;
      
      private var ImgCensored:Class = BeachCutscene_ImgCensored;
      
      private var ImgBG:Class = BeachCutscene_ImgBG;
      
      private var totalElapsed:Number = 0;
      
      public var moreGames:FlxButton;
      
      public var topBar:FlxSprite;
      
      public function BeachCutscene()
      {
         super();
      }
      
      private function onFade() : void
      {
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxG.flash.start(4294967295,0.24);
         this.initDialog();
         this.streetBG = new FlxSprite(0,-40,this.ImgBG);
         add(this.streetBG);
         leftHead = new FlxSprite();
         leftHead.loadGraphic(this.ImgTalkers,false,false,400);
         leftHead.addAnimation("chat",[0,1],4.5);
         leftHead.addAnimation("banana",[2,3],4.5);
         leftHead.play("chat");
         leftHead.x = -400;
         add(leftHead);
         this.censoredPenis = new FlxSprite();
         this.censoredPenis.loadGraphic(this.ImgCensored,true,false,48,48);
         this.censoredPenis.addAnimation("censor",[0,1,2,3,4,5],15);
         this.censoredPenis.play("censor");
         this.censoredPenis.x = this.censoredPenis.y = leftHead.x;
         add(this.censoredPenis);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("idle",[4,5],4.5);
         this.rightHead.x = 400;
         this.rightHead.y = 20;
         this.rightHead.play("idle");
         add(this.rightHead);
         TweenLite.to(this.streetBG,1.6,{
            "y":44,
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
         this.skipCutscene = new FlxText(200,0,200,Assets.skipCutsceneString).setFormat("DIALOGFONT",8,4282664004,"right");
         this.skipCutscene.alpha = 1;
         add(this.skipCutscene);
         this.moreGames = new FlxButton(302,15,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames),new FlxSprite(0,0,this.ImgMoreGames2));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         add(this.moreGames);
         if(GameData.playMusic)
         {
            FlxG.play(this.CutsceneMusic,1,true);
         }
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
      }
      
      public function nextState() : void
      {
         ++this.state;
         this.scrollText.clearBuffer();
         if(this.state == 1)
         {
            TweenLite.to(this.rightHead,0.65,{
               "x":0,
               "onComplete":this.nextDialog
            });
         }
         if(this.state == 3 || this.state == 8 || this.state == 10)
         {
            TweenLite.to(leftHead,0.65,{"x":-400});
            TweenLite.to(this.rightHead,0.65,{
               "x":0,
               "onComplete":this.nextDialog
            });
         }
         if(this.state == 2 || this.state == 6 || this.state == 9)
         {
            TweenLite.to(leftHead,0.65,{
               "x":0,
               "onComplete":this.nextDialog
            });
            TweenLite.to(this.rightHead,0.65,{"x":400});
         }
         if(this.state == 4 || this.state == 5 || this.state == 7)
         {
            if(this.state == 7)
            {
               leftHead.play("banana");
            }
            this.nextDialog();
         }
         if(this.state == 11)
         {
            FlxG.state = new PlayState();
         }
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         this.censoredPenis.x = leftHead.x + 135;
         this.censoredPenis.y = leftHead.y + 200;
         if(FlxG.keys.justPressed(Assets.skipKey))
         {
            FlxG.state = new PlayState();
            if(GameData.loopedSound)
            {
               GameData.loopedSound.stop();
            }
         }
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
         leftHead.y = 25 + 10 * Math.sin(8.7 * this.totalElapsed);
         this.rightHead.y = 0 + 4 * Math.sin(8 * this.totalElapsed);
         if(this.state > 0)
         {
            this.streetBG.y = 44 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
         }
         super.update();
      }
      
      public function nextDialog() : void
      {
         this.scrollText.setString(dialog[this.state - 1]);
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"HI THERE, HOT STUFF!\"");
         dialog.push("\"WELL HELLO THERE, BABY!\"");
         dialog.push("\"SAY...\"");
         dialog.push("\"IS THAT A BANANA IN YOUR TRUNKS?\"");
         dialog.push("\"OR ARE YOU JUST HAPPY TO SEE ME?\"");
         dialog.push("\"YOU NAUGHTY GIRL!\"");
         dialog.push("\"IT IS INDEED A BANANA!\"");
         dialog.push("\"...WHAT?\"");
         dialog.push("\"YOU WANT ONE? I HAVE MORE!\"");
         dialog.push("\"I... UH... I GOTTA GO NOW!\"");
      }
   }
}

