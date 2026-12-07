package
{
   import org.flixel.*;
   
   public class Flame extends FlxSprite
   {
      
      public var lifetime:Number;
      
      public var parent:FlxState;
      
      private var ImgFlame:Class = Flame_ImgFlame;
      
      public var shadows:Array;
      
      public var totalElapsed:Number;
      
      public var nextFrame:Number = 0.1;
      
      public var colorRef:FlxSprite;
      
      public function Flame(param1:int, param2:int, param3:FlxGroup = null, param4:FlxSprite = null)
      {
         var _loc5_:int = 0;
         var _loc6_:FlxSprite = null;
         super(param1,param2);
         loadGraphic(this.ImgFlame,true,false,12,12);
         randomFrame();
         _loc5_ = 0;
         this.shadows = new Array();
         this.colorRef = param4;
         color = param4.color;
         velocity.y = (-3 - FlxU.randomInt(2)) * 32;
         angle = -5 + FlxU.random() * 10;
         _loc5_ = 0;
         while(_loc5_ < 4)
         {
            _loc6_ = new FlxSprite(param1,param2);
            _loc6_.loadGraphic(this.ImgFlame,true,false,12,12);
            _loc6_.frame = frame;
            _loc6_.color = 4278190080;
            _loc6_.velocity = velocity;
            _loc6_.angle = angle;
            if(_loc5_ == 0)
            {
               --_loc6_.x;
            }
            if(_loc5_ == 1)
            {
               ++_loc6_.x;
            }
            if(_loc5_ == 2)
            {
               --_loc6_.y;
            }
            if(_loc5_ == 3)
            {
               ++_loc6_.y;
            }
            _loc6_.exists = false;
            param3.add(_loc6_);
            this.shadows.push(_loc6_);
            _loc5_++;
         }
         exists = false;
         this.lifetime = 3;
         this.totalElapsed = this.lifetime = 0;
      }
      
      override public function update() : void
      {
         var _loc1_:int = 0;
         super.update();
         this.totalElapsed += FlxG.elapsed;
         this.lifetime -= FlxG.elapsed;
         this.nextFrame -= FlxG.elapsed;
         if(this.nextFrame < 0)
         {
            this.nextFrame = 0.1;
            var _loc3_:Number = frame + 1;
            frame = _loc3_;
            if(frame >= 4)
            {
               frame = 0;
            }
         }
         color = this.colorRef.color;
         if(scale.x > 0.1)
         {
            scale.x -= 0.067 * 32 * FlxG.elapsed;
         }
         else
         {
            exists = false;
            _loc1_ = 0;
            while(_loc1_ < 4)
            {
               this.shadows[_loc1_].exists = false;
               _loc1_++;
            }
         }
         scale.y = scale.x * 2;
         _loc1_ = 0;
         while(_loc1_ < 4)
         {
            this.shadows[_loc1_].scale = scale;
            this.shadows[_loc1_].frame = frame;
            _loc1_++;
         }
      }
      
      public function redo(param1:int, param2:int) : void
      {
         var _loc3_:FlxSprite = null;
         x = param1;
         y = param2;
         scale.x = scale.y = 1;
         velocity.y = (-3 - FlxU.randomInt(2)) * 32;
         angle = -5 + FlxU.random() * 10;
         exists = true;
         i = 0;
         while(i < 4)
         {
            _loc3_ = this.shadows[i];
            _loc3_.x = param1;
            _loc3_.y = param2;
            _loc3_.exists = true;
            _loc3_.scale = scale;
            _loc3_.frame = frame;
            _loc3_.color = 4278190080;
            _loc3_.velocity = velocity;
            _loc3_.angle = angle;
            if(i == 0)
            {
               --_loc3_.x;
            }
            if(i == 1)
            {
               ++_loc3_.x;
            }
            if(i == 2)
            {
               --_loc3_.y;
            }
            if(i == 3)
            {
               ++_loc3_.y;
            }
            var _loc5_:Number = i + 1;
            i = _loc5_;
         }
      }
   }
}

