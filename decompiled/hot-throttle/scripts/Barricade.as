package
{
   import org.flixel.*;
   
   public class Barricade extends Obstacle
   {
      
      private var ImgBarricade:Class = Barricade_ImgBarricade;
      
      public function Barricade(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgBarricade,false,false,32);
         _restart = 0;
         alpha = 1;
         solid = true;
         fixed = true;
      }
   }
}

