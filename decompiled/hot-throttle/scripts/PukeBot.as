package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class PukeBot extends Obstacle
   {
      
      private var ImgPuke:Class = PukeBot_ImgPuke;
      
      private var ImgRun:Class = PukeBot_ImgRun;
      
      public var oldVelocity:FlxPoint = new FlxPoint();
      
      public var angryTime:Number = 0;
      
      public var move_speed:Number = 50;
      
      public function PukeBot(param1:int, param2:int)
      {
         var _loc3_:Number = NaN;
         super(param1,param2);
         loadGraphic(this.ImgRun,true,true,64,72);
         solid = true;
         fixed = true;
         alpha = 1;
         addAnimation("run",[0,1,2,3,4,5,6],10);
         addAnimation("puke",[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],16,false);
         play("run");
         _loc3_ = (45 + 90 * FlxU.randomInt(10)) / 57.2957795;
         velocity.x = Math.cos(_loc3_) * this.move_speed;
         velocity.y = Math.sin(_loc3_) * this.move_speed;
         TweenLite.delayedCall(1.8 + FlxU.random() * 4,this.puke);
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
         if(param1.fixed == true)
         {
            if(velocity.x < 0)
            {
               facing = LEFT;
            }
            else
            {
               facing = RIGHT;
            }
         }
      }
      
      public function hitVert(param1:FlxObject) : void
      {
         if(param1.fixed == true)
         {
            velocity.y *= -1;
            if(velocity.x < 0)
            {
               facing = LEFT;
            }
            else
            {
               facing = RIGHT;
            }
         }
      }
      
      override public function destroy() : void
      {
         super.destroy();
         TweenLite.killDelayedCallsTo(this.puke);
         TweenLite.killDelayedCallsTo(this.resume);
         TweenLite.killDelayedCallsTo(this.makePuke);
      }
      
      override public function update() : void
      {
         super.update();
      }
      
      public function makePuke() : void
      {
         var _loc1_:int = -2;
         if(facing == RIGHT)
         {
            _loc1_ += 23;
         }
         (GameData.playstate.tempObstacles.getFirstAvail() as TempObstacle).createVomitPuddle(x + _loc1_,y + 50,4294918399,5);
      }
      
      override public function hitTop(param1:FlxObject, param2:Number) : void
      {
         if(velocity.y < 0)
         {
            this.hitVert(param1);
         }
      }
      
      public function resume() : void
      {
         loadGraphic(this.ImgRun,true,true,64,72);
         play("run");
         velocity.x = this.oldVelocity.x;
         velocity.y = this.oldVelocity.y;
         TweenLite.delayedCall(1.8 + FlxU.random() * 4,this.puke);
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
      
      override public function hitRight(param1:FlxObject, param2:Number) : void
      {
         if(velocity.x > 0)
         {
            this.hitHor(param1);
         }
      }
      
      public function hitHor(param1:FlxObject) : void
      {
         if(param1.fixed == true)
         {
            velocity.x *= -1;
            if(velocity.x < 0)
            {
               facing = LEFT;
            }
            else
            {
               facing = RIGHT;
            }
         }
      }
      
      override public function hitLeft(param1:FlxObject, param2:Number) : void
      {
         if(velocity.x < 0)
         {
            this.hitHor(param1);
         }
      }
      
      override public function preCollide(param1:FlxObject) : void
      {
         if(param1.width == 33 && param1.height == 38 || param1.width == 44 && param1.height == 32)
         {
            collideLeft = collideRight = collideTop = collideBottom = false;
         }
         else
         {
            collideLeft = collideRight = collideTop = collideBottom = true;
         }
         super.preCollide(param1);
      }
      
      override public function hitBottom(param1:FlxObject, param2:Number) : void
      {
         if(velocity.y > 0)
         {
            this.hitVert(param1);
         }
      }
      
      public function puke() : void
      {
         loadGraphic(this.ImgPuke,true,true,64,72);
         play("puke");
         this.oldVelocity.x = velocity.x;
         this.oldVelocity.y = velocity.y;
         velocity.x = velocity.y = 0;
         TweenLite.delayedCall(1.9 + FlxU.random() * 0.3,this.resume);
         TweenLite.delayedCall(0.75,this.makePuke);
      }
   }
}

