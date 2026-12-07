package
{
   import org.flixel.*;
   
   public class BeachObstacle extends Obstacle
   {
      
      private var ImgEmptySunchair:Class = BeachObstacle_ImgEmptySunchair;
      
      private var ImgGirlInSunchair:Class = BeachObstacle_ImgGirlInSunchair;
      
      private var ImgParasol:Class = BeachObstacle_ImgParasol;
      
      public function BeachObstacle(param1:int, param2:int, param3:int = 0)
      {
         super(param1,param2);
         if(param3 == 0)
         {
            loadGraphic(this.ImgEmptySunchair,false,true,48,32);
         }
         else if(param3 == 1)
         {
            loadGraphic(this.ImgGirlInSunchair,false,true,48,32);
         }
         else if(param3 == 2)
         {
            loadGraphic(this.ImgParasol,false,true,64,64);
         }
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         randomFrame();
         if(FlxU.randomInt(6) > 3)
         {
            facing = LEFT;
         }
      }
   }
}

