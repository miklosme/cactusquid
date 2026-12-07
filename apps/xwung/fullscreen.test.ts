import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, NullHost, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_F4 = 115;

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

describe("xWUNG built-in F4 fullscreen toggle", () => {
  test("F4 toggles fullscreen state and notifies host when raw[15] is enabled", () => {
    expect(pack.settings.startFullscreen).toBe(false);
    expect(pack.settings.raw[15]).toBe(1);

    const host = new TrackingHost();
    const game = new Game(pack, { gfx: new NullGfx(), host, seed: 1 });
    game.start();

    expect(game.window.fullscreen).toBe(false);
    expect(host.fullscreenCalls).toEqual([]);

    const tap = (vk: number) => {
      game.keyDown(vk);
      game.step();
      game.keyUp(vk);
    };

    tap(VK_F4);
    expect(game.window.fullscreen).toBe(true);
    expect(host.fullscreenCalls).toEqual([true]);

    tap(VK_F4);
    expect(game.window.fullscreen).toBe(false);
    expect(host.fullscreenCalls).toEqual([true, false]);
  });
});
