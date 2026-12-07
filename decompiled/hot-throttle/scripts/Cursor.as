package
{
   import org.flixel.*;
   
   public class Cursor extends FlxSprite
   {
      
      public var totalScrolling:Number = 0;
      
      public var last:FlxPoint;
      
      private var lifetime:int;
      
      private var imgGameCursor:Class = Cursor_imgGameCursor;
      
      public function Cursor()
      {
         super();
         loadGraphic(this.imgGameCursor,true);
         blend = "difference";
         angularVelocity = 180;
         scale.x = 1.5;
         scale.y = 1.5;
         visible = false;
         this.lifetime = 0;
         width = 0;
         height = 0;
         this.last = new FlxPoint();
         addAnimation("normal",[0]);
      }
      
      override public function update() : void
      {
         this.last.x = x;
         this.last.y = y;
         this.totalScrolling += FlxG.worldSpeed * FlxG.elapsed;
         super.update();
         ++this.lifetime;
         if(this.lifetime > 1)
         {
            visible = true;
         }
         play("normal");
         x = this.totalScrolling + FlxG.state.mouseX;
         y = FlxG.state.mouseY;
      }
   }
}

