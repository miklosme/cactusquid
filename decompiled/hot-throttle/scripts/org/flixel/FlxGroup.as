package org.flixel
{
   public class FlxGroup extends FlxObject
   {
      
      public var members:Array;
      
      protected var _first:Boolean;
      
      protected var _last:FlxPoint;
      
      public function FlxGroup()
      {
         super();
         _group = true;
         this.members = new Array();
         this._last = new FlxPoint();
         this._first = true;
      }
      
      public function getFirstExtant() : FlxObject
      {
         var _loc1_:uint = this.members.length;
         var _loc2_:uint = 0;
         while(_loc2_ < _loc1_)
         {
            if((this.members[_loc2_] as FlxObject).exists)
            {
               return this.members[_loc2_] as FlxObject;
            }
            _loc2_++;
         }
         return null;
      }
      
      public function remove(param1:FlxObject) : FlxObject
      {
         var _loc2_:int = this.members.indexOf(param1);
         if(_loc2_ < 0 || _loc2_ >= this.members.length)
         {
            return null;
         }
         this.members[_loc2_] = null;
         return param1;
      }
      
      override public function update() : void
      {
         this.saveOldPosition();
         updateMotion();
         this.updateMembers();
         updateFlickering();
      }
      
      public function getFirstAlive() : FlxObject
      {
         var _loc1_:uint = this.members.length;
         var _loc2_:uint = 0;
         while(_loc2_ < _loc1_)
         {
            if(!(this.members[_loc2_] as FlxObject).dead)
            {
               return this.members[_loc2_] as FlxObject;
            }
            _loc2_++;
         }
         return null;
      }
      
      public function resetFirstAvail(param1:Number = 0, param2:Number = 0) : Boolean
      {
         var _loc3_:FlxObject = this.getFirstAvail();
         if(_loc3_ == null)
         {
            return false;
         }
         _loc3_.reset(param1,param2);
         return true;
      }
      
      override public function reset(param1:Number, param2:Number) : void
      {
         var _loc3_:Number = NaN;
         var _loc4_:Number = NaN;
         var _loc6_:FlxObject = null;
         this.saveOldPosition();
         super.reset(param1,param2);
         var _loc5_:Boolean = false;
         if(x != this._last.x || y != this._last.y)
         {
            _loc5_ = true;
            _loc3_ = x - this._last.x;
            _loc4_ = y - this._last.y;
         }
         var _loc7_:uint = this.members.length;
         var _loc8_:uint = 0;
         while(_loc8_ < _loc7_)
         {
            _loc6_ = this.members[_loc8_] as FlxObject;
            if(_loc6_ != null && _loc6_.exists)
            {
               if(_loc5_)
               {
                  _loc6_.x += _loc3_;
                  _loc6_.y += _loc4_;
               }
            }
            _loc8_++;
         }
      }
      
      protected function updateMembers() : void
      {
         var _loc1_:Number = NaN;
         var _loc2_:Number = NaN;
         var _loc4_:FlxObject = null;
         var _loc3_:Boolean = false;
         if(x != this._last.x || y != this._last.y)
         {
            _loc3_ = true;
            _loc1_ = x - this._last.x;
            _loc2_ = y - this._last.y;
         }
         var _loc5_:uint = this.members.length;
         var _loc6_:uint = 0;
         while(_loc6_ < _loc5_)
         {
            _loc4_ = this.members[_loc6_] as FlxObject;
            if(_loc4_ != null && _loc4_.exists)
            {
               if(_loc3_)
               {
                  _loc4_.x += _loc1_;
                  _loc4_.y += _loc2_;
               }
               if(_loc4_.active)
               {
                  _loc4_.update();
               }
            }
            _loc6_++;
         }
      }
      
      public function countDead() : int
      {
         var _loc1_:int = -1;
         var _loc2_:uint = this.members.length;
         var _loc3_:uint = 0;
         while(_loc3_ < _loc2_)
         {
            if((this.members[_loc3_] as FlxObject).dead)
            {
               if(_loc1_ < 0)
               {
                  _loc1_ = 0;
               }
               _loc1_++;
            }
            _loc3_++;
         }
         return _loc1_;
      }
      
      public function getFirstAvail() : FlxObject
      {
         var _loc1_:uint = this.members.length;
         var _loc2_:uint = 0;
         while(_loc2_ < _loc1_)
         {
            if(!(this.members[_loc2_] as FlxObject).exists)
            {
               return this.members[_loc2_] as FlxObject;
            }
            _loc2_++;
         }
         return null;
      }
      
      override public function render() : void
      {
         this.renderMembers();
      }
      
      public function countLiving() : int
      {
         var _loc1_:int = -1;
         var _loc2_:uint = this.members.length;
         var _loc3_:uint = 0;
         while(_loc3_ < _loc2_)
         {
            if(!(this.members[_loc3_] as FlxObject).dead)
            {
               if(_loc1_ < 0)
               {
                  _loc1_ = 0;
               }
               _loc1_++;
            }
            _loc3_++;
         }
         return _loc1_;
      }
      
      public function add(param1:FlxObject, param2:Boolean = false) : FlxObject
      {
         this.members.push(param1);
         if(param2)
         {
            param1.scrollFactor = scrollFactor;
         }
         return param1;
      }
      
      protected function renderMembers() : void
      {
         var _loc1_:FlxObject = null;
         var _loc2_:uint = this.members.length;
         var _loc3_:uint = 0;
         while(_loc3_ < _loc2_)
         {
            _loc1_ = this.members[_loc3_] as FlxObject;
            if(_loc1_ != null && _loc1_.exists && _loc1_.visible)
            {
               _loc1_.render();
            }
            _loc3_++;
         }
      }
      
      protected function saveOldPosition() : void
      {
         if(this._first)
         {
            this._first = false;
            this._last.x = 0;
            this._last.y = 0;
            return;
         }
         this._last.x = x;
         this._last.y = y;
      }
      
      public function replace(param1:FlxObject, param2:FlxObject) : FlxObject
      {
         var _loc3_:int = this.members.indexOf(param1);
         if(_loc3_ < 0 || _loc3_ >= this.members.length)
         {
            return null;
         }
         this.members[_loc3_] = param2;
         return param2;
      }
      
      public function getRandom() : FlxObject
      {
         return this.members[FlxU.floor(FlxU.random() * this.members.length)] as FlxObject;
      }
      
      override public function destroy() : void
      {
         this.destroyMembers();
         super.destroy();
      }
      
      public function getFirstDead() : FlxObject
      {
         var _loc1_:uint = this.members.length;
         var _loc2_:uint = 0;
         while(_loc2_ < _loc1_)
         {
            if((this.members[_loc2_] as FlxObject).dead)
            {
               return this.members[_loc2_] as FlxObject;
            }
            _loc2_++;
         }
         return null;
      }
      
      protected function destroyMembers() : void
      {
         var _loc1_:uint = this.members.length;
         var _loc2_:uint = 0;
         while(_loc2_ < _loc1_)
         {
            (this.members[_loc2_] as FlxObject).destroy();
            _loc2_++;
         }
         this.members.length = 0;
      }
   }
}

