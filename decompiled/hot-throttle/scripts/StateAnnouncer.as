package
{
   import org.flixel.*;
   
   public class StateAnnouncer extends FlxText
   {
      
      private var blinkFrequency:Number = 0.3;
      
      private var doBlink:Boolean = true;
      
      private var announceTime:Number = 0;
      
      private var timeSinceBlink:Number = 0;
      
      public function StateAnnouncer(param1:int, param2:int)
      {
         super(param1,param2,400);
         setFormat(null,8,16777215,"center",0);
         alpha = 0;
         shadow = 1;
         size = 32;
         scrollFactor.x = scrollFactor.y = 0;
      }
      
      public function setAnnouncement(param1:String, param2:Boolean = true, param3:Number = 0.3) : void
      {
         this.announceTime = 0;
         color = ColorUtil.rgb(255,220,0);
         text = param1;
         alpha = 1;
         this.doBlink = param2;
         this.blinkFrequency = param3;
         this.timeSinceBlink = 0;
      }
      
      override public function update() : void
      {
         super.update();
         this.announceTime += FlxG.elapsed;
         if(this.doBlink)
         {
            this.timeSinceBlink += FlxG.elapsed;
            if(this.timeSinceBlink > this.blinkFrequency)
            {
               if(alpha > 0)
               {
                  alpha = 0;
               }
               else
               {
                  alpha = 1;
               }
               this.timeSinceBlink = 0;
            }
         }
         if(this.announceTime > 2.4)
         {
            alpha = 0;
         }
      }
   }
}

