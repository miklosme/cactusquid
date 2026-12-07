// Generated from decompiled/hot-throttle/scripts/CityIntroCutscene.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { CityIntroCutscene_CutsceneMusic, CityIntroCutscene_ImgBG, CityIntroCutscene_ImgMoreGames, CityIntroCutscene_ImgMoreGames2, CityIntroCutscene_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class CityIntroCutscene extends FlxState {
  public static dialog: any = null;
  public static continueDialog: any = null;
  private ImgMoreGames2: any = CityIntroCutscene_ImgMoreGames2;
  private streetBG: any = null;
  private state: any = 0;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = CityIntroCutscene_CutsceneMusic;
  private rightHead: any = null;
  private ImgTalkers: any = CityIntroCutscene_ImgTalkers;
  private ImgMoreGames: any = CityIntroCutscene_ImgMoreGames;
  private leftHeead: any = null;
  public bottomBar: any = null;
  private skipCutscene: any = null;
  public moreGames: any = null;
  private ImgBG: any = CityIntroCutscene_ImgBG;
  public topBar: any = null;
  static override toString(): string { return "[class CityIntroCutscene]"; }
  constructor() {
    super();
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
    CityIntroCutscene.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    CityIntroCutscene.continueDialog.alpha = 0;
    this.add(CityIntroCutscene.continueDialog);
    this.skipCutscene = new ((getClassByName("FlxText") as any) as any)(200, 0, 200, Assets.skipCutsceneString).setFormat("DIALOGFONT", 8, 4282664004, "right");
    this.skipCutscene.alpha = 1;
    this.add(this.skipCutscene);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(302, 15, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.add(this.moreGames);
    if (GameData.playMusic) {
      GameData.loopedSound = FlxG.play(this.CutsceneMusic, 1, true);
      GameData.loopedSound.survive = true;
    }
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 2 || this.state == 4 || this.state == 6 || this.state == 9) {
      TweenLite.to(as3Global.leftHead, 0.48, { "x": -400, "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 3 || this.state == 5 || this.state == 8 || this.state == 10) {
      if (this.state == 8) {
        as3Global.leftHead.play("angry");
      }
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 400, "ease": Linear.easeInOut });
    }
    if (this.state == 7) {
      this.nextDialog();
    }
    if (this.state == 11) {
      FlxG.state = new ((getClassByName("CityIntroCutsceneTwo") as any) as any)();
    }
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.justPressed(Assets.skipKey)) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
      if (GameData.loopedSound) {
        GameData.loopedSound.stop();
      }
    }
    CityIntroCutscene.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      CityIntroCutscene.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    as3Global.leftHead.y = 25 + 10 * Math.sin(9 * this.totalElapsed);
    this.rightHead.y = 4 * Math.sin(8 * this.totalElapsed);
    if (this.state > 0) {
      this.streetBG.y = -5 + 5 * Math.sin(2.2 * this.totalElapsed + 1.4);
    }
    super.update();
  }
  public nextDialog(): any {
    this.scrollText.setString(CityIntroCutscene.dialog[this.state - 1]);
  }
  private onFade(): any {
  }
  public initDialog(): any {
    CityIntroCutscene.dialog = new (Array as any)();
    CityIntroCutscene.dialog.push("\"...\"");
    CityIntroCutscene.dialog.push("\"WHY AREN\'T YOU WEARING ANY CLOTHES?\"");
    CityIntroCutscene.dialog.push("\"...\"");
    CityIntroCutscene.dialog.push("\"CAN YOU HEAR ME?\"");
    CityIntroCutscene.dialog.push("\"...\"");
    CityIntroCutscene.dialog.push("\"I SAID...\"");
    CityIntroCutscene.dialog.push("\"WHY AREN\'T YOU WEARING CLOTHES?\"");
    CityIntroCutscene.dialog.push("\"CARS DON\'T WEAR CLOTHES!\"");
    CityIntroCutscene.dialog.push("\"CARS..?\"");
    CityIntroCutscene.dialog.push("\"CARS DON\'T TALK!\"");
  }
}
