package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class Dildo extends Obstacle
   {
      
      private var targetAngle:Number = 0;
      
      public var parentState:PlayState = null;
      
      public var target:Runner = null;
      
      public var idle:Boolean = true;
      
      public var move_speed:Number = 0;
      
      private var ImgDildoRun:Class = Dildo_ImgDildoRun;
      
      public var checkTimer:Number = 0;
      
      public var move_angle:Number = 0;
      
      public var start:FlxPoint;
      
      public var chasing:Boolean = false;
      
      private var ImgDildo:Class = Dildo_ImgDildo;
      
      public var walkSpeed:Number = 48;
      
      public function Dildo(param1:int, param2:int, param3:PlayState)
      {
         super(param1,param2);
         loadGraphic(this.ImgDildo,true,true,24,24);
         solid = true;
         fixed = false;
         alpha = 1;
         this.chasing = false;
         this.parentState = param3;
         this.start = new FlxPoint(x,y);
         addAnimation("idle",[0,1,2,3,4,5,6,7,8,9],12 + FlxU.randomInt(3));
         addAnimation("run",[0,1,2,3],16);
         play("idle");
         this.checkTimer = FlxU.random();
      }
      
      override public function update() : void
      {
         super.update();
         this.checkTimer -= FlxG.elapsed;
         if(!this.chasing)
         {
            if(!FlxU.point_in_box(x,y,this.start.x - 10,this.start.y - 10,this.start.x + 10,this.start.y + 10))
            {
               this.motion_add(FlxU.point_direction(this.start.x,this.start.y,x,y),5);
            }
            else if(this.idle == false)
            {
               loadGraphic(this.ImgDildo,true,false,24,24);
               play("idle");
               this.idle = true;
            }
         }
         this.chasing = false;
         if(this.move_speed > 175)
         {
            this.move_speed = 175;
         }
         this.updateMovement();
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
         if(this.move_speed > 0 && this.chasing == false && this.idle == true)
         {
            this.move_speed -= 600 * FlxG.elapsed;
         }
         else if(this.chasing == false && this.idle == false)
         {
            this.move_speed -= 100 * FlxG.elapsed;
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
         this.motion_add(FlxU.point_direction(param1.x + 20,param1.y + 20,x,y),14);
         if(this.chasing == false)
         {
            loadGraphic(this.ImgDildoRun,true,false,24,24);
         }
         play("run");
         this.chasing = true;
         this.idle = false;
      }
      
      public function targetCheck() : void
      {
         if(exists == true)
         {
         }
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
   }
}

