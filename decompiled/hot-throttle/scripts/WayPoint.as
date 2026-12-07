package
{
   import org.flixel.*;
   
   public class WayPoint extends FlxSprite
   {
      
      private var ImgWaypoint:Class = WayPoint_ImgWaypoint;
      
      public function WayPoint(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgWaypoint,false,false,32);
         _restart = 0;
         alpha = 0;
         solid = false;
         fixed = true;
      }
   }
}

