// Generated from decompiled/hot-throttle/scripts/Cursor.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Cursor_imgGameCursor } from "./embeds.ts";
import { FlxG } from "./org/flixel/FlxG.ts";
import { FlxPoint } from "./org/flixel/FlxPoint.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";

export class Cursor extends FlxSprite {
  public totalScrolling: any = 0;
  public last: any = null;
  private lifetime: any = 0;
  private imgGameCursor: any = Cursor_imgGameCursor;
  static override toString(): string { return "[class Cursor]"; }
  constructor() {
    super();
    this.loadGraphic(this.imgGameCursor, true);
    this.blend = "difference";
    this.angularVelocity = 180;
    this.scale.x = 1.5;
    this.scale.y = 1.5;
    this.visible = false;
    this.lifetime = 0;
    this.width = 0;
    this.height = 0;
    this.last = new (FlxPoint as any)();
    this.addAnimation("normal", [0]);
  }
  public override update(): any {
    this.last.x = this.x;
    this.last.y = this.y;
    this.totalScrolling += FlxG.worldSpeed * FlxG.elapsed;
    super.update();
    ++this.lifetime;
    if (this.lifetime > 1) {
      this.visible = true;
    }
    this.play("normal");
    this.x = Number(this.totalScrolling + FlxG.state.mouseX);
    this.y = Number(FlxG.state.mouseY);
  }
}
