package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class SmudgeBot extends Obstacle
   {
      
      private var ImgPuke:Class = SmudgeBot_ImgPuke;
      
      private var ImgRun:Class = SmudgeBot_ImgRun;
      
      public var oldVelocity:FlxPoint = new FlxPoint();
      
      public var angryTime:Number = 0;
      
      public var move_speed:Number = 100;
      
      public function SmudgeBot(param1:int, param2:int)
      {
         var _loc3_:Number = NaN;
         super(param1,param2);
         loadGraphic(this.ImgRun,true,true,48,48);
         solid = true;
         fixed = true;
         alpha = 1;
         addAnimation("run",[0,1,2,3,4,5,6,7],12);
         addAnimation("puke",[0,1,2,3,4,5,6,7,8],14,false);
         play("run");
         _loc3_ = 45.1 * FlxU.randomInt(8) / 57.2957795;
         velocity.x = Math.cos(_loc3_) * this.move_speed;
         velocity.y = Math.sin(_loc3_) * this.move_speed;
         TweenLite.delayedCall(1.8 + FlxU.random() * 4,this.puke);
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
      
      public function hitVert(param1:FlxObject) : void
      {
         if(param1.fixed == true)
         {
            velocity.y *= -1;
         }
      }
      
      override public function update() : void
      {
         super.update();
      }
      
      public function resume() : void
      {
         var _loc1_:Number = NaN;
         loadGraphic(this.ImgRun,true,true,48,48);
         play("run");
         velocity.x = this.oldVelocity.x;
         velocity.y = this.oldVelocity.y;
         x += 16;
         TweenLite.delayedCall(1.8 + FlxU.random() * 1.8,this.puke);
         _loc1_ = 45.1 * FlxU.randomInt(8) / 57.2957795;
         velocity.x = Math.cos(_loc1_) * this.move_speed;
         velocity.y = Math.sin(_loc1_) * this.move_speed;
      }
      
      override public function hitTop(param1:FlxObject, param2:Number) : void
      {
         if(velocity.y < 0)
         {
            this.hitVert(param1);
         }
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
         collideLeft = collideRight = collideTop = collideBottom = true;
         if(param1.width == 33 && param1.height == 38 || param1.width == 44 && param1.height == 32)
         {
            collideLeft = collideRight = collideTop = collideBottom = false;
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
         loadGraphic(this.ImgPuke,true,true,64,48);
         play("puke");
         this.oldVelocity.x = velocity.x;
         this.oldVelocity.y = velocity.y;
         x -= 16;
         velocity.x = velocity.y = 0;
         TweenLite.delayedCall(1.9 + FlxU.random() * 0.3,this.resume);
      }
   }
}

