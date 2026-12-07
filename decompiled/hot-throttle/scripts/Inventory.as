package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Inventory extends FlxObject
   {
      
      public var items:Array;
      
      private var ImgFart:Class = Inventory_ImgFart;
      
      public var myLayer:FlxGroup;
      
      public var parent:Runner;
      
      public var itemDisplay:Array;
      
      public var yHeight:Number = 0;
      
      public var displayInventory:Boolean = true;
      
      public function Inventory(param1:Runner, param2:FlxGroup)
      {
         super();
         this.myLayer = param2;
         this.parent = param1;
         x = this.parent.x;
         y = this.parent.y;
         this.itemDisplay = new Array();
         this.itemDisplay.push(param2.add(new InventoryPip(x,y + 40)));
         this.itemDisplay.push(param2.add(new InventoryPip(x + 12,y + 40)));
         this.itemDisplay.push(param2.add(new InventoryPip(x + 24,y + 40)));
      }
      
      public function push() : void
      {
         if(this.itemDisplay[0].frame == 0)
         {
            this.itemDisplay[0].frame = 1 + FlxU.randomInt(3);
         }
         else if(this.itemDisplay[1].frame == 0)
         {
            this.itemDisplay[1].frame = 1 + FlxU.randomInt(3);
         }
         else if(this.itemDisplay[2].frame == 0)
         {
            this.itemDisplay[2].frame = 1 + FlxU.randomInt(3);
         }
      }
      
      public function useKnife() : void
      {
         var _loc1_:TempObstacle = null;
         var _loc2_:TempObstacle = null;
         var _loc3_:TempObstacle = null;
         FlxG.play(Assets.SndThrowKnife);
         _loc1_ = (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,4);
         _loc1_.setVelocity(this.parent.move_angle,this.parent.move_speed + 400);
         _loc1_.angularVelocity = 520;
         _loc1_.lifeTime = 2;
         _loc2_ = (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,4);
         _loc2_.setVelocity(this.parent.move_angle - 0.13,this.parent.move_speed + 400);
         _loc2_.angularVelocity = 520;
         _loc2_.lifeTime = 2;
         _loc3_ = (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,4);
         _loc3_.setVelocity(this.parent.move_angle + 0.13,this.parent.move_speed + 400);
         _loc3_.angularVelocity = 480;
         _loc3_.lifeTime = 2;
      }
      
      public function useBeer() : void
      {
         FlxG.play(Assets.SndThrowBeer);
         (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createBeer(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,this.parent.move_angle,this.parent.move_speed + 400);
         (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createBeer(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,this.parent.move_angle - 0.13,this.parent.move_speed + 400);
         (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createBeer(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,this.parent.move_angle + 0.13,this.parent.move_speed + 400);
      }
      
      override public function update() : void
      {
         x = this.parent.x - 2;
         y = this.parent.y + 40;
         this.yHeight = y;
         this.itemDisplay[0].x = x + 0;
         this.itemDisplay[0].y = y;
         this.itemDisplay[1].x = x + 12;
         this.itemDisplay[1].y = y;
         this.itemDisplay[2].x = x + 24;
         this.itemDisplay[2].y = y;
      }
      
      public function swap() : void
      {
         var _loc1_:int = 0;
         if(this.itemDisplay[0].frame != 0 && this.itemDisplay[1].frame != 0 && this.itemDisplay[2].frame != 0)
         {
            _loc1_ = int(this.itemDisplay[0].frame);
            this.itemDisplay[0].frame = this.itemDisplay[1].frame;
            this.itemDisplay[1].frame = this.itemDisplay[2].frame;
            this.itemDisplay[2].frame = _loc1_;
            FlxG.play(Assets.SndMenuChange);
         }
         else if(this.itemDisplay[0].frame != 0 && this.itemDisplay[1].frame != 0)
         {
            _loc1_ = int(this.itemDisplay[0].frame);
            this.itemDisplay[0].frame = this.itemDisplay[1].frame;
            this.itemDisplay[1].frame = _loc1_;
            FlxG.play(Assets.SndMenuChange);
         }
      }
      
      public function useItem() : void
      {
         var _loc2_:TempObstacle = null;
         var _loc1_:int = this.pop();
         if(_loc1_ == 2)
         {
            this.useBeer();
         }
         else if(_loc1_ == 3)
         {
            this.useFart();
         }
         else if(_loc1_ == 4)
         {
            this.useKnife();
         }
         else
         {
            _loc2_ = (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(this.parent.x + this.parent.racerCenter.x,this.parent.y + this.parent.racerCenter.y,_loc1_);
            _loc2_.angle = _loc2_.velocity.x = _loc2_.velocity.y = _loc2_.acceleration.x = _loc2_.acceleration.y = 0;
            FlxG.play(Assets.SndShit2);
         }
      }
      
      public function pop() : int
      {
         var _loc1_:int = int(this.itemDisplay[0].frame);
         if(this.itemDisplay[0].frame != 0)
         {
            this.itemDisplay[0].frame = this.itemDisplay[1].frame;
            this.itemDisplay[1].frame = this.itemDisplay[2].frame;
            this.itemDisplay[2].frame = 0;
         }
         return _loc1_;
      }
      
      public function useFart() : void
      {
         var _loc1_:TempObstacle = null;
         var _loc2_:int = 0;
         _loc2_ = int(FlxU.randomInt(3));
         if(_loc2_ == 0)
         {
            FlxG.play(Assets.SndFart1);
         }
         else if(_loc2_ == 1)
         {
            FlxG.play(Assets.SndFart2);
         }
         else if(_loc2_ == 2)
         {
            FlxG.play(Assets.SndFart3);
         }
         _loc2_ = 0;
         while(_loc2_ < 4)
         {
            _loc1_ = (this.parent.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(this.parent.x + this.parent.racerCenter.x - 2 + FlxU.randomInt(4),this.parent.y + this.parent.racerCenter.y - 2 + FlxU.randomInt(4),4);
            _loc1_.loadGraphic(this.ImgFart);
            _loc1_.obstacleType = 4;
            _loc1_.spawnTimer = 0.4;
            _loc1_.scale.x = _loc1_.scale.y = 1;
            _loc1_.velocity.x = _loc1_.velocity.y = 0;
            _loc1_.acceleration.x = _loc1_.acceleration.y = 0;
            TweenLite.to(_loc1_,0.5,{
               "x":_loc1_.x - 40 + FlxU.randomInt(80),
               "y":_loc1_.y - 40 + FlxU.randomInt(80)
            });
            _loc1_.angularVelocity = 65 + FlxU.randomInt(65);
            if(FlxU.randomInt(10) > 5)
            {
               _loc1_.angularVelocity *= -1;
            }
            _loc1_.angle = FlxU.randomInt(360);
            _loc1_.color = 4286078551;
            _loc2_++;
         }
      }
   }
}

