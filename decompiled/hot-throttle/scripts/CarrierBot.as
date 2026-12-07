package
{
   import org.flixel.*;
   
   public class CarrierBot extends Obstacle
   {
      
      public var nextSmoke:Number = 100;
      
      public var walkSpeed:Number = 150;
      
      public var smoking:Boolean = false;
      
      public var angryTime:Number = 0;
      
      private var ImgCarrierSmoke:Class = CarrierBot_ImgCarrierSmoke;
      
      private var ImgCarrierWalk:Class = CarrierBot_ImgCarrierWalk;
      
      public function CarrierBot(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgCarrierWalk,true,true,96,96);
         solid = true;
         fixed = false;
         alpha = 1;
         velocity.x = this.walkSpeed;
         offset.y = height / 2;
         this.nextSmoke = 1 + FlxU.randomInt(8);
         addAnimation("walk",[0,1,2,3,4,5,6,7,8,9],20);
         addAnimation("smoke",[0,1,2,3,4,5,6,7,8,9,10,11,12],9,false);
         play("walk");
      }
      
      override public function update() : void
      {
         super.update();
         this.nextSmoke -= FlxG.elapsed;
         yHeight = y + 50;
         if(this.nextSmoke <= 0 && this.smoking == false)
         {
            this.smoking = true;
            loadGraphic(this.ImgCarrierSmoke,true,true,96,96);
            play("smoke");
            this.walkSpeed = -velocity.x;
            velocity.x = 0;
         }
         if(this.smoking == true && finished)
         {
            this.smoking = false;
            this.nextSmoke = 1 + FlxU.randomInt(8);
            loadGraphic(this.ImgCarrierWalk,true,true,96,96);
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
   }
}

