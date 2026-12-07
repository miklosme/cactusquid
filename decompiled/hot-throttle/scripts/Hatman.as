package
{
   import org.flixel.*;
   
   public class Hatman extends Obstacle
   {
      
      private var ImgHatman:Class = Hatman_ImgHatman;
      
      public var vomited:Boolean = false;
      
      private var ImgHatmanAngry:Class = Hatman_ImgHatmanAngry;
      
      public var playState:PlayState;
      
      public var angryTime:Number = 0;
      
      private var ImgHatmanFall:Class = Hatman_ImgHatmanFall;
      
      public var fell:Boolean = false;
      
      public function Hatman(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgHatman,false,false,32);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         addAnimation("idle",[0,1,2,3,4,5,6,7,8,9],12);
         addAnimation("knocked",[0,1,2,3],15);
         addAnimation("fall",[0,1,2,3,4,5,6,7],15,false);
         play("idle");
      }
      
      override public function update() : void
      {
         super.update();
         if(this.angryTime > 0 && this.fell == false)
         {
            this.angryTime -= FlxG.elapsed;
            if(this.angryTime <= 0)
            {
               loadGraphic(this.ImgHatman,false,false,32);
               play("idle");
            }
         }
         else if(this.fell == true && this.vomited == false && finished == true)
         {
            (GameData.playstate.tempObstacles.getFirstAvail() as TempObstacle).createVomitPuddle(x + 30,y + 20,4294901760,20);
            this.vomited = true;
         }
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.fell == false)
         {
            if(param1.move_speed > 312)
            {
               this.fell = true;
               this.playState = param1.playState;
               loadGraphic(this.ImgHatmanFall,false,true,64,36);
               play("fall");
               FlxG.play(Assets.SndOldManFall);
            }
            else if(this.angryTime <= 0)
            {
               loadGraphic(this.ImgHatmanAngry,false,false,32);
               play("knocked");
               this.angryTime = 1.5;
            }
         }
      }
   }
}

