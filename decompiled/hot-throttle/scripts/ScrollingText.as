package
{
   import org.flixel.*;
   
   public class ScrollingText extends FlxText
   {
      
      public var fullString:String = "";
      
      private var SndChat:Class = ScrollingText_SndChat;
      
      public var characterCount:int = 0;
      
      public var done:Boolean = false;
      
      public var clear:Boolean = false;
      
      public var timeSinceUpdate:Number = 0;
      
      public var FontDialog:String = "ScrollingText_FontDialog";
      
      public var delta:Number = 0.034;
      
      public function ScrollingText(param1:Number, param2:Number, param3:uint, param4:String = null)
      {
         super(param1,param2,param3,"");
         setFormat("Chicago_18pt_st",Assets.DialogFontSize,4294967295,"center");
         this.fullString = param4;
      }
      
      override public function update() : void
      {
         super.update();
         if(this.clear)
         {
            return;
         }
         this.timeSinceUpdate += FlxG.elapsed;
         if(this.timeSinceUpdate > this.delta)
         {
            ++this.characterCount;
            this.timeSinceUpdate = 0;
            if(this.characterCount >= this.fullString.length)
            {
               text = this.fullString;
               this.done = true;
            }
            else
            {
               text = this.fullString.substring(0,this.characterCount);
               FlxG.play(this.SndChat);
            }
         }
      }
      
      public function clearBuffer() : void
      {
         text = "";
         this.done = false;
         this.clear = true;
      }
      
      public function setString(param1:String = null) : void
      {
         text = "";
         this.fullString = param1;
         this.timeSinceUpdate = 0;
         this.characterCount = 0;
         this.done = false;
         this.clear = false;
      }
      
      public function showCompleteString() : void
      {
         this.characterCount = this.fullString.length;
      }
   }
}

