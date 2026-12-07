// Generated from decompiled/hot-throttle/scripts/org/flixel/data/FlxPanel.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { Mouse, as3Bind, as3CoerceString, getClassByName } from "@cactusquid/flixel";
import { FlxPanel_ImgClose, FlxPanel_ImgDelicious, FlxPanel_ImgDigg, FlxPanel_ImgDonate, FlxPanel_ImgReddit, FlxPanel_ImgStumble, FlxPanel_ImgTwitter } from "../../../embeds.ts";
import { FlxG } from "../FlxG.ts";
import { FlxObject } from "../FlxObject.ts";
import { FlxU } from "../FlxU.ts";

export class FlxPanel extends FlxObject {
  protected _close: any = null;
  protected _digg: any = null;
  protected _gameTitle: any = null;
  protected _closed: any = false;
  protected _payPalID: any = null;
  protected _donate: any = null;
  private ImgClose: any = FlxPanel_ImgClose;
  protected _topBar: any = null;
  protected _ty: any = NaN;
  protected _caption: any = null;
  protected _initialized: any = false;
  protected _twitter: any = null;
  protected _delicious: any = null;
  protected _stumble: any = null;
  private ImgDelicious: any = FlxPanel_ImgDelicious;
  private ImgTwitter: any = FlxPanel_ImgTwitter;
  protected _mainBar: any = null;
  protected _gameURL: any = null;
  private ImgStumble: any = FlxPanel_ImgStumble;
  private ImgReddit: any = FlxPanel_ImgReddit;
  private ImgDigg: any = FlxPanel_ImgDigg;
  protected _bottomBar: any = null;
  protected _payPalAmount: any = NaN;
  protected _s: any = NaN;
  private ImgDonate: any = FlxPanel_ImgDonate;
  protected _reddit: any = null;
  static override toString(): string { return "[class FlxPanel]"; }
  constructor() {
    super();
    this.y = -21;
    this._ty = Number(this.y);
    this._closed = false;
    this._initialized = false;
    this._topBar = new ((getClassByName("FlxSprite") as any) as any)();
    this._topBar.createGraphic(FlxG.width, 1, 2147483647);
    this._topBar.scrollFactor.x = 0;
    this._topBar.scrollFactor.y = 0;
    this._mainBar = new ((getClassByName("FlxSprite") as any) as any)();
    this._mainBar.createGraphic(FlxG.width, 19, 2130706432);
    this._mainBar.scrollFactor.x = 0;
    this._mainBar.scrollFactor.y = 0;
    this._bottomBar = new ((getClassByName("FlxSprite") as any) as any)();
    this._bottomBar.createGraphic(FlxG.width, 1, 2147483647);
    this._bottomBar.scrollFactor.x = 0;
    this._bottomBar.scrollFactor.y = 0;
    this._donate = new ((getClassByName("FlxButton") as any) as any)(3, 0, as3Bind(this, "onDonate"));
    this._donate.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgDonate));
    this._donate.scrollFactor.x = 0;
    this._donate.scrollFactor.y = 0;
    this._stumble = new ((getClassByName("FlxButton") as any) as any)(FlxG.width / 2 - 6 - 13 - 6 - 13 - 6, 0, as3Bind(this, "onStumble"));
    this._stumble.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgStumble));
    this._stumble.scrollFactor.x = 0;
    this._stumble.scrollFactor.y = 0;
    this._digg = new ((getClassByName("FlxButton") as any) as any)(FlxG.width / 2 - 6 - 13 - 6, 0, as3Bind(this, "onDigg"));
    this._digg.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgDigg));
    this._digg.scrollFactor.x = 0;
    this._digg.scrollFactor.y = 0;
    this._reddit = new ((getClassByName("FlxButton") as any) as any)(FlxG.width / 2 - 6, 0, as3Bind(this, "onReddit"));
    this._reddit.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgReddit));
    this._reddit.scrollFactor.x = 0;
    this._reddit.scrollFactor.y = 0;
    this._delicious = new ((getClassByName("FlxButton") as any) as any)(FlxG.width / 2 + 7 + 6, 0, as3Bind(this, "onDelicious"));
    this._delicious.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgDelicious));
    this._delicious.scrollFactor.x = 0;
    this._delicious.scrollFactor.y = 0;
    this._twitter = new ((getClassByName("FlxButton") as any) as any)(FlxG.width / 2 + 7 + 6 + 12 + 6, 0, as3Bind(this, "onTwitter"));
    this._twitter.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgTwitter));
    this._twitter.scrollFactor.x = 0;
    this._twitter.scrollFactor.y = 0;
    this._caption = new ((getClassByName("FlxText") as any) as any)(FlxG.width / 2, 0, FlxG.width / 2 - 19, "");
    this._caption.alignment = "right";
    this._caption.scrollFactor.x = 0;
    this._caption.scrollFactor.y = 0;
    this._close = new ((getClassByName("FlxButton") as any) as any)(FlxG.width - 16, 0, as3Bind(this, "onClose"));
    this._close.loadGraphic(new ((getClassByName("FlxSprite") as any) as any)(0, 0, this.ImgClose));
    this._close.scrollFactor.x = 0;
    this._close.scrollFactor.y = 0;
    this.hide();
    this._s = 50;
  }
  public onDelicious(): any {
    FlxU.openURL("http://delicious.com/save?v=5&amp;noui&amp;jump=close&amp;url=" + encodeURIComponent(this._gameURL) + "&amp;title=" + encodeURIComponent(this._gameTitle));
  }
  public onTwitter(): any {
    FlxU.openURL("http://twitter.com/home?status=Playing" + encodeURIComponent(" " + this._gameTitle + " - " + this._gameURL));
  }
  public setup(param1: any, param2: any, param3: any, param4: any, param5: any): any {
    if (param1 !== null && typeof param1 !== "string") param1 = as3CoerceString(param1);
    if (typeof param2 !== "number") param2 = Number(param2);
    if (param3 !== null && typeof param3 !== "string") param3 = as3CoerceString(param3);
    if (param4 !== null && typeof param4 !== "string") param4 = as3CoerceString(param4);
    if (param5 !== null && typeof param5 !== "string") param5 = as3CoerceString(param5);
    this._payPalID = as3CoerceString(param1);
    if (this._payPalID.length <= 0) {
      this._donate.visible = false;
    }
    this._payPalAmount = Number(param2);
    this._gameTitle = as3CoerceString(param3);
    this._gameURL = as3CoerceString(param4);
    this._caption.text = param5;
    this._initialized = true;
  }
  public onStumble(): any {
    FlxU.openURL("http://www.stumbleupon.com/submit?url=" + encodeURIComponent(this._gameURL));
  }
  public override render(): any {
    if (!this._initialized) {
      return;
    }
    if (this._topBar.visible) {
      this._topBar.render();
    }
    if (this._mainBar.visible) {
      this._mainBar.render();
    }
    if (this._bottomBar.visible) {
      this._bottomBar.render();
    }
    if (this._donate.visible) {
      this._donate.render();
    }
    if (this._stumble.visible) {
      this._stumble.render();
    }
    if (this._digg.visible) {
      this._digg.render();
    }
    if (this._reddit.visible) {
      this._reddit.render();
    }
    if (this._delicious.visible) {
      this._delicious.render();
    }
    if (this._twitter.visible) {
      this._twitter.render();
    }
    if (this._caption.visible) {
      this._caption.render();
    }
    if (this._close.visible) {
      this._close.render();
    }
  }
  public onDigg(): any {
    FlxU.openURL("http://digg.com/submit?url=" + encodeURIComponent(this._gameURL) + "&title=" + encodeURIComponent(this._gameTitle));
  }
  public onReddit(): any {
    FlxU.openURL("http://www.reddit.com/submit?url=" + encodeURIComponent(this._gameURL));
  }
  public onDonate(): any {
    FlxU.openURL("https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=" + encodeURIComponent(this._payPalID) + "&item_name=" + encodeURIComponent(this._gameTitle + " Contribution (" + this._gameURL) + ")&currency_code=USD&amount=" + this._payPalAmount);
  }
  public override update(): any {
    if (!this._initialized) {
      return;
    }
    if (this._ty != this.y) {
      if (this.y < this._ty) {
        this.y += FlxG.elapsed * this._s;
        if (this.y > this._ty) {
          this.y = Number(this._ty);
        }
      } else {
        this.y -= FlxG.elapsed * this._s;
        if (this.y < this._ty) {
          this.y = Number(this._ty);
        }
      }
    }
    if (this.y <= -21 || this.y > FlxG.height) {
      this.visible = false;
    }
    this._topBar.y = this.y;
    this._mainBar.y = this.y + 1;
    this._bottomBar.y = this.y + 20;
    this._donate.y = this.y + 4;
    this._stumble.y = this.y + 4;
    this._digg.y = this.y + 4;
    this._reddit.y = this.y + 4;
    this._delicious.y = this.y + 5;
    this._twitter.y = this.y + 4;
    this._caption.y = this.y + 4;
    this._close.y = this.y + 4;
    if (this._donate.active) {
      this._donate.update();
    }
    if (this._stumble.active) {
      this._stumble.update();
    }
    if (this._digg.active) {
      this._digg.update();
    }
    if (this._reddit.active) {
      this._reddit.update();
    }
    if (this._delicious.active) {
      this._delicious.update();
    }
    if (this._twitter.active) {
      this._twitter.update();
    }
    if (this._caption.active) {
      this._caption.update();
    }
    if (this._close.active) {
      this._close.update();
    }
  }
  public show(param1: any = true): any {
    if (typeof param1 !== "boolean") param1 = Boolean(param1);
    if (!this._initialized) {
      FlxG.log("SUPPORT PANEL ERROR: Uninitialized.\nYou forgot to call FlxGame.setupSupportPanel()\nfrom your game constructor.");
      return;
    }
    if (this._closed) {
      return;
    }
    if (param1) {
      this.y = -21;
      this._ty = -1;
    } else {
      this.y = Number(FlxG.height);
      this._ty = Number(FlxG.height - 20);
    }
    Mouse.show();
    this.visible = true;
  }
  public onClose(): any {
    this._closed = true;
    this.hide();
  }
  public hide(): any {
    if (this.y < 0) {
      this._ty = -21;
    } else {
      this._ty = Number(FlxG.height);
    }
    this.visible = false;
  }
}
