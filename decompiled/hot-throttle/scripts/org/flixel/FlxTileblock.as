package org.flixel
{
   import flash.display.BitmapData;
   import flash.geom.*;
   
   public class FlxTileblock extends FlxObject
   {
      
      protected var _pixels:BitmapData;
      
      protected var _flashRect:Rectangle;
      
      protected var _rects:Array;
      
      protected var _tileSize:uint;
      
      public function FlxTileblock(param1:int, param2:int, param3:uint, param4:uint)
      {
         super();
         x = param1;
         y = param2;
         width = param3;
         height = param4;
         fixed = true;
         refreshHulls();
      }
      
      override public function render() : void
      {
         this.renderBlock();
      }
      
      public function loadGraphic(param1:Class, param2:uint = 0) : void
      {
         var _loc3_:uint = 0;
         var _loc4_:uint = 0;
         if(param1 == null)
         {
            return;
         }
         this._pixels = FlxG.addBitmap(param1);
         this._rects = new Array();
         this._tileSize = this._pixels.height;
         _loc3_ = Math.ceil(width / this._tileSize);
         _loc4_ = Math.ceil(height / this._tileSize);
         width = _loc3_ * this._tileSize;
         height = _loc4_ * this._tileSize;
         var _loc5_:uint = _loc3_ * _loc4_;
         var _loc6_:uint = this._pixels.width / this._tileSize;
         var _loc7_:uint = 0;
         while(_loc7_ < _loc5_)
         {
            if(FlxU.random() * (_loc6_ + param2) > param2)
            {
               this._rects.push(new Rectangle(this._tileSize * Math.floor(FlxU.random() * _loc6_),0,this._tileSize,this._tileSize));
            }
            else
            {
               this._rects.push(null);
            }
            _loc7_++;
         }
      }
      
      protected function renderBlock() : void
      {
         getScreenXY(_point);
         var _loc1_:int = _point.x;
         var _loc2_:uint = this._rects.length;
         _flashPoint.x = _point.x;
         _flashPoint.y = _point.y;
         var _loc3_:uint = 0;
         while(_loc3_ < _loc2_)
         {
            this._flashRect = this._rects[_loc3_] as Rectangle;
            if(_rect != null)
            {
               FlxG.buffer.copyPixels(this._pixels,this._flashRect,_flashPoint,null,null,true);
            }
            _flashPoint.x += this._tileSize;
            if(_flashPoint.x >= _loc1_ + width)
            {
               _flashPoint.x = _loc1_;
               _flashPoint.y += this._tileSize;
            }
            _loc3_++;
         }
      }
   }
}

