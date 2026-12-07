package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import com.greensock.easing.*;
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   import flash.utils.*;
   import org.flixel.data.FlxFactory;
   import prerollAssets.*;
   
   [SWF(width="800",height="600",backgroundColor="#ffffff",frameRate="30")]
   public class Preloader extends FlxFactory
   {
      
      private var heroHead:Bitmap;
      
      private var animOffset:int = 0;
      
      private var playButton:Bitmap;
      
      private var ImgMoreGames:Class = Preloader_ImgMoreGames;
      
      private var ImgLoading:Class = Preloader_ImgLoading;
      
      private var gameName:String = "hotthrottle";
      
      private var ImgLoadingTummy:Class = Preloader_ImgLoadingTummy;
      
      private var loadingTummyHeight:uint = 0;
      
      private var ImgBG:Class = Preloader_ImgBG;
      
      private var Preroller:com.adultswim.Preroll.Preroller;
      
      private var re:RegExp = new RegExp("http://i.cdn.turner.com/adultswim/games2/tools/swf/preroll-asg-syndicated(-\\w+)?-(\\d+)x(\\d+).flv","i");
      
      private var loading:Bitmap;
      
      private var ImgHero:Class = Preloader_ImgHero;
      
      private var moreGamesButton:Bitmap;
      
      private var ImgHeroHead:Class = Preloader_ImgHeroHead;
      
      private var _bg2:Bitmap;
      
      private var oStage:Object;
      
      private var crowdLeft:Bitmap;
      
      private var doneLoading:Boolean = false;
      
      private var loadingTummy:Bitmap;
      
      private var _bg:Bitmap;
      
      private var asplay:_mcPlay = new _mcPlay();
      
      private var crowdRight:Bitmap;
      
      private var oRoot:Object;
      
      private var ImgCrowdRight:Class = Preloader_ImgCrowdRight;
      
      private var ImgPlay:Class = Preloader_ImgPlay;
      
      private var ImgCrowdLeft:Class = Preloader_ImgCrowdLeft;
      
      private var hero:Bitmap;
      
      public function Preloader()
      {
         GlobalVarContainer.vars.prerollDone = new Boolean();
         GlobalVarContainer.vars.prerollDone = false;
         switch(stage)
         {
            case null:
               this.oStage = GlobalVarContainer.vars.stage;
               trace("@@@@stage is null. Now set to object: ",this.oStage);
               break;
            default:
               this.oStage = stage;
               GlobalVarContainer.vars.stage = this.oStage;
               trace("@@@@stage is available!");
         }
         switch(root)
         {
            case null:
               this.oRoot = GlobalVarContainer.vars.root;
               trace("####root is null. Now set to object: ",this.oRoot);
               break;
            default:
               this.oRoot = root;
               GlobalVarContainer.vars.root = this.oRoot;
               trace("####root is available!");
         }
         trace("MAIN0");
         if(this.oStage)
         {
            this.init();
         }
         else
         {
            addEventListener(Event.ADDED_TO_STAGE,this.init);
         }
         className = "BurningEnthusiasm";
         super();
         this._bg = new this.ImgBG();
         this._bg.x = (stage.stageWidth / _buffer.scaleX - this._bg.width) / 2;
         this._bg.y = 0;
         _buffer.addChild(this._bg);
         this._bg2 = new this.ImgBG();
         this._bg2.x = (stage.stageWidth / _buffer.scaleX - this._bg2.width) / 2;
         this._bg2.y = -320;
         _buffer.addChild(this._bg2);
         this.hero = new this.ImgHero();
         this.hero.x = (stage.stageWidth / _buffer.scaleX - this.hero.width) / 2;
         this.hero.y = 104;
         _buffer.addChild(this.hero);
         this.heroHead = new this.ImgHeroHead();
         this.heroHead.x = (stage.stageWidth / _buffer.scaleX - 200) / 2;
         this.heroHead.y = 0;
         this.heroHead.scrollRect = new Rectangle(0,0,200,104);
         _buffer.addChild(this.heroHead);
         TweenLite.delayedCall(0.2,this.animateHero);
         this.loadingTummy = new this.ImgLoadingTummy();
         this.loadingTummy.rotation = 180;
         this.loadingTummy.x = 177 + this.loadingTummy.width;
         this.loadingTummy.y = 82 + this.loadingTummy.height;
         _buffer.addChild(this.loadingTummy);
         this.loadingTummyHeight = this.loadingTummy.height;
         this.loadingTummy.visible = false;
         this.loadingTummy.bitmapData.colorTransform(this.loadingTummy.getRect(this.loadingTummy),ColorUtil.colorTransform(ColorUtil.rgb(255,255,75),1,1));
         this.crowdLeft = new this.ImgCrowdLeft();
         this.crowdLeft.x = -200;
         this.crowdLeft.y = (stage.stageHeight / _buffer.scaleY - this.crowdLeft.height) / 2;
         _buffer.addChild(this.crowdLeft);
         this.crowdRight = new this.ImgCrowdRight();
         this.crowdRight.x = 200;
         this.crowdRight.y = (stage.stageHeight / _buffer.scaleY - this.crowdRight.height) / 2;
         _buffer.addChild(this.crowdRight);
         this.playButton = new this.ImgPlay();
         this.playButton.x = (stage.stageWidth / _buffer.scaleX - this.playButton.width) / 2;
         this.playButton.y = 245;
         _buffer.addChild(this.playButton);
         this.playButton.visible = false;
         this.moreGamesButton = new this.ImgMoreGames();
         this.moreGamesButton.x = (stage.stageWidth / _buffer.scaleX - this.moreGamesButton.width) / 2;
         this.moreGamesButton.y = 278;
         _buffer.addChild(this.moreGamesButton);
         this.moreGamesButton.visible = false;
         this.loading = new this.ImgLoading();
         this.loading.x = 248;
         this.loading.y = 269;
         _buffer.addChild(this.loading);
         this.loading.visible = true;
         TweenLite.to(this._bg,13,{
            "y":320,
            "ease":Linear.easeNone,
            "onComplete":this.loopBG
         });
         TweenLite.to(this._bg2,13,{
            "y":0,
            "ease":Linear.easeNone
         });
         stage.addEventListener(MouseEvent.MOUSE_DOWN,this.mouseClicked);
         stage.addEventListener(KeyboardEvent.KEY_DOWN,this.keyDown);
      }
      
      protected function animateHero() : void
      {
         if(this.doneLoading == false)
         {
            ++this.animOffset;
            if(this.animOffset > 2)
            {
               this.animOffset = 0;
            }
            this.heroHead.scrollRect = new Rectangle(200 * this.animOffset,0,200,104);
            TweenLite.delayedCall(0.13,this.animateHero);
         }
      }
      
      public function init(param1:Event = null) : void
      {
         GlobalVarContainer.vars.gameName = this.gameName;
         GlobalVarContainer.vars.flvPath = "http://i.cdn.turner.com/adultswim/games2/tools/swf/preroll-asg-syndicated-noplay-728x500.flv";
         GlobalVarContainer.vars.flvWidth = 800;
         GlobalVarContainer.vars.flvHeight = 549;
         trace(GlobalVarContainer.vars.flvPath.replace(this.re,"$0"),GlobalVarContainer.vars.flvPath.replace(this.re,"$1"),GlobalVarContainer.vars.flvPath.replace(this.re,"$2"),GlobalVarContainer.vars.flvPath.replace(this.re,"$3"));
         GlobalVarContainer.vars.stageWidth = this.oStage.stageWidth;
         GlobalVarContainer.vars.stageHeight = this.oStage.stageHeight;
         GlobalVarContainer.vars.mcPlay = this.asplay;
         this.Preroller = new com.adultswim.Preroll.Preroller();
      }
      
      protected function keyDown(param1:Event) : void
      {
         if(this.doneLoading == true && GlobalVarContainer.vars.prerollDone == true)
         {
            this.jumpToGame();
         }
      }
      
      override protected function onEnterFrame(param1:Event) : void
      {
         var _loc2_:int = 0;
         graphics.clear();
         if(framesLoaded == totalFrames && this.doneLoading == false)
         {
            this.playButton.visible = true;
            this.loading.visible = false;
            this.moreGamesButton.visible = true;
            this.moreGamesButton.y += 50;
            TweenLite.to(this.moreGamesButton,0.7,{"y":this.moreGamesButton.y - 50});
            this.doneLoading = true;
            TweenLite.to(this.crowdLeft,0.45,{"x":0});
            TweenLite.to(this.crowdRight,0.45,{"x":0});
            this.heroHead.scrollRect = new Rectangle(200 * 3,0,200,104);
         }
         else
         {
            this.loadingTummy.visible = true;
            this.loadingTummy.scrollRect = new Rectangle(0,0,this.loadingTummy.width,this.loadingTummyHeight * (root.loaderInfo.bytesLoaded / root.loaderInfo.bytesTotal));
         }
      }
      
      protected function mouseClicked(param1:Event) : void
      {
         if(this.doneLoading == true && GlobalVarContainer.vars.prerollDone == true)
         {
            if(stage.mouseY >= 2 * this.moreGamesButton.y)
            {
               navigateToURL(new URLRequest("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_splashscreen"),"_blank");
            }
            else
            {
               this.jumpToGame();
            }
         }
      }
      
      public function jumpToGame() : void
      {
         var _loc2_:Object = null;
         graphics.clear();
         removeEventListener(Event.ENTER_FRAME,this.onEnterFrame);
         stage.removeEventListener(MouseEvent.MOUSE_DOWN,this.mouseClicked);
         stage.removeEventListener(KeyboardEvent.KEY_DOWN,this.keyDown);
         nextFrame();
         var _loc1_:Class = Class(getDefinitionByName(className));
         if(_loc1_)
         {
            _loc2_ = new _loc1_();
            addChild(_loc2_ as DisplayObject);
         }
         removeChild(_buffer);
      }
      
      protected function loopBG() : void
      {
         this._bg2.y = -320;
         this._bg.y = 0;
         TweenLite.to(this._bg,13,{
            "y":320,
            "ease":Linear.easeNone,
            "onComplete":this.loopBG
         });
         TweenLite.to(this._bg2,13,{
            "y":0,
            "ease":Linear.easeNone
         });
      }
   }
}

