// Generated from decompiled/hot-throttle/scripts/MenuState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Quad, TweenLite, URLRequest, as3Bind, as3BindIfFn, as3Global, getClassByName, navigateToURL } from "@cactusquid/flixel";
import { MenuState_ImgAdultSwim, MenuState_ImgCactus, MenuState_ImgDoomlaser, MenuState_ImgFire, MenuState_ImgFlame, MenuState_ImgLeftHead, MenuState_ImgLogo, MenuState_ImgRightHead, MenuState_ImgSplash, MenuState_IntroMusic } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { MapSelect } from "./MapSelect.ts";

export class MenuState extends FlxState {
  private ImgFire: any = MenuState_ImgFire;
  public nextFlameEmit: any = 0;
  public doomlaserClicked: any = false;
  private leftHead: any = null;
  public menuState: any = -1;
  public introDone: any = false;
  private totalElapsed: any = 0;
  public cactua: any = null;
  private rightHead: any = null;
  public instructions: any = null;
  public screenOffset: any = 170;
  public flames: any = null;
  public logo: any = null;
  public enthusiasm: any = null;
  private ImgCactus: any = MenuState_ImgCactus;
  public burning: any = null;
  private IntroMusic: any = MenuState_IntroMusic;
  public cactusClicked: any = false;
  public fire: any = null;
  private ImgRightHead: any = MenuState_ImgRightHead;
  public doomlaser: any = null;
  public singleRace: any = null;
  private ImgLeftHead: any = MenuState_ImgLeftHead;
  public fireShadows: any = null;
  public littleFlames: any = null;
  private ImgFlame: any = MenuState_ImgFlame;
  public adultSwim: any = null;
  private ImgDoomlaser: any = MenuState_ImgDoomlaser;
  public tournament: any = null;
  private ImgSplash: any = MenuState_ImgSplash;
  private splashBG: any = null;
  private ImgLogo: any = MenuState_ImgLogo;
  public moreGames: any = null;
  public pressX: any = null;
  private ImgAdultSwim: any = MenuState_ImgAdultSwim;
  static override toString(): string { return "[class MenuState]"; }
  constructor() {
    super();
  }
  private onFade(): any {
  }
  public startNormalState(): any {
    this.menuState = 0;
    TweenLite.to(this.fireShadows[0], 0.48, { "y": 191 - 2 });
    TweenLite.to(this.fireShadows[1], 0.48, { "y": 191 - 2 });
    TweenLite.to(this.fireShadows[2], 0.48, { "y": 190 - 2 });
    TweenLite.to(this.fireShadows[3], 0.48, { "y": 192 - 2 });
    TweenLite.to(this.fire, 0.48, { "y": 191 - 2 });
    TweenLite.to(this.logo, 0.45, { "y": 300 - 180 - 2 });
    TweenLite.to(this.burning, 0.45, { "y": 225 - 2 });
    TweenLite.to(this.enthusiasm, 0.45, { "y": 257 - 2 });
    TweenLite.to(this.pressX, 0.45, { "y": 287 - 1 });
    TweenLite.to(this.leftHead, 0.3, { "x": 0 });
    TweenLite.to(this.rightHead, 0.3, { "x": 0 });
    FlxG.flash.start(4294967295, 0.24);
  }
  public startIntro(): any {
    this.adultSwim.play("intro");
  }
  public override update(): any {
    var _loc1_: any = 0;
    this.totalElapsed += FlxG.elapsed;
    this.nextFlameEmit -= FlxG.elapsed;
    if (this.menuState == -1) {
      this.screenOffset -= 8 * FlxG.elapsed;
      if (Boolean(FlxG.mouse.justPressed()) && as3BindIfFn(FlxG, "pause") == false) {
        if (as3Global.cactus.alpha > 0 && this.cactusClicked == false) {
          FlxU.openURL("http://cactusquid.com");
          this.cactusClicked = true;
        }
        if (this.doomlaser.alpha > 0 && this.doomlaserClicked == false) {
          FlxU.openURL("http://doomlaser.com");
          this.doomlaserClicked = true;
        }
      }
      if (this.adultSwim.finished == true && this.adultSwim.alpha > 0) {
        this.adultSwim.alpha = 0;
        as3Global.cactus.alpha = 1;
        as3Global.cactus.play("intro");
      }
      if (as3Global.cactus.finished == true && as3Global.cactus.alpha > 0 && this.adultSwim.alpha == 0) {
        as3Global.cactus.alpha = 0;
        this.doomlaser.alpha = 1;
        this.doomlaser.play("intro");
      }
      if (this.doomlaser.finished == true && this.doomlaser.alpha > 0 && as3Global.cactus.alpha == 0 && this.adultSwim.alpha == 0) {
        this.doomlaser.alpha = 0;
        this.menuState = -2;
        TweenLite.to(this, 0.6, { "screenOffset": 0, "ease": Quad.easeIn, "onComplete": as3Bind(this, "startNormalState") });
      }
      if (Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X"))) {
        as3Global.cactus.alpha = this.doomlaser.alpha = this.adultSwim.alpha = this.screenOffset = 0;
        this.startNormalState();
      }
    } else if (Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X"))) {
      if (this.menuState == 0) {
        ++this.menuState;
        this.pressX.alpha = 0;
        TweenLite.to(this.fireShadows[0], 0.35, { "y": 191 - 25 - 2 - 5 });
        TweenLite.to(this.fireShadows[1], 0.35, { "y": 191 - 25 - 2 - 5 });
        TweenLite.to(this.fireShadows[2], 0.35, { "y": 190 - 25 - 2 - 5 });
        TweenLite.to(this.fireShadows[3], 0.35, { "y": 192 - 25 - 2 - 5 });
        TweenLite.to(this.fire, 0.35, { "y": 191 - 25 - 2 - 5 });
        TweenLite.to(this.logo, 0.35, { "y": 300 - 180 - 25 - 2 - 5 });
        TweenLite.to(this.burning, 0.35, { "y": 225 - 25 - 2 - 5 });
        TweenLite.to(this.enthusiasm, 0.35, { "y": 257 - 25 - 2 - 5 });
        TweenLite.to(this.leftHead, 0.2, { "x": this.leftHead.x - 60 });
        TweenLite.to(this.rightHead, 0.2, { "x": this.leftHead.x + 60 });
        TweenLite.to(this.tournament, 0.35, { "x": this.tournament.x - 2, "y": 259 });
        TweenLite.to(this.singleRace, 0.35, { "x": this.singleRace.x - 2, "y": 259 + 12 });
        TweenLite.to(this.moreGames, 0.35, { "x": this.moreGames.x - 2, "y": 259 + 24 });
        TweenLite.to(this.instructions, 0.3, { "alpha": 1 });
        FlxG.play(Assets.SndLevelUp2);
      } else {
        if (this.menuState == 1) {
          GameData.gotoNextLevel();
          return;
        }
        if (this.menuState == 2) {
          FlxG.state = new (MapSelect as any)();
          return;
        }
        if (this.menuState == 3) {
          navigateToURL(new (URLRequest as any)("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_mainmenu"), "_parent");
          return;
        }
      }
    } else if (Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN"))) {
      if (this.menuState == 2) {
        this.menuState = 3;
        FlxG.play(Assets.SndMenuChange, 1, false, 88);
      }
      if (this.menuState == 1) {
        this.menuState = 2;
        FlxG.play(Assets.SndMenuChange, 1, false, 88);
      }
    } else if (Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP"))) {
      if (this.menuState == 2) {
        this.menuState = 1;
        FlxG.play(Assets.SndMenuChange, 1, false, 88);
      }
      if (this.menuState == 3) {
        this.menuState = 2;
        FlxG.play(Assets.SndMenuChange, 1, false, 88);
      }
    } else if (FlxG.keys.justPressed("ESCAPE")) {
      FlxG.state = new (MenuState as any)();
      return;
    }
    if (this.menuState == 0) {
      this.pressX.alpha = Math.floor(0.51 + Math.sin(8 * this.totalElapsed));
    }
    if (this.menuState == 1) {
      this.tournament.color = 4294967295;
      this.singleRace.color = 4289374890;
      this.moreGames.color = 4290467157;
    }
    if (this.menuState == 2) {
      this.tournament.color = 4289374890;
      this.singleRace.color = 4294967295;
      this.moreGames.color = 4290467157;
    }
    if (this.menuState == 3) {
      this.tournament.color = 4289374890;
      this.singleRace.color = 4289374890;
      this.moreGames.color = 4294945125;
    }
    this.nextFlameEmit -= FlxG.elapsed;
    if (this.nextFlameEmit <= 0) {
      this.nextFlameEmit = Number(0.1 + FlxU.random() * 0.4);
      _loc1_ = 0;
      while (_loc1_ < 14) {
        if (this.flames.members[_loc1_].exists == false) {
          this.flames.members[_loc1_].redo(200 - 16 * Math.sin(FlxU.random() * 6.28), this.fire.y + 12);
          _loc1_ = 50;
        }
        _loc1_++;
      }
    }
    if (GameData.skipCutscenes == true) {
      if (FlxG.keys.justPressed("TWO")) {
        GameData.currentLevel = 2;
        GameData.gotoNextLevel();
      }
      if (FlxG.keys.justPressed("THREE")) {
        GameData.currentLevel = 3;
        GameData.gotoNextLevel();
      }
      if (FlxG.keys.justPressed("FOUR")) {
        GameData.currentLevel = 4;
        GameData.gotoNextLevel();
      }
      if (FlxG.keys.justPressed("FIVE")) {
        GameData.currentLevel = 5;
        GameData.gotoNextLevel();
      }
    }
    this.leftHead.y = this.screenOffset + 11 + Math.sin(8 * this.totalElapsed) * 10;
    this.rightHead.y = this.screenOffset + 11 - Math.sin(8 * this.totalElapsed) * 10;
    this.splashBG.y = this.screenOffset - 20;
    this.fire.color = ColorUtil.rgb(255, FlxU.randomInt(220), 0);
    super.update();
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxState.bgColor = 4292082108;
    GameData.reset();
    if (GameData.playMusic && GameData.loopedSound != null) {
      GameData.loopedSound.stop();
      GameData.loopedSound.survive = false;
    }
    this.leftHead = new ((getClassByName("FlxSprite") as any) as any)(-180, 50, this.ImgLeftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)(180, 50, this.ImgRightHead);
    this.splashBG = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgSplash);
    this.add(this.splashBG);
    _loc1_ = 0;
    while (_loc1_ < 14) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 0));
      _loc1_++;
    }
    this.add(this.leftHead);
    this.add(this.rightHead);
    _loc1_ = 0;
    while (_loc1_ < 12) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 0));
      _loc1_++;
    }
    this.burning = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 226 + 150, 200, "HOT");
    this.burning.size = 24;
    this.burning.shadow = 1;
    this.burning.alignment = "center";
    this.burning.color = 16777215;
    this.enthusiasm = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 257 + 150, 200, "THROTTLE");
    this.enthusiasm.font = "Chicago_18pt_st";
    this.enthusiasm.size = 36;
    this.enthusiasm.shadow = 1;
    this.enthusiasm.alignment = "center";
    this.enthusiasm.color = 16777215;
    this.fireShadows = new (Array as any)();
    _loc1_ = 0;
    while (_loc1_ < 5) {
      this.fire = new ((getClassByName("FlxSprite") as any) as any)();
      this.fire.loadGraphic(this.ImgFire, true, false, 131, 96);
      this.fire.addAnimation("burn", [0, 1, 2, 3], 12);
      this.fire.play("burn");
      this.fire.color = 4278190080;
      this.fire.y = 300 + 71;
      this.fire.x = 200 - this.fire.width / 2;
      if (_loc1_ == 0) {
        --this.fire.x;
        this.fire.y;
      }
      if (_loc1_ == 1) {
        ++this.fire.x;
        this.fire.y;
      }
      if (_loc1_ == 2) {
        this.fire.x;
        --this.fire.y;
      }
      if (_loc1_ == 3) {
        this.fire.x;
        ++this.fire.y;
      }
      if (_loc1_ < 4) {
        this.fireShadows.push(this.fire);
        this.add(this.fire);
      }
      _loc1_++;
    }
    this.littleFlames = new ((getClassByName("FlxGroup") as any) as any)();
    this.flames = new ((getClassByName("FlxGroup") as any) as any)();
    _loc1_ = 0;
    while (_loc1_ < 12) {
      this.flames.add(new ((getClassByName("Flame") as any) as any)(200 - 20 * Math.sin(FlxU.random() * 6.28), this.fire.y + 12, this.littleFlames, this.fire));
      _loc1_++;
    }
    this.add(this.littleFlames);
    this.add(this.flames);
    this.add(this.fire);
    this.logo = new ((getClassByName("FlxSprite") as any) as any)();
    this.logo.loadGraphic(this.ImgLogo, true, false, 180);
    this.logo.x = 200 - this.logo.width / 2;
    this.logo.y = 300;
    this.add(this.logo);
    this.pressX = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 257 + 150 + 300, 200, "P R E S S    X");
    this.pressX.size = 8;
    this.pressX.alignment = "center";
    this.pressX.color = 4278190080;
    this.pressX.alpha = 0;
    this.add(this.pressX);
    this.tournament = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 257 + 150 + 32, 200, "T O U R N A M E N T");
    this.tournament.size = 8;
    this.tournament.shadow = 1;
    this.tournament.alignment = "center";
    this.tournament.color = 4294967295;
    this.add(this.tournament);
    this.singleRace = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 257 + 150 + 32, 200, "S I N G L E    R A C E");
    this.singleRace.size = 8;
    this.singleRace.shadow = 1;
    this.singleRace.alignment = "center";
    this.singleRace.color = 4294967295;
    this.add(this.singleRace);
    this.moreGames = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2 - 100, 257 + 150 + 32, 200, "M O R E    G A M E S");
    this.moreGames.size = 8;
    this.moreGames.shadow = 1;
    this.moreGames.alignment = "center";
    this.moreGames.color = 4294967295;
    this.add(this.moreGames);
    this.instructions = new ((getClassByName("FlxText") as any) as any)(0, -1, 400, "M - MUTE                                                           P - PAUSE");
    this.instructions.size = 8;
    this.instructions.color = 4283848278;
    this.instructions.alignment = "center";
    this.instructions.alpha = 0;
    this.add(this.instructions);
    if (GameData.fromPreloader == true) {
      this.adultSwim = new ((getClassByName("FlxSprite") as any) as any)();
      this.adultSwim.loadGraphic(this.ImgAdultSwim, true, false, 112, 40);
      this.adultSwim.addAnimation("intro", [1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 10, 11], 12, false);
      this.adultSwim.addAnimation("static", [6], true);
      this.adultSwim.x = 200 - this.adultSwim.width / 2;
      this.adultSwim.y = 55;
      this.add(this.adultSwim);
      as3Global.cactus = new ((getClassByName("FlxSprite") as any) as any)();
      as3Global.cactus.loadGraphic(this.ImgCactus, true, false, 96, 32);
      as3Global.cactus.addAnimation("intro", [0, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 10, 11], 12, true);
      as3Global.cactus.addAnimation("static", [6], true);
      as3Global.cactus.x = 200 - as3Global.cactus.width / 2;
      as3Global.cactus.y = 55;
      as3Global.cactus.alpha = 0;
      this.add(as3Global.cactus);
      this.doomlaser = new ((getClassByName("FlxSprite") as any) as any)();
      this.doomlaser.loadGraphic(this.ImgDoomlaser, true, false, 96, 32);
      this.doomlaser.addAnimation("intro", [0, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 10, 11], 12, true);
      this.doomlaser.addAnimation("static", [6], true);
      this.doomlaser.x = 200 - this.doomlaser.width / 2;
      this.doomlaser.y = 55;
      this.doomlaser.alpha = 0;
      this.add(this.doomlaser);
      FlxG.flash.start(4278190080, 0.15, as3Bind(this, "startIntro"));
    } else {
      this.menuState = 0;
      this.leftHead.x = this.rightHead.x = 0;
      this.screenOffset = 0;
      this.startNormalState();
    }
    if (GameData.playMusic) {
      GameData.loopedSound = FlxG.play(this.IntroMusic, 1, true, 25);
      GameData.loopedSound.survive = true;
    }
    GameData.fromPreloader = false;
  }
}
