package
{
   import org.flixel.*;
   
   public class Woman extends Obstacle
   {
      
      private var ImgWomanAngry:Class = Woman_ImgWomanAngry;
      
      public var walkSpeed:Number = 48;
      
      private var ImgWomanWalk:Class = Woman_ImgWomanWalk;
      
      public var angryTime:Number = 0;
      
      public function Woman(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgWomanWalk,true,true,32,36);
         solid = true;
         fixed = false;
         alpha = 1;
         velocity.x = this.walkSpeed;
         addAnimation("walk",[0,1,2,3],10);
         addAnimation("knocked",[0,1,2,3],12);
         play("walk");
      }
      
      override public function hitObject(param1:FlxObject) : void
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
      
      override public function update() : void
      {
         super.update();
         if(this.angryTime > 0)
         {
            this.angryTime -= FlxG.elapsed;
            velocity.x = 0;
            if(this.angryTime <= 0)
            {
               loadGraphic(this.ImgWomanWalk,true,true,32,36);
               play("walk");
               velocity.x = this.walkSpeed;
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
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.angryTime <= 0)
         {
            loadGraphic(this.ImgWomanAngry,true,true,32,36);
            play("knocked");
            this.angryTime = 1.5;
         }
      }
   }
}

