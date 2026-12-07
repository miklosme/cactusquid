package
{
   import org.flixel.*;
   
   public class RaceManager
   {
      
      public var racers:FlxGroup;
      
      public var waypoints:Array;
      
      public var checkedLast:int = 0;
      
      public function RaceManager(param1:FlxGroup, param2:Array)
      {
         super();
         this.racers = param1;
         this.waypoints = param2;
      }
      
      public function update() : void
      {
         var _loc1_:int = 0;
         if(this.checkedLast > 0)
         {
            --this.checkedLast;
            return;
         }
         this.racers.members.sortOn("raceCompletion",Array.NUMERIC | Array.DESCENDING);
         _loc1_ = 0;
         while(_loc1_ < this.racers.members.length)
         {
            if(this.racers.members[_loc1_].currentLap <= this.racers.members[_loc1_].raceLaps)
            {
               this.racers.members[_loc1_].position = _loc1_ + 1;
            }
            _loc1_++;
         }
         this.checkedLast = 1;
      }
   }
}

