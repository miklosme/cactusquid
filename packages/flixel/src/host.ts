// Headless Flixel 2.x game host: attaches a `FlxGame` to a `Stage`, steps at fixed
// 60 fps ticks with a deterministic clock, feeds keyboard/mouse events, and exposes
// the current 400x300 RGBA framebuffer (`BitmapData`).

import { resetAs3Global } from "./as3.ts";
import {
  _setPendingDocumentStage,
  BitmapData,
  DisplayObjectContainer,
  Stage,
  type DisplayObject,
  type Sprite,
} from "./flash/display.ts";
import { Event, KeyboardEvent, MouseEvent } from "./flash/events.ts";
import { Matrix } from "./flash/geom.ts";
import { TweenLite } from "./greensock.ts";
import {
  MemoryAssetStore,
  MemoryStorage,
  setPlatform,
  silentAudio,
  type AssetStore,
  type AudioPort,
  type FlxPlatform,
  type FontRasterizer,
  type StoragePort,
} from "./ports.ts";
import { TtfFontRasterizer } from "./ttf.ts";

export interface FlxHostOptions {
  width?: number;
  height?: number;
  zoom?: number;
  assets?: AssetStore;
  audio?: AudioPort;
  storage?: StoragePort;
  fonts?: FontRasterizer;
  openUrl?: (url: string, target?: string) => void;
}

export class FlxHost {
  readonly stage: Stage;
  readonly platform: FlxPlatform;
  readonly game: Sprite;
  readonly width: number;
  readonly height: number;
  readonly zoom: number;
  private readonly openedUrls: string[] = [];

  constructor(GameCtor: new () => Sprite, opts: FlxHostOptions = {}) {
    this.width = opts.width ?? 400;
    this.height = opts.height ?? 300;
    this.zoom = opts.zoom ?? 2;

    this.platform = {
      assets: opts.assets ?? new MemoryAssetStore(),
      audio: opts.audio ?? silentAudio,
      storage: opts.storage ?? new MemoryStorage(),
      fonts: opts.fonts ?? new TtfFontRasterizer(),
      nowMs: 0,
      openUrl: opts.openUrl ?? ((url) => this.openedUrls.push(url)),
    };

    resetAs3Global();
    TweenLite.reset();
    setPlatform(this.platform);

    this.stage = new Stage(this.width * this.zoom, this.height * this.zoom);
    _setPendingDocumentStage(this.stage);
    try {
      this.game = new GameCtor();
    } finally {
      _setPendingDocumentStage(null);
    }
    this.stage.addChild(this.game);
  }

  /** Advance one fixed frame (default 1/60s = 16.6667ms). */
  step(dtSec = 1 / 60): void {
    this.platform.nowMs += dtSec * 1000;
    TweenLite.advance(dtSec);
    // In Flash, ENTER_FRAME is broadcast to every DisplayObject on the stage.
    const targets: DisplayObject[] = [];
    const collect = (node: DisplayObject) => {
      targets.push(node);
      if (node instanceof DisplayObjectContainer) {
        for (const c of node.children) collect(c);
      }
    };
    collect(this.game);
    const ev = new Event(Event.ENTER_FRAME);
    for (const t of targets) t.dispatchEvent(ev);
  }

  /** Advance `count` fixed 60fps frames. */
  stepFrames(count: number, dtSec = 1 / 60): void {
    for (let i = 0; i < count; i++) this.step(dtSec);
  }

  keyDown(keyCode: number): void {
    this.stage.dispatchEvent(new KeyboardEvent(KeyboardEvent.KEY_DOWN, true, false, 0, keyCode));
  }

  keyUp(keyCode: number): void {
    this.stage.dispatchEvent(new KeyboardEvent(KeyboardEvent.KEY_UP, true, false, 0, keyCode));
  }

  mouseMove(x: number, y: number): void {
    const sx = x * this.zoom;
    const sy = y * this.zoom;
    this.stage.mouseX = sx;
    this.stage.mouseY = sy;
    this.game.mouseX = sx;
    this.game.mouseY = sy;
    const fg = this.findFlxGame();
    if (fg && fg !== this.game) {
      fg.mouseX = sx;
      fg.mouseY = sy;
    }
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_MOVE, true, false, sx, sy));
  }

  mouseDown(): void {
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_DOWN, true, false, this.stage.mouseX, this.stage.mouseY));
  }

  mouseUp(): void {
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_UP, true, false, this.stage.mouseX, this.stage.mouseY));
  }

  private findFlxGame(): any {
    const g = this.game as any;
    if (g?._bmpFront || g?._bmpBack) return g;
    for (const child of this.game.children) {
      const c = child as any;
      if (c?._bmpFront || c?._bmpBack) return c;
    }
    return null;
  }

  /** Returns the current 400x300 RGBA frame (FlxGame buffer + any visible overlays, or Preloader stage). */
  getFrame(): BitmapData {
    const fg = this.findFlxGame();
    if (fg) {
      const bmp = fg._bmpFront?.visible ? fg._bmpFront : fg._bmpBack;
      const baseBd: BitmapData | null = bmp?.bitmapData instanceof BitmapData ? bmp.bitmapData : null;
      const hasVisibleOverlay = fg.children.some(
        (c: DisplayObject) => c !== fg._bmpFront && c !== fg._bmpBack && c.visible && c.alpha > 0,
      );
      if (baseBd && !hasVisibleOverlay) return baseBd;
      const out = new BitmapData(this.width, this.height, false, 0xff000000);
      if (baseBd) out.rgba.set(baseBd.rgba);
      const scale = new Matrix(1 / this.zoom, 0, 0, 1 / this.zoom, 0, 0);
      for (const c of fg.children) {
        if (c === fg._bmpFront || c === fg._bmpBack || !c.visible || c.alpha <= 0) continue;
        const m = new Matrix();
        m.scale(c.scaleX, c.scaleY);
        if (c.rotation !== 0) m.rotate((c.rotation * Math.PI) / 180);
        m.translate(c.x, c.y);
        m.concat(scale);
        out.draw(c, m);
      }
      return out;
    }
    // Preloader or other stage display list before FlxGame is created.
    const out = new BitmapData(this.width, this.height, false, 0xffffffff);
    const scale = new Matrix(1 / this.zoom, 0, 0, 1 / this.zoom, 0, 0);
    out.draw(this.game, scale);
    return out;
  }

  getOpenedUrls(): readonly string[] {
    return this.openedUrls;
  }
}
