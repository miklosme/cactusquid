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
  /** Initial SWF stage frame rate (e.g. 30 from `[SWF(frameRate="30")]`). Falls back to `GameCtor.SWF_META.frameRate` or 60. */
  frameRate?: number;
  /** Initial SWF stage background color (24-bit RGB). Falls back to `GameCtor.SWF_META.backgroundColor` or `0xffffff`. */
  backgroundColor?: number;
  assets?: AssetStore;
  audio?: AudioPort;
  storage?: StoragePort;
  fonts?: FontRasterizer;
  openUrl?: (url: string, target?: string) => void;
  /**
   * Optional wall-clock source in milliseconds (e.g. `() => performance.now()` in the browser).
   * When provided, `getTimer()` reads real elapsed time since host creation and `step()` advances
   * `TweenLite` by the real elapsed delta since the previous step. When omitted, the host uses a
   * deterministic clock driven solely by `step(dtSec)`.
   */
  clock?: () => number;
}

export class FlxHost {
  readonly stage: Stage;
  readonly platform: FlxPlatform;
  readonly game: Sprite;
  readonly width: number;
  readonly height: number;
  readonly zoom: number;
  /** Count of Flash `ENTER_FRAME` frames stepped since host creation. */
  steps = 0;
  private readonly openedUrls: string[] = [];
  private readonly clock: (() => number) | null;
  private readonly clockOriginMs: number;
  private lastStepNowMs = 0;
  private redrawRequested = false;

  constructor(GameCtor: new () => Sprite, opts: FlxHostOptions = {}) {
    this.width = opts.width ?? 400;
    this.height = opts.height ?? 300;
    this.zoom = opts.zoom ?? 2;
    this.clock = opts.clock ?? null;
    this.clockOriginMs = this.clock ? this.clock() : 0;

    let simNowMs = 0;
    const clockFn = this.clock;
    const originMs = this.clockOriginMs;
    this.platform = {
      assets: opts.assets ?? new MemoryAssetStore(),
      audio: opts.audio ?? silentAudio,
      storage: opts.storage ?? new MemoryStorage(),
      fonts: opts.fonts ?? new TtfFontRasterizer(),
      get nowMs(): number {
        return clockFn ? Math.max(0, clockFn() - originMs) : simNowMs;
      },
      set nowMs(v: number) {
        simNowMs = v;
      },
      openUrl: opts.openUrl ?? ((url) => this.openedUrls.push(url)),
    };

    resetAs3Global();
    TweenLite.reset();
    setPlatform(this.platform);

    const swfMeta = ("SWF_META" in GameCtor ? (GameCtor as any).SWF_META : undefined) as { frameRate?: number; backgroundColor?: number } | undefined;
    const initialFrameRate = opts.frameRate ?? swfMeta?.frameRate ?? 60;
    const initialBgColor = opts.backgroundColor ?? swfMeta?.backgroundColor ?? 0xffffff;
    this.stage = new Stage(this.width * this.zoom, this.height * this.zoom, initialFrameRate, initialBgColor);
    _setPendingDocumentStage(this.stage);
    try {
      this.game = new GameCtor();
    } finally {
      _setPendingDocumentStage(null);
    }
    this.stage.addChild(this.game);
  }

  /**
   * Advance one Flash `ENTER_FRAME` tick.
   * With a wall-clock (`opts.clock`), calling `step()` with no argument computes the real elapsed
   * seconds since the previous step. Without a wall-clock, `dtSec` defaults to `1 / stage.frameRate`.
   */
  step(dtSec?: number): void {
    let dt: number;
    if (this.clock) {
      const now = this.platform.nowMs;
      dt = dtSec !== undefined ? dtSec : Math.max(0, (now - this.lastStepNowMs) / 1000);
      this.lastStepNowMs = now;
    } else {
      const fps = this.stage.frameRate > 0 ? this.stage.frameRate : 60;
      dt = dtSec ?? 1 / fps;
      this.platform.nowMs += dt * 1000;
      this.lastStepNowMs = this.platform.nowMs;
    }
    this.steps++;
    TweenLite.advance(dt);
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

  /** Advance `count` frames (each `dtSec` seconds, or `1 / stage.frameRate` when omitted). */
  stepFrames(count: number, dtSec?: number): void {
    for (let i = 0; i < count; i++) this.step(dtSec);
  }

  /** Dispatch Flash `Event.DEACTIVATE` on the stage (window blur / hidden tab). */
  deactivate(): void {
    this.stage.dispatchEvent(new Event(Event.DEACTIVATE));
  }

  /** Dispatch Flash `Event.ACTIVATE` on the stage (window focus / visible tab). */
  activate(): void {
    this.stage.dispatchEvent(new Event(Event.ACTIVATE));
  }

  keyDown(keyCode: number): void {
    const ev = new KeyboardEvent(KeyboardEvent.KEY_DOWN, true, false, 0, keyCode);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  keyUp(keyCode: number): void {
    const ev = new KeyboardEvent(KeyboardEvent.KEY_UP, true, false, 0, keyCode);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  mouseMove(x: number, y: number): void {
    const sx = x * this.zoom;
    const sy = y * this.zoom;
    this.stage.mouseX = sx;
    this.stage.mouseY = sy;
    const ev = new MouseEvent(MouseEvent.MOUSE_MOVE, true, false, sx, sy);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  mouseDown(): void {
    const ev = new MouseEvent(MouseEvent.MOUSE_DOWN, true, false, this.stage.mouseX, this.stage.mouseY);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  mouseUp(): void {
    const ev = new MouseEvent(MouseEvent.MOUSE_UP, true, false, this.stage.mouseX, this.stage.mouseY);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  mouseOut(): void {
    const ev = new MouseEvent(MouseEvent.MOUSE_OUT, true, false, this.stage.mouseX, this.stage.mouseY);
    this.stage.dispatchEvent(ev);
    if (ev._updateAfterEventRequested) this.redrawRequested = true;
  }

  /** Returns true (and resets the flag) if an event handler called `updateAfterEvent()`. */
  consumeRedrawRequest(): boolean {
    const r = this.redrawRequested;
    this.redrawRequested = false;
    return r;
  }

  private findFlxGame(): any {
    const hasBuffers = (obj: unknown): boolean =>
      typeof obj === "object" &&
      obj !== null &&
      (("_bmpFront" in obj && Boolean((obj as any)._bmpFront)) || ("_bmpBack" in obj && Boolean((obj as any)._bmpBack)));
    if (hasBuffers(this.game)) return this.game;
    for (const child of this.game.children) {
      if (hasBuffers(child)) return child;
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
    const bg = (0xff000000 | (this.stage.color & 0xffffff)) >>> 0;
    const out = new BitmapData(this.width, this.height, false, bg);
    const scale = new Matrix(1 / this.zoom, 0, 0, 1 / this.zoom, 0, 0);
    out.draw(this.game, scale);
    return out;
  }

  getOpenedUrls(): readonly string[] {
    return this.openedUrls;
  }
}
