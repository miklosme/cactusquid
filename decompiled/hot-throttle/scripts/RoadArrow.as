package
{
   import org.flixel.*;
   
   public class RoadArrow extends FlxSprite
   {
      
      private var ImgArrow:Class = RoadArrow_ImgArrow;
      
      public function RoadArrow(param1:int, param2:int, param3:Number = 0, param4:Number = 1, param5:Number = 1)
      {
         super(param1,param2);
         loadGraphic(this.ImgArrow,false,false,32);
         _restart = 0;
         scale.x = param4;
         scale.y = param5;
         solid = true;
         fixed = true;
         angle = param3;
      }
   }
}

