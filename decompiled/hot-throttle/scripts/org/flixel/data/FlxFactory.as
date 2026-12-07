package org.flixel.data
{
   import flash.display.*;
   import flash.events.*;
   import flash.net.*;
   import flash.text.*;
   import org.flixel.*;
   
   public class FlxFactory extends MovieClip
   {
      
      public var myURL:String;
      
      protected var _bits:Array;
      
      public var className:String;
      
      protected var _bmpBar:Bitmap;
      
      public var _buffer:Sprite;
      
      public function FlxFactory()
      {
         var tmp:Bitmap = null;
         var re:RegExp = null;
         var fmt:TextFormat = null;
         var txt:TextField = null;
         super();
         stop();
         stage.scaleMode = StageScaleMode.NO_BORDER;
         stage.align = StageAlign.TOP_LEFT;
         try
         {
            throw new Error("Setting global debug flag...");
         }
         catch(e:Error)
         {
            re = /\[.*:[0-9]+\]/;
            FlxG.debug = re.test(e.getStackTrace());
         }
         if(!FlxG.debug && this.myURL != null && this.myURL.length > 0)
         {
            tmp = new Bitmap(new BitmapData(stage.stageWidth,stage.stageHeight,true,4294967295));
            addChild(tmp);
            fmt = new TextFormat();
            fmt.color = 4294967295;
            fmt.size = 16;
            fmt.align = "center";
            fmt.bold = true;
            txt = new TextField();
            txt.width = tmp.width - 16;
            txt.height = tmp.height - 16;
            txt.y = 8;
            txt.multiline = true;
            txt.wordWrap = true;
            txt.defaultTextFormat = fmt;
            txt.text = "Hi there!  It looks like somebody copied this game without my permission.  If you would like to play it at my site with NO annoying ads, just click anywhere, or copy-paste this URL into your browser.\n\n" + this.myURL + "\n\nThanks, and have fun!";
            addChild(txt);
            txt.addEventListener(MouseEvent.CLICK,this.goToMyURL);
            tmp.addEventListener(MouseEvent.CLICK,this.goToMyURL);
            return;
         }
         this._buffer = new Sprite();
         this._buffer.scaleX = 2;
         this._buffer.scaleY = 2;
         addChild(this._buffer);
         addEventListener(Event.ENTER_FRAME,this.onEnterFrame);
      }
      
      private function goToMyURL(param1:MouseEvent = null) : void
      {
         navigateToURL(new URLRequest("http://" + this.myURL));
      }
      
      protected function onEnterFrame(param1:Event) : void
      {
         var _loc2_:int = 0;
         graphics.clear();
         if(framesLoaded == totalFrames)
         {
         }
      }
   }
}

