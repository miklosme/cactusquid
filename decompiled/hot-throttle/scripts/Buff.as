package
{
   import org.flixel.*;
   
   public class Buff extends Obstacle
   {
      
      public var angryTime:Number = 0;
      
      private var ImgBuff:Class = Buff_ImgBuff;
      
      public var walkSpeed:Number = 64;
      
      public function Buff(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgBuff,true,true,32,48);
         solid = true;
         fixed = true;
         alpha = 1;
         velocity.x = this.walkSpeed;
         addAnimation("walk",[0,1,2,3],10);
         play("walk");
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
         if(param1.fixed == true)
         {
            velocity.x = -velocity.x;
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
      
      override public function update() : void
      {
         super.update();
      }
      
      override public function preCollide(param1:FlxObject) : void
      {
         if(param1.width == 33 && param1.height == 38)
         {
            collideLeft = collideRight = false;
         }
         else
         {
            collideLeft = collideRight = true;
         }
         super.preCollide(param1);
      }
   }
}

