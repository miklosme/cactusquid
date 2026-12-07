package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import flash.net.*;
   import org.flixel.*;
   
   public class MenuState extends FlxState
   {
      
      private var ImgFire:Class = MenuState_ImgFire;
      
      public var nextFlameEmit:Number = 0;
      
      public var doomlaserClicked:Boolean = false;
      
      private var leftHead:FlxSprite;
      
      public var menuState:int = -1;
      
      public var introDone:Boolean = false;
      
      private var totalElapsed:Number = 0;
      
      public var cactua:FlxSprite;
      
      private var rightHead:FlxSprite;
      
      public var instructions:FlxText;
      
      public var screenOffset:Number = 170;
      
      public var flames:FlxGroup;
      
      public var logo:FlxSprite;
      
      public var enthusiasm:FlxText;
      
      private var ImgCactus:Class = MenuState_ImgCactus;
      
      public var burning:FlxText;
      
      private var IntroMusic:Class = MenuState_IntroMusic;
      
      public var cactusClicked:Boolean = false;
      
      public var fire:FlxSprite;
      
      private var ImgRightHead:Class = MenuState_ImgRightHead;
      
      public var doomlaser:FlxSprite;
      
      public var singleRace:FlxText;
      
      private var ImgLeftHead:Class = MenuState_ImgLeftHead;
      
      public var fireShadows:Array;
      
      public var littleFlames:FlxGroup;
      
      private var ImgFlame:Class = MenuState_ImgFlame;
      
      public var adultSwim:FlxSprite;
      
      private var ImgDoomlaser:Class = MenuState_ImgDoomlaser;
      
      public var tournament:FlxText;
      
      private var ImgSplash:Class = MenuState_ImgSplash;
      
      private var splashBG:FlxSprite;
      
      private var ImgLogo:Class = MenuState_ImgLogo;
      
      public var moreGames:FlxText;
      
      public var pressX:FlxText;
      
      private var ImgAdultSwim:Class = MenuState_ImgAdultSwim;
      
      public function MenuState()
      {
         super();
      }
      
      private function onFade() : void
      {
      }
      
      public function startNormalState() : void
      {
         this.menuState = 0;
         TweenLite.to(this.fireShadows[0],0.48,{"y":191 - 2});
         TweenLite.to(this.fireShadows[1],0.48,{"y":191 - 2});
         TweenLite.to(this.fireShadows[2],0.48,{"y":190 - 2});
         TweenLite.to(this.fireShadows[3],0.48,{"y":192 - 2});
         TweenLite.to(this.fire,0.48,{"y":191 - 2});
         TweenLite.to(this.logo,0.45,{"y":300 - 180 - 2});
         TweenLite.to(this.burning,0.45,{"y":225 - 2});
         TweenLite.to(this.enthusiasm,0.45,{"y":257 - 2});
         TweenLite.to(this.pressX,0.45,{"y":287 - 1});
         TweenLite.to(this.leftHead,0.3,{"x":0});
         TweenLite.to(this.rightHead,0.3,{"x":0});
         FlxG.flash.start(4294967295,0.24);
      }
      
      public function startIntro() : void
      {
         this.adultSwim.play("intro");
      }
      
      override public function update() : void
      {
         var _loc1_:int = 0;
         this.totalElapsed += FlxG.elapsed;
         this.nextFlameEmit -= FlxG.elapsed;
         if(this.menuState == -1)
         {
            this.screenOffset -= 8 * FlxG.elapsed;
            if(Boolean(FlxG.mouse.justPressed()) && FlxG.pause == false)
            {
               if(cactus.alpha > 0 && this.cactusClicked == false)
               {
                  FlxU.openURL("http://cactusquid.com");
                  this.cactusClicked = true;
               }
               if(this.doomlaser.alpha > 0 && this.doomlaserClicked == false)
               {
                  FlxU.openURL("http://doomlaser.com");
                  this.doomlaserClicked = true;
               }
            }
            if(this.adultSwim.finished == true && this.adultSwim.alpha > 0)
            {
               this.adultSwim.alpha = 0;
               cactus.alpha = 1;
               cactus.play("intro");
            }
            if(cactus.finished == true && cactus.alpha > 0 && this.adultSwim.alpha == 0)
            {
               cactus.alpha = 0;
               this.doomlaser.alpha = 1;
               this.doomlaser.play("intro");
            }
            if(this.doomlaser.finished == true && this.doomlaser.alpha > 0 && cactus.alpha == 0 && this.adultSwim.alpha == 0)
            {
               this.doomlaser.alpha = 0;
               this.menuState = -2;
               TweenLite.to(this,0.6,{
                  "screenOffset":0,
                  "ease":Quad.easeIn,
                  "onComplete":this.startNormalState
               });
            }
            if(Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X")))
            {
               cactus.alpha = this.doomlaser.alpha = this.adultSwim.alpha = this.screenOffset = 0;
               this.startNormalState();
            }
         }
         else if(Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X")))
         {
            if(this.menuState == 0)
            {
               ++this.menuState;
               this.pressX.alpha = 0;
               TweenLite.to(this.fireShadows[0],0.35,{"y":191 - 25 - 2 - 5});
               TweenLite.to(this.fireShadows[1],0.35,{"y":191 - 25 - 2 - 5});
               TweenLite.to(this.fireShadows[2],0.35,{"y":190 - 25 - 2 - 5});
               TweenLite.to(this.fireShadows[3],0.35,{"y":192 - 25 - 2 - 5});
               TweenLite.to(this.fire,0.35,{"y":191 - 25 - 2 - 5});
               TweenLite.to(this.logo,0.35,{"y":300 - 180 - 25 - 2 - 5});
               TweenLite.to(this.burning,0.35,{"y":225 - 25 - 2 - 5});
               TweenLite.to(this.enthusiasm,0.35,{"y":257 - 25 - 2 - 5});
               TweenLite.to(this.leftHead,0.2,{"x":this.leftHead.x - 60});
               TweenLite.to(this.rightHead,0.2,{"x":this.leftHead.x + 60});
               TweenLite.to(this.tournament,0.35,{
                  "x":this.tournament.x - 2,
                  "y":259
               });
               TweenLite.to(this.singleRace,0.35,{
                  "x":this.singleRace.x - 2,
                  "y":259 + 12
               });
               TweenLite.to(this.moreGames,0.35,{
                  "x":this.moreGames.x - 2,
                  "y":259 + 24
               });
               TweenLite.to(this.instructions,0.3,{"alpha":1});
               FlxG.play(Assets.SndLevelUp2);
            }
            else
            {
               if(this.menuState == 1)
               {
                  GameData.gotoNextLevel();
                  return;
               }
               if(this.menuState == 2)
               {
                  FlxG.state = new MapSelect();
                  return;
               }
               if(this.menuState == 3)
               {
                  navigateToURL(new URLRequest("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_mainmenu"),"_parent");
                  return;
               }
            }
         }
         else if(Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN")))
         {
            if(this.menuState == 2)
            {
               this.menuState = 3;
               FlxG.play(Assets.SndMenuChange,1,false,88);
            }
            if(this.menuState == 1)
            {
               this.menuState = 2;
               FlxG.play(Assets.SndMenuChange,1,false,88);
            }
         }
         else if(Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP")))
         {
            if(this.menuState == 2)
            {
               this.menuState = 1;
               FlxG.play(Assets.SndMenuChange,1,false,88);
            }
            if(this.menuState == 3)
            {
               this.menuState = 2;
               FlxG.play(Assets.SndMenuChange,1,false,88);
            }
         }
         else if(FlxG.keys.justPressed("ESCAPE"))
         {
            FlxG.state = new MenuState();
            return;
         }
         if(this.menuState == 0)
         {
            this.pressX.alpha = Math.floor(0.51 + Math.sin(8 * this.totalElapsed));
         }
         if(this.menuState == 1)
         {
            this.tournament.color = 4294967295;
            this.singleRace.color = 4289374890;
            this.moreGames.color = 4290467157;
         }
         if(this.menuState == 2)
         {
            this.tournament.color = 4289374890;
            this.singleRace.color = 4294967295;
            this.moreGames.color = 4290467157;
         }
         if(this.menuState == 3)
         {
            this.tournament.color = 4289374890;
            this.singleRace.color = 4289374890;
            this.moreGames.color = 4294945125;
         }
         this.nextFlameEmit -= FlxG.elapsed;
         if(this.nextFlameEmit <= 0)
         {
            this.nextFlameEmit = 0.1 + FlxU.random() * 0.4;
            _loc1_ = 0;
            while(_loc1_ < 14)
            {
               if(this.flames.members[_loc1_].exists == false)
               {
                  this.flames.members[_loc1_].redo(200 - 16 * Math.sin(FlxU.random() * 6.28),this.fire.y + 12);
                  _loc1_ = 50;
               }
               _loc1_++;
            }
         }
         if(GameData.skipCutscenes == true)
         {
            if(FlxG.keys.justPressed("TWO"))
            {
               GameData.currentLevel = 2;
               GameData.gotoNextLevel();
            }
            if(FlxG.keys.justPressed("THREE"))
            {
               GameData.currentLevel = 3;
               GameData.gotoNextLevel();
            }
            if(FlxG.keys.justPressed("FOUR"))
            {
               GameData.currentLevel = 4;
               GameData.gotoNextLevel();
            }
            if(FlxG.keys.justPressed("FIVE"))
            {
               GameData.currentLevel = 5;
               GameData.gotoNextLevel();
            }
         }
         this.leftHead.y = this.screenOffset + 11 + Math.sin(8 * this.totalElapsed) * 10;
         this.rightHead.y = this.screenOffset + 11 - Math.sin(8 * this.totalElapsed) * 10;
         this.splashBG.y = this.screenOffset - 20;
         this.fire.color = ColorUtil.rgb(255,FlxU.randomInt(220),0);
         super.update();
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         FlxState.bgColor = 4292082108;
         GameData.reset();
         if(GameData.playMusic && GameData.loopedSound != null)
         {
            GameData.loopedSound.stop();
            GameData.loopedSound.survive = false;
         }
         this.leftHead = new FlxSprite(-180,50,this.ImgLeftHead);
         this.rightHead = new FlxSprite(180,50,this.ImgRightHead);
         this.splashBG = new FlxSprite(0,0,this.ImgSplash);
         add(this.splashBG);
         _loc1_ = 0;
         while(_loc1_ < 14)
         {
            add(new Confetti(0,0));
            _loc1_++;
         }
         add(this.leftHead);
         add(this.rightHead);
         _loc1_ = 0;
         while(_loc1_ < 12)
         {
            add(new Confetti(0,0));
            _loc1_++;
         }
         this.burning = new FlxText(FlxG.width / 2 - 100,226 + 150,200,"HOT");
         this.burning.size = 24;
         this.burning.shadow = 1;
         this.burning.alignment = "center";
         this.burning.color = 16777215;
         this.enthusiasm = new FlxText(FlxG.width / 2 - 100,257 + 150,200,"THROTTLE");
         this.enthusiasm.font = "Chicago_18pt_st";
         this.enthusiasm.size = 36;
         this.enthusiasm.shadow = 1;
         this.enthusiasm.alignment = "center";
         this.enthusiasm.color = 16777215;
         this.fireShadows = new Array();
         _loc1_ = 0;
         while(_loc1_ < 5)
         {
            this.fire = new FlxSprite();
            this.fire.loadGraphic(this.ImgFire,true,false,131,96);
            this.fire.addAnimation("burn",[0,1,2,3],12);
            this.fire.play("burn");
            this.fire.color = 4278190080;
            this.fire.y = 300 + 71;
            this.fire.x = 200 - this.fire.width / 2;
            if(_loc1_ == 0)
            {
               --this.fire.x;
               this.fire.y;
            }
            if(_loc1_ == 1)
            {
               ++this.fire.x;
               this.fire.y;
            }
            if(_loc1_ == 2)
            {
               this.fire.x;
               --this.fire.y;
            }
            if(_loc1_ == 3)
            {
               this.fire.x;
               ++this.fire.y;
            }
            if(_loc1_ < 4)
            {
               this.fireShadows.push(this.fire);
               add(this.fire);
            }
            _loc1_++;
         }
         this.littleFlames = new FlxGroup();
         this.flames = new FlxGroup();
         _loc1_ = 0;
         while(_loc1_ < 12)
         {
            this.flames.add(new Flame(200 - 20 * Math.sin(FlxU.random() * 6.28),this.fire.y + 12,this.littleFlames,this.fire));
            _loc1_++;
         }
         add(this.littleFlames);
         add(this.flames);
         add(this.fire);
         this.logo = new FlxSprite();
         this.logo.loadGraphic(this.ImgLogo,true,false,180);
         this.logo.x = 200 - this.logo.width / 2;
         this.logo.y = 300;
         add(this.logo);
         this.pressX = new FlxText(FlxG.width / 2 - 100,257 + 150 + 300,200,"P R E S S    X");
         this.pressX.size = 8;
         this.pressX.alignment = "center";
         this.pressX.color = 4278190080;
         this.pressX.alpha = 0;
         add(this.pressX);
         this.tournament = new FlxText(FlxG.width / 2 - 100,257 + 150 + 32,200,"T O U R N A M E N T");
         this.tournament.size = 8;
         this.tournament.shadow = 1;
         this.tournament.alignment = "center";
         this.tournament.color = 4294967295;
         add(this.tournament);
         this.singleRace = new FlxText(FlxG.width / 2 - 100,257 + 150 + 32,200,"S I N G L E    R A C E");
         this.singleRace.size = 8;
         this.singleRace.shadow = 1;
         this.singleRace.alignment = "center";
         this.singleRace.color = 4294967295;
         add(this.singleRace);
         this.moreGames = new FlxText(FlxG.width / 2 - 100,257 + 150 + 32,200,"M O R E    G A M E S");
         this.moreGames.size = 8;
         this.moreGames.shadow = 1;
         this.moreGames.alignment = "center";
         this.moreGames.color = 4294967295;
         add(this.moreGames);
         this.instructions = new FlxText(0,-1,400,"M - MUTE                                                           P - PAUSE");
         this.instructions.size = 8;
         this.instructions.color = 4283848278;
         this.instructions.alignment = "center";
         this.instructions.alpha = 0;
         add(this.instructions);
         if(GameData.fromPreloader == true)
         {
            this.adultSwim = new FlxSprite();
            this.adultSwim.loadGraphic(this.ImgAdultSwim,true,false,112,40);
            this.adultSwim.addAnimation("intro",[1,2,3,4,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,8,9,10,11],12,false);
            this.adultSwim.addAnimation("static",[6],true);
            this.adultSwim.x = 200 - this.adultSwim.width / 2;
            this.adultSwim.y = 55;
            add(this.adultSwim);
            cactus = new FlxSprite();
            cactus.loadGraphic(this.ImgCactus,true,false,96,32);
            cactus.addAnimation("intro",[0,1,2,3,4,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,8,9,10,11],12,true);
            cactus.addAnimation("static",[6],true);
            cactus.x = 200 - cactus.width / 2;
            cactus.y = 55;
            cactus.alpha = 0;
            add(cactus);
            this.doomlaser = new FlxSprite();
            this.doomlaser.loadGraphic(this.ImgDoomlaser,true,false,96,32);
            this.doomlaser.addAnimation("intro",[0,1,2,3,4,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,8,9,10,11],12,true);
            this.doomlaser.addAnimation("static",[6],true);
            this.doomlaser.x = 200 - this.doomlaser.width / 2;
            this.doomlaser.y = 55;
            this.doomlaser.alpha = 0;
            add(this.doomlaser);
            FlxG.flash.start(4278190080,0.15,this.startIntro);
         }
         else
         {
            this.menuState = 0;
            this.leftHead.x = this.rightHead.x = 0;
            this.screenOffset = 0;
            this.startNormalState();
         }
         if(GameData.playMusic)
         {
            GameData.loopedSound = FlxG.play(this.IntroMusic,1,true,25);
            GameData.loopedSound.survive = true;
         }
         GameData.fromPreloader = false;
      }
   }
}

