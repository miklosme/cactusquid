package
{
   import org.flixel.*;
   
   public class Portrait extends FlxSprite
   {
      
      private var ImgPortraitHurt:Class = Portrait_ImgPortraitHurt;
      
      public var target:Runner;
      
      private var ImgPortrait1:Class = Portrait_ImgPortrait1;
      
      private var ImgPortrait2:Class = Portrait_ImgPortrait2;
      
      private var ImgPortrait3:Class = Portrait_ImgPortrait3;
      
      private var ImgPortrait4:Class = Portrait_ImgPortrait4;
      
      public var currentState:uint = 1;
      
      public var parent:FlxGroup;
      
      private var text:FlxText = null;
      
      public function Portrait(param1:int, param2:int, param3:Runner = null, param4:FlxGroup = null)
      {
         super(param1,param2);
         loadGraphic(this.ImgPortrait1,false,false,52);
         _restart = 0;
         scrollFactor.x = scrollFactor.y = 0;
         this.target = param3;
         this.parent = param4;
         addAnimation("go",[0,1,2,3,4,5],30);
         play("go");
         solid = false;
         fixed = true;
         this.text = new FlxText(x - 25,y + 53,100,"OVERZEALOUS");
         this.text.alignment = "center";
         this.text.color = 15636940;
         this.text.shadow = 1;
         this.text.scrollFactor.x = this.text.scrollFactor.y = 0;
         this.parent.add(this.text);
      }
      
      override public function update() : void
      {
         if(this.target.hit_time > 0)
         {
            if(this.currentState != 0)
            {
               loadGraphic(this.ImgPortraitHurt,false,false,52);
               this.currentState = 0;
            }
         }
         else
         {
            if(this.target.run_level == 1 && this.currentState != 1)
            {
               loadGraphic(this.ImgPortrait1,false,false,52);
               this.text.text = "OVERZEALOUS";
               this.currentState = 1;
            }
            if(this.target.run_level == 2 && this.currentState != 2)
            {
               loadGraphic(this.ImgPortrait2,false,false,52);
               this.text.text = "FEELING IT";
               this.currentState = 2;
            }
            if(this.target.run_level == 3 && this.currentState != 3)
            {
               loadGraphic(this.ImgPortrait3,false,false,52);
               this.text.text = "WORKING IT";
               this.currentState = 3;
            }
            if(this.target.run_level == 4 && this.currentState != 4)
            {
               loadGraphic(this.ImgPortrait4,false,false,52);
               this.text.text = "IN THE ZONE";
               this.currentState = 4;
            }
         }
         play("go");
         super.update();
      }
   }
}

