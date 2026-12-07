package
{
   import org.flixel.*;
   
   public class InventoryPip extends FlxSprite
   {
      
      public var state:int;
      
      private var ImgInventory:Class = InventoryPip_ImgInventory;
      
      public function InventoryPip(param1:int, param2:int)
      {
         super(param1,param2);
         loadGraphic(this.ImgInventory,false,false,13,12);
      }
      
      override public function update() : void
      {
      }
   }
}

