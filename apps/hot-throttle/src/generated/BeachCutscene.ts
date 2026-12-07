// Generated from decompiled/hot-throttle/scripts/BeachCutscene.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { BeachCutscene_CutsceneMusic, BeachCutscene_ImgBG, BeachCutscene_ImgCensored, BeachCutscene_ImgMoreGames, BeachCutscene_ImgMoreGames2, BeachCutscene_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class BeachCutscene extends FlxState {
  public static dialog: any = null;
  public static continueDialog: any = null;
  private skipCutscene: any = null;
  private ImgMoreGames2: any = BeachCutscene_ImgMoreGames2;
  private streetBG: any = null;
  private state: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = BeachCutscene_CutsceneMusic;
  private rightHead: any = null;
  private ImgTalkers: any = BeachCutscene_ImgTalkers;
  private ImgMoreGames: any = BeachCutscene_ImgMoreGames;
  private leftHeead: any = null;
  public bottomBar: any = null;
  private censoredPenis: any = null;
  private ImgCensored: any = BeachCutscene_ImgCensored;
  private ImgBG: any = BeachCutscene_ImgBG;
  private totalElapsed: any = 0;
  public moreGames: any = null;
  public topBar: any = null;
  static override toString(): string { return "[class BeachCutscene]"; }
  constructor() {
    super();
  }
  private onFade(): any {
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.24);
    this.initDialog();
    this.streetBG = new ((getClassByName("FlxSprite") as any) as any)(0, -40, this.ImgBG);
    this.add(this.streetBG);
    as3Global.leftHead = new ((getClassByName("FlxSprite") as any) as any)();
    as3Global.leftHead.loadGraphic(this.ImgTalkers, false, false, 400);
    as3Global.leftHead.addAnimation("chat", [0, 1], 4.5);
    as3Global.leftHead.addAnimation("banana", [2, 3], 4.5);
    as3Global.leftHead.play("chat");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.censoredPenis = new ((getClassByName("FlxSprite") as any) as any)();
    this.censoredPenis.loadGraphic(this.ImgCensored, true, false, 48, 48);
    this.censoredPenis.addAnimation("censor", [0, 1, 2, 3, 4, 5], 15);
    this.censoredPenis.play("censor");
    this.censoredPenis.x = this.censoredPenis.y = as3Global.leftHead.x;
    this.add(this.censoredPenis);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [4, 5], 4.5);
    this.rightHead.x = 400;
    this.rightHead.y = 20;
    this.rightHead.play("idle");
    this.add(this.rightHead);
    TweenLite.to(this.streetBG, 1.6, { "y": 44, "delay": 0.4, "ease": Linear.easeOut, "onComplete": as3Bind(this, "nextState") });
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 252);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 257, 396, "");
    this.add(this.scrollText);
    BeachCutscene.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    BeachCutscene.continueDialog.alpha = 0;
    this.add(BeachCutscene.continueDialog);
    this.skipCutscene = new ((getClassByName("FlxText") as any) as any)(200, 0, 200, Assets.skipCutsceneString).setFormat("DIALOGFONT", 8, 4282664004, "right");
    this.skipCutscene.alpha = 1;
    this.add(this.skipCutscene);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(302, 15, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.add(this.moreGames);
    if (GameData.playMusic) {
      FlxG.play(this.CutsceneMusic, 1, true);
    }
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(this.rightHead, 0.65, { "x": 0, "onComplete": as3Bind(this, "nextDialog") });
    }
    if (this.state == 3 || this.state == 8 || this.state == 10) {
      TweenLite.to(as3Global.leftHead, 0.65, { "x": -400 });
      TweenLite.to(this.rightHead, 0.65, { "x": 0, "onComplete": as3Bind(this, "nextDialog") });
    }
    if (this.state == 2 || this.state == 6 || this.state == 9) {
      TweenLite.to(as3Global.leftHead, 0.65, { "x": 0, "onComplete": as3Bind(this, "nextDialog") });
      TweenLite.to(this.rightHead, 0.65, { "x": 400 });
    }
    if (this.state == 4 || this.state == 5 || this.state == 7) {
      if (this.state == 7) {
        as3Global.leftHead.play("banana");
      }
      this.nextDialog();
    }
    if (this.state == 11) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
    }
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    this.censoredPenis.x = as3Global.leftHead.x + 135;
    this.censoredPenis.y = as3Global.leftHead.y + 200;
    if (FlxG.keys.justPressed(Assets.skipKey)) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
      if (GameData.loopedSound) {
        GameData.loopedSound.stop();
      }
    }
    BeachCutscene.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      BeachCutscene.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    as3Global.leftHead.y = 25 + 10 * Math.sin(8.7 * this.totalElapsed);
    this.rightHead.y = 0 + 4 * Math.sin(8 * this.totalElapsed);
    if (this.state > 0) {
      this.streetBG.y = 44 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
    }
    super.update();
  }
  public nextDialog(): any {
    this.scrollText.setString(BeachCutscene.dialog[this.state - 1]);
  }
  public initDialog(): any {
    BeachCutscene.dialog = new (Array as any)();
    BeachCutscene.dialog.push("\"HI THERE, HOT STUFF!\"");
    BeachCutscene.dialog.push("\"WELL HELLO THERE, BABY!\"");
    BeachCutscene.dialog.push("\"SAY...\"");
    BeachCutscene.dialog.push("\"IS THAT A BANANA IN YOUR TRUNKS?\"");
    BeachCutscene.dialog.push("\"OR ARE YOU JUST HAPPY TO SEE ME?\"");
    BeachCutscene.dialog.push("\"YOU NAUGHTY GIRL!\"");
    BeachCutscene.dialog.push("\"IT IS INDEED A BANANA!\"");
    BeachCutscene.dialog.push("\"...WHAT?\"");
    BeachCutscene.dialog.push("\"YOU WANT ONE? I HAVE MORE!\"");
    BeachCutscene.dialog.push("\"I... UH... I GOTTA GO NOW!\"");
  }
}
