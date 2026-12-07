package
{
   import org.flixel.*;
   
   public class BikiniBabe extends Obstacle
   {
      
      private var ImgBikiniWalk1:Class = BikiniBabe_ImgBikiniWalk1;
      
      private var ImgBikiniWalk2:Class = BikiniBabe_ImgBikiniWalk2;
      
      private var ImgBikiniWalk3:Class = BikiniBabe_ImgBikiniWalk3;
      
      public var babeType:int = 0;
      
      public var angryTime:Number = 0;
      
      private var ImgFatsoWalk:Class = BikiniBabe_ImgFatsoWalk;
      
      public var walkSpeed:Number = 48;
      
      public function BikiniBabe(param1:int, param2:int, param3:int = 0)
      {
         super(param1,param2);
         if(param3 == 0)
         {
            this.babeType = FlxU.randomInt(2);
            if(this.babeType == 0)
            {
               loadGraphic(this.ImgBikiniWalk1,true,true,33,38);
            }
            else if(this.babeType == 1)
            {
               loadGraphic(this.ImgBikiniWalk2,true,true,33,38);
            }
            else if(this.babeType == 2)
            {
               loadGraphic(this.ImgBikiniWalk3,true,true,33,38);
            }
         }
         else
         {
            loadGraphic(this.ImgFatsoWalk,true,true,32,38);
         }
         solid = true;
         fixed = false;
         alpha = 1;
         x -= 36;
         y -= 2;
         velocity.x = this.walkSpeed * Math.pow(-1,1 + FlxU.randomInt(1));
         if(velocity.x < 0)
         {
            facing = LEFT;
         }
         else
         {
            facing = RIGHT;
         }
         addAnimation("walk",[0,1,2,3,4,5,6,7],12);
         play("walk");
      }
      
      override public function update() : void
      {
         super.update();
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
         velocity.x = -velocity.x;
         if(velocity.x < 0)
         {
            facing = LEFT;
         }
         else
         {
            facing = RIGHT;
         }
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
      }
   }
}

