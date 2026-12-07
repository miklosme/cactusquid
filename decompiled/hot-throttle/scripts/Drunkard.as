package
{
   import org.flixel.*;
   
   public class Drunkard extends Obstacle
   {
      
      public var justThrew:Boolean = false;
      
      public var nextAnimation:Number = 0.3;
      
      private var ImgDrunkard:Class = Drunkard_ImgDrunkard;
      
      private var ImgDrunkardThrow:Class = Drunkard_ImgDrunkardThrow;
      
      public var idle:Boolean = false;
      
      public function Drunkard(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgDrunkard,false,false,33,38);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         x -= 16;
         y -= 32;
         addAnimation("idle",[0],12);
         addAnimation("drink",[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],12);
         addAnimation("throw",[0,1,2,3],12);
         play("drink");
      }
      
      override public function update() : void
      {
         super.update();
         if(finished && this.nextAnimation <= 0)
         {
            play("idle");
            finished = false;
            this.nextAnimation = FlxU.random() * 0.4;
            this.idle = true;
            if(this.justThrew)
            {
               GameData.playstate.tempObstacles.getFirstAvail().createBottle(x + 16,y + 5);
            }
         }
         this.nextAnimation -= FlxG.elapsed;
         if(this.nextAnimation <= 0 && this.idle)
         {
            this.idle = false;
            if(FlxU.random() < 0.6 && this.justThrew == false)
            {
               this.throwBottle();
            }
            else
            {
               loadGraphic(this.ImgDrunkard,false,false,33,38);
               play("drink");
               finished = false;
               this.justThrew = false;
            }
         }
      }
      
      public function throwBottle() : void
      {
         loadGraphic(this.ImgDrunkardThrow,false,false,33,38);
         play("throw");
         this.justThrew = true;
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
   }
}

