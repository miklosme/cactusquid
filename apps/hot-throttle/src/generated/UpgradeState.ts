// Generated from decompiled/hot-throttle/scripts/UpgradeState.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { GlobalVarContainer, as3As, as3Bind, as3Int, as3Uint, getClassByName } from "@cactusquid/flixel";
import { UpgradeState_ImgBottomUpgradeBorder, UpgradeState_ImgMoreGames, UpgradeState_ImgMoreGames2, UpgradeState_ImgTopUpgradeBorder, UpgradeState_ImgUpgradeArrow, UpgradeState_ImgUpgradeHead, UpgradeState_ImgUpgradeLegs, UpgradeState_ImgUpgradeRect, UpgradeState_ImgUpgradeShoulders, UpgradeState_ImgUpgradeTextBox, UpgradeState_ImgUpgradeTiles } from "./embeds.ts";
import { Assets } from "./Assets.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxState } from "./org/flixel/FlxState.ts";
import { FlxU } from "./org/flixel/FlxU.ts";
import { GameData } from "./GameData.ts";

export class UpgradeState extends FlxState {
  private rightLegs: any = null;
  private activeColor: any = 4294967295;
  public tilesTwo: any = null;
  private ImgMoreGames: any = UpgradeState_ImgMoreGames;
  public leftRect: any = null;
  private ImgUpgradeTiles: any = UpgradeState_ImgUpgradeTiles;
  private ImgUpgradeArrow: any = UpgradeState_ImgUpgradeArrow;
  public headState: any = 0;
  private leftShoulders: any = null;
  private rightShoulders: any = null;
  private totalElapsed: any = 0;
  public costText: any = null;
  private rightHead: any = null;
  public maxBodyUpgrades: any = 3;
  public tilesOne: any = null;
  public legState: any = 0;
  private ImgUpgradeTextBox: any = UpgradeState_ImgUpgradeTextBox;
  public debugText: any = null;
  private leftHead: any = null;
  public rightRect: any = null;
  public bottomTextBox: any = null;
  public shoulderLabel: any = null;
  public bottomBorder: any = null;
  private inactiveColor: any = 4291611852;
  private ImgUpgradeLegs: any = UpgradeState_ImgUpgradeLegs;
  public doneLabel: any = null;
  private ImgMoreGames2: any = UpgradeState_ImgMoreGames2;
  public upgradeArrows: any = null;
  public legsLabel: any = null;
  public topTextBox: any = null;
  private leftLegs: any = null;
  private ImgTopUpgradeBorder: any = UpgradeState_ImgTopUpgradeBorder;
  private ImgBottomUpgradeBorder: any = UpgradeState_ImgBottomUpgradeBorder;
  private ImgUpgradeShoulders: any = UpgradeState_ImgUpgradeShoulders;
  public moreGames: any = null;
  private menuSelection: any = 0;
  public topBorder: any = null;
  public headLabel: any = null;
  private ImgUpgradeHead: any = UpgradeState_ImgUpgradeHead;
  public infoText: any = null;
  private ImgUpgradeRect: any = UpgradeState_ImgUpgradeRect;
  public shouldersState: any = 0;
  static override toString(): string { return "[class UpgradeState]"; }
  constructor() {
    super();
  }
  public clickedMoreGames(): any {
    FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_upgrades");
  }
  public override create(): any {
    var _loc1_: any = 0;
    this.debugText = new ((getClassByName("FlxText") as any) as any)(10, 10, 200, "");
    this.tilesOne = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgUpgradeTiles);
    this.tilesTwo = new ((getClassByName("FlxSprite") as any) as any)(0, -320, this.ImgUpgradeTiles);
    this.tilesOne.velocity.y = this.tilesTwo.velocity.y = 50;
    this.add(this.tilesOne);
    this.add(this.tilesTwo);
    this.topTextBox = new ((getClassByName("FlxSprite") as any) as any)(0, 55, this.ImgUpgradeTextBox);
    this.bottomTextBox = new ((getClassByName("FlxSprite") as any) as any)(0, 72, this.ImgUpgradeTextBox);
    this.add(this.topTextBox);
    this.add(this.bottomTextBox);
    this.leftRect = new ((getClassByName("FlxSprite") as any) as any)(0, 47, this.ImgUpgradeRect);
    this.rightRect = new ((getClassByName("FlxSprite") as any) as any)(400 - 63, 47, this.ImgUpgradeRect);
    this.add(this.leftRect);
    this.add(this.rightRect);
    this.headLabel = new ((getClassByName("FlxText") as any) as any)(81, 56, 60, "HEAD");
    this.headLabel.shadow = 1;
    this.headLabel.alignment = "center";
    this.headLabel.color = this.inactiveColor;
    this.add(this.headLabel);
    this.shoulderLabel = new ((getClassByName("FlxText") as any) as any)(143, 56, 60, "SHOULDER");
    this.shoulderLabel.shadow = 1;
    this.shoulderLabel.alignment = "center";
    this.shoulderLabel.color = this.inactiveColor;
    this.add(this.shoulderLabel);
    this.legsLabel = new ((getClassByName("FlxText") as any) as any)(204, 56, 60, "LEGS");
    this.legsLabel.shadow = 1;
    this.legsLabel.alignment = "center";
    this.legsLabel.color = this.inactiveColor;
    this.add(this.legsLabel);
    this.doneLabel = new ((getClassByName("FlxText") as any) as any)(256, 56, 60, "DONE");
    this.doneLabel.shadow = 1;
    this.doneLabel.alignment = "center";
    this.doneLabel.color = this.inactiveColor;
    this.add(this.doneLabel);
    this.infoText = new ((getClassByName("FlxText") as any) as any)(75, 205, 249, "");
    this.infoText.shadow = 1;
    this.add(this.infoText);
    this.costText = new ((getClassByName("FlxText") as any) as any)(143, 73, 160, "Points: " + GameData.upgradePoints);
    this.costText.shadow = 1;
    this.costText.alignment = "right";
    this.costText.color = 4294967040;
    this.add(this.costText);
    this.initBodies();
    this.topBorder = new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgTopUpgradeBorder);
    this.bottomBorder = new ((getClassByName("FlxSprite") as any) as any)(0, 253, this.ImgBottomUpgradeBorder);
    this.add(this.topBorder);
    this.add(this.bottomBorder);
    this.moreGames = new ((getClassByName("FlxButton") as any) as any)(20, 258, as3Bind(this, "clickedMoreGames"));
    this.moreGames.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames2), new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgMoreGames));
    this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
    this.moreGames.x = 200 - this.moreGames.width / 2;
    this.add(this.moreGames);
    FlxState.bgColor = 4288530623;
  }
  public updateArrows(): any {
    this.upgradeArrows[0].frame = this.upgradeArrows[1].frame = this.upgradeArrows[2].frame = 0;
    this.upgradeArrows[0].x = this.upgradeArrows[1].x = this.upgradeArrows[2].x = 190;
    if (this.menuSelection < 3) {
      this.upgradeArrows[this.menuSelection].frame = 1;
      this.upgradeArrows[this.menuSelection].x = 190 + Math.sin(5 * this.totalElapsed) * 5;
    }
  }
  public updateBodyState(): any {
    this.leftHead.frame = this.rightHead.frame = this.headState;
    this.leftShoulders.frame = this.rightShoulders.frame = this.shouldersState;
    this.leftLegs.frame = this.rightLegs.frame = this.legState;
  }
  public processSelection(): any {
    if (this.menuSelection == 0 && GameData.upgradePoints >= this.headState + 1) {
      ++this.headState;
      GameData.upgradePoints -= this.headState;
      if (this.headState > this.maxBodyUpgrades) {
        this.headState = as3Int(this.maxBodyUpgrades);
      }
      FlxG.play(Assets.SndMenuChange);
    } else if (this.menuSelection == 1 && GameData.upgradePoints >= this.shouldersState + 1) {
      ++this.shouldersState;
      GameData.upgradePoints -= this.shouldersState;
      if (this.shouldersState > this.maxBodyUpgrades) {
        this.shouldersState = as3Int(this.maxBodyUpgrades);
      }
      FlxG.play(Assets.SndMenuChange);
    } else if (this.menuSelection == 2 && GameData.upgradePoints >= this.legState + 1) {
      ++this.legState;
      GameData.upgradePoints -= this.legState;
      if (this.legState > this.maxBodyUpgrades) {
        this.legState = as3Int(this.maxBodyUpgrades);
      }
      FlxG.play(Assets.SndMenuChange);
    } else if (this.menuSelection == 3) {
      if (GameData.playMusic && GameData.loopedSound != null) {
        GameData.loopedSound.stop();
        GameData.loopedSound.survive = false;
      }
      GameData.legState = as3Int(this.legState);
      GameData.shouldersState = as3Int(this.shouldersState);
      GameData.headState = as3Int(this.headState);
      GameData.gotoNextLevel();
    }
  }
  public selectLabel(param1: any): any {
    this.headLabel.color = this.shoulderLabel.color = this.legsLabel.color = this.doneLabel.color = this.inactiveColor;
    param1.color = as3Uint(this.activeColor);
    this.infoText.alignment = "left";
  }
  public override update(): any {
    this.totalElapsed += FlxG.elapsed;
    this.updateBodyState();
    this.costText.text = "Points: " + GameData.upgradePoints;
    if (this.menuSelection == 0) {
      this.selectLabel(this.headLabel);
      this.infoText.text = "HEAD\nUpgrades your charm, and allows you to earn higher scores for wreaking havoc in the race!";
      this.costText.text += "  /  Cost: " + (as3As(this.headState + 1, "int"));
      if (this.headState < this.maxBodyUpgrades) {
        this.rightHead.frame = this.leftHead.frame + 1;
      }
    }
    if (this.menuSelection == 1) {
      this.selectLabel(this.shoulderLabel);
      this.infoText.text = "SHOULDER\nUpgrades your self-esteem, which allows you to more easily get into your carsona!";
      this.costText.text += "  /  Cost: " + (as3As(this.shouldersState + 1, "int"));
      if (this.shouldersState < this.maxBodyUpgrades) {
        this.rightShoulders.frame = this.leftShoulders.frame + 1;
      }
    }
    if (this.menuSelection == 2) {
      this.selectLabel(this.legsLabel);
      this.infoText.text = "LEGS\nUpgrades your dashing speed, but slows down your ability to get into the racing flow!";
      this.costText.text += "  /  Cost: " + (as3As(this.legState + 1, "int"));
      if (this.legState < this.maxBodyUpgrades) {
        this.rightLegs.frame = this.leftLegs.frame + 1;
      }
    }
    if (this.menuSelection == 3) {
      this.selectLabel(this.doneLabel);
      this.infoText.text = "\nNEXT RACE!";
      this.infoText.alignment = "center";
      this.costText.text = "";
    }
    this.updateArrows();
    if (Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP"))) {
      --this.menuSelection;
    }
    if (Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN"))) {
      ++this.menuSelection;
    }
    if (this.menuSelection < 0) {
      this.menuSelection = 0;
    }
    if (this.menuSelection > 3) {
      this.menuSelection = 3;
    }
    if (Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X"))) {
      this.processSelection();
    }
    if (this.tilesOne.y > 320) {
      this.tilesOne.y -= 640;
    }
    if (this.tilesTwo.y > 320) {
      this.tilesTwo.y -= 640;
    }
    super.update();
  }
  public initBodies(): any {
    this.upgradeArrows = new (Array as any)();
    this.headState = as3Int(GameData.headState);
    this.legState = as3Int(GameData.legState);
    this.shouldersState = as3Int(GameData.shouldersState);
    this.leftHead = new ((getClassByName("FlxSprite") as any) as any)(135, 100);
    this.leftHead.loadGraphic(this.ImgUpgradeHead, false, false, 31);
    this.add(this.leftHead);
    this.rightHead = new ((getClassByName("FlxSprite") as any) as any)(233, 100);
    this.rightHead.loadGraphic(this.ImgUpgradeHead, false, false, 31);
    this.add(this.rightHead);
    this.leftShoulders = new ((getClassByName("FlxSprite") as any) as any)(135, 100 + this.leftHead.height);
    this.leftShoulders.loadGraphic(this.ImgUpgradeShoulders, false, false, 31);
    this.add(this.leftShoulders);
    this.rightShoulders = new ((getClassByName("FlxSprite") as any) as any)(233, 100 + this.leftHead.height);
    this.rightShoulders.loadGraphic(this.ImgUpgradeShoulders, false, false, 31);
    this.add(this.rightShoulders);
    this.leftLegs = new ((getClassByName("FlxSprite") as any) as any)(135, 100 + this.leftHead.height + this.leftShoulders.height);
    this.leftLegs.loadGraphic(this.ImgUpgradeLegs, false, false, 31);
    this.add(this.leftLegs);
    this.rightLegs = new ((getClassByName("FlxSprite") as any) as any)(233, 100 + this.leftHead.height + this.leftShoulders.height);
    this.rightLegs.loadGraphic(this.ImgUpgradeLegs, false, false, 31);
    this.add(this.rightLegs);
    this.upgradeArrows.push(this.add(new ((getClassByName("FlxSprite") as any) as any)(190, this.leftHead.y + 2)));
    (as3As(this.upgradeArrows[0], (getClassByName("FlxSprite") as any))).loadGraphic(this.ImgUpgradeArrow, false, false, 32);
    this.upgradeArrows.push(this.add(new ((getClassByName("FlxSprite") as any) as any)(190, (as3As(this.upgradeArrows[0], (getClassByName("FlxSprite") as any))).y + 30)));
    (as3As(this.upgradeArrows[1], (getClassByName("FlxSprite") as any))).loadGraphic(this.ImgUpgradeArrow, false, false, 32);
    this.upgradeArrows.push(this.add(new ((getClassByName("FlxSprite") as any) as any)(190, (as3As(this.upgradeArrows[1], (getClassByName("FlxSprite") as any))).y + 30)));
    (as3As(this.upgradeArrows[2], (getClassByName("FlxSprite") as any))).loadGraphic(this.ImgUpgradeArrow, false, false, 32);
  }
}
