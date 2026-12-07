// Generated from decompiled/hot-throttle/scripts/InventoryPip.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { InventoryPip_ImgInventory } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class InventoryPip extends FlxSprite {
  public state: any = 0;
  private ImgInventory: any = InventoryPip_ImgInventory;
  static override toString(): string { return "[class InventoryPip]"; }
  constructor(param1: any, param2: any) {
    super(param1, param2);
    this.loadGraphic(this.ImgInventory, false, false, 13, 12);
  }
  public override update(): any {
  }
}
