// Generated from decompiled/hot-throttle/scripts/LoseCutscene2.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, TweenLite, URLRequest, as3Bind, as3Global, getClassByName, navigateToURL } from "@cactusquid/flixel";
import { LoseCutscene2_ImgBG, LoseCutscene2_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { GameData } from "./GameData.ts";

export class LoseCutscene2 extends FlxState {
  public static dialog: any = null;
  public finalScore: any = null;
  private streetBG: any = null;
  private state: any = 0;
  public miniMenu: any = 0;
  private ImgTalkers: any = LoseCutscene2_ImgTalkers;
  private totalElapsed: any = 0;
  public submitScore: any = null;
  private rightHead: any = null;
  private scrollText: any = null;
  private leftHeead: any = null;
  public scoreText: any = null;
  private ImgBG: any = LoseCutscene2_ImgBG;
  public menuSelection: any = 0;
  public bottomBar: any = null;
  public retryTournament: any = null;
  public topBar: any = null;
  public mainMenu: any = null;
  static override toString(): string { return "[class LoseCutscene2]"; }
  constructor() {
    super();
  }
  private onFade(): any {
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (this.state <= 1) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        if (this.state == 1) {
          this.nextState();
        } else {
          TweenLite.killTweensOf(this.scoreText, true);
          TweenLite.killTweensOf(this.finalScore, true);
          this.nextState();
        }
      }
    } else if (this.state >= 2) {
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
        if (this.menuSelection > 2) {
          this.menuSelection = 2;
        } else {
          FlxG.play(Assets.SndMenuChange);
        }
      }
      if (Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X"))) {
        this.leaveScene();
      }
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    as3Global.leftHead.y = 10 + 6 * Math.sin(2 * this.totalElapsed);
    this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
    this.streetBG.y = 0 + 3 * Math.sin(1.1 * this.totalElapsed + 1.4);
    this.mainMenu.color = this.submitScore.color = this.retryTournament.color = 4289374890;
    if (this.menuSelection == 0) {
      this.mainMenu.color = 4294967295;
    }
    if (this.menuSelection == 1) {
      this.submitScore.color = 4294967295;
    }
    if (this.menuSelection == 2) {
      this.retryTournament.color = 4294967295;
    }
    super.update();
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.24);
    this.initDialog();
    this.streetBG = new ((getClassByName("FlxSprite") as any) as any)(0, 40, this.ImgBG);
    this.add(this.streetBG);
    as3Global.leftHead = new ((getClassByName("FlxSprite") as any) as any)();
    as3Global.leftHead.loadGraphic(this.ImgTalkers, false, false, 400);
    as3Global.leftHead.addAnimation("idle", [2, 3], 3);
    as3Global.leftHead.addAnimation("angry", [4]);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = 0;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [0, 1], 5);
    this.rightHead.x = 400;
    this.rightHead.play("idle");
    this.add(this.rightHead);
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, -38);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.topBar.color = 0;
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 290);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.bottomBar.color = 0;
    this.add(this.bottomBar);
    this.finalScore = new ((getClassByName("FlxText") as any) as any)(12, 25, 200, "YOU LOST");
    this.finalScore.size = 16;
    this.finalScore.shadow = 1;
    this.finalScore.alignment = "left";
    this.finalScore.color = 4290445277;
    this.finalScore.alpha = 0;
    this.add(this.finalScore);
    this.scoreText = new ((getClassByName("FlxText") as any) as any)(this.finalScore.x, this.finalScore.y + 22, 200, "poo");
    this.scoreText.size = 8;
    this.scoreText.setCommaFormattedNumbers(GameData.score);
    this.scoreText.text += " pts";
    this.scoreText.shadow = 1;
    this.scoreText.alignment = "left";
    this.scoreText.color = 4294967295;
    this.scoreText.alpha = 0;
    this.add(this.scoreText);
    TweenLite.to(this.finalScore, 0.2, { "alpha": 1, "delay": 0.9 });
    TweenLite.to(this.scoreText, 0.2, { "alpha": 1, "delay": 0.9, "onComplete": as3Bind(this, "nextState") });
    this.mainMenu = new ((getClassByName("FlxText") as any) as any)(310, 225 + 20, 200, "MAIN MENU");
    this.mainMenu.size = 8;
    this.mainMenu.shadow = 1;
    this.mainMenu.alignment = "left";
    this.mainMenu.color = 4294967295;
    this.mainMenu.alpha = 0;
    this.add(this.mainMenu);
    this.submitScore = new ((getClassByName("FlxText") as any) as any)(310, 225 + 32, 200, "MORE GAMES");
    this.submitScore.size = 8;
    this.submitScore.shadow = 1;
    this.submitScore.alignment = "left";
    this.submitScore.color = 4289374890;
    this.submitScore.alpha = 0;
    this.add(this.submitScore);
    this.retryTournament = new ((getClassByName("FlxText") as any) as any)(310, 225 + 44, 200, "RETRY");
    this.retryTournament.size = 8;
    this.retryTournament.shadow = 1;
    this.retryTournament.alignment = "left";
    this.retryTournament.color = 4289374890;
    this.retryTournament.alpha = 0;
    this.add(this.retryTournament);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 252, 396, "");
    this.add(this.scrollText);
  }
  public leaveScene(): any {
    if (GameData.loopedSound != null) {
      GameData.loopedSound.stop();
      GameData.loopedSound.survive = false;
    }
    if (this.menuSelection == 0) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    } else if (this.menuSelection == 1) {
      navigateToURL(new (URLRequest as any)("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_endingscreen"), "_parent");
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    } else if (this.menuSelection == 2) {
      GameData.reset();
      GameData.gotoNextLevel();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(LoseCutscene2.dialog[this.state - 1]);
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 2) {
      this.mainMenu.alpha = this.submitScore.alpha = this.retryTournament.alpha = 1;
      FlxG.play(Assets.SndBeerExplode);
    }
  }
  public initDialog(): any {
    LoseCutscene2.dialog = new (Array as any)();
    LoseCutscene2.dialog.push("");
  }
}
