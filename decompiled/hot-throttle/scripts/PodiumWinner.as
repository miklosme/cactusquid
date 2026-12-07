package
{
   import org.flixel.*;
   
   public class PodiumWinner extends FlxSprite
   {
      
      private var ImgWinner:Class = PodiumWinner_ImgWinner;
      
      public var name:FlxText;
      
      public function PodiumWinner(param1:int, param2:int, param3:String)
      {
         super(param1,param2);
         loadGraphic(this.ImgWinner,false,false,64);
         solid = false;
         fixed = true;
         addAnimation("dance",[0,1,2,3],7 + FlxU.randomInt(4));
         play("dance");
         this.name = new FlxText(x - 34,y + 70,128,param3).setFormat(null,8,16777215,"center",0);
         this.name.shadow = 1;
      }
   }
}

