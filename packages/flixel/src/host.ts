// Headless Flixel 2.x game host: attaches a `FlxGame` to a `Stage`, steps at fixed
// 60 fps ticks with a deterministic clock, feeds keyboard/mouse events, and exposes
// the current 400x300 RGBA framebuffer (`BitmapData`).

import { resetAs3Global } from "./as3.ts";
import { BitmapData, Stage, type Sprite } from "./flash/display.ts";
import { Event, KeyboardEvent, MouseEvent } from "./flash/events.ts";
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
    this.game = new GameCtor();
    this.stage.addChild(this.game);
  }

  /** Advance one fixed frame (default 1/60s = 16.6667ms). */
  step(dtSec = 1 / 60): void {
    this.platform.nowMs += dtSec * 1000;
    TweenLite.advance(dtSec);
    this.game.dispatchEvent(new Event(Event.ENTER_FRAME));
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
    this.game.mouseX = x * this.zoom;
    this.game.mouseY = y * this.zoom;
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_MOVE, true, false, this.game.mouseX, this.game.mouseY));
  }

  mouseDown(): void {
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_DOWN, true, false, this.game.mouseX, this.game.mouseY));
  }

  mouseUp(): void {
    this.stage.dispatchEvent(new MouseEvent(MouseEvent.MOUSE_UP, true, false, this.game.mouseX, this.game.mouseY));
  }

  /** Returns the currently visible front/back `BitmapData` rendered by `FlxGame`. */
  getFrame(): BitmapData {
    const g = this.game as any;
    const bmp = g._bmpFront?.visible ? g._bmpFront : g._bmpBack;
    if (bmp?.bitmapData instanceof BitmapData) return bmp.bitmapData;
    return new BitmapData(this.width, this.height, false, 0xff000000);
  }

  getOpenedUrls(): readonly string[] {
    return this.openedUrls;
  }
}
