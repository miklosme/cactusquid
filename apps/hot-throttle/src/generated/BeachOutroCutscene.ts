// Generated from decompiled/hot-throttle/scripts/BeachOutroCutscene.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { BeachOutroCutscene_CutsceneMusic, BeachOutroCutscene_ImgBG, BeachOutroCutscene_ImgMoreGames, BeachOutroCutscene_ImgMoreGames2, BeachOutroCutscene_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class BeachOutroCutscene extends FlxState {
  public static dialog: any = null;
  public static beachCutscene: any = null;
  public static continueDialog: any = null;
  private ImgMoreGames2: any = BeachOutroCutscene_ImgMoreGames2;
  private streetBG: any = null;
  private state: any = 0;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = BeachOutroCutscene_CutsceneMusic;
  private rightHead: any = null;
  private ImgTalkers: any = BeachOutroCutscene_ImgTalkers;
  private ImgMoreGames: any = BeachOutroCutscene_ImgMoreGames;
  private leftHeead: any = null;
  public bottomBar: any = null;
  public moreGames: any = null;
  private ImgBG: any = BeachOutroCutscene_ImgBG;
  public topBar: any = null;
  static override toString(): string { return "[class BeachOutroCutscene]"; }
  constructor() {
    super();
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.24);
    this.initDialog();
    this.streetBG = new ((getClassByName("FlxSprite") as any) as any)(0, -40, this.ImgBG);
    this.add(this.streetBG);
    as3Global.leftHead = new ((getClassByName("FlxSprite") as any) as any)();
    as3Global.leftHead.loadGraphic(this.ImgTalkers, false, false, 400);
    as3Global.leftHead.addAnimation("chat", [0, 1, 2, 3], 5.5);
    as3Global.leftHead.play("chat");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [4, 5], 3.5);
    this.rightHead.x = 400;
    this.rightHead.y = 20;
    this.rightHead.play("idle");
    this.add(this.rightHead);
    _loc1_ = 0;
    while (_loc1_ < 12) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 0, false, false));
      _loc1_++;
    }
    TweenLite.to(this.streetBG, 1.6, { "y": 44, "delay": 0.4, "ease": Linear.easeOut, "onComplete": as3Bind(this, "nextState") });
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 252);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 257, 396, "");
    this.add(this.scrollText);
    BeachOutroCutscene.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    BeachOutroCutscene.continueDialog.alpha = 0;
    this.add(BeachOutroCutscene.continueDialog);
    as3Global.skipCutscene = new ((getClassByName("FlxText") as any) as any)(200, 0, 200, Assets.skipCutsceneString).setFormat("DIALOGFONT", 8, 4282664004, "right");
    as3Global.skipCutscene.alpha = 1;
    this.add(as3Global.skipCutscene);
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
    if (this.state == 2 || this.state == 5 || this.state == 9) {
      this.nextDialog();
    }
    if (this.state == 3 || this.state == 6 || this.state == 8) {
      TweenLite.to(as3Global.leftHead, 0.65, { "x": 0, "onComplete": as3Bind(this, "nextDialog") });
      TweenLite.to(this.rightHead, 0.65, { "x": 400 });
    }
    if (this.state == 4 || this.state == 7) {
      TweenLite.to(as3Global.leftHead, 0.65, { "x": -400 });
      TweenLite.to(this.rightHead, 0.65, { "x": 0, "onComplete": as3Bind(this, "nextDialog") });
    }
    if (this.state == 10) {
      FlxG.state = new ((getClassByName("PodiumState") as any) as any)();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(BeachOutroCutscene.dialog[this.state - 1]);
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.justPressed(Assets.skipKey)) {
      FlxG.state = new ((getClassByName("PodiumState") as any) as any)();
    }
    BeachOutroCutscene.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      BeachOutroCutscene.continueDialog.alpha = 1;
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
  private onFade(): any {
  }
  public initDialog(): any {
    BeachOutroCutscene.dialog = new (Array as any)();
    BeachOutroCutscene.dialog.push("\"UH, EXCUSE ME...\"");
    BeachOutroCutscene.dialog.push("\"HAVE YOU SEEN MY SON?\"");
    BeachOutroCutscene.dialog.push("\"NO!\"");
    BeachOutroCutscene.dialog.push("\"OK...\"");
    BeachOutroCutscene.dialog.push("\"WOULD YOU MIND NOT RUNNING\nIN CIRCLES AROUND ME?\"");
    BeachOutroCutscene.dialog.push("\"I\'M IN THE ZONE, BABY!\"");
    BeachOutroCutscene.dialog.push("\"WHAT THE HECK ARE\nYOU TALKING ABOUT?\"");
    BeachOutroCutscene.dialog.push("\"SHUT UP, WOMAN!\"");
    BeachOutroCutscene.dialog.push("\"CAN\'T YOU SEE I\'M DRIVING?!\"");
  }
}
