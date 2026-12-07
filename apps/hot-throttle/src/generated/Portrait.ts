// Generated from decompiled/hot-throttle/scripts/Portrait.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { as3Global, as3Int } from "@cactusquid/flixel";
import { Portrait_ImgPortrait1, Portrait_ImgPortrait2, Portrait_ImgPortrait3, Portrait_ImgPortrait4, Portrait_ImgPortraitHurt } from "./embeds.ts";
import { FlxSprite } from "./org/flixel/FlxSprite.ts";
import { FlxText } from "./org/flixel/FlxText.ts";

export class Portrait extends FlxSprite {
  private ImgPortraitHurt: any = Portrait_ImgPortraitHurt;
  public target: any = null;
  private ImgPortrait1: any = Portrait_ImgPortrait1;
  private ImgPortrait2: any = Portrait_ImgPortrait2;
  private ImgPortrait3: any = Portrait_ImgPortrait3;
  private ImgPortrait4: any = Portrait_ImgPortrait4;
  public currentState: any = 1;
  public parent: any = null;
  private text: any = null;
  static override toString(): string { return "[class Portrait]"; }
  constructor(param1: any, param2: any, param3: any = null, param4: any = null) {
    param1 = as3Int(param1);
    param2 = as3Int(param2);
    super(param1, param2);
    this.loadGraphic(this.ImgPortrait1, false, false, 52);
    as3Global._restart = 0;
    this.scrollFactor.x = Number(this.scrollFactor.y = 0);
    this.target = param3;
    this.parent = param4;
    this.addAnimation("go", [0, 1, 2, 3, 4, 5], 30);
    this.play("go");
    this.solid = false;
    this.fixed = true;
    this.text = new (FlxText as any)(this.x - 25, this.y + 53, 100, "OVERZEALOUS");
    this.text.alignment = "center";
    this.text.color = 15636940;
    this.text.shadow = 1;
    this.text.scrollFactor.x = this.text.scrollFactor.y = 0;
    this.parent.add(this.text);
  }
  public override update(): any {
    if (this.target.hit_time > 0) {
      if (this.currentState != 0) {
        this.loadGraphic(this.ImgPortraitHurt, false, false, 52);
        this.currentState = 0;
      }
    } else {
      if (this.target.run_level == 1 && this.currentState != 1) {
        this.loadGraphic(this.ImgPortrait1, false, false, 52);
        this.text.text = "OVERZEALOUS";
        this.currentState = 1;
      }
      if (this.target.run_level == 2 && this.currentState != 2) {
        this.loadGraphic(this.ImgPortrait2, false, false, 52);
        this.text.text = "FEELING IT";
        this.currentState = 2;
      }
      if (this.target.run_level == 3 && this.currentState != 3) {
        this.loadGraphic(this.ImgPortrait3, false, false, 52);
        this.text.text = "WORKING IT";
        this.currentState = 3;
      }
      if (this.target.run_level == 4 && this.currentState != 4) {
        this.loadGraphic(this.ImgPortrait4, false, false, 52);
        this.text.text = "IN THE ZONE";
        this.currentState = 4;
      }
    }
    this.play("go");
    super.update();
  }
}
