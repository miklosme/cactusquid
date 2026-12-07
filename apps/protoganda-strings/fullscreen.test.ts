import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_DOWN = 40;
const VK_F1 = 112;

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

describe("Protoganda: Strings fullscreen and resolution settings", () => {
  test("starts fullscreen without host call and cycles display resolution via F1 settings menu", () => {
    const host = new TrackingHost();
    const game = new Game(pack, {
      gfx: new NullGfx(),
      music: new SilentMusic(pack.music),
      host,
      seed: 1,
    });
    game.start();

    expect(pack.settings.startFullscreen).toBe(true);
    expect(game.window.fullscreen).toBe(true);
    expect(host.fullscreenCalls).toEqual([]);

    const tap = (vk: number, char?: string) => {
      game.keyDown(vk, char);
      game.step();
      game.keyUp(vk);
    };

    // Pass name prompt (room7 -> room0).
    for (const ch of "PROTO") tap(ch.charCodeAt(0), ch);
    tap(VK_ENTER);
    for (let i = 0; i < 200 && pack.rooms[game.room.index]!.name === "room7"; i++) game.step();
    expect(pack.rooms[game.room.index]!.name).toBe("room0");

    const waitForMenuReady = () => {
      for (let i = 0; i < 400; i++) {
        game.step();
        const atm = game.room.all.find((inst) => pack.objects[inst.object]!.name === "atmosphere");
        if (atm && Number(atm.vars.alpha ?? 0) > 0 && Number(atm.vars.amount1 ?? 0) === 0) break;
      }
    };

    // Open F1 menu, move to select=3 (Resolution), and cycle 1024 -> 640 -> 800 -> 1024.
    // set_resolution() calls room_restart(), so wait for atmosphere's alpha > 0 before F1.
    const cycleRes = () => {
      waitForMenuReady();
      const atm = game.room.all.find((inst) => pack.objects[inst.object]!.name === "atmosphere")!;
      if (atm.vars.menu !== 1) {
        tap(VK_F1);
        tap(VK_DOWN);
        tap(VK_DOWN);
        tap(VK_DOWN);
      }
      tap(VK_ENTER);
      game.step();
    };

    expect(game.window.displayWidth).toBe(1024);
    cycleRes();
    expect(game.window.displayWidth).toBe(640);
    expect(game.window.fullscreen).toBe(true);

    cycleRes();
    expect(game.window.displayWidth).toBe(800);
    expect(game.window.fullscreen).toBe(true);

    cycleRes();
    expect(game.window.displayWidth).toBe(1024);
    expect(game.window.fullscreen).toBe(true);
  });
});
