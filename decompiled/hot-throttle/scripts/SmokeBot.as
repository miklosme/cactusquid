package
{
   import org.flixel.*;
   
   public class SmokeBot extends Obstacle
   {
      
      private var ImgSmokeBotAngry:Class = SmokeBot_ImgSmokeBotAngry;
      
      private var ImgSmokeBot:Class = SmokeBot_ImgSmokeBot;
      
      public var angryTime:Number = 0;
      
      public function SmokeBot(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgSmokeBot,false,false,32,40);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         y += 40;
         addAnimation("idle",[0,1,2,3,4,5,6,7,8,9,10],6 + FlxU.randomInt(6));
         addAnimation("knocked",[0,1,2,3],15);
         play("idle");
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.angryTime <= 0)
         {
            loadGraphic(this.ImgSmokeBotAngry,false,false,32,40);
            play("knocked");
            this.angryTime = 1.5;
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
               loadGraphic(this.ImgSmokeBot,false,false,32,40);
               play("idle");
            }
         }
      }
   }
}

