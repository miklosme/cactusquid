package org.flixel.data
{
   import org.flixel.*;
   
   public class FlxList
   {
      
      public var next:FlxList;
      
      public var object:FlxObject;
      
      public function FlxList()
      {
         super();
         this.object = null;
         this.next = null;
      }
   }
}

