package org.flixel
{
   import flash.events.*;
   
   public class FlxButton extends FlxGroup
   {
      
      protected var _on:FlxSprite;
      
      protected var _offT:FlxText;
      
      protected var _initialized:Boolean;
      
      protected var _onT:FlxText;
      
      protected var _pressed:Boolean;
      
      protected var _callback:Function;
      
      protected var _off:FlxSprite;
      
      protected var _onToggle:Boolean;
      
      protected var _sf:FlxPoint;
      
      public function FlxButton(param1:int, param2:int, param3:Function)
      {
         super();
         x = param1;
         y = param2;
         width = 100;
         height = 20;
         this._off = new FlxSprite().createGraphic(width,height,4286545791);
         add(this._off,true);
         this._on = new FlxSprite().createGraphic(width,height,4294967295);
         add(this._on,true);
         this._offT = null;
         this._onT = null;
         this._callback = param3;
         this._onToggle = false;
         this._pressed = false;
         this._initialized = false;
         this._sf = null;
      }
      
      protected function onMouseUp(param1:MouseEvent) : void
      {
         if(!exists || !visible || !active || !FlxG.mouse.justReleased() || this._callback == null)
         {
            return;
         }
         if(overlapsPoint(FlxG.mouse.screenX,FlxG.mouse.screenY))
         {
            this._callback();
         }
      }
      
      override public function update() : void
      {
         if(!this._initialized)
         {
            if(FlxG.stage != null)
            {
               FlxG.stage.addEventListener(MouseEvent.MOUSE_UP,this.onMouseUp);
               this._initialized = true;
            }
         }
         super.update();
         this.visibility(false);
         if(overlapsPoint(FlxG.mouse.screenX,FlxG.mouse.screenY))
         {
            if(!FlxG.mouse.pressed())
            {
               this._pressed = false;
            }
            else if(!this._pressed)
            {
               this._pressed = true;
            }
            this.visibility(!this._pressed);
         }
         if(this._onToggle)
         {
            this.visibility(this._off.visible);
         }
      }
      
      protected function visibility(param1:Boolean) : void
      {
         if(param1)
         {
            this._off.visible = false;
            if(this._offT != null)
            {
               this._offT.visible = false;
            }
            this._on.visible = true;
            if(this._onT != null)
            {
               this._onT.visible = true;
            }
         }
         else
         {
            this._on.visible = false;
            if(this._onT != null)
            {
               this._onT.visible = false;
            }
            this._off.visible = true;
            if(this._offT != null)
            {
               this._offT.visible = true;
            }
         }
      }
      
      public function get on() : Boolean
      {
         return this._onToggle;
      }
      
      public function loadGraphic(param1:FlxSprite, param2:FlxSprite = null) : FlxButton
      {
         this._off = replace(this._off,param1) as FlxSprite;
         if(param2 == null)
         {
            if(this._on != this._off)
            {
               remove(this._on);
            }
            this._on = this._off;
         }
         else
         {
            this._on = replace(this._on,param2) as FlxSprite;
         }
         this._off.scrollFactor = scrollFactor;
         this._on.scrollFactor = scrollFactor;
         width = this._off.width;
         height = this._off.height;
         refreshHulls();
         return this;
      }
      
      public function loadText(param1:FlxText, param2:FlxText = null) : FlxButton
      {
         if(param1 != null)
         {
            if(this._offT == null)
            {
               this._offT = param1;
               add(this._offT);
            }
            else
            {
               this._offT = replace(this._offT,param1) as FlxText;
            }
         }
         if(param2 == null)
         {
            this._onT = this._offT;
         }
         else if(this._onT == null)
         {
            this._onT = param2;
            add(this._onT);
         }
         else
         {
            this._onT = replace(this._onT,param2) as FlxText;
         }
         this._offT.scrollFactor = scrollFactor;
         this._onT.scrollFactor = scrollFactor;
         return this;
      }
      
      override public function destroy() : void
      {
         if(FlxG.stage != null)
         {
            FlxG.stage.removeEventListener(MouseEvent.MOUSE_UP,this.onMouseUp);
         }
      }
      
      public function set on(param1:Boolean) : void
      {
         this._onToggle = param1;
      }
   }
}

