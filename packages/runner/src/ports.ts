import type { AtlasRect } from "./pack.ts";

/** Blend modes of `draw_set_blend_mode`. */
export const BM = { NORMAL: 0, ADD: 1, MAX: 2, SUBTRACT: 3 } as const;

/**
 * What the runner needs from a renderer. The runner does all Game Maker geometry (origins,
 * scaling, rotation, text layout) and hands over finished quads in room coordinates, in draw
 * order. Colours are Game Maker BGR integers.
 */
export interface Gfx {
  /** Starts a frame for a game window of the given size in game pixels. */
  frameBegin(windowWidth: number, windowHeight: number): void;
  /** Maps the room rectangle `(x, y, w, h)`, rotated by `angle` degrees, onto a port of the window. */
  setView(x: number, y: number, w: number, h: number, portX: number, portY: number, portW: number, portH: number, angle: number): void;
  /** Fills the current port. */
  clear(color: number, alpha: number): void;
  setBlendMode(mode: number): void;
  /** Texture filtering: false is nearest-neighbour, true is linear. */
  setInterpolation(on: boolean): void;
  /**
   * Draws a quad with corners in the order top-left, top-right, bottom-right, bottom-left.
   * `img` is the atlas rectangle to texture it with, or null for a flat colour.
   */
  quad(
    img: AtlasRect | null,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void;
  /** Ends the frame and shows it. */
  frameEnd(): void;
  /** Creates an offscreen render target surface with the given id and pixel dimensions. */
  surfaceCreate(id: number, width: number, height: number): void;
  /** Frees an offscreen surface and its GPU resources. */
  surfaceFree(id: number): void;
  /** Directs subsequent drawing calls to the given surface, with an orthographic projection `(0, 0, w, h)`. */
  surfaceSetTarget(id: number): void;
  /** Restores drawing to the screen. */
  surfaceResetTarget(): void;
  /** Draws a textured quad sampled from a surface sub-rectangle `(sx, sy, sw, sh)`. */
  surfaceQuad(
    id: number,
    sx: number, sy: number, sw: number, sh: number,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void;
  /** Copies a pixel rectangle from `srcId` `(sx, sy, w, h)` to `dstId` `(dx, dy)`. */
  surfaceCopy(dstId: number, dx: number, dy: number, srcId: number, sx: number, sy: number, w: number, h: number): void;
  /** Reads pixel `(x, y)` of surface `id` as a Game Maker BGR integer. */
  surfaceGetPixel(id: number, x: number, y: number): number;
  /** Presents the backbuffer as it stands (`screen_refresh` and `screen_redraw`). */
  screenRefresh(): void;
  /** Holds presentation for `ms` milliseconds (`sleep`). */
  wait(ms: number): void;
}

/** What the runner needs from a sound device. Sounds are named by resource index. */
export interface AudioPort {
  play(sound: number, loop: boolean): void;
  stop(sound: number): void;
  stopAll(): void;
  isPlaying(sound: number): boolean;
  setVolume(sound: number, volume: number): void;
}

export const silentAudio: AudioPort = {
  play() {},
  stop() {},
  stopAll() {},
  isPlaying: () => false,
  setVolume() {},
};

/** A renderer that draws nothing; `quads` counts what the last frame asked for. */
export class NullGfx implements Gfx {
  quads = 0;
  frames = 0;
  surfaces = new Map<number, { width: number; height: number; clearColor: number }>();
  surfaceTarget: number | null = null;
  surfaceQuads = 0;
  refreshes = 0;
  waitedMs = 0;
  frameBegin(): void {
    this.quads = 0;
    this.surfaceQuads = 0;
  }
  setView(): void {}
  clear(color: number): void {
    if (this.surfaceTarget !== null) {
      const s = this.surfaces.get(this.surfaceTarget);
      if (s) s.clearColor = color & 0xffffff;
    }
  }
  setBlendMode(): void {}
  setInterpolation(): void {}
  quad(): void {
    this.quads++;
  }
  frameEnd(): void {
    this.frames++;
  }
  surfaceCreate(id: number, width: number, height: number): void {
    this.surfaces.set(id, { width, height, clearColor: 0 });
  }
  surfaceFree(id: number): void {
    if (this.surfaceTarget === id) this.surfaceTarget = null;
    this.surfaces.delete(id);
  }
  surfaceSetTarget(id: number): void {
    if (this.surfaces.has(id)) this.surfaceTarget = id;
  }
  surfaceResetTarget(): void {
    this.surfaceTarget = null;
  }
  surfaceQuad(): void {
    this.quads++;
    this.surfaceQuads++;
  }
  surfaceCopy(dstId: number, _dx: number, _dy: number, srcId: number): void {
    const src = this.surfaces.get(srcId);
    const dst = this.surfaces.get(dstId);
    if (src && dst) dst.clearColor = src.clearColor;
  }
  surfaceGetPixel(id: number, x: number, y: number): number {
    const s = this.surfaces.get(id);
    if (!s || x < 0 || y < 0 || x >= s.width || y >= s.height) return 0;
    return s.clearColor;
  }
  screenRefresh(): void {
    this.refreshes++;
  }
  wait(ms: number): void {
    if (ms > 0) this.waitedMs += ms;
  }
}
