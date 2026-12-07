package
{
   import org.flixel.*;
   
   public class FenceHor extends FlxSprite
   {
      
      private var ImgFenceHor:Class = FenceHor_ImgFenceHor;
      
      public function FenceHor(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgFenceHor,false,false);
         solid = true;
         fixed = true;
      }
   }
}

