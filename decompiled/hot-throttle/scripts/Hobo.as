package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Hobo extends Obstacle
   {
      
      private var ImgHoboVomit:Class = Hobo_ImgHoboVomit;
      
      public var nextVomit:Number = 0;
      
      public var angryTime:Number = 0;
      
      private var ImgHobo:Class = Hobo_ImgHobo;
      
      public var vomitTime:Number = 0;
      
      public function Hobo(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgHobo,false,false,32,48);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         addAnimation("idle",[0,1,2,3,4,5,6,7,8],20);
         addAnimation("vomit",[0,1,2,3,4,5,6,7,8,9,10],18,false);
         TweenLite.delayedCall(1 + FlxU.random() * 2,this.vomit);
         play("idle");
      }
      
      override public function destroy() : void
      {
         super.destroy();
         TweenLite.killDelayedCallsTo(this.hoboPuke);
         TweenLite.killDelayedCallsTo(this.restoreHobo);
      }
      
      public function restoreHobo() : void
      {
         x += 8;
         TweenLite.delayedCall(1.7 + FlxU.random() * 1.65,this.vomit);
         loadGraphic(this.ImgHobo,false,false,32,48);
         play("idle");
      }
      
      public function vomit() : void
      {
         loadGraphic(this.ImgHoboVomit,false,false,48,48);
         x -= 8;
         play("vomit");
         TweenLite.delayedCall(0.8,this.restoreHobo);
         TweenLite.delayedCall(0.4,this.hoboPuke);
      }
      
      override public function update() : void
      {
         super.update();
      }
      
      public function hoboPuke() : void
      {
         if(GameData.currentLevel == 2)
         {
            (GameData.playstate.tempObstacles.getFirstAvail() as TempObstacle).createVomitPuddle(x - 14,y + 29,4294967040,1);
         }
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
   }
}

