package
{
   import org.flixel.*;
   
   public class SnapClam extends Obstacle
   {
      
      private var ImgClam:Class = SnapClam_ImgClam;
      
      public var angryTime:Number = 0;
      
      public function SnapClam(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgClam,false,false,48,32);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         addAnimation("idle",[0],12);
         addAnimation("snap",[0,1,2,3,4,5,6,7],18);
         play("idle");
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.angryTime <= 0)
         {
            play("snap");
            this.angryTime = 0.4;
         }
      }
      
      override public function update() : void
      {
         super.update();
         if(this.angryTime > 0)
         {
            this.angryTime -= FlxG.elapsed;
            if(this.angryTime <= 0)
            {
               play("idle");
            }
         }
      }
   }
}

