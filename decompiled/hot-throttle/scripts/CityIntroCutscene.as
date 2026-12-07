package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import org.flixel.*;
   
   public class CityIntroCutscene extends FlxState
   {
      
      public static var dialog:Array;
      
      public static var continueDialog:FlxText;
      
      private var ImgMoreGames2:Class = CityIntroCutscene_ImgMoreGames2;
      
      private var streetBG:FlxSprite;
      
      private var state:Number = 0;
      
      private var totalElapsed:Number = 0;
      
      private var scrollText:ScrollingText;
      
      private var CutsceneMusic:Class = CityIntroCutscene_CutsceneMusic;
      
      private var rightHead:FlxSprite;
      
      private var ImgTalkers:Class = CityIntroCutscene_ImgTalkers;
      
      private var ImgMoreGames:Class = CityIntroCutscene_ImgMoreGames;
      
      private var leftHeead:FlxSprite;
      
      public var bottomBar:FlxSprite;
      
      private var skipCutscene:FlxText;
      
      public var moreGames:FlxButton;
      
      private var ImgBG:Class = CityIntroCutscene_ImgBG;
      
      public var topBar:FlxSprite;
      
      public function CityIntroCutscene()
      {
         super();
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
         this.skipCutscene = new FlxText(200,0,200,Assets.skipCutsceneString).setFormat("DIALOGFONT",8,4282664004,"right");
         this.skipCutscene.alpha = 1;
         add(this.skipCutscene);
         this.moreGames = new FlxButton(302,15,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames),new FlxSprite(0,0,this.ImgMoreGames2));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         add(this.moreGames);
         if(GameData.playMusic)
         {
            GameData.loopedSound = FlxG.play(this.CutsceneMusic,1,true);
            GameData.loopedSound.survive = true;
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
            TweenLite.to(leftHead,0.48,{
               "x":0,
               "onComplete":this.nextDialog,
               "ease":Linear.easeInOut
            });
         }
         if(this.state == 2 || this.state == 4 || this.state == 6 || this.state == 9)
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
         if(this.state == 3 || this.state == 5 || this.state == 8 || this.state == 10)
         {
            if(this.state == 8)
            {
               leftHead.play("angry");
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
         if(this.state == 7)
         {
            this.nextDialog();
         }
         if(this.state == 11)
         {
            FlxG.state = new CityIntroCutsceneTwo();
         }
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
         this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
         if(this.state > 0)
         {
            this.streetBG.y = -5 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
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
         dialog.push("\"...\"");
         dialog.push("\"WHY AREN\'T YOU WEARING ANY CLOTHES?\"");
         dialog.push("\"...\"");
         dialog.push("\"CAN YOU HEAR ME?\"");
         dialog.push("\"...\"");
         dialog.push("\"I SAID...\"");
         dialog.push("\"WHY AREN\'T YOU WEARING CLOTHES?\"");
         dialog.push("\"CARS DON\'T WEAR CLOTHES!\"");
         dialog.push("\"CARS..?\"");
         dialog.push("\"CARS DON\'T TALK!\"");
      }
   }
}

