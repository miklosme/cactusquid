// Generated from decompiled/hot-throttle/scripts/Preloader.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { DisplayObject, Event, GlobalVarContainer, KeyboardEvent, Linear, MouseEvent, Preroller, Rectangle, TweenLite, URLRequest, _mcPlay, as3As, as3Bind, as3Trace, as3Uint, getDefinitionByName, navigateToURL } from "@cactusquid/flixel";
import { Preloader_ImgBG, Preloader_ImgCrowdLeft, Preloader_ImgCrowdRight, Preloader_ImgHero, Preloader_ImgHeroHead, Preloader_ImgLoading, Preloader_ImgLoadingTummy, Preloader_ImgMoreGames, Preloader_ImgPlay } from "./embeds.ts";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxFactory } from "./org/flixel/data/FlxFactory.ts";

export class Preloader extends FlxFactory {
  static readonly SWF_META = {"width":800,"height":600,"backgroundColor":16777215,"frameRate":30};
  private heroHead: any = null;
  private animOffset: any = 0;
  private playButton: any = null;
  private ImgMoreGames: any = Preloader_ImgMoreGames;
  private ImgLoading: any = Preloader_ImgLoading;
  private gameName: any = "hotthrottle";
  private ImgLoadingTummy: any = Preloader_ImgLoadingTummy;
  private loadingTummyHeight: any = 0;
  private ImgBG: any = Preloader_ImgBG;
  private Preroller: any = null;
  private re: any = new (RegExp as any)("http://i.cdn.turner.com/adultswim/games2/tools/swf/preroll-asg-syndicated(-\\w+)?-(\\d+)x(\\d+).flv", "i");
  private loading: any = null;
  private ImgHero: any = Preloader_ImgHero;
  private moreGamesButton: any = null;
  private ImgHeroHead: any = Preloader_ImgHeroHead;
  private _bg2: any = null;
  private oStage: any = null;
  private crowdLeft: any = null;
  private doneLoading: any = false;
  private loadingTummy: any = null;
  private _bg: any = null;
  private asplay: any = new (_mcPlay as any)();
  private crowdRight: any = null;
  private oRoot: any = null;
  private ImgCrowdRight: any = Preloader_ImgCrowdRight;
  private ImgPlay: any = Preloader_ImgPlay;
  private ImgCrowdLeft: any = Preloader_ImgCrowdLeft;
  private hero: any = null;
  static override toString(): string { return "[class Preloader]"; }
  constructor() {
    GlobalVarContainer.vars.prerollDone = new (Boolean as any)();
    GlobalVarContainer.vars.prerollDone = false;
    super();
    switch (this.stage) {
      case null:
        this.oStage = GlobalVarContainer.vars.stage;
        as3Trace("@@@@stage is null. Now set to object: ", this.oStage);
        break;
      default:
        this.oStage = this.stage;
        GlobalVarContainer.vars.stage = this.oStage;
        as3Trace("@@@@stage is available!");
    }
    switch (this.root) {
      case null:
        this.oRoot = GlobalVarContainer.vars.root;
        as3Trace("####root is null. Now set to object: ", this.oRoot);
        break;
      default:
        this.oRoot = this.root;
        GlobalVarContainer.vars.root = this.oRoot;
        as3Trace("####root is available!");
    }
    as3Trace("MAIN0");
    if (this.oStage) {
      this.init();
    } else {
      this.addEventListener(Event.ADDED_TO_STAGE, as3Bind(this, "init"));
    }
    this.className = "BurningEnthusiasm";
    this._bg = new (this.ImgBG as any)();
    this._bg.x = (this.stage.stageWidth / this._buffer.scaleX - this._bg.width) / 2;
    this._bg.y = 0;
    this._buffer.addChild(this._bg);
    this._bg2 = new (this.ImgBG as any)();
    this._bg2.x = (this.stage.stageWidth / this._buffer.scaleX - this._bg2.width) / 2;
    this._bg2.y = -320;
    this._buffer.addChild(this._bg2);
    this.hero = new (this.ImgHero as any)();
    this.hero.x = (this.stage.stageWidth / this._buffer.scaleX - this.hero.width) / 2;
    this.hero.y = 104;
    this._buffer.addChild(this.hero);
    this.heroHead = new (this.ImgHeroHead as any)();
    this.heroHead.x = (this.stage.stageWidth / this._buffer.scaleX - 200) / 2;
    this.heroHead.y = 0;
    this.heroHead.scrollRect = new (Rectangle as any)(0, 0, 200, 104);
    this._buffer.addChild(this.heroHead);
    TweenLite.delayedCall(0.2, as3Bind(this, "animateHero"));
    this.loadingTummy = new (this.ImgLoadingTummy as any)();
    this.loadingTummy.rotation = 180;
    this.loadingTummy.x = 177 + this.loadingTummy.width;
    this.loadingTummy.y = 82 + this.loadingTummy.height;
    this._buffer.addChild(this.loadingTummy);
    this.loadingTummyHeight = as3Uint(this.loadingTummy.height);
    this.loadingTummy.visible = false;
    this.loadingTummy.bitmapData.colorTransform(this.loadingTummy.getRect(this.loadingTummy), ColorUtil.colorTransform(ColorUtil.rgb(255, 255, 75), 1, 1));
    this.crowdLeft = new (this.ImgCrowdLeft as any)();
    this.crowdLeft.x = -200;
    this.crowdLeft.y = (this.stage.stageHeight / this._buffer.scaleY - this.crowdLeft.height) / 2;
    this._buffer.addChild(this.crowdLeft);
    this.crowdRight = new (this.ImgCrowdRight as any)();
    this.crowdRight.x = 200;
    this.crowdRight.y = (this.stage.stageHeight / this._buffer.scaleY - this.crowdRight.height) / 2;
    this._buffer.addChild(this.crowdRight);
    this.playButton = new (this.ImgPlay as any)();
    this.playButton.x = (this.stage.stageWidth / this._buffer.scaleX - this.playButton.width) / 2;
    this.playButton.y = 245;
    this._buffer.addChild(this.playButton);
    this.playButton.visible = false;
    this.moreGamesButton = new (this.ImgMoreGames as any)();
    this.moreGamesButton.x = (this.stage.stageWidth / this._buffer.scaleX - this.moreGamesButton.width) / 2;
    this.moreGamesButton.y = 278;
    this._buffer.addChild(this.moreGamesButton);
    this.moreGamesButton.visible = false;
    this.loading = new (this.ImgLoading as any)();
    this.loading.x = 248;
    this.loading.y = 269;
    this._buffer.addChild(this.loading);
    this.loading.visible = true;
    TweenLite.to(this._bg, 13, { "y": 320, "ease": Linear.easeNone, "onComplete": as3Bind(this, "loopBG") });
    TweenLite.to(this._bg2, 13, { "y": 0, "ease": Linear.easeNone });
    this.stage.addEventListener(MouseEvent.MOUSE_DOWN, as3Bind(this, "mouseClicked"));
    this.stage.addEventListener(KeyboardEvent.KEY_DOWN, as3Bind(this, "keyDown"));
  }
  protected animateHero(): any {
    if (this.doneLoading == false) {
      ++this.animOffset;
      if (this.animOffset > 2) {
        this.animOffset = 0;
      }
      this.heroHead.scrollRect = new (Rectangle as any)(200 * this.animOffset, 0, 200, 104);
      TweenLite.delayedCall(0.13, as3Bind(this, "animateHero"));
    }
  }
  public init(param1: any = null): any {
    GlobalVarContainer.vars.gameName = this.gameName;
    GlobalVarContainer.vars.flvPath = "http://i.cdn.turner.com/adultswim/games2/tools/swf/preroll-asg-syndicated-noplay-728x500.flv";
    GlobalVarContainer.vars.flvWidth = 800;
    GlobalVarContainer.vars.flvHeight = 549;
    as3Trace(GlobalVarContainer.vars.flvPath.replace(this.re, "$0"), GlobalVarContainer.vars.flvPath.replace(this.re, "$1"), GlobalVarContainer.vars.flvPath.replace(this.re, "$2"), GlobalVarContainer.vars.flvPath.replace(this.re, "$3"));
    GlobalVarContainer.vars.stageWidth = this.oStage.stageWidth;
    GlobalVarContainer.vars.stageHeight = this.oStage.stageHeight;
    GlobalVarContainer.vars.mcPlay = this.asplay;
    this.Preroller = new (Preroller as any)();
  }
  protected keyDown(param1: any): any {
    if (this.doneLoading == true && GlobalVarContainer.vars.prerollDone == true) {
      this.jumpToGame();
    }
  }
  protected override onEnterFrame(param1: any): any {
    var _loc2_: any = 0;
    this.graphics.clear();
    if (this.framesLoaded == this.totalFrames && this.doneLoading == false) {
      this.playButton.visible = true;
      this.loading.visible = false;
      this.moreGamesButton.visible = true;
      this.moreGamesButton.y += 50;
      TweenLite.to(this.moreGamesButton, 0.7, { "y": this.moreGamesButton.y - 50 });
      this.doneLoading = true;
      TweenLite.to(this.crowdLeft, 0.45, { "x": 0 });
      TweenLite.to(this.crowdRight, 0.45, { "x": 0 });
      this.heroHead.scrollRect = new (Rectangle as any)(200 * 3, 0, 200, 104);
    } else {
      this.loadingTummy.visible = true;
      this.loadingTummy.scrollRect = new (Rectangle as any)(0, 0, this.loadingTummy.width, this.loadingTummyHeight * (this.root.loaderInfo.bytesLoaded / this.root.loaderInfo.bytesTotal));
    }
  }
  protected mouseClicked(param1: any): any {
    if (this.doneLoading == true && GlobalVarContainer.vars.prerollDone == true) {
      if (this.stage.mouseY >= 2 * this.moreGamesButton.y) {
        navigateToURL(new (URLRequest as any)("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_splashscreen"), "_blank");
      } else {
        this.jumpToGame();
      }
    }
  }
  public jumpToGame(): any {
    var _loc2_: any = null;
    this.graphics.clear();
    this.removeEventListener(Event.ENTER_FRAME, as3Bind(this, "onEnterFrame"));
    this.stage.removeEventListener(MouseEvent.MOUSE_DOWN, as3Bind(this, "mouseClicked"));
    this.stage.removeEventListener(KeyboardEvent.KEY_DOWN, as3Bind(this, "keyDown"));
    this.nextFrame();
    var _loc1_: any = (getDefinitionByName(this.className) as any);
    if (_loc1_) {
      _loc2_ = new (_loc1_ as any)();
      this.addChild(as3As(_loc2_, DisplayObject));
    }
    this.removeChild(this._buffer);
  }
  protected loopBG(): any {
    this._bg2.y = -320;
    this._bg.y = 0;
    TweenLite.to(this._bg, 13, { "y": 320, "ease": Linear.easeNone, "onComplete": as3Bind(this, "loopBG") });
    TweenLite.to(this._bg2, 13, { "y": 0, "ease": Linear.easeNone });
  }
}
