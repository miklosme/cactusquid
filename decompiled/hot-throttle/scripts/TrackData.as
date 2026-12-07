package
{
   public class TrackData
   {
      
      public var bestTime:Number;
      
      public var bestPlace:int;
      
      public var bestLap:Number;
      
      public var unlocked:Boolean = false;
      
      public function TrackData()
      {
         super();
         this.unlocked = false;
         this.bestPlace = 9999;
         this.bestTime = 9999;
         this.bestLap = 9999;
      }
   }
}

