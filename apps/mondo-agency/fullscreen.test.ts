import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, NullHost, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

class TrackingHost extends NullHost {
  fullscreenCalls: boolean[] = [];
  override setFullscreen(fullscreen: boolean): void {
    this.fullscreenCalls.push(fullscreen);
    super.setFullscreen(fullscreen);
  }
}

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

describe("Mondo Agency fullscreen toggle", () => {
  test("FSCREEN button toggles fullscreen state, region scale, and host calls by mouse input", () => {
    const host = new TrackingHost();
    const game = new Game(pack, { gfx: new NullGfx(), host, seed: 1 });
    game.start();

    // Pack starts fullscreen; host is not called on startup.
    expect(pack.settings.startFullscreen).toBe(true);
    expect(game.window.fullscreen).toBe(true);
    expect(host.fullscreenCalls).toEqual([]);

    // Wait for static noise alarm[0]=30 in menuroom, then click FSCREEN button at (32, 132).
    for (let i = 0; i < 35; i++) game.step();
    const click = (x: number, y: number) => {
      game.mouseMove(x, y);
      game.mouseDown(1);
      game.step();
      game.mouseUp(1);
    };

    // First click: window_get_fullscreen() is 1 -> switches to windowed (0), regionScale=2, centered.
    click(52, 140);
    expect(game.window.fullscreen).toBe(false);
    expect(game.window.regionScale).toBe(2);
    expect(host.fullscreenCalls).toEqual([false]);

    // Second click: window_get_fullscreen() is 0 -> switches back to fullscreen (1).
    click(52, 140);
    expect(game.window.fullscreen).toBe(true);
    expect(game.window.regionScale).toBeCloseTo(game.window.displayWidth / 320, 5);
    expect(host.fullscreenCalls).toEqual([false, true]);

    // Leaving browser fullscreen externally does not flip the game's fullscreen state,
    // so a third click still sees fullscreen=1 and toggles cleanly to 0.
    host.fullscreen = false;
    click(52, 140);
    expect(game.window.fullscreen).toBe(false);
    expect(host.fullscreenCalls).toEqual([false, true, false]);
  });
});
