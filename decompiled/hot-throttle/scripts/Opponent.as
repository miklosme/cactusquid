package
{
   import org.flixel.*;
   
   public class Opponent extends Runner
   {
      
      public var skill:Number = 0;
      
      public var my_accel:Number = 0.08;
      
      public var stun_time:Number = 0;
      
      public function Opponent(param1:int, param2:int, param3:Array, param4:ParticleGenerator, param5:int = 0)
      {
         super(param1,param2,param3,param4);
         this.my_accel = (0.08 + FlxU.random() * 0.03) * 40;
         this.skill = FlxU.random() * 35;
         waypoint_distance_threshold = 150;
         human = false;
         id = param5;
         beType = 1;
         finishedRace = false;
         maxHits = 10;
      }
      
      override public function updateInput() : void
      {
         var _loc1_:Number = Math.atan2(target_y - y,target_x - x);
         motion_add(_loc1_,(5 + run_level) * (79 + this.skill) * FlxG.elapsed);
         if(velocity.x < 0)
         {
            facing = LEFT;
         }
         else
         {
            facing = RIGHT;
         }
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
         super.hitObject(param1);
      }
   }
}

