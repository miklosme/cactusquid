package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class TrafficLight extends FlxSprite
   {
      
      public var started:Boolean = false;
      
      public var elapsed:Number = 0;
      
      private var SndTick:Class = TrafficLight_SndTick;
      
      public var layer:FlxGroup;
      
      protected var SndShoot:Class;
      
      public var currentState:int = 0;
      
      private var ImgTrafficLight:Class = TrafficLight_ImgTrafficLight;
      
      public var bottomBar:FlxSprite;
      
      private var SndDone:Class = TrafficLight_SndDone;
      
      public var go:Boolean = false;
      
      private var ImgLetterboxes:Class = TrafficLight_ImgLetterboxes;
      
      public var topBar:FlxSprite;
      
      public function TrafficLight(param1:int, param2:int, param3:FlxGroup)
      {
         super(param1,param2);
         loadGraphic(this.ImgTrafficLight,false,false,48);
         _restart = 0;
         this.layer = param3;
         scrollFactor.x = scrollFactor.y = 0;
         TweenLite.to(this,0.6,{"y":y});
         y += 200;
         this.topBar = new FlxSprite(0,0);
         this.topBar.loadGraphic(this.ImgLetterboxes,false);
         this.topBar.scrollFactor = scrollFactor;
         this.layer.add(this.topBar);
         this.bottomBar = new FlxSprite(-400,225);
         this.bottomBar.loadGraphic(this.ImgLetterboxes,false);
         this.bottomBar.scrollFactor = scrollFactor;
         this.layer.add(this.bottomBar);
         addAnimation("Prep",[0],1);
         addAnimation("3",[1],1);
         addAnimation("2",[2],1);
         addAnimation("1",[3],1);
         play("Prep");
         solid = false;
         fixed = true;
      }
      
      override public function update() : void
      {
         this.elapsed += FlxG.elapsed;
         if(this.elapsed > 1)
         {
            ++this.currentState;
            this.elapsed = 0;
            switch(this.currentState)
            {
               case 1:
                  play("3");
                  FlxG.play(this.SndTick);
                  break;
               case 2:
                  play("2");
                  FlxG.play(this.SndTick);
                  break;
               case 3:
                  play("1");
                  FlxG.play(this.SndDone);
                  this.go = true;
                  TweenLite.to(this.topBar,1.4,{"y":this.topBar.y - 100});
                  TweenLite.to(this.bottomBar,1.4,{"y":this.bottomBar.y + this.bottomBar.height + 100});
                  TweenLite.to(this,1.3,{"y":y - 230});
                  break;
               case 4:
                  exists = false;
                  dead = true;
            }
         }
         super.update();
      }
   }
}

