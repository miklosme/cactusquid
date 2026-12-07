package
{
   import org.flixel.*;
   
   public class Bike extends Obstacle
   {
      
      private var ImgBike:Class = Bike_ImgBike;
      
      public function Bike(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgBike,false,false,32);
         _restart = 0;
         alpha = 1;
         solid = true;
         fixed = true;
      }
   }
}

