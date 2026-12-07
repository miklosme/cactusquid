package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Bird extends Obstacle
   {
      
      public var move_angle:Number = 0;
      
      public var lifetime:Number = 10;
      
      public var activated:Boolean = false;
      
      private var ImgBirdFLy:Class = Bird_ImgBirdFLy;
      
      public var move_speed:Number = 0;
      
      public var animationDirection:int = 1;
      
      private var ImgBird:Class = Bird_ImgBird;
      
      public function Bird(param1:int, param2:int)
      {
         super(param1,param2);
         obstacleType = 22;
         solid = true;
         fixed = false;
         alpha = 1;
         loadGraphic(this.ImgBird,true,true,12,12);
         addAnimation("idle",[0,1,2,3,4,5,6,7,8,9],12 + FlxU.randomInt(3));
         addAnimation("fly",[0,1,2,3],14);
         play("idle");
         this.activated = false;
         x -= 16 + 71;
         y -= 16 + 71;
         width = 190;
         height = 190;
         offset.x -= 81;
         offset.y -= 81;
         if(FlxU.randomInt(11) >= 5)
         {
            facing = LEFT;
         }
      }
      
      override public function update() : void
      {
         super.update();
         if(this.activated == true)
         {
            if(this.move_speed < 350)
            {
               this.move_speed += 280 * FlxG.elapsed;
               setAnimationFramerate("fly",this.move_speed * 0.1);
            }
            this.updateMovement();
            this.lifetime -= FlxG.elapsed;
            if(this.lifetime <= 0)
            {
               exists = false;
            }
         }
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.activated == false)
         {
            this.activated = true;
            loadGraphic(this.ImgBirdFLy,true,true,16,12);
            play("fly");
            this.move_angle = -(45 + FlxU.randomInt(91) / 57.2957795);
         }
      }
      
      public function updateMovement() : void
      {
         if(this.move_speed < 0)
         {
            this.move_speed = 0;
         }
         velocity.x = Math.cos(this.move_angle) * this.move_speed;
         velocity.y = Math.sin(this.move_angle) * this.move_speed;
         if(velocity.x < 0)
         {
            facing = LEFT;
         }
         else
         {
            facing = RIGHT;
         }
      }
   }
}

