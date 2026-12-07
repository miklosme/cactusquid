// Generated from decompiled/hot-throttle/scripts/CityOutroCutscene.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, Linear, TweenLite, as3Bind, as3Global, getClassByName } from "@cactusquid/flixel";
import { CityOutroCutscene_CutsceneMusic, CityOutroCutscene_ImgBG, CityOutroCutscene_ImgMoreGames, CityOutroCutscene_ImgMoreGames2, CityOutroCutscene_ImgTalkers } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class CityOutroCutscene extends FlxState {
  public static dialog: any = null;
  private ImgMoreGames2: any = CityOutroCutscene_ImgMoreGames2;
  private streetBG: any = null;
  private state: any = 0;
  public continueDialog: any = null;
  private totalElapsed: any = 0;
  private scrollText: any = null;
  private CutsceneMusic: any = CityOutroCutscene_CutsceneMusic;
  private rightHead: any = null;
  private ImgTalkers: any = CityOutroCutscene_ImgTalkers;
  private ImgMoreGames: any = CityOutroCutscene_ImgMoreGames;
  private leftHeead: any = null;
  public bottomBar: any = null;
  private skipCutscene: any = null;
  public moreGames: any = null;
  private ImgBG: any = CityOutroCutscene_ImgBG;
  public topBar: any = null;
  static override toString(): string { return "[class CityOutroCutscene]"; }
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
    as3Global.leftHead.addAnimation("idle", [2, 3], 2.5);
    as3Global.leftHead.addAnimation("shh", [4]);
    as3Global.leftHead.addAnimation("smooch", [5, 6], 2.2);
    as3Global.leftHead.addAnimation("cpr", [7, 8, 9, 10], 2.2);
    as3Global.leftHead.play("idle");
    as3Global.leftHead.x = -400;
    this.add(as3Global.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)();
    this.rightHead.loadGraphic(this.ImgTalkers, false, false, 400);
    this.rightHead.addAnimation("idle", [0, 1], 5);
    this.rightHead.x = 400;
    this.rightHead.play("idle");
    this.add(this.rightHead);
    _loc1_ = 0;
    while (_loc1_ < 12) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 0, false, false));
      _loc1_++;
    }
    TweenLite.to(this.streetBG, 0.6, { "y": -5, "delay": 0.4, "ease": Linear.easeOut, "onComplete": as3Bind(this, "nextState") });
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
    if (GameData.playMusic) {
      GameData.loopedSound = FlxG.play(this.CutsceneMusic, 1, true);
    }
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_cinema");
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.justPressed(Assets.skipKey)) {
      FlxG.state = new ((getClassByName("PodiumState") as any) as any)();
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
    as3Global.leftHead.y = 25 + 10 * Math.sin(3.3 * this.totalElapsed);
    this.rightHead.y = 6 * Math.sin(2.4 * this.totalElapsed);
    if (this.state > 0) {
      this.streetBG.y = -5 + 5 * Math.sin(1.2 * this.totalElapsed + 1.4);
    }
    super.update();
  }
  public nextState(): any {
    ++this.state;
    this.scrollText.clearBuffer();
    if (this.state == 1) {
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 2 || this.state == 4 || this.state == 6 || this.state == 8 || this.state == 10) {
      if (this.state == 4) {
        as3Global.leftHead.play("shh");
      }
      if (this.state == 6) {
        as3Global.leftHead.play("idle");
      }
      if (this.state == 8) {
        as3Global.leftHead.play("smooch");
      }
      if (this.state == 10) {
        as3Global.leftHead.play("cpr");
      }
      TweenLite.to(as3Global.leftHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 400, "ease": Linear.easeInOut });
    }
    if (this.state == 3 || this.state == 5 || this.state == 7 || this.state == 9) {
      TweenLite.to(as3Global.leftHead, 0.48, { "x": -400, "ease": Linear.easeInOut });
      TweenLite.to(this.rightHead, 0.48, { "x": 0, "onComplete": as3Bind(this, "nextDialog"), "ease": Linear.easeInOut });
    }
    if (this.state == 11) {
      FlxG.state = new ((getClassByName("PodiumState") as any) as any)();
    }
  }
  public nextDialog(): any {
    this.scrollText.setString(CityOutroCutscene.dialog[this.state - 1]);
  }
  private onFade(): any {
  }
  public initDialog(): any {
    CityOutroCutscene.dialog = new (Array as any)();
    CityOutroCutscene.dialog.push("\"I HIT MY HEAD!\nI THINK IT\'S PRETTY SERIOUS!\"");
    CityOutroCutscene.dialog.push("\"STREET LIFE CAN BE ROUGH!\"");
    CityOutroCutscene.dialog.push("\"IF I DON\'T MAKE IT...\nTELL MY WIFE AND KIDS THAT I...\"");
    CityOutroCutscene.dialog.push("\"SHHHH!\"");
    CityOutroCutscene.dialog.push("\"...\"");
    CityOutroCutscene.dialog.push("\"YOU SHOULD TRY NOT TO SPEAK!\nCONSERVE YOUR STRENGTH!\"");
    CityOutroCutscene.dialog.push("\"BUT...\"");
    CityOutroCutscene.dialog.push("\"I\'LL GIVE YOU CPR UNTIL THE\nAMBULANCE GETS HERE!\"");
    CityOutroCutscene.dialog.push("\"NO... PLEASE JUST...\"");
    CityOutroCutscene.dialog.push("*PUFF* *PUFF*");
  }
}
