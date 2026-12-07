package
{
   import com.adultswim.Preroll.*;
   import com.greensock.*;
   import org.flixel.*;
   
   public class UpgradeState extends FlxState
   {
      
      private var rightLegs:FlxSprite;
      
      private var activeColor:uint = 4294967295;
      
      public var tilesTwo:FlxSprite;
      
      private var ImgMoreGames:Class = UpgradeState_ImgMoreGames;
      
      public var leftRect:FlxSprite;
      
      private var ImgUpgradeTiles:Class = UpgradeState_ImgUpgradeTiles;
      
      private var ImgUpgradeArrow:Class = UpgradeState_ImgUpgradeArrow;
      
      public var headState:int = 0;
      
      private var leftShoulders:FlxSprite;
      
      private var rightShoulders:FlxSprite;
      
      private var totalElapsed:Number = 0;
      
      public var costText:FlxText;
      
      private var rightHead:FlxSprite;
      
      public var maxBodyUpgrades:int = 3;
      
      public var tilesOne:FlxSprite;
      
      public var legState:int = 0;
      
      private var ImgUpgradeTextBox:Class = UpgradeState_ImgUpgradeTextBox;
      
      public var debugText:FlxText;
      
      private var leftHead:FlxSprite;
      
      public var rightRect:FlxSprite;
      
      public var bottomTextBox:FlxSprite;
      
      public var shoulderLabel:FlxText;
      
      public var bottomBorder:FlxSprite;
      
      private var inactiveColor:uint = 4291611852;
      
      private var ImgUpgradeLegs:Class = UpgradeState_ImgUpgradeLegs;
      
      public var doneLabel:FlxText;
      
      private var ImgMoreGames2:Class = UpgradeState_ImgMoreGames2;
      
      public var upgradeArrows:Array;
      
      public var legsLabel:FlxText;
      
      public var topTextBox:FlxSprite;
      
      private var leftLegs:FlxSprite;
      
      private var ImgTopUpgradeBorder:Class = UpgradeState_ImgTopUpgradeBorder;
      
      private var ImgBottomUpgradeBorder:Class = UpgradeState_ImgBottomUpgradeBorder;
      
      private var ImgUpgradeShoulders:Class = UpgradeState_ImgUpgradeShoulders;
      
      public var moreGames:FlxButton;
      
      private var menuSelection:int = 0;
      
      public var topBorder:FlxSprite;
      
      public var headLabel:FlxText;
      
      private var ImgUpgradeHead:Class = UpgradeState_ImgUpgradeHead;
      
      public var infoText:FlxText;
      
      private var ImgUpgradeRect:Class = UpgradeState_ImgUpgradeRect;
      
      public var shouldersState:int = 0;
      
      public function UpgradeState()
      {
         super();
      }
      
      public function clickedMoreGames() : void
      {
         FlxU.openURL("http://games.adultswim.com/?cid=GAME_Ext_hotthrottle_" + GlobalVarContainer.vars.strDomain + "_upgrades");
      }
      
      override public function create() : void
      {
         var _loc1_:int = 0;
         this.debugText = new FlxText(10,10,200,"");
         this.tilesOne = new FlxSprite(0,0,this.ImgUpgradeTiles);
         this.tilesTwo = new FlxSprite(0,-320,this.ImgUpgradeTiles);
         this.tilesOne.velocity.y = this.tilesTwo.velocity.y = 50;
         add(this.tilesOne);
         add(this.tilesTwo);
         this.topTextBox = new FlxSprite(0,55,this.ImgUpgradeTextBox);
         this.bottomTextBox = new FlxSprite(0,72,this.ImgUpgradeTextBox);
         add(this.topTextBox);
         add(this.bottomTextBox);
         this.leftRect = new FlxSprite(0,47,this.ImgUpgradeRect);
         this.rightRect = new FlxSprite(400 - 63,47,this.ImgUpgradeRect);
         add(this.leftRect);
         add(this.rightRect);
         this.headLabel = new FlxText(81,56,60,"HEAD");
         this.headLabel.shadow = 1;
         this.headLabel.alignment = "center";
         this.headLabel.color = this.inactiveColor;
         add(this.headLabel);
         this.shoulderLabel = new FlxText(143,56,60,"SHOULDER");
         this.shoulderLabel.shadow = 1;
         this.shoulderLabel.alignment = "center";
         this.shoulderLabel.color = this.inactiveColor;
         add(this.shoulderLabel);
         this.legsLabel = new FlxText(204,56,60,"LEGS");
         this.legsLabel.shadow = 1;
         this.legsLabel.alignment = "center";
         this.legsLabel.color = this.inactiveColor;
         add(this.legsLabel);
         this.doneLabel = new FlxText(256,56,60,"DONE");
         this.doneLabel.shadow = 1;
         this.doneLabel.alignment = "center";
         this.doneLabel.color = this.inactiveColor;
         add(this.doneLabel);
         this.infoText = new FlxText(75,205,249,"");
         this.infoText.shadow = 1;
         add(this.infoText);
         this.costText = new FlxText(143,73,160,"Points: " + GameData.upgradePoints);
         this.costText.shadow = 1;
         this.costText.alignment = "right";
         this.costText.color = 4294967040;
         add(this.costText);
         this.initBodies();
         this.topBorder = new FlxSprite(0,0,this.ImgTopUpgradeBorder);
         this.bottomBorder = new FlxSprite(0,253,this.ImgBottomUpgradeBorder);
         add(this.topBorder);
         add(this.bottomBorder);
         this.moreGames = new FlxButton(20,258,this.clickedMoreGames);
         this.moreGames.loadGraphic(new FlxSprite(0,0,this.ImgMoreGames2),new FlxSprite(0,0,this.ImgMoreGames));
         this.moreGames.scrollFactor.x = this.moreGames.scrollFactor.y = 0;
         this.moreGames.x = 200 - this.moreGames.width / 2;
         add(this.moreGames);
         FlxState.bgColor = 4288530623;
      }
      
      public function updateArrows() : void
      {
         this.upgradeArrows[0].frame = this.upgradeArrows[1].frame = this.upgradeArrows[2].frame = 0;
         this.upgradeArrows[0].x = this.upgradeArrows[1].x = this.upgradeArrows[2].x = 190;
         if(this.menuSelection < 3)
         {
            this.upgradeArrows[this.menuSelection].frame = 1;
            this.upgradeArrows[this.menuSelection].x = 190 + Math.sin(5 * this.totalElapsed) * 5;
         }
      }
      
      public function updateBodyState() : void
      {
         this.leftHead.frame = this.rightHead.frame = this.headState;
         this.leftShoulders.frame = this.rightShoulders.frame = this.shouldersState;
         this.leftLegs.frame = this.rightLegs.frame = this.legState;
      }
      
      public function processSelection() : void
      {
         if(this.menuSelection == 0 && GameData.upgradePoints >= this.headState + 1)
         {
            ++this.headState;
            GameData.upgradePoints -= this.headState;
            if(this.headState > this.maxBodyUpgrades)
            {
               this.headState = this.maxBodyUpgrades;
            }
            FlxG.play(Assets.SndMenuChange);
         }
         else if(this.menuSelection == 1 && GameData.upgradePoints >= this.shouldersState + 1)
         {
            ++this.shouldersState;
            GameData.upgradePoints -= this.shouldersState;
            if(this.shouldersState > this.maxBodyUpgrades)
            {
               this.shouldersState = this.maxBodyUpgrades;
            }
            FlxG.play(Assets.SndMenuChange);
         }
         else if(this.menuSelection == 2 && GameData.upgradePoints >= this.legState + 1)
         {
            ++this.legState;
            GameData.upgradePoints -= this.legState;
            if(this.legState > this.maxBodyUpgrades)
            {
               this.legState = this.maxBodyUpgrades;
            }
            FlxG.play(Assets.SndMenuChange);
         }
         else if(this.menuSelection == 3)
         {
            if(GameData.playMusic && GameData.loopedSound != null)
            {
               GameData.loopedSound.stop();
               GameData.loopedSound.survive = false;
            }
            GameData.legState = this.legState;
            GameData.shouldersState = this.shouldersState;
            GameData.headState = this.headState;
            GameData.gotoNextLevel();
         }
      }
      
      public function selectLabel(param1:FlxText) : void
      {
         this.headLabel.color = this.shoulderLabel.color = this.legsLabel.color = this.doneLabel.color = this.inactiveColor;
         param1.color = this.activeColor;
         this.infoText.alignment = "left";
      }
      
      override public function update() : void
      {
         this.totalElapsed += FlxG.elapsed;
         this.updateBodyState();
         this.costText.text = "Points: " + GameData.upgradePoints;
         if(this.menuSelection == 0)
         {
            this.selectLabel(this.headLabel);
            this.infoText.text = "HEAD\nUpgrades your charm, and allows you to earn higher scores for wreaking havoc in the race!";
            this.costText.text += "  /  Cost: " + (this.headState + 1 as int);
            if(this.headState < this.maxBodyUpgrades)
            {
               this.rightHead.frame = this.leftHead.frame + 1;
            }
         }
         if(this.menuSelection == 1)
         {
            this.selectLabel(this.shoulderLabel);
            this.infoText.text = "SHOULDER\nUpgrades your self-esteem, which allows you to more easily get into your carsona!";
            this.costText.text += "  /  Cost: " + (this.shouldersState + 1 as int);
            if(this.shouldersState < this.maxBodyUpgrades)
            {
               this.rightShoulders.frame = this.leftShoulders.frame + 1;
            }
         }
         if(this.menuSelection == 2)
         {
            this.selectLabel(this.legsLabel);
            this.infoText.text = "LEGS\nUpgrades your dashing speed, but slows down your ability to get into the racing flow!";
            this.costText.text += "  /  Cost: " + (this.legState + 1 as int);
            if(this.legState < this.maxBodyUpgrades)
            {
               this.rightLegs.frame = this.leftLegs.frame + 1;
            }
         }
         if(this.menuSelection == 3)
         {
            this.selectLabel(this.doneLabel);
            this.infoText.text = "\nNEXT RACE!";
            this.infoText.alignment = "center";
            this.costText.text = "";
         }
         this.updateArrows();
         if(Boolean(FlxG.keys.justPressed("LEFT")) || Boolean(FlxG.keys.justPressed("UP")))
         {
            --this.menuSelection;
         }
         if(Boolean(FlxG.keys.justPressed("RIGHT")) || Boolean(FlxG.keys.justPressed("DOWN")))
         {
            ++this.menuSelection;
         }
         if(this.menuSelection < 0)
         {
            this.menuSelection = 0;
         }
         if(this.menuSelection > 3)
         {
            this.menuSelection = 3;
         }
         if(Boolean(FlxG.keys.justPressed("ENTER")) || Boolean(FlxG.keys.justPressed("X")))
         {
            this.processSelection();
         }
         if(this.tilesOne.y > 320)
         {
            this.tilesOne.y -= 640;
         }
         if(this.tilesTwo.y > 320)
         {
            this.tilesTwo.y -= 640;
         }
         super.update();
      }
      
      public function initBodies() : void
      {
         this.upgradeArrows = new Array();
         this.headState = GameData.headState;
         this.legState = GameData.legState;
         this.shouldersState = GameData.shouldersState;
         this.leftHead = new FlxSprite(135,100);
         this.leftHead.loadGraphic(this.ImgUpgradeHead,false,false,31);
         add(this.leftHead);
         this.rightHead = new FlxSprite(233,100);
         this.rightHead.loadGraphic(this.ImgUpgradeHead,false,false,31);
         add(this.rightHead);
         this.leftShoulders = new FlxSprite(135,100 + this.leftHead.height);
         this.leftShoulders.loadGraphic(this.ImgUpgradeShoulders,false,false,31);
         add(this.leftShoulders);
         this.rightShoulders = new FlxSprite(233,100 + this.leftHead.height);
         this.rightShoulders.loadGraphic(this.ImgUpgradeShoulders,false,false,31);
         add(this.rightShoulders);
         this.leftLegs = new FlxSprite(135,100 + this.leftHead.height + this.leftShoulders.height);
         this.leftLegs.loadGraphic(this.ImgUpgradeLegs,false,false,31);
         add(this.leftLegs);
         this.rightLegs = new FlxSprite(233,100 + this.leftHead.height + this.leftShoulders.height);
         this.rightLegs.loadGraphic(this.ImgUpgradeLegs,false,false,31);
         add(this.rightLegs);
         this.upgradeArrows.push(add(new FlxSprite(190,this.leftHead.y + 2)));
         (this.upgradeArrows[0] as FlxSprite).loadGraphic(this.ImgUpgradeArrow,false,false,32);
         this.upgradeArrows.push(add(new FlxSprite(190,(this.upgradeArrows[0] as FlxSprite).y + 30)));
         (this.upgradeArrows[1] as FlxSprite).loadGraphic(this.ImgUpgradeArrow,false,false,32);
         this.upgradeArrows.push(add(new FlxSprite(190,(this.upgradeArrows[1] as FlxSprite).y + 30)));
         (this.upgradeArrows[2] as FlxSprite).loadGraphic(this.ImgUpgradeArrow,false,false,32);
      }
   }
}

