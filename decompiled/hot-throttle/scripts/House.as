package
{
   import org.flixel.*;
   
   public class House extends FlxSprite
   {
      
      private var ImgHouse:Class = House_ImgHouse;
      
      public function House(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgHouse,false,false,160);
         _restart = 0;
         solid = true;
         fixed = true;
         randomFrame();
         offset.x = 7;
         offset.y = 116;
         width = 146;
         height = 43;
         x += offset.x + 4;
         y += offset.y - 8;
      }
   }
}

