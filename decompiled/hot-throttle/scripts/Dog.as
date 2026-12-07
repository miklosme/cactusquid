package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Dog extends Obstacle
   {
      
      private var targetAngle:Number = 0;
      
      public var parentState:PlayState = null;
      
      public var target:Runner = null;
      
      private var ImgDog:Class = Dog_ImgDog;
      
      public var checkTimer:Number = 0;
      
      public var move_speed:Number = 0;
      
      public var move_angle:Number = 0;
      
      public var chasing:Boolean = false;
      
      private var ImgDogRun:Class = Dog_ImgDogRun;
      
      public var walkSpeed:Number = 48;
      
      public function Dog(param1:int, param2:int, param3:PlayState)
      {
         super(param1,param2);
         loadGraphic(this.ImgDog,true,true,33,38);
         solid = true;
         fixed = false;
         alpha = 1;
         this.chasing = false;
         this.parentState = param3;
         height = 20;
         offset.y = 20;
         y += offset.y;
         addAnimation("sit",[0,1,2,3],10);
         addAnimation("run",[0,1,2,3,4],16);
         play("sit");
         this.checkTimer = FlxU.random();
      }
      
      override public function update() : void
      {
         super.update();
         this.checkTimer -= FlxG.elapsed;
         if(this.checkTimer < 0)
         {
            this.targetCheck();
         }
         if(this.chasing)
         {
            this.motion_add(this.targetAngle,17.5);
            if(this.move_speed > 187)
            {
               this.move_speed = 187;
            }
         }
         this.updateMovement();
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
      
      public function motion_add(param1:Number, param2:Number) : void
      {
         velocity.x = Math.cos(this.move_angle) * this.move_speed;
         velocity.y = Math.sin(this.move_angle) * this.move_speed;
         velocity.x += Math.cos(param1) * 1.1 * param2;
         velocity.y += Math.sin(param1) * 1.1 * param2;
         this.move_angle = Math.atan2(velocity.y,velocity.x);
         this.move_speed = Math.sqrt(Math.pow(velocity.x,2) + Math.pow(velocity.y,2));
      }
      
      public function updateMovement() : void
      {
         if(this.move_speed > 0 && this.chasing == false)
         {
            this.move_speed -= 600 * FlxG.elapsed;
         }
         if(this.move_speed < 0)
         {
            this.move_speed = 0;
         }
         if(Math.abs(velocity.x) > 0.001 || Math.abs(velocity.y) > 0.001)
         {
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
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
      
      public function targetCheck() : void
      {
         if(exists == true)
         {
            this.target = FlxU.closest_entity_in_box(GameData.playstate.racers,x,y,x - 130,y - 130,x + 120,y + 120);
            this.checkTimer = 0.08;
            if(this.parentState != null)
            {
               if(this.target != null)
               {
                  if(this.chasing == false)
                  {
                     this.chasing = true;
                     loadGraphic(this.ImgDogRun,true,true,33,38);
                     play("run");
                     if(this.target.human)
                     {
                        FlxG.play(Assets.SndDogBark1);
                     }
                  }
                  this.targetAngle = Math.atan2(this.target.y + 0.5 * this.target.width - y - 0.5 * width,this.target.x + 0.5 * this.target.width - x - 0.5 * width);
               }
               else if(this.chasing == true)
               {
                  this.chasing = false;
                  loadGraphic(this.ImgDog,true,true,33,38);
                  play("sit");
               }
            }
         }
      }
   }
}

