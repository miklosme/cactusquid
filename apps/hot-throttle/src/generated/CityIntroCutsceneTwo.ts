// Generated from decompiled/hot-throttle/scripts/CityIntroCutsceneTwo.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, TweenLite, as3Bind, getClassByName } from "@cactusquid/flixel";
import { CityIntroCutsceneTwo_ImgCheckerTile, CityIntroCutsceneTwo_ImgMoreGames, CityIntroCutsceneTwo_ImgMoreGames2, CityIntroCutsceneTwo_ImgWinker, CityIntroCutsceneTwo_SndWink } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class CityIntroCutsceneTwo extends FlxState {
  public static dialog: any = null;
  private skipCutscene: any = null;
  private timerStarted: any = false;
  public topBar: any = null;
  private ImgWinker: any = CityIntroCutsceneTwo_ImgWinker;
  public tilesTwo: any = null;
  private ImgMoreGames: any = CityIntroCutsceneTwo_ImgMoreGames;
  private timerCount: any = 0;
  public winker: any = null;
  public continueDialog: any = null;
  private state: any = 0;
  private totalElapsed: any = 0;
  private ImgCheckerTile: any = CityIntroCutsceneTwo_ImgCheckerTile;
  public tilesOne: any = null;
  public bottomBar: any = null;
  private scrollText: any = null;
  private ImgMoreGames2: any = CityIntroCutsceneTwo_ImgMoreGames2;
  public moreGames: any = null;
  private SndWink: any = CityIntroCutsceneTwo_SndWink;
  static override toString(): string { return "[class CityIntroCutsceneTwo]"; }
  constructor() {
    super();
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
  }
  public nextDialog(): any {
    this.scrollText.setString(CityIntroCutsceneTwo.dialog[this.state - 1]);
  }
  public initDialog(): any {
    CityIntroCutsceneTwo.dialog = new (Array as any)();
    CityIntroCutsceneTwo.dialog.push("\"CARS RACE!\"");
    CityIntroCutsceneTwo.dialog.push("\"...\"");
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1 || this.state == 2) {
      this.nextDialog();
    }
    if (this.state == 2) {
      TweenLite.delayedCall(0.5, as3Bind(this, "nextState"));
    }
    if (this.state == 3) {
      if (GameData.loopedSound != null) {
        GameData.loopedSound.stop();
        GameData.loopedSound.survive = false;
      }
      this.winker.play("wink");
      FlxG.play(this.SndWink);
      TweenLite.delayedCall(0.5, as3Bind(this, "nextState"));
    }
    if (this.state == 4) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
    }
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxG.flash.start(4294967295, 0.24);
    this.initDialog();
    this.tilesOne = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgCheckerTile);
    this.tilesTwo = new ((getClassByName("FlxSprite") as any) as any)(416, 0, this.ImgCheckerTile);
    this.tilesOne.velocity.x = this.tilesTwo.velocity.x = -50;
    this.add(this.tilesOne);
    this.add(this.tilesTwo);
    this.winker = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.winker.loadGraphic(this.ImgWinker, true, false, 400);
    this.winker.addAnimation("idle", [0]);
    this.winker.addAnimation("wink", [1]);
    this.winker.play("idle");
    this.add(this.winker);
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.topBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 252);
    this.bottomBar.loadGraphic(Assets.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.scrollText = new ((getClassByName("ScrollingText") as any) as any)(2, 257, 396, "");
    this.add(this.scrollText);
    this.continueDialog = new ((getClassByName("FlxText") as any) as any)(Assets.dialogFontX, Assets.dialogFontY, 200, Assets.dialogContinueString).setFormat("DIALOGFONT", 8, Assets.dialogContinueColor);
    this.continueDialog.alpha = 0;
    this.add(this.continueDialog);
    this.skipCutscene = new ((getClassByName("FlxText") as any) as any)(200, 0, 200, Assets.skipCutsceneString).setFormat("DIALOGFONT", 8, 4282664004, "right");
    this.skipCutscene.alpha = 1;
    this.add(this.skipCutscene);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(302, 15, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.add(this.moreGames);
    this.nextState();
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.justPressed(Assets.skipKey)) {
      FlxG.state = new ((getClassByName("PlayState") as any) as any)();
      if (GameData.loopedSound) {
        GameData.loopedSound.stop();
      }
    }
    this.continueDialog.alpha = 0;
    if (Boolean(this.scrollText.done) && this.state > 0) {
      if (Boolean(FlxG.keys.pressedAnyKey()) || Boolean(FlxG.mouse.justPressed())) {
        this.nextState();
      }
      this.continueDialog.alpha = 1;
    } else if (Boolean(FlxG.keys.pressedAnyKey()) && !this.scrollText.done && this.scrollText.characterCount > 3) {
      this.scrollText.showCompleteString();
    }
    if (FlxG.keys.ESCAPE) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    if (this.tilesOne.x < -416) {
      this.tilesOne.x = 416;
    }
    if (this.tilesTwo.x < -416) {
      this.tilesTwo.x = 416;
    }
    super.update();
  }
  private onFade(): any {
  }
}
