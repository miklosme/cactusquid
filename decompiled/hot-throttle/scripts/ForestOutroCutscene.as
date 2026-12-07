package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class ForestOutroCutscene extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var ImgMoreGames2:Class = ForestOutroCutscene_ImgMoreGames2;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = ForestOutroCutscene_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var ImgTalkers:Class = ForestOutroCutscene_ImgTalkers;
      
      private var ImgMoreGames:Class = ForestOutroCutscene_ImgMoreGames;
      
      private var leftHeead:FlxSprite;
      
      public var bottomBar:FlxSprite;
      
      public var skipCutscene:FlxText;
      
      public var moreGames:FlxButton;
      
      private var ImgBG:Class = ForestOutroCutscene_ImgBG;
      
      public var topBar:FlxSprite;
      
      public function ForestOutroCutscene()
      {
         super();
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
         leftHead.addAnimation("tweak",[0,1],3.4);
         leftHead.play("tweak");
         leftHead.x = -400;
         add(leftHead);
         this.rightHead = new FlxSprite();
         this.rightHead.loadGraphic(this.ImgTalkers,false,false,400);
         this.rightHead.addAnimation("alien",[2,3],2.5);
         this.rightHead.addAnimation("sparkle",[4,5],3.8);
         this.rightHead.x = 400;
         this.rightHead.y = 20;
         this.rightHead.play("alien");
         add(this.rightHead);
         _loc1_ = 0;
         while(_loc1_ < 14)
         {
            add(new Confetti(0,0,false,false));
            _loc1_++;
         }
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
            TweenLite.to(this.rightHead,0.52,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeOut
            });
         }
         if(this.state == 3 || this.state == 6 || this.state == 8 || this.state == 10)
         {
            if(this.state == 8)
            {
               this.rightHead.play("sparkle");
            }
            TweenLite.to(leftHead,0.52,{
               "x":-400,
               "ease":Linear.easeOut
            });
            TweenLite.to(this.rightHead,0.52,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeOut
            });
         }
         if(this.state == 2 || this.state == 4 || this.state == 7 || this.state == 9)
         {
            TweenLite.to(leftHead,0.52,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeOut
            });
            TweenLite.to(this.rightHead,0.52,{
               "x":400,
               "ease":Linear.easeOut
            });
         }
         if(this.state == 5)
         {
            this.nextDialog();
         }
         if(this.state == 11)
         {
            FlxG.state = new PodiumState();
         }
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         if(FlxG.keys.justPressed(Assets.skipKey))
         {
            FlxG.state = new PodiumState();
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
         leftHead.y = 25 + 10 * Math.sin(9 * this.totalElapsed);
         this.rightHead.y = 0 + 5 * Math.sin(8.4 * this.totalElapsed);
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
      
      private function onFade() : void
      {
      }
      
      public function initDialog() : void
      {
         dialog = new Array();
         dialog.push("\"GOBBLE GOBBLE\"");
         dialog.push("\"HEYTHEREMYALIENBROTHER!\nCOULDYOUSCOREMESOMEJUICE?\"");
         dialog.push("\"GOBBLE GOBBLE\"");
         dialog.push("\"I\'MACAR... ANDCARSDON\'TRUN\nWITHOUTGAS...\"");
         dialog.push("\"IFYOUKNOWWHATIMEAN?\"\n*WINK* *WINK*");
         dialog.push("\"GOBBLE GOBBLE\"");
         dialog.push("\"OKTHEN! WHATABOUTYOUPAL?\"");
         dialog.push("*SPARKLE*");
         dialog.push("\"YOULOOKLIKEYOUMIGHTHAVE\nSOMESPINNEYBOO,AMIRIGHT?\"");
         dialog.push("*SPARKLE*");
      }
   }
}

