package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Flower extends Obstacle
   {
      
      private var ImgManInHole:Class = Flower_ImgManInHole;
      
      public var checkTimer:Number = 0;
      
      public var maxFrame:int = 11;
      
      public var animCounter:Number = 0.1;
      
      public var activated:Boolean = false;
      
      public var animationDirection:int = 1;
      
      private var ImgFlower:Class = Flower_ImgFlower;
      
      public var manInHole:Boolean = false;
      
      public function Flower(param1:int, param2:int, param3:Boolean = false)
      {
         super(param1,param2);
         obstacleType = 22;
         solid = true;
         fixed = false;
         alpha = 1;
         this.manInHole = param3;
         if(this.manInHole == false)
         {
            loadGraphic(this.ImgFlower,true,false,48,48);
            x -= 65 + 22;
            y -= 79 + 22;
            this.activated = false;
            width = 130 + 44;
            height = 130 + 44;
            offset.x -= 41 + 22;
            offset.y -= 41 + 22;
            this.maxFrame = 10;
            this.chooseColor();
         }
         else
         {
            loadGraphic(this.ImgManInHole,true,false);
            this.activated = false;
            x -= 16 + 31;
            y -= 16 + 31;
            width = 130;
            height = 130;
            offset.x -= 41;
            offset.y -= 41;
            this.maxFrame = 14;
         }
         this.checkTimer = FlxU.random();
      }
      
      public function updateAnim() : void
      {
         this.animCounter -= FlxG.elapsed;
         if(this.animCounter <= 0)
         {
            if(this.manInHole)
            {
               animCoutner = 0.045;
            }
            else
            {
               this.animCounter = 0.05;
            }
            if(this.animationDirection > 0)
            {
               if(frame < this.maxFrame)
               {
                  var _loc2_:Number = frame + 1;
                  frame = _loc2_;
               }
            }
            else if(frame > 0)
            {
               _loc2_ = frame - 1;
               frame = _loc2_;
            }
         }
      }
      
      public function chooseColor() : void
      {
         var _loc1_:int = int(FlxU.randomInt(10));
         if(_loc1_ == 1)
         {
            color = 4294901760;
         }
         if(_loc1_ == 2)
         {
            color = 4288217343;
         }
         if(_loc1_ == 3)
         {
            color = 4294967295;
         }
         if(_loc1_ == 4)
         {
            color = 4278255360;
         }
         if(_loc1_ == 5)
         {
            color = 4278255615;
         }
         if(_loc1_ == 6)
         {
            color = 4294902015;
         }
         if(_loc1_ == 7)
         {
            color = 4278190335;
         }
         if(_loc1_ == 8)
         {
            color = 4294936576;
         }
         if(_loc1_ == 9)
         {
            color = 4294967040;
         }
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         this.checkTimer = 0.1;
         this.activated = true;
         this.animationDirection = 1;
      }
      
      override public function update() : void
      {
         super.update();
         this.checkTimer -= FlxG.elapsed;
         if(this.checkTimer < 0)
         {
            this.checkTimer = 0;
            this.animationDirection = -1;
         }
         this.updateAnim();
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
   }
}

