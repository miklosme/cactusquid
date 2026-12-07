// Generated from decompiled/hot-throttle/scripts/LoseCutscene.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { LoseCutscene_CutsceneMusic, LoseCutscene_ImgBG, LoseCutscene_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { GameData } from "./GameData.ts";

export class LoseCutscene extends FlxState {
  public static dialog: any = null;
  public static continueDialog: any = null;
  private streetBG: any = null;
  private state: any = 0;
  private ImgTalkers: any = LoseCutscene_ImgTalkers;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = LoseCutscene_CutsceneMusic;
  private rightHead: any = null;
  private leftHeead: any = null;
  private ImgBG: any = LoseCutscene_ImgBG;
  public bottomBar: any = null;
  public topBar: any = null;
  static override toString(): string { return "[class LoseCutscene]"; }
  constructor() {
    super();
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    LoseCutscene.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      LoseCutscene.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    as3Global.leftHead.y = 10 + 8 * Math.sin(3 * this.totalElapsed);
    this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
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
    } else if (this.state > 1 && this.state < 7) {
      if (this.state == 3) {
        as3Global.leftHead.play("fist");
      }
      if (this.state == 4) {
        as3Global.leftHead.play("mourn");
      }
      if (this.state == 5) {
        as3Global.leftHead.play("wave");
      }
      if (this.state == 6) {
        as3Global.leftHead.play("idle");
      }
      this.nextDialog();
    }
    if (this.state == 7) {
      FlxG.state = new ((getClassByName("LoseCutscene2") as any) as any)();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(LoseCutscene.dialog[this.state - 1]);
  }
  public initDialog(): any {
    LoseCutscene.dialog = new (Array as any)();
    LoseCutscene.dialog.push("\"THAT\'S IT... I LOST!\"");
    LoseCutscene.dialog.push("\"ALL MY DREAMS HAVE BEEN\nFOR NOTHING.\"");
    LoseCutscene.dialog.push("\"I TRIED SO HARD,\nAND SPENT SO MUCH TIME\"");
    LoseCutscene.dialog.push("\"I GUESS I\'LL NEVER BE A TRUE CAR!\"");
    LoseCutscene.dialog.push("\"FAREWELL TO HOPE AND AMBITION!\"");
    LoseCutscene.dialog.push("\"I GUESS I COULD GO\nBACK TO MY FAMILY\"");
    LoseCutscene.dialog.push("\"AND LIVE THE LIFE#OF A REGULAR LOSER...\"");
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
    as3Global.leftHead.addAnimation("mourn", [2, 3], 4);
    as3Global.leftHead.addAnimation("fist", [4, 5], 5);
    as3Global.leftHead.addAnimation("wave", [6, 7], 5);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [0, 1], 5);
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
    LoseCutscene.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    LoseCutscene.continueDialog.alpha = 0;
    this.add(LoseCutscene.continueDialog);
    if (GameData.playMusic) {
      if (GameData.loopedSound != null) {
        GameData.stopLoopedSound();
      }
      GameData.loopedSound = FlxG.play(this.CutsceneMusic, 1, true);
      GameData.loopedSound.survive = true;
    }
  }
}
