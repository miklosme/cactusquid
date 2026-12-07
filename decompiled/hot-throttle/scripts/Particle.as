package
{
   import org.flixel.*;
   
   public class Particle extends FlxSprite
   {
      
      public var lifetime:Number = 99999;
      
      public var currentAnimation:String = "none";
      
      public var scaleVel:Number = 0;
      
      public var deadOnFinished:Boolean = false;
      
      public var type:ParticleType;
      
      public var alphaVel:Number = 0;
      
      public function Particle()
      {
         super();
         exists = false;
         this.type = ParticleType.BLOOD;
         addAnimationCallback(this.animationChanged);
      }
      
      override public function hurt(param1:Number) : void
      {
         if(dead)
         {
            return;
         }
         if(this.type == ParticleType.BLOOD)
         {
            velocity.y = 0;
            acceleration.y = 0;
            dead = true;
         }
      }
      
      override public function update() : void
      {
         if(dead && finished)
         {
            exists = false;
         }
         if(finished && this.deadOnFinished)
         {
            exists = false;
         }
         this.lifetime -= FlxG.elapsed;
         if(this.lifetime <= 0)
         {
            dead = true;
         }
         if(x - origin.x < -40 || x - origin.x > FlxG.width / 3 + 40)
         {
            dead = true;
         }
         if(y - origin.y < -40)
         {
            dead = true;
         }
         if(this.alphaVel < -0.0001 || this.alphaVel > 0.0001)
         {
            alpha += this.alphaVel * FlxG.elapsed;
         }
         if(alpha < -0.1)
         {
            dead = true;
         }
         play(this.currentAnimation);
         x -= FlxG.worldSpeed * FlxG.elapsed;
         super.update();
      }
      
      public function animationChanged(param1:String = "anim", param2:uint = 12, param3:uint = 2) : void
      {
         if(finished)
         {
            if(param1 != "blood")
            {
               if(param1 == "poof")
               {
               }
            }
         }
      }
   }
}

