package
{
   import org.flixel.*;
   
   public class Confetti extends FlxSprite
   {
      
      private var tinted:Boolean = true;
      
      private var ImgConfetti:Class = Confetti_ImgConfetti;
      
      private var ImgConfettiSmall:Class = Confetti_ImgConfettiSmall;
      
      public function Confetti(param1:int, param2:int, param3:Boolean = false, param4:Boolean = true)
      {
         super(param1,param2);
         if(param3 == false)
         {
            loadGraphic(this.ImgConfetti,true,true,48,32);
            addAnimation("confetti",[0,1,2,3,4,5,6,7,8,9,10,11],10);
         }
         else
         {
            loadGraphic(this.ImgConfettiSmall,true,true,9);
            addAnimation("confetti",[0,1,2,3,4,5],10);
         }
         this.tinted = param4;
         fixed = false;
         addAnimation("confetti",[0,1,2,3,4,5,6,7,8,9,10,11],10);
         play("confetti");
         this.spawn();
      }
      
      public function spawn() : void
      {
         var _loc1_:Array = null;
         x = FlxU.randomInt(420) - 10;
         y = -FlxU.randomInt(340) - 60;
         if(this.tinted == true)
         {
            _loc1_ = ColorUtil.hsvToRgb(FlxU.randomInt(255),50,255);
            color = ColorUtil.rgb(_loc1_[0],_loc1_[1],_loc1_[2]);
         }
         velocity.y = 60 + FlxU.random() * 60;
         if(width < 20)
         {
            velocity.y *= 0.5;
         }
         setAnimationFramerate(0,6 + FlxU.random() * 6);
      }
      
      override public function update() : void
      {
         if(y > 300)
         {
            this.spawn();
         }
         play("confetti");
         super.update();
      }
   }
}

