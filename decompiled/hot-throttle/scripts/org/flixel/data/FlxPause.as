package org.flixel.data
{
   import org.flixel.*;
   
   public class FlxPause extends FlxGroup
   {
      
      private var ImgKeyP:Class = FlxPause_ImgKeyP;
      
      private var ImgKey0:Class = FlxPause_ImgKey0;
      
      private var ImgKeyPlus:Class = FlxPause_ImgKeyPlus;
      
      private var ImgKeyMinus:Class = FlxPause_ImgKeyMinus;
      
      public function FlxPause()
      {
         var _loc1_:uint = 0;
         super();
         scrollFactor.x = 0;
         scrollFactor.y = 0;
         _loc1_ = 200;
         var _loc2_:uint = 40;
         x = (FlxG.width - _loc1_) / 2;
         y = (FlxG.height - _loc2_) / 2;
         var _loc3_:FlxText = new FlxText(0,10,_loc1_,"PAUSED");
         _loc3_.setFormat(null,32,16777215,"center");
         _loc3_.shadow = 1;
         add(_loc3_,true);
      }
   }
}

