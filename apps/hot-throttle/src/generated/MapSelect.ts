// Generated from decompiled/hot-throttle/scripts/MapSelect.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, TweenLite, as3Bind, getClassByName } from "@cactusquid/flixel";
import { MapSelect_ImgArrows, MapSelect_ImgBeachBG, MapSelect_ImgCityBG, MapSelect_ImgFacilityBG, MapSelect_ImgForestBG, MapSelect_ImgJunkyarBG, MapSelect_ImgMaps, MapSelect_ImgMoreGames, MapSelect_ImgMoreGames2, MapSelect_ImgSplash, MapSelect_ImgTrackBorder, MapSelect_ImgTrophies } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { ColorUtil } from "./ColorUtil.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class MapSelect extends FlxState {
  private ImgJunkyarBG: any = MapSelect_ImgJunkyarBG;
  private raceTitle: any = null;
  private ImgMoreGames: any = MapSelect_ImgMoreGames;
  private ImgArrows: any = MapSelect_ImgArrows;
  private ImgTrophies: any = MapSelect_ImgTrophies;
  private totalElapsed: any = 0;
  private bestLapTime: any = null;
  private bestLapLabel: any = null;
  private bestRaceLabel: any = null;
  private minimap: any = null;
  private ImgFacilityBG: any = MapSelect_ImgFacilityBG;
  private trophy: any = null;
  public fadeSpeed: any = 0.3;
  private ImgTrackBorder: any = MapSelect_ImgTrackBorder;
  private bottomBorder: any = null;
  private raceOverlay: any = null;
  private leftArrow: any = null;
  private ImgBeachBG: any = MapSelect_ImgBeachBG;
  private bottomInfoText: any = null;
  private ImgMoreGames2: any = MapSelect_ImgMoreGames2;
  private rightArrow: any = null;
  private ImgMaps: any = MapSelect_ImgMaps;
  private raceBGs: any = null;
  private topBorder: any = null;
  private ImgForestBG: any = MapSelect_ImgForestBG;
  public inTransition: any = false;
  private ImgSplash: any = MapSelect_ImgSplash;
  public moreGames: any = null;
  private bestRaceTime: any = null;
  private topInfoText: any = null;
  private ImgCityBG: any = MapSelect_ImgCityBG;
  private raceNames: any = null;
  private raceBG: any = null;
  private trophyText: any = null;
  static override toString(): string { return "[class MapSelect]"; }
  constructor() {
    super();
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_levelselect");
  }
  public transitionDone(): any {
    this.inTransition = false;
    this.leftArrow.alpha = this.rightArrow.alpha = 1;
  }
  private cycleLeft(): any {
    --GameData.currentLevel;
    if (GameData.currentLevel < 1) {
      GameData.currentLevel = 5;
    }
    this.transitionOut();
  }
  private cycleRight(): any {
    ++GameData.currentLevel;
    if (GameData.currentLevel > 5) {
      GameData.currentLevel = 1;
    }
    this.transitionOut();
  }
  public transitionOut(param1: any = 0.3): any {
    if (typeof param1 !== "number") param1 = Number(param1);
    TweenLite.to(this.minimap, param1, { "x": this.minimap.x - 220 });
    TweenLite.to(this.raceTitle, param1, { "x": this.raceTitle.x + 350 });
    TweenLite.to(this.bestRaceLabel, param1, { "x": this.bestRaceLabel.x + 250 });
    TweenLite.to(this.bestLapLabel, param1, { "x": this.bestLapLabel.x + 250 });
    TweenLite.to(this.bestRaceTime, param1, { "x": this.bestRaceTime.x + 250 });
    TweenLite.to(this.bestLapTime, param1, { "x": this.bestLapTime.x + 250 });
    TweenLite.to(this.trophy, param1, { "x": this.trophy.x + 250 });
    TweenLite.to(this.raceOverlay, param1, { "alpha": 1, "onComplete": as3Bind(this, "transitionIn") });
    this.leftArrow.alpha = this.rightArrow.alpha = 0;
    this.inTransition = true;
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    this.minimap.y = 50 + 8 * Math.sin(2.4 * this.totalElapsed);
    this.leftArrow.x = 8 + 6 * Math.sin(7 * this.totalElapsed);
    this.rightArrow.x = 400 - 16 - 8 - 6 * Math.sin(7 * this.totalElapsed);
    if (this.inTransition == false) {
      if (Boolean(FlxG.keys.ENTER) || Boolean(FlxG.keys.X)) {
        GameData.gotoNextLevel();
      }
      if (FlxG.keys.RIGHT) {
        this.cycleRight();
        FlxG.play(Assets.SndRevItUp, 0.3, false, 120);
      } else if (FlxG.keys.LEFT) {
        this.cycleLeft();
        FlxG.play(Assets.SndRevItUp, 0.3, false, 120);
      }
    }
    if (FlxG.keys.justPressed("ESCAPE")) {
      FlxG.state = new ((getClassByName("MenuState") as any) as any)();
    }
    super.update();
  }
  public transitionIn(): any {
    this.minimap.frame = GameData.currentLevel - 1;
    this.raceTitle.text = "\"" + this.raceNames[GameData.currentLevel - 1] + "\"";
    this.raceTitle.color = ColorUtil.hsv(FlxU.randomInt(255), 50, 255);
    this.raceBG.loadGraphic(this.raceBGs[GameData.currentLevel - 1]);
    if (GameData.Tracks[GameData.currentLevel - 1].bestPlace <= 9) {
      if (GameData.Tracks[GameData.currentLevel - 1].bestPlace == 1) {
        this.trophy.play("gold");
      }
      if (GameData.Tracks[GameData.currentLevel - 1].bestPlace == 2) {
        this.trophy.play("silver");
      }
      if (GameData.Tracks[GameData.currentLevel - 1].bestPlace == 3) {
        this.trophy.play("bronze");
      }
      this.bestRaceTime.text = FlxU.formatTime(GameData.Tracks[GameData.currentLevel - 1].bestTime);
      this.bestLapTime.text = FlxU.formatTime(GameData.Tracks[GameData.currentLevel - 1].bestLap);
    } else {
      this.trophy.play("locked");
      this.bestRaceTime.text = "N/A";
      this.bestLapTime.text = "N/A";
    }
    TweenLite.to(this.minimap, this.fadeSpeed, { "x": 20, "onComplete": as3Bind(this, "transitionDone") });
    TweenLite.to(this.raceTitle, this.fadeSpeed, { "x": 20 });
    TweenLite.to(this.raceOverlay, this.fadeSpeed, { "alpha": 0.5 });
    TweenLite.to(this.bestRaceLabel, this.fadeSpeed, { "x": 200 });
    TweenLite.to(this.bestLapLabel, this.fadeSpeed, { "x": 200 });
    TweenLite.to(this.bestRaceTime, this.fadeSpeed, { "x": 313 });
    TweenLite.to(this.bestLapTime, this.fadeSpeed, { "x": 313 });
    TweenLite.to(this.trophy, this.fadeSpeed, { "x": 200 });
  }
  private onFade(): any {
  }
  public override create(): any {
    var _loc1_: any = 0;
    FlxState.bgColor = 4294967295;
    FlxG.flash.start(4294967295, 0.24);
    GameData.singleRace = true;
    this.raceBGs = new (Array as any)();
    this.raceBGs.push(this.ImgCityBG);
    this.raceBGs.push(this.ImgJunkyarBG);
    this.raceBGs.push(this.ImgBeachBG);
    this.raceBGs.push(this.ImgFacilityBG);
    this.raceBGs.push(this.ImgForestBG);
    this.raceNames = new (Array as any)();
    this.raceNames.push("JUSTICE CITY");
    this.raceNames.push("CRUMBUM JUNKYARD");
    this.raceNames.push("FATCAT BEACH");
    this.raceNames.push("ANDROID HQ");
    this.raceNames.push("BIZARRO WOODS");
    this.raceBG = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.raceBGs[0]);
    this.add(this.raceBG);
    this.raceOverlay = new ((getClassByName("FlxSprite") as any) as any)(0, 0);
    this.raceOverlay.createGraphic(400, 300);
    this.raceOverlay.color = 0;
    this.raceOverlay.alpha = 0.5;
    this.add(this.raceOverlay);
    this.minimap = new ((getClassByName("FlxSprite") as any) as any)(20, 50);
    this.minimap.loadGraphic(this.ImgMaps, false, false, 192);
    this.add(this.minimap);
    this.raceTitle = new ((getClassByName("FlxText") as any) as any)(20, 85, 360).setFormat(null, 24, 4294967295, "right", 0);
    this.raceTitle.text = this.raceNames[0];
    this.raceTitle.shadow = 1;
    this.add(this.raceTitle);
    this.bestRaceLabel = new ((getClassByName("FlxText") as any) as any)(200, 120, 130, "BEST RACE:").setFormat(null, 16, 4294936712, "left", 0);
    this.bestRaceLabel.shadow = 1;
    this.add(this.bestRaceLabel);
    this.bestLapLabel = new ((getClassByName("FlxText") as any) as any)(200, this.bestRaceLabel.y + 18, 130, "BEST LAP:").setFormat(null, 16, 4294936712, "left", 0);
    this.bestLapLabel.shadow = 1;
    this.add(this.bestLapLabel);
    this.bestRaceTime = new ((getClassByName("FlxText") as any) as any)(313, 120, 130, "blah").setFormat(null, 16, 4294936712, "left", 0);
    this.bestRaceTime.shadow = 1;
    this.add(this.bestRaceTime);
    this.bestLapTime = new ((getClassByName("FlxText") as any) as any)(313, this.bestRaceLabel.y + 18, 130, "blah").setFormat(null, 16, 4294936712, "left", 0);
    this.bestLapTime.shadow = 1;
    this.add(this.bestLapTime);
    this.trophy = new ((getClassByName("FlxSprite") as any) as any)(200, this.bestLapLabel.y + 32);
    this.trophy.loadGraphic(this.ImgTrophies, true, false, 24);
    this.trophy.addAnimation("locked", [0]);
    this.trophy.addAnimation("bronze", [1]);
    this.trophy.addAnimation("silver", [2]);
    this.trophy.addAnimation("gold", [3]);
    this.trophy.play("locked");
    this.add(this.trophy);
    this.leftArrow = new ((getClassByName("FlxSprite") as any) as any)(8, 150 - 8);
    this.leftArrow.loadGraphic(this.ImgArrows, true, false, 16, 32);
    this.add(this.leftArrow);
    this.rightArrow = new ((getClassByName("FlxSprite") as any) as any)(400 - 16 - 8, 150 - 8);
    this.rightArrow.loadGraphic(this.ImgArrows, true, false, 16, 32);
    this.rightArrow.addAnimation("right", [1]);
    this.rightArrow.play("right");
    this.add(this.rightArrow);
    this.topBorder = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgTrackBorder);
    this.bottomBorder = new ((getClassByName("FlxSprite") as any) as any)(-400, 300 - this.topBorder.height, this.ImgTrackBorder);
    this.add(this.topBorder);
    this.add(this.bottomBorder);
    this.bottomInfoText = new ((getClassByName("FlxText") as any) as any)(10, 285, 380, "ARROWS + X SELECTS                                                                 ESCAPE TO EXIT");
    this.bottomInfoText.shadow = 1;
    this.bottomInfoText.color = 4287137928;
    this.add(this.bottomInfoText);
    this.transitionOut(0);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(20, 258, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.moreGames.x = 200 - this.moreGames.width / 2;
    this.add(this.moreGames);
    FlxG.play(Assets.SndRevItUp, 0.3, false, 120);
  }
}
