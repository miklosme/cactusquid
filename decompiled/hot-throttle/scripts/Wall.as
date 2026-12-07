package
{
   import org.flixel.*;
   
   public class Wall extends FlxSprite
   {
      
      public function Wall(param1:int, param2:int, param3:int, param4:int)
      {
         super(param1,param2);
         _restart = 0;
         solid = true;
         fixed = true;
         width = param3;
         height = param4;
         alpha = 0;
      }
   }
}

