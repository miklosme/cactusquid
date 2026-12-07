package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Camera extends FlxSprite
   {
      
      public var targetAngle:Number;
      
      public var maxHeight:int = 10000;
      
      public var stopped:Boolean = false;
      
      public var point:FlxPoint;
      
      public var target:FlxSprite = null;
      
      public var camSpeed:Number;
      
      public var camSpeedMultiplier:Number = 5;
      
      public var maxWidth:int = 10000;
      
      public var lastcameraAngle:Number = 0;
      
      public function Camera(param1:Number, param2:Number, param3:Runner = null)
      {
         super(param1,param2);
         this.target = param3;
         FlxG.followBounds(0,0,2880,2880);
         this.point = new FlxPoint(0,0);
         exists = true;
         visible = false;
         velocity.x = velocity.y = 0;
         TweenLite.killTweensOf(this);
      }
      
      override public function update() : void
      {
         if(this.target != null)
         {
            if(this.stopped == true)
            {
               if(this.camSpeedMultiplier > 0)
               {
                  this.camSpeedMultiplier -= 7 * FlxG.elapsed;
               }
               if(this.camSpeedMultiplier < 0)
               {
                  this.camSpeedMultiplier = 0;
               }
               this.targetAngle = this.target.move_angle;
            }
            else
            {
               this.targetAngle = this.target.move_angle;
               this.lastcameraAngle = this.targetAngle;
            }
            if(this.target.start == true)
            {
               if(this.stopped == false)
               {
                  this.camSpeedMultiplier = 5;
               }
               this.point.x = this.target.x + 12 + Math.cos(this.targetAngle) * 120;
               this.point.y = this.target.y + 12 + Math.sin(this.targetAngle) * 120;
            }
            else
            {
               this.point.x = this.target.x + 60;
               this.point.y = this.target.y + 40;
            }
            this.targetAngle = Math.atan2(this.point.y - y,this.point.x - x);
            this.camSpeed = FlxU.point_distance(x,y,this.point.x,this.point.y) * this.camSpeedMultiplier;
            if(FlxU.point_distance(x,y,this.point.x,this.point.y) < 2)
            {
               velocity.x = velocity.y = 0;
            }
            else
            {
               x += Math.cos(this.targetAngle) * this.camSpeed * FlxG.elapsed;
               y += Math.sin(this.targetAngle) * this.camSpeed * FlxG.elapsed;
            }
         }
         FlxG.scroll.x = -(x - 200);
         FlxG.scroll.y = -(y - 150);
         if(FlxG.scroll.y > 0)
         {
            FlxG.scroll.y = 0;
         }
         if(FlxG.scroll.x > 0)
         {
            FlxG.scroll.x = 0;
         }
         if(-FlxG.scroll.y > this.maxHeight - 300)
         {
            FlxG.scroll.y = -(this.maxHeight - 300);
         }
         if(-FlxG.scroll.x > this.maxWidth - 400)
         {
            FlxG.scroll.x = -(this.maxWidth - 400);
         }
         super.update();
      }
      
      public function stop() : void
      {
         TweenLite.killTweensOf(this,false);
         TweenLite.killTweensOf(this.target,false);
         this.stopped = true;
      }
   }
}

