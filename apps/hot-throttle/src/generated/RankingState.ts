// Generated from decompiled/hot-throttle/scripts/RankingState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AS3Array, GlobalVarContainer, as3Bind, as3Int, as3SortOn, getClassByName } from "@cactusquid/flixel";
import { RankingState_ImgCheckerTile, RankingState_ImgMoreGames, RankingState_ImgMoreGames2, RankingState_ImgPlacementBorderOne, RankingState_ImgPlacementBorderTwo } from "./embeds.ts";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";
import { LoseCutscene } from "./LoseCutscene.ts";

export class RankingState extends FlxState {
  public playerRankText: any = null;
  private displayedStandings: any = false;
  public tilesTwo: any = null;
  public nextLineCount: any = 0.5;
  private ImgMoreGames: any = RankingState_ImgMoreGames;
  private i: any = 0;
  public borderTwo: any = null;
  private ImgMoreGames2: any = RankingState_ImgMoreGames2;
  private instruct: any = null;
  public pointText: any = null;
  private ImgPlacementBorderTwo: any = RankingState_ImgPlacementBorderTwo;
  private totalElapsed: any = 0;
  private ImgCheckerTile: any = RankingState_ImgCheckerTile;
  public tilesOne: any = null;
  public titleText: any = null;
  public centerBorder: any = null;
  public borderOne: any = null;
  public moreGames: any = null;
  public playerRank: any = 0;
  public rankText: any = null;
  public playerPointText: any = null;
  private ImgPlacementBorderOne: any = RankingState_ImgPlacementBorderOne;
  static override toString(): string { return "[class RankingState]"; }
  constructor() {
    super();
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_scores");
  }
  public animateStandings(): any {
    this.nextLineCount -= FlxG.elapsed;
    if (this.nextLineCount < 0) {
      this.nextLineCount = 0.2;
      as3SortOn(GameData.contestants, "totalPoints", (AS3Array.NUMERIC ?? 0) | (AS3Array.DESCENDING ?? 0));
      if (this.i < GameData.contestants.length) {
        this.rankText.text += this.i + 1 + ".  " + GameData.contestants[this.i].name + "\n";
        this.pointText.text += GameData.contestants[this.i].totalPoints + "\n";
        if (GameData.contestants[this.i].id == 0) {
          this.playerRank = as3Int(this.i + 1);
          this.playerRankText.text += this.i + 1 + ".  " + GameData.contestants[this.i].name + "\n";
          this.playerPointText.text += GameData.contestants[this.i].totalPoints + "\n";
        } else {
          this.playerRankText.text += "\n";
          this.playerPointText.text += "\n";
        }
        ++this.i;
      } else {
        this.displayedStandings = true;
        if (GameData.currentLevel <= 5) {
          if (this.playerRank < 4) {
            this.instruct.text = "THAT\'S THE SPIRIT!";
          } else if (GameData.currentLevel < 4) {
            this.instruct.text = "GET IN THE TOP 3 TO STAY IN THE RACE!";
          } else if (GameData.currentLevel < 6) {
            this.instruct.text = "DISQUALIFIED FROM NEXT RACE!";
          } else if (GameData.currentLevel == 6) {
            this.instruct.text = "TOUGH LUCK, SON!";
          }
        }
        if (GameData.currentLevel == 6 && this.playerRank < 4) {
          this.instruct.text = "YOU\'RE A WINNER!";
        }
      }
      FlxState.bgColor = 4285136025;
      as3SortOn(GameData.contestants, "id", (AS3Array.NUMERIC ?? 0) | (AS3Array.ASCENDEING ?? 0));
    }
  }
  public override create(): any {
    this.tilesOne = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgCheckerTile);
    this.tilesTwo = new ((getClassByName("FlxSprite") as any) as any)(-416, 0, this.ImgCheckerTile);
    this.tilesOne.velocity.x = this.tilesTwo.velocity.x = 40;
    this.add(this.tilesOne);
    this.add(this.tilesTwo);
    this.centerBorder = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgPlacementBorderTwo);
    this.add(this.centerBorder);
    this.borderOne = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgPlacementBorderOne);
    this.borderTwo = new ((getClassByName("FlxSprite") as any) as any)(-400, 0, this.ImgPlacementBorderOne);
    this.borderTwo.y = 300 - this.borderTwo.height;
    this.add(this.borderOne);
    this.add(this.borderTwo);
    this.titleText = new ((getClassByName("FlxText") as any) as any)(90, 24, 220, "TOURNAMENT STANDINGS");
    if (GameData.currentLevel == 6) {
      this.titleText.text = "FINAL\nSTANDINGS";
    }
    this.titleText.size = 16;
    this.titleText.shadow = 1;
    this.titleText.color = 4294967295;
    this.titleText.alignment = "center";
    this.add(this.titleText);
    this.rankText = new ((getClassByName("FlxText") as any) as any)(90, 74, 220, "");
    this.rankText.size = 16;
    this.rankText.shadow = 1;
    this.pointText = new ((getClassByName("FlxText") as any) as any)(90, 74, 220, "");
    this.pointText.size = 16;
    this.pointText.alignment = "right";
    this.pointText.shadow = 1;
    this.playerRankText = new ((getClassByName("FlxText") as any) as any)(90, 74, 220, "");
    this.playerRankText.size = 16;
    this.playerRankText.shadow = 1;
    this.playerPointText = new ((getClassByName("FlxText") as any) as any)(90, 74, 220, "");
    this.playerPointText.size = 16;
    this.playerPointText.alignment = "right";
    this.playerPointText.shadow = 1;
    this.instruct = new ((getClassByName("FlxText") as any) as any)(0, 258, 398, "");
    this.instruct.size = 8;
    this.instruct.alignment = "center";
    this.instruct.shadow = 1;
    this.instruct.alpha = 0;
    this.add(this.instruct);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(20, 300, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.moreGames.x = 200 - this.moreGames.width / 2;
    this.moreGames.y -= this.moreGames.height + 4;
    this.add(this.moreGames);
    this.add(this.rankText);
    this.add(this.pointText);
    this.add(this.playerRankText);
    this.add(this.playerPointText);
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    if (FlxG.keys.pressedAnyKey()) {
      if (GameData.currentLevel >= 4 && this.playerRank > 3) {
        GameData.stopLoopedSound();
        FlxG.state = new (LoseCutscene as any)();
      } else if (GameData.currentLevel == 6) {
        GameData.stopLoopedSound();
        FlxG.state = new ((getClassByName("WinCutscene1") as any) as any)();
      } else {
        FlxG.state = new ((getClassByName("UpgradeState") as any) as any)();
      }
    }
    if (this.tilesOne.x >= 416) {
      this.tilesOne.x -= 2 * 416;
    }
    if (this.tilesTwo.x >= 416) {
      this.tilesTwo.x -= 2 * 416;
    }
    this.animateStandings();
    if (this.displayedStandings) {
      this.instruct.alpha = 1;
      this.instruct.color = this.playerRankText.color;
    }
    var _loc1_: any = ColorUtil.hsvToRgb(50, this.nextLineCount * 300, 255);
    this.playerRankText.color = this.playerPointText.color = ColorUtil.rgb(_loc1_[0], _loc1_[1], _loc1_[2]);
    super.update();
  }
}
