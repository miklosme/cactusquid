// Generated from decompiled/hot-throttle/scripts/WinCutscene1.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { WinCutscene1_CutsceneMusic, WinCutscene1_ImgBG, WinCutscene1_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { GameData } from "./GameData.ts";
import { MenuState } from "./MenuState.ts";

export class WinCutscene1 extends FlxState {
  public static dialog: any = null;
  public static continueDialog: any = null;
  private streetBG: any = null;
  private state: any = 0;
  private ImgTalkers: any = WinCutscene1_ImgTalkers;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = WinCutscene1_CutsceneMusic;
  private rightHead: any = null;
  private leftHeead: any = null;
  private ImgBG: any = WinCutscene1_ImgBG;
  public bottomBar: any = null;
  public topBar: any = null;
  static override toString(): string { return "[class WinCutscene1]"; }
  constructor() {
    super();
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    WinCutscene1.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      WinCutscene1.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new (MenuState as any)();
    }
    as3Global.leftHead.y = 28 + 5 * Math.sin(4.5 * this.totalElapsed);
    this.rightHead.y = 10 + 6 * Math.sin(7 * this.totalElapsed);
    if (this.state > 0) {
      this.streetBG.y = -5 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
    }
    super.update();
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 2 || this.state == 6 || this.state == 9) {
      if (this.state == 6) {
        this.rightHead.play("idle");
      }
      TweenLite.to(as3Global.leftHead, 0.48, { "x": -400, "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 4 || this.state == 8) {
      if (this.state == 8) {
        as3Global.leftHead.play("cry");
      }
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 400, "ease": Linear.easeInOut });
    }
    if (this.state == 3 || this.state == 5 || this.state == 7 || this.state == 10) {
      if (this.state == 3) {
        this.rightHead.play("cash");
      }
      this.nextDialog();
    }
    if (this.state == 11) {
      FlxG.state = new ((getClassByName("WinCutscene2") as any) as any)();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(WinCutscene1.dialog[this.state - 1]);
  }
  public initDialog(): any {
    WinCutscene1.dialog = new (Array as any)();
    WinCutscene1.dialog.push("\"HONEY! YOU\'RE BACK!\nWHERE HAVE YOU BEEN?\"");
    WinCutscene1.dialog.push("\"I\'VE BEEN FULFILLING MY DESTINY!\nMY DREAMS HAVE FINALLY COME TRUE!\"");
    WinCutscene1.dialog.push("\"LOOK AT ALL THIS MONEY, BABE!\nI\'M RICHER THAN RICH!\"");
    WinCutscene1.dialog.push("\"THAT\'S WONDERFUL, HONEY! NOW WE\nWON\'T HAVE TO SELL THE HOUSE!\"");
    WinCutscene1.dialog.push("\"AND MAYBE WE CAN LET THE\nCHILDREN GO TO COLLEGE EVEN!\"");
    WinCutscene1.dialog.push("\"NO, WE\'LL SELL THE HOUSE ALRIGHT!\nI NEED SOME EXTRA CASH...\"");
    WinCutscene1.dialog.push("\"...FOR MY TRANSFORMATION!\"");
    WinCutscene1.dialog.push("\"BUT THE CHILDREN...\"");
    WinCutscene1.dialog.push("\"YOU CAN HAVE THEM!\nNEVER WANTED THEM ANYWAY!\"");
    WinCutscene1.dialog.push("\"THIS CAR AIN\'T SAFE FOR KIDS\nNO MORE, THAT\'S FOR SURE!\"");
  }
  private onFade(): any {
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.24);
    this.initDialog();
    this.streetBG = new ((getClassByName("FlxSprite") as any) as any)(0, 40, this.ImgBG);
    this.add(this.streetBG);
    as3Global.leftHead = new ((getClassByName("FlxSprite") as any) as any)();
    as3Global.leftHead.loadGraphic(this.ImgTalkers, false, false, 400);
    as3Global.leftHead.addAnimation("idle", [0, 1], 4);
    as3Global.leftHead.addAnimation("cry", [2, 3], 4);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [4, 5], 5);
    this.rightHead.addAnimation("cash", [6, 7], 5.5);
    this.rightHead.x = 400;
    this.rightHead.play("idle");
    this.add(this.rightHead);
    TweenLite.to(this.streetBG, 0.6, { "y": -5, "delay": 0.4, "ease": Linear.easeOut, "onComplete": as3Bind(this, "nextState") });
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 252);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 257, 396, "");
    this.add(this.scrollText);
    WinCutscene1.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    WinCutscene1.continueDialog.alpha = 0;
    this.add(WinCutscene1.continueDialog);
    if (GameData.playMusic) {
      GameData.stopLoopedSound();
      GameData.loopedSound = FlxG.play(this.CutsceneMusic, 1, true);
      GameData.loopedSound.survive = true;
    }
  }
}
