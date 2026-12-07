package
{
   import org.flixel.*;
   
   public class FenceVert extends FlxSprite
   {
      
      private var ImgFenceVert:Class = FenceVert_ImgFenceVert;
      
      public function FenceVert(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgFenceVert,false,false,32);
         solid = true;
         fixed = true;
         width = 4;
         offset.x = 3;
      }
   }
}

