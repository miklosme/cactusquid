package
{
   import org.flixel.*;
   
   public class Gate extends FlxSprite
   {
      
      private var ImgGate:Class = Gate_ImgGate;
      
      public function Gate(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgGate,false,false,32,32);
         _restart = 0;
         solid = true;
         fixed = true;
      }
   }
}

