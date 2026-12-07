// Generated from decompiled/hot-throttle/scripts/PodiumState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AS3Array, GlobalVarContainer, TweenLite, as3Bind, as3SortOn, getClassByName } from "@cactusquid/flixel";
import { PodiumState_ImgBGClouds, PodiumState_ImgLetterboxes, PodiumState_ImgMoreGames, PodiumState_ImgMoreGames2, PodiumState_ImgPodiumFG, PodiumState_ImgWinner, PodiumState_ImgYellowCloud, PodiumState_InterstitialMusic } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { MapSelect } from "./MapSelect.ts";

export class PodiumState extends FlxState {
  private ImgWinner: any = PodiumState_ImgWinner;
  public topBar: any = null;
  private ImgMoreGames: any = PodiumState_ImgMoreGames;
  public bgClouds1: any = null;
  public bgClouds2: any = null;
  private ImgMoreGames2: any = PodiumState_ImgMoreGames2;
  public winners: any = null;
  private totalElapsed: any = 0;
  public podiumFG: any = null;
  private ImgPodiumFG: any = PodiumState_ImgPodiumFG;
  public lapTimeDisplay: any = null;
  private ImgBGClouds: any = PodiumState_ImgBGClouds;
  public bottomBar: any = null;
  public moreGames: any = null;
  private ImgLetterboxes: any = PodiumState_ImgLetterboxes;
  public yellowCloud2: any = null;
  public burning: any = null;
  public enthusiasm: any = null;
  public debugText: any = null;
  private InterstitialMusic: any = PodiumState_InterstitialMusic;
  private ImgYellowCloud: any = PodiumState_ImgYellowCloud;
  public yellowCloud1: any = null;
  static override toString(): string { return "[class PodiumState]"; }
  constructor() {
    super();
  }
  public override create(): any {
    var _loc1_: any = 0;
    as3SortOn(GameData.contestants, "lastRacePosition", (AS3Array.NUMERIC ?? 0) | (AS3Array.ASCENDEING ?? 0));
    this.lapTimeDisplay = new ((getClassByName("FlxText") as any) as any)(10, 270, 390).setFormat(null, 8, 16777215, "left", 0);
    this.lapTimeDisplay.scrollFactor.x = this.lapTimeDisplay.scrollFactor.y = 0;
    this.lapTimeDisplay.alpha = 1;
    this.lapTimeDisplay.shadow = 1;
    this.genStatsString();
    this.debugText = new ((getClassByName("FlxText") as any) as any)(10, 10, 200, "");
    _loc1_ = 0;
    while (_loc1_ < GameData.contestants.length) {
      this.debugText.text += _loc1_ + 1 + ". " + GameData.contestants[_loc1_].name + "\n";
      _loc1_++;
    }
    FlxState.bgColor = 4285136025;
    this.yellowCloud1 = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgYellowCloud);
    this.yellowCloud2 = new ((getClassByName("FlxSprite") as any) as any)(-400, 0, this.ImgYellowCloud);
    this.yellowCloud1.velocity.x = this.yellowCloud2.velocity.x = -30;
    this.bgClouds1 = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgBGClouds);
    this.bgClouds2 = new ((getClassByName("FlxSprite") as any) as any)(400, 0, this.ImgBGClouds);
    this.bgClouds1.velocity.x = this.bgClouds2.velocity.x = -65;
    this.podiumFG = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgPodiumFG);
    this.add(this.yellowCloud1);
    this.add(this.yellowCloud2);
    this.add(this.bgClouds1);
    this.add(this.bgClouds2);
    this.winners = new ((getClassByName("FlxGroup") as any) as any)();
    this.winners.add(this.add(new ((getClassByName("PodiumWinner") as any) as any)(167, 61, GameData.contestants[0].name)));
    this.winners.add(this.add(new ((getClassByName("PodiumWinner") as any) as any)(218, 76, GameData.contestants[1].name)));
    this.winners.add(this.add(new ((getClassByName("PodiumWinner") as any) as any)(110, 86, GameData.contestants[2].name)));
    this.add(this.winners.members[0].name);
    this.add(this.winners.members[1].name);
    this.add(this.winners.members[2].name);
    this.add(this.podiumFG);
    _loc1_ = 0;
    while (_loc1_ < 60) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 50, true));
      _loc1_++;
    }
    _loc1_ = 0;
    while (_loc1_ < 25) {
      this.add(new ((getClassByName("Confetti") as any) as any)(0, 0));
      _loc1_++;
    }
    this.topBar = new ((getClassByName("FlxSprite") as any) as any)(0, -15);
    this.topBar.loadGraphic(this.ImgLetterboxes, false);
    this.add(this.topBar);
    this.bottomBar = new ((getClassByName("FlxSprite") as any) as any)(-400, 240);
    this.bottomBar.loadGraphic(this.ImgLetterboxes, false);
    this.add(this.bottomBar);
    this.add(this.lapTimeDisplay);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(297, 15, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.moreGames.y = 300 - 9 - this.moreGames.height;
    this.add(this.moreGames);
    if (GameData.playMusic) {
      GameData.stopLoopedSound();
      GameData.loopedSound = FlxG.play(this.InterstitialMusic, 1, true);
      GameData.loopedSound.survive = true;
    }
    as3SortOn(GameData.contestants, "id", (AS3Array.NUMERIC ?? 0) | (AS3Array.ASCENDEING ?? 0));
  }
  public genStatsString(): any {
    if (GameData.lastPosition == 1) {
      this.lapTimeDisplay.text = "1ST ";
    } else if (GameData.lastPosition == 2) {
      this.lapTimeDisplay.text = "2ND ";
    } else if (GameData.lastPosition == 3) {
      this.lapTimeDisplay.text = "3RD ";
    } else {
      this.lapTimeDisplay.text = GameData.lastPosition + "TH ";
    }
    this.lapTimeDisplay.text += "PLACE\n";
    this.lapTimeDisplay.text += "BEST LAP: " + GameData.lastBestLap.toPrecision(4) + " SEC";
    this.lapTimeDisplay.alpha = 0;
    TweenLite.to(this.lapTimeDisplay, 0.1, { "alpha": 1, "delay": 1.2 });
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_levelcomplete");
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.pressedAnyKey()) {
      if (GameData.singleRace) {
        --GameData.currentLevel;
        FlxG.state = new (MapSelect as any)();
      } else {
        FlxG.state = new ((getClassByName("RankingState") as any) as any)();
      }
    }
    if (this.bgClouds1.x < -400) {
      this.bgClouds1.x += 800;
    }
    if (this.bgClouds2.x < -400) {
      this.bgClouds2.x += 800;
    }
    if (this.yellowCloud1.x < -400) {
      this.yellowCloud1.x += 800;
    }
    if (this.yellowCloud2.x < -400) {
      this.yellowCloud2.x += 800;
    }
    super.update();
  }
}
