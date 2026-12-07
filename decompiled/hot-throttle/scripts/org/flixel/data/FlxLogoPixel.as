package org.flixel.data
{
   import flash.display.*;
   
   public class FlxLogoPixel extends Sprite
   {
      
      private var _curLayer:uint;
      
      private var _layers:Array;
      
      public function FlxLogoPixel(param1:int, param2:int, param3:uint, param4:uint, param5:uint)
      {
         super();
         x = param1;
         y = param2;
         this._layers = new Array();
         var _loc6_:Array = new Array(4294901760,4278255360,4278190335,4294967040,4278255615);
         this._layers.push(addChild(new Bitmap(new BitmapData(param3,param3,true,param5))));
         var _loc7_:uint = 0;
         while(_loc7_ < _loc6_.length)
         {
            this._layers.push(addChild(new Bitmap(new BitmapData(param3,param3,true,_loc6_[param4]))));
            if(++param4 >= _loc6_.length)
            {
               param4 = 0;
            }
            _loc7_++;
         }
         this._curLayer = this._layers.length - 1;
      }
      
      public function update() : void
      {
         if(this._curLayer == 0)
         {
            return;
         }
         if(this._layers[this._curLayer].alpha >= 0.1)
         {
            this._layers[this._curLayer].alpha -= 0.1;
         }
         else
         {
            this._layers[this._curLayer].alpha = 0;
            --this._curLayer;
         }
      }
   }
}

