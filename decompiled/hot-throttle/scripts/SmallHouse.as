package
{
   import org.flixel.*;
   
   public class SmallHouse extends FlxSprite
   {
      
      private var ImgFoodCart:Class = SmallHouse_ImgFoodCart;
      
      private var ImgSmallHouse:Class = SmallHouse_ImgSmallHouse;
      
      public function SmallHouse(param1:int, param2:int, param3:int = 0)
      {
         super(param1,param2);
         if(param3 == 0)
         {
            loadGraphic(this.ImgSmallHouse,false,false,160);
         }
         else
         {
            loadGraphic(this.ImgFoodCart,false,false,160);
         }
         _restart = 0;
         solid = true;
         fixed = true;
         randomFrame();
      }
   }
}

