package
{
   import org.flixel.*;
   
   public class Goal extends FlxSprite
   {
      
      private var ImgDiagonalGoal:Class = Goal_ImgDiagonalGoal;
      
      private var ImgGoal:Class = Goal_ImgGoal;
      
      public function Goal(param1:int, param2:int, param3:int = 0)
      {
         super(param1,param2);
         if(param3 == 0)
         {
            loadGraphic(this.ImgGoal,false,false,96);
         }
         else
         {
            loadGraphic(this.ImgDiagonalGoal,false,false,96);
            y -= 64;
            x -= 18;
         }
         _restart = 0;
         solid = false;
         fixed = true;
      }
   }
}

