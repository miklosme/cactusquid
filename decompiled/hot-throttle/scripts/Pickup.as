package
{
   import org.flixel.*;
   
   public class Pickup extends Obstacle
   {
      
      public var respawnTimer:Number = 5;
      
      private var ImgPickup:Class = Pickup_ImgPickup;
      
      public function Pickup(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgPickup,true,false,20,20);
         solid = true;
         fixed = true;
         alpha = 1;
         obstacleType = 1;
         addAnimation("idle",[0,1,2,3,4,5,6,7],10 + FlxU.randomInt(5),true);
         play("idle");
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
      
      override public function update() : void
      {
         super.update();
         this.respawnTimer -= FlxG.elapsed;
         if(this.respawnTimer < 0)
         {
            alpha = 1;
         }
      }
      
      public function pickedUp(param1:Runner) : void
      {
         alpha = 0;
         this.respawnTimer = 3.5;
         if(param1.human)
         {
            FlxG.play(Assets.SndPickUpPowerup);
         }
      }
   }
}

