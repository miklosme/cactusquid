package
{
   import org.flixel.*;
   
   public class Trash extends Obstacle
   {
      
      private var knocked:Boolean = false;
      
      private var ImgTrash:Class = Trash_ImgTrash;
      
      public function Trash(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgTrash,false,false,16);
         _restart = 0;
         solid = true;
         fixed = true;
         alpha = 1;
         offset.x = 1;
         offset.y = 8;
         width = 6;
         height = 8;
         x += offset.x;
         y += offset.y;
         addAnimation("idle",[0]);
         addAnimation("knocked",[1]);
         play("idle");
      }
      
      override public function update() : void
      {
         super.update();
         yHeight += 8;
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.knocked == false)
         {
            play("knocked");
            this.knocked = true;
            FlxG.play(Assets.SndTrashCan);
         }
      }
   }
}

