// Generated from decompiled/hot-throttle/scripts/WinCutscene3.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Quad, TweenLite, URLRequest, as3Bind, as3Global, getClassByName, navigateToURL } from "@cactusquid/flixel";
import { WinCutscene3_CutsceneMusic, WinCutscene3_ImgBG, WinCutscene3_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { GameData } from "./GameData.ts";
import { MenuState } from "./MenuState.ts";

export class WinCutscene3 extends FlxState {
  public static dialog: any = null;
  private streetBG: any = null;
  private state: any = 0;
  private ImgTalkers: any = WinCutscene3_ImgTalkers;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = WinCutscene3_CutsceneMusic;
  private rightHead: any = null;
  private scoreText: any = null;
  public submitScore: any = null;
  private leftHeead: any = null;
  private ImgBG: any = WinCutscene3_ImgBG;
  public menuSelection: any = 0;
  public bottomBar: any = null;
  private endingText: any = null;
  public topBar: any = null;
  public mainMenu: any = null;
  static override toString(): string { return "[class WinCutscene3]"; }
  constructor() {
    super();
  }
  public initDialog(): any {
    WinCutscene3.dialog = new (Array as any)();
    WinCutscene3.dialog.push("");
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if ((this.state == 2 || this.state > 3) && this.totalElapsed > 0.5) {
      if (Boolean(FlxG.keys.justPressed("X")) || Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
    }
    if (this.state == 4) {
      if (Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP"))) {
        --this.menuSelection;
        if (this.menuSelection < 0) {
          this.menuSelection = 0;
        } else {
          FlxG.play(Assets.SndMenuChange);
        }
      }
      if (Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN"))) {
        ++this.menuSelection;
        if (this.menuSelection > 1) {
          this.menuSelection = 1;
        } else {
          FlxG.play(Assets.SndMenuChange);
        }
      }
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new (MenuState as any)();
    }
    if (this.state > 0) {
      as3Global.leftHead.y = -320 + 6 * Math.sin(3 * this.totalElapsed);
      this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
      this.streetBG.y = -320 + 3 * Math.sin(1.4 * this.totalElapsed + 1.4);
    }
    this.mainMenu.color = this.submitScore.color = 4289374890;
    if (this.menuSelection == 0) {
      this.mainMenu.color = 4294967295;
    }
    if (this.menuSelection == 1) {
      this.submitScore.color = 4294967295;
    }
    super.update();
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.5);
    this.initDialog();
    this.streetBG = new ((getClassByName("FlxSprite") as any) as any)(0, 47, this.ImgBG);
    this.add(this.streetBG);
    as3Global.leftHead = new ((getClassByName("FlxSprite") as any) as any)();
    as3Global.leftHead.loadGraphic(this.ImgTalkers, false, false, 400);
    as3Global.leftHead.addAnimation("idle", [0, 1, 2], 14);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = 0;
    as3Global.leftHead.y = 50;
    this.add(as3Global.leftHead);
    TweenLite.to(this.streetBG, 5, { "y": -320, "delay": 1, "ease": Quad.easeInOut, "onComplete": as3Bind(this, "nextState") });
    TweenLite.to(as3Global.leftHead, 5, { "y": -320, "delay": 1, "ease": Quad.easeInOut });
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.x = 400;
    this.add(this.rightHead);
    this.endingText = new ((getClassByName("FlxText") as any) as any)(25, 55, 350).setFormat(null, 24, 16777215, "center", 0);
    this.endingText.shadow = 1;
    this.endingText.alpha = 0;
    this.endingText.text = "YOU ARE A REAL CAR.";
    this.scoreText = new ((getClassByName("FlxText") as any) as any)(50, this.endingText.y + 30, 300).setFormat(null, 16, 16777215, "center", 0);
    this.scoreText.shadow = 1;
    this.scoreText.alpha = 0;
    this.scoreText.setCommaFormattedNumbers(GameData.score);
    this.scoreText.text += " points";
    this.mainMenu = new ((getClassByName("FlxText") as any) as any)(310, 190 + 20, 200, "MORE GAMES");
    this.mainMenu.size = 8;
    this.mainMenu.alpha = 0;
    this.mainMenu.shadow = 1;
    this.mainMenu.alignment = "left";
    this.mainMenu.color = 4294967295;
    this.add(this.mainMenu);
    this.submitScore = new ((getClassByName("FlxText") as any) as any)(310, 190 + 32, 200, "MAIN MENU");
    this.submitScore.size = 8;
    this.submitScore.alpha = 0;
    this.submitScore.shadow = 1;
    this.submitScore.alignment = "left";
    this.submitScore.color = 4289374890;
    this.add(this.submitScore);
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 252);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 257, 396, "");
    this.add(this.scrollText);
    this.add(this.endingText);
    this.add(this.scoreText);
    if (GameData.playMusic) {
      if (GameData.loopedSound != null) {
        GameData.stopLoopedSound();
      }
      GameData.loopedSound = FlxG.play(this.CutsceneMusic, 1, true);
      GameData.loopedSound.survive = true;
    }
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(this.scoreText, 0.3, { "alpha": 1, "delay": 1.3, "onComplete": this.nextState() });
      TweenLite.to(this.endingText, 0.3, { "alpha": 1, "delay": 1 });
    }
    if (this.state == 3) {
      TweenLite.to(this.mainMenu, 0.05, { "alpha": 1, "onComplete": this.nextState() });
      TweenLite.to(this.submitScore, 0.05, { "alpha": 1 });
    }
    if (this.state >= 5) {
      if (GameData.loopedSound != null) {
        GameData.loopedSound.stop();
        GameData.loopedSound.survive = false;
      }
      if (this.menuSelection == 0) {
        navigateToURL(new (URLRequest as any)("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_endingscreen"), "_parent");
        FlxG.state = new (MenuState as any)();
      } else if (this.menuSelection == 1) {
        FlxG.state = new (MenuState as any)();
      }
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(WinCutscene3.dialog[this.state - 1]);
  }
}
