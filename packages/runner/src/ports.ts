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
  frameBegin(): void {
    this.quads = 0;
  }
  setView(): void {}
  clear(): void {}
  setBlendMode(): void {}
  setInterpolation(): void {}
  quad(): void {
    this.quads++;
  }
  frameEnd(): void {
    this.frames++;
  }
}
