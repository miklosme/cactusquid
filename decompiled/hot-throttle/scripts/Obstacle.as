package
{
   import org.flixel.*;
   
   public class Obstacle extends BEObj
   {
      
      private var ImgWaypoint:Class = Obstacle_ImgWaypoint;
      
      public var obstacleType:int = 0;
      
      public function Obstacle(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgWaypoint,false,false,32);
         _restart = 0;
         alpha = 0;
         this.obstacleType = 0;
         solid = true;
         fixed = true;
      }
      
      override public function hitRight(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      override public function hitTop(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      override public function hitBottom(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      override public function hitLeft(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      public function hitObject(param1:FlxObject) : void
      {
      }
      
      public function runnerCollide(param1:Runner = null) : void
      {
      }
      
      public function obstacleCollide(param1:Obstacle) : void
      {
      }
   }
}

