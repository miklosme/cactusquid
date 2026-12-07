package
{
   import org.flixel.*;
   
   public class Container extends FlxSprite
   {
      
      private var ImgContainer:Class = Container_ImgContainer;
      
      public function Container(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgContainer,false,false,64,96);
         _restart = 0;
         solid = true;
         fixed = true;
      }
   }
}

