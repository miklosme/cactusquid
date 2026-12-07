package org.flixel
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.text.*;
   import flash.ui.Mouse;
   import flash.utils.*;
   import org.flixel.data.*;
   
   public class FlxGame extends Sprite
   {
      
      internal var _bmpFront:Bitmap;
      
      protected var SndFlixel:Class = FlxGame_SndFlixel;
      
      internal var _state:FlxState;
      
      protected var SndBeep:Class = FlxGame_SndBeep;
      
      internal var _console:FlxConsole;
      
      internal var _logoFade:Bitmap;
      
      internal var _created:Boolean;
      
      internal var _zoom:uint;
      
      internal var _gameXOffset:int;
      
      internal var _elapsed:Number;
      
      internal var _flipped:Boolean;
      
      internal var _total:uint;
      
      internal var _soundTrayBars:Array;
      
      public var useDefaultHotKeys:Boolean;
      
      protected var junk:String = "FlxGame_junk";
      
      internal var _bmpBack:Bitmap;
      
      internal var _iState:Class;
      
      public var showLogo:Boolean;
      
      internal var _paused:Boolean;
      
      internal var _gameYOffset:int;
      
      internal var _buffer:Sprite;
      
      internal const MAX_ELAPSED:Number = 0.0333;
      
      internal var _logoTimer:Number;
      
      internal var _fc:uint;
      
      internal var _f:Array;
      
      internal var _fSound:Class;
      
      internal var _logoComplete:Boolean;
      
      internal var _poweredBy:Bitmap;
      
      internal var _soundTray:Sprite;
      
      internal var _frame:Class;
      
      internal var _r:Rectangle;
      
      public var pause:FlxGroup;
      
      protected var ImgPoweredBy:Class = FlxGame_ImgPoweredBy;
      
      internal var _soundTrayTimer:Number;
      
      public function FlxGame(param1:uint, param2:uint, param3:Class, param4:uint = 2)
      {
         super();
         this._zoom = param4;
         FlxState.bgColor = 4294967295;
         FlxG.setGameData(this,param1,param2,param4);
         this._elapsed = 0;
         this._total = 0;
         this.pause = new FlxPause();
         this._state = null;
         this._iState = param3;
         this.useDefaultHotKeys = true;
         this.showLogo = false;
         this._f = null;
         this._fc = 4294967295;
         this._fSound = this.SndFlixel;
         this._frame = null;
         this._gameXOffset = 0;
         this._gameYOffset = 0;
         this._paused = false;
         this._created = false;
         this._logoComplete = false;
         addEventListener(Event.ENTER_FRAME,this.onEnterFrame);
      }
      
      internal function pauseGame() : void
      {
         if(x != 0 || y != 0)
         {
            x = 0;
            y = 0;
         }
         if(!this._flipped)
         {
            this._bmpBack.bitmapData.copyPixels(this._bmpFront.bitmapData,this._r,new Point(0,0));
         }
         else
         {
            this._bmpFront.bitmapData.copyPixels(this._bmpBack.bitmapData,this._r,new Point(0,0));
         }
         Mouse.show();
         this._paused = true;
         stage.frameRate = 10;
      }
      
      internal function unpauseGame() : void
      {
         FlxG.resetInput();
         this._paused = false;
         stage.frameRate = 60;
      }
      
      protected function onFocus(param1:Event = null) : void
      {
         if(FlxG.pause)
         {
            FlxG.pause = false;
         }
      }
      
      protected function onKeyUp(param1:KeyboardEvent) : void
      {
         if(param1.keyCode == 77)
         {
            FlxG.mute = !FlxG.mute;
            return;
         }
         if(param1.keyCode == 80)
         {
            FlxG.pause = !FlxG.pause;
            return;
         }
         FlxG.keys.handleKeyUp(param1);
      }
      
      public function switchState(param1:FlxState) : void
      {
         FlxG.panel.hide();
         FlxG.unfollow();
         FlxG.resetInput();
         FlxG.destroySounds();
         FlxG.flash.stop();
         FlxG.fade.stop();
         FlxG.quake.stop();
         this._buffer.x = 0;
         this._buffer.y = 0;
         this._buffer.addChild(param1);
         if(this._state != null)
         {
            this._state.destroy();
            this._buffer.swapChildren(param1,this._state);
            this._buffer.removeChild(this._state);
         }
         this._state = param1;
         this._state.create();
      }
      
      protected function onEnterFrame(param1:Event) : void
      {
         var _loc2_:uint = 0;
         var _loc3_:FlxSave = null;
         var _loc5_:Bitmap = null;
         var _loc6_:uint = 0;
         var _loc7_:uint = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:ColorTransform = null;
         var _loc11_:String = null;
         var _loc12_:String = null;
         var _loc13_:TextField = null;
         var _loc14_:uint = 0;
         var _loc15_:uint = 0;
         var _loc16_:Bitmap = null;
         var _loc4_:uint = uint(getTimer());
         this._elapsed = (_loc4_ - this._total) / 1000;
         if(this._logoComplete)
         {
            this._console.lastElapsed = this._elapsed;
         }
         this._total = _loc4_;
         FlxG.elapsed = this._elapsed;
         if(FlxG.elapsed > this.MAX_ELAPSED)
         {
            FlxG.elapsed = this.MAX_ELAPSED;
         }
         FlxG.elapsed *= FlxG.timeScale;
         if(this._soundTray != null)
         {
            if(this._soundTrayTimer > 0)
            {
               this._soundTrayTimer -= this._elapsed;
            }
            else if(this._soundTray.y > -this._soundTray.height)
            {
               this._soundTray.y -= this._elapsed * FlxG.height * 2;
               if(this._soundTray.y <= -this._soundTray.height)
               {
                  this._soundTray.visible = false;
                  _loc3_ = new FlxSave();
                  if(_loc3_.bind("flixel"))
                  {
                     if(_loc3_.data.sound == null)
                     {
                        _loc3_.data.sound = new Object();
                     }
                     _loc3_.data.mute = FlxG.mute;
                     _loc3_.data.volume = FlxG.volume;
                     _loc3_.forceSave();
                  }
               }
            }
         }
         if(this._logoComplete)
         {
            FlxG.panel.update();
            this._console.update();
            FlxG.updateInput();
            FlxG.updateSounds();
            if(this._paused)
            {
               this.pause.update();
               if(this._flipped)
               {
                  FlxG.buffer.copyPixels(this._bmpFront.bitmapData,this._r,new Point(0,0));
               }
               else
               {
                  FlxG.buffer.copyPixels(this._bmpBack.bitmapData,this._r,new Point(0,0));
               }
               this.pause.render();
            }
            else
            {
               if(this._flipped)
               {
                  FlxG.buffer = this._bmpFront.bitmapData;
               }
               else
               {
                  FlxG.buffer = this._bmpBack.bitmapData;
               }
               FlxState.screen.unsafeBind(FlxG.buffer);
               this._state.preProcess();
               FlxG.doFollow();
               this._state.update();
               if(FlxG.flash.exists)
               {
                  FlxG.flash.update();
               }
               if(FlxG.fade.exists)
               {
                  FlxG.fade.update();
               }
               FlxG.quake.update();
               this._buffer.x = FlxG.quake.x;
               this._buffer.y = FlxG.quake.y;
               this._state.render();
               if(FlxG.flash.exists)
               {
                  FlxG.flash.render();
               }
               if(FlxG.fade.exists)
               {
                  FlxG.fade.render();
               }
               if(FlxG.panel.visible)
               {
                  FlxG.panel.render();
               }
               if(FlxG.mouse.cursor != null && Boolean(FlxG.mouse.cursor.visible))
               {
                  FlxG.mouse.cursor.render();
               }
               this._state.postProcess();
               this._bmpBack.visible = !(this._bmpFront.visible = this._flipped);
               this._flipped = !this._flipped;
            }
         }
         else if(this._created)
         {
            if(!this.showLogo)
            {
               this._logoComplete = true;
               this.switchState(new this._iState());
            }
            else
            {
               if(this._f == null)
               {
                  this._f = new Array();
                  _loc6_ = 1;
                  if(FlxG.height > 200)
                  {
                     _loc6_ = 2;
                  }
                  _loc7_ = 32 * _loc6_;
                  _loc8_ = FlxG.height * this._zoom / 2 - _loc7_ * 2;
                  _loc9_ = FlxG.width * this._zoom / 2 - _loc7_;
                  this._f.push(addChild(new FlxLogoPixel(_loc9_ + _loc7_,_loc8_,_loc7_,0,this._fc)) as FlxLogoPixel);
                  this._f.push(addChild(new FlxLogoPixel(_loc9_,_loc8_ + _loc7_,_loc7_,1,this._fc)) as FlxLogoPixel);
                  this._f.push(addChild(new FlxLogoPixel(_loc9_,_loc8_ + _loc7_ * 2,_loc7_,2,this._fc)) as FlxLogoPixel);
                  this._f.push(addChild(new FlxLogoPixel(_loc9_ + _loc7_,_loc8_ + _loc7_ * 2,_loc7_,3,this._fc)) as FlxLogoPixel);
                  this._f.push(addChild(new FlxLogoPixel(_loc9_,_loc8_ + _loc7_ * 3,_loc7_,4,this._fc)) as FlxLogoPixel);
                  this._poweredBy = new this.ImgPoweredBy();
                  this._poweredBy.scaleX = _loc6_;
                  this._poweredBy.scaleY = _loc6_;
                  this._poweredBy.x = FlxG.width * this._zoom / 2 - this._poweredBy.width / 2;
                  this._poweredBy.y = _loc8_ + _loc7_ * 4 + 16;
                  _loc10_ = new ColorTransform();
                  _loc10_.color = this._fc;
                  this._poweredBy.bitmapData.colorTransform(new Rectangle(0,0,this._poweredBy.width,this._poweredBy.height),_loc10_);
                  addChild(this._poweredBy);
                  this._logoFade = addChild(new Bitmap(new BitmapData(FlxG.width * this._zoom,FlxG.height * this._zoom,true,4278190080))) as Bitmap;
                  this._logoFade.x = this._gameXOffset * this._zoom;
                  this._logoFade.y = this._gameYOffset * this._zoom;
                  if(this._fSound != null)
                  {
                     FlxG.play(this._fSound,0.35);
                  }
               }
               this._logoTimer += this._elapsed;
               _loc2_ = 0;
               while(_loc2_ < this._f.length)
               {
                  this._f[_loc2_].update();
                  _loc2_++;
               }
               if(this._logoFade.alpha > 0)
               {
                  this._logoFade.alpha -= this._elapsed * 0.5;
               }
               if(this._logoTimer > 2)
               {
                  removeChild(this._poweredBy);
                  _loc2_ = 0;
                  while(_loc2_ < this._f.length)
                  {
                     removeChild(this._f[_loc2_]);
                     _loc2_++;
                  }
                  this._f.length = 0;
                  removeChild(this._logoFade);
                  this.switchState(new this._iState());
                  this._logoComplete = true;
               }
            }
         }
         else if(root != null)
         {
            stage.scaleMode = StageScaleMode.SHOW_ALL;
            stage.align = StageAlign.LEFT;
            stage.frameRate = 60;
            this._buffer = new Sprite();
            this._buffer.scaleX = this._zoom;
            this._buffer.scaleY = this._zoom;
            addChild(this._buffer);
            this._bmpBack = new Bitmap(new BitmapData(FlxG.width,FlxG.height,true,FlxState.bgColor));
            this._bmpBack.x = this._gameXOffset;
            this._bmpBack.y = this._gameYOffset;
            this._buffer.addChild(this._bmpBack);
            this._bmpFront = new Bitmap(new BitmapData(this._bmpBack.width,this._bmpBack.height,true,4278190080));
            this._bmpFront.x = this._bmpBack.x;
            this._bmpFront.y = this._bmpBack.y;
            this._buffer.addChild(this._bmpFront);
            this._flipped = false;
            this._r = new Rectangle(0,0,this._bmpFront.width,this._bmpFront.height);
            this._console = new FlxConsole(this._gameXOffset,this._gameYOffset,this._zoom);
            addChild(this._console);
            _loc11_ = FlxG.LIBRARY_NAME + " v" + FlxG.LIBRARY_MAJOR_VERSION + "." + FlxG.LIBRARY_MINOR_VERSION;
            if(FlxG.debug)
            {
               _loc11_ += " [debug]";
            }
            else
            {
               _loc11_ += " [release]";
            }
            _loc12_ = "";
            _loc2_ = 0;
            while(_loc2_ < _loc11_.length + 32)
            {
               _loc12_ += "-";
               _loc2_++;
            }
            FlxG.log(_loc11_);
            FlxG.log(_loc12_);
            stage.addEventListener(KeyboardEvent.KEY_DOWN,FlxG.keys.handleKeyDown);
            stage.addEventListener(KeyboardEvent.KEY_UP,this.onKeyUp);
            stage.addEventListener(MouseEvent.MOUSE_DOWN,FlxG.mouse.handleMouseDown);
            stage.addEventListener(MouseEvent.MOUSE_UP,FlxG.mouse.handleMouseUp);
            stage.addEventListener(MouseEvent.MOUSE_OUT,FlxG.mouse.handleMouseOut);
            stage.addEventListener(MouseEvent.MOUSE_MOVE,FlxG.mouse.handleMouseOver);
            stage.addEventListener(Event.DEACTIVATE,this.onFocusLost);
            stage.addEventListener(Event.ACTIVATE,this.onFocus);
            this._soundTray = new Sprite();
            this._soundTray.visible = false;
            this._soundTray.scaleX = 2;
            this._soundTray.scaleY = 2;
            _loc5_ = new Bitmap(new BitmapData(80,30,true,2130706432));
            this._soundTray.x = (this._gameXOffset + FlxG.width / 2) * this._zoom - _loc5_.width / 2 * this._soundTray.scaleX;
            this._soundTray.addChild(_loc5_);
            _loc13_ = new TextField();
            _loc13_.width = _loc5_.width;
            _loc13_.height = _loc5_.height;
            _loc13_.multiline = true;
            _loc13_.wordWrap = true;
            _loc13_.selectable = false;
            _loc13_.embedFonts = true;
            _loc13_.antiAliasType = AntiAliasType.NORMAL;
            _loc13_.gridFitType = GridFitType.PIXEL;
            _loc13_.defaultTextFormat = new TextFormat("system",8,16777215,null,null,null,null,null,"center");
            this._soundTray.addChild(_loc13_);
            _loc13_.text = "VOLUME";
            _loc13_.y = 16;
            _loc14_ = 10;
            _loc15_ = 14;
            this._soundTrayBars = new Array();
            _loc2_ = 0;
            while(_loc2_ < 10)
            {
               _loc5_ = new Bitmap(new BitmapData(4,_loc2_ + 1,false,16777215));
               _loc5_.x = _loc14_;
               _loc5_.y = _loc15_;
               this._soundTrayBars.push(this._soundTray.addChild(_loc5_));
               _loc14_ += 6;
               _loc15_--;
               _loc2_++;
            }
            addChild(this._soundTray);
            if(this._frame != null)
            {
               _loc16_ = new this._frame();
               _loc16_.scaleX = this._zoom;
               _loc16_.scaleY = this._zoom;
               addChild(_loc16_);
            }
            _loc3_ = new FlxSave();
            if(_loc3_.bind("flixel") && _loc3_.data.sound != null)
            {
               if(_loc3_.data.volume != null)
               {
                  FlxG.volume = _loc3_.data.volume;
               }
               if(_loc3_.data.mute != null)
               {
                  FlxG.mute = _loc3_.data.mute;
               }
            }
            this._created = true;
            this._logoTimer = 0;
         }
      }
      
      protected function setLogoFX(param1:Number, param2:Class = null) : FlxGame
      {
         this._fc = param1;
         if(param2 != null)
         {
            this._fSound = param2;
         }
         return this;
      }
      
      public function showSoundTray(param1:Boolean = false) : void
      {
         if(!param1)
         {
            FlxG.play(this.SndBeep);
         }
         this._soundTrayTimer = 1;
         this._soundTray.y = this._gameYOffset * this._zoom;
         this._soundTray.visible = true;
         var _loc2_:uint = Math.round(FlxG.volume * 10);
         if(FlxG.mute)
         {
            _loc2_ = 0;
         }
         var _loc3_:uint = 0;
         while(_loc3_ < this._soundTrayBars.length)
         {
            if(_loc3_ < _loc2_)
            {
               this._soundTrayBars[_loc3_].alpha = 1;
            }
            else
            {
               this._soundTrayBars[_loc3_].alpha = 0.5;
            }
            _loc3_++;
         }
      }
      
      protected function addFrame(param1:Class, param2:uint, param3:uint) : FlxGame
      {
         this._frame = param1;
         this._gameXOffset = param2;
         this._gameYOffset = param3;
         return this;
      }
      
      protected function onFocusLost(param1:Event = null) : void
      {
         if(this._logoComplete)
         {
            FlxG.pause = true;
         }
      }
   }
}

