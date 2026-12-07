// Generated from decompiled/hot-throttle/scripts/WinCutscene2.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { WinCutscene2_CutsceneMusic, WinCutscene2_ImgBG, WinCutscene2_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { MenuState } from "./MenuState.ts";

export class WinCutscene2 extends FlxState {
  public static dialog: any = null;
  public static continueDialog: any = null;
  private streetBG: any = null;
  private state: any = 0;
  private ImgTalkers: any = WinCutscene2_ImgTalkers;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = WinCutscene2_CutsceneMusic;
  private rightHead: any = null;
  private leftHeead: any = null;
  private ImgBG: any = WinCutscene2_ImgBG;
  public bottomBar: any = null;
  public topBar: any = null;
  static override toString(): string { return "[class WinCutscene2]"; }
  constructor() {
    super();
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    WinCutscene2.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      WinCutscene2.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new (MenuState as any)();
    }
    as3Global.leftHead.y = 10 + 5 * Math.sin(8 * this.totalElapsed);
    this.rightHead.y = 10 + 6 * Math.sin(8 * this.totalElapsed);
    if (this.state > 0) {
      this.streetBG.y = -5 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
    }
    super.update();
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 2 || this.state == 4 || this.state == 6 || this.state == 8) {
      if (this.state == 4) {
        as3Global.leftHead.play("player");
      }
      if (this.state == 6) {
        as3Global.leftHead.play("idle");
      }
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 400, "ease": Linear.easeInOut });
    }
    if (this.state == 3 || this.state == 5 || this.state == 7 || this.state == 9) {
      TweenLite.to(as3Global.leftHead, 0.48, { "x": -400, "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 10) {
      this.nextDialog();
    }
    if (this.state == 11) {
      FlxG.state = new ((getClassByName("WinCutscene3") as any) as any)();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(WinCutscene2.dialog[this.state - 1]);
  }
  public initDialog(): any {
    WinCutscene2.dialog = new (Array as any)();
    WinCutscene2.dialog.push("\"OK, SO THIS IS THE FREAK\nTHAT WANTS TO BE A CAR, EH?\"");
    WinCutscene2.dialog.push("\"DOCTOR, PLEASE!\nTHE PATIENT IS STILL CONSCIOUS!\"");
    WinCutscene2.dialog.push("\"OH?\"");
    WinCutscene2.dialog.push("\"...\"");
    WinCutscene2.dialog.push("\"ARE YOU SURE? THIS PSYCHO\nLOOKS PRETTY OUT OF IT!\"");
    WinCutscene2.dialog.push("\"DOCTOR, WOULD YOU PLEASE\nSTART ACTING MORE PROFESSIONALLY?!\"");
    WinCutscene2.dialog.push("\"OH, WHO CARES? A NUTJOB IS A\nNUTJOB, NO TWO WAYS AROUND IT!\"");
    WinCutscene2.dialog.push("\"IF YOU\'RE AGAINST IT, WHY ARE YOU STILL\n GOING THROUGH WITH THE OPERATION?\"");
    WinCutscene2.dialog.push("\"SAME AS EVERYONE ELSE...\nI DO ANYTHING FOR MONEY!\"");
    WinCutscene2.dialog.push("\"CAN\'T WAIT TO GIVE THIS GUY HIS\nNEW EXHAUST PIPE... *SIGH*\"");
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
    as3Global.leftHead.addAnimation("player", [4, 5], 5);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [2, 3], 5);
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
    WinCutscene2.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    WinCutscene2.continueDialog.alpha = 0;
    this.add(WinCutscene2.continueDialog);
  }
}
