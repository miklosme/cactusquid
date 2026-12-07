package
{
   import flash.geom.*;
   
   public class ColorUtil
   {
      
      public function ColorUtil()
      {
         super();
      }
      
      public static function sub(param1:uint, param2:uint) : uint
      {
         var _loc3_:Array = toRGB(param1);
         var _loc4_:Array = toRGB(param2);
         var _loc5_:uint = Math.max(_loc3_[0] - _loc4_[0],0);
         var _loc6_:uint = Math.max(_loc3_[1] - _loc4_[1],0);
         var _loc7_:uint = Math.max(_loc3_[2] - _loc4_[2],0);
         return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
      }
      
      public static function min(param1:uint, param2:uint) : uint
      {
         var _loc3_:Array = toRGB(param1);
         var _loc4_:Array = toRGB(param2);
         var _loc5_:uint = Math.min(_loc3_[0],_loc4_[0]);
         var _loc6_:uint = Math.min(_loc3_[1],_loc4_[1]);
         var _loc7_:uint = Math.min(_loc3_[2],_loc4_[2]);
         return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
      }
      
      public static function max(param1:uint, param2:uint) : uint
      {
         var _loc3_:Array = toRGB(param1);
         var _loc4_:Array = toRGB(param2);
         var _loc5_:uint = Math.max(_loc3_[0],_loc4_[0]);
         var _loc6_:uint = Math.max(_loc3_[1],_loc4_[1]);
         var _loc7_:uint = Math.max(_loc3_[2],_loc4_[2]);
         return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
      }
      
      public static function subtract(param1:uint, param2:uint) : uint
      {
         var _loc3_:Array = toRGB(param1);
         var _loc4_:Array = toRGB(param2);
         var _loc5_:uint = Math.max(Math.max(_loc4_[0] - (256 - _loc3_[0]),_loc3_[0] - (256 - _loc4_[0])),0);
         var _loc6_:uint = Math.max(Math.max(_loc4_[1] - (256 - _loc3_[1]),_loc3_[1] - (256 - _loc4_[1])),0);
         var _loc7_:uint = Math.max(Math.max(_loc4_[2] - (256 - _loc3_[2]),_loc3_[2] - (256 - _loc4_[2])),0);
         return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
      }
      
      public static function RGBtoHSV(param1:Number, param2:Number, param3:Number) : Array
      {
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         param1 /= 255;
         param2 /= 255;
         param3 /= 255;
         var _loc4_:Number = 0;
         var _loc5_:Number = 0;
         var _loc6_:Number = 0;
         if(param1 >= param2)
         {
            _loc7_ = param1;
         }
         else
         {
            _loc7_ = param2;
         }
         if(param3 > _loc7_)
         {
            _loc7_ = param3;
         }
         if(param1 <= param2)
         {
            _loc8_ = param1;
         }
         else
         {
            _loc8_ = param2;
         }
         if(param3 < _loc8_)
         {
            _loc8_ = param3;
         }
         _loc6_ = _loc7_;
         var _loc9_:Number = _loc7_ - _loc8_;
         if(_loc7_ == 0)
         {
            _loc5_ = 0;
         }
         else
         {
            _loc5_ = _loc9_ / _loc7_;
         }
         if(_loc5_ != 0)
         {
            if(param1 == _loc7_)
            {
               _loc4_ = (param2 - param3) / _loc9_;
            }
            else if(param2 == _loc7_)
            {
               _loc4_ = 2 + (param3 - param1) / _loc9_;
            }
            else if(param3 == _loc7_)
            {
               _loc4_ = 4 + (param1 - param2) / _loc9_;
            }
            _loc4_ *= 60;
            if(_loc4_ < 0)
            {
               _loc4_ += 360;
            }
         }
         return [_loc4_,_loc5_,_loc6_];
      }
      
      public static function hsvToRgb(param1:Number, param2:Number, param3:Number) : Array
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:Number = NaN;
         param1 = Math.max(0,Math.min(360,param1));
         param2 = Math.max(0,Math.min(100,param2));
         param3 = Math.max(0,Math.min(100,param3));
         param2 /= 100;
         param3 /= 100;
         if(param2 == 0)
         {
            _loc6_ = param3;
            return [Math.round(_loc4_ * 255),Math.round((_loc4_ = _loc6_) * 255),Math.round(_loc6_ * 255)];
         }
         param1 /= 60;
         _loc7_ = Math.floor(param1);
         _loc8_ = param1 - _loc7_;
         _loc9_ = param3 * (1 - param2);
         _loc10_ = param3 * (1 - param2 * _loc8_);
         _loc11_ = param3 * (1 - param2 * (1 - _loc8_));
         switch(_loc7_)
         {
            case 0:
               _loc4_ = param3;
               _loc5_ = _loc11_;
               _loc6_ = _loc9_;
               break;
            case 1:
               _loc4_ = _loc10_;
               _loc5_ = param3;
               _loc6_ = _loc9_;
               break;
            case 2:
               _loc4_ = _loc9_;
               _loc5_ = param3;
               _loc6_ = _loc11_;
               break;
            case 3:
               _loc4_ = _loc9_;
               _loc5_ = _loc10_;
               _loc6_ = param3;
               break;
            case 4:
               _loc4_ = _loc11_;
               _loc5_ = _loc9_;
               _loc6_ = param3;
               break;
            default:
               _loc4_ = param3;
               _loc5_ = _loc9_;
               _loc6_ = _loc10_;
         }
         return [Math.round(_loc4_ * 255),Math.round(_loc5_ * 255),Math.round(_loc6_ * 255)];
      }
      
      public static function colorTransform(param1:uint = 0, param2:Number = 1, param3:Number = 1) : ColorTransform
      {
         param2 = param2 > 1 ? 1 : (param2 < 0 ? 0 : param2);
         param3 = param3 > 1 ? 1 : (param3 < 0 ? 0 : param3);
         var _loc4_:Number = (param1 >> 16 & 0xFF) * param2;
         var _loc5_:Number = (param1 >> 8 & 0xFF) * param2;
         var _loc6_:Number = (param1 & 0xFF) * param2;
         var _loc7_:Number = 1 - param2;
         return new ColorTransform(_loc7_,_loc7_,_loc7_,param3,_loc4_,_loc5_,_loc6_,0);
      }
      
      public static function hsv(param1:int, param2:Number, param3:Number) : uint
      {
         return rgb.apply(null,hsvToRgb(param1,param2,param3));
      }
      
      public static function sum(param1:uint, param2:uint) : uint
      {
         var _loc3_:Array = toRGB(param1);
         var _loc4_:Array = toRGB(param2);
         var _loc5_:uint = Math.min(_loc3_[0] + _loc4_[0],255);
         var _loc6_:uint = Math.min(_loc3_[1] + _loc4_[1],255);
         var _loc7_:uint = Math.min(_loc3_[2] + _loc4_[2],255);
         return _loc5_ << 16 | _loc6_ << 8 | _loc7_;
      }
      
      public static function rgb(param1:uint, param2:uint, param3:uint) : uint
      {
         return param1 << 16 | param2 << 8 | param3;
      }
      
      public static function toRGB(param1:uint) : Array
      {
         var _loc2_:uint = uint(param1 >> 16 & 0xFF);
         var _loc3_:uint = uint(param1 >> 8 & 0xFF);
         var _loc4_:uint = uint(param1 & 0xFF);
         return [_loc2_,_loc3_,_loc4_];
      }
   }
}

