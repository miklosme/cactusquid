import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";

class ArcadeTrackingHost extends NullHost {
  fullscreenCalls: boolean[] = [];
  pendingDone: (() => void) | null = null;
  launched: string[] = [];

  override setFullscreen(fullscreen: boolean): void {
    this.fullscreenCalls.push(fullscreen);
    super.setFullscreen(fullscreen);
  }

  override executeProgram(prog: string, arg: string, wait: boolean, onDone: () => void): boolean {
    this.executedPrograms.push({ prog, arg, wait });
    this.launched.push(prog);
    if (wait) this.pendingDone = onDone;
    return true;
  }
}

let launcherPack: GamePack;
beforeAll(() => {
  launcherPack = buildPack(join(import.meta.dir, "../decompiled/cactus-arcade/arcade/dump")).pack;
});

describe("Cactus Arcade launcher fullscreen lifecycle", () => {
  test("starts fullscreen without host call, and returning from a child toggles 0 -> 1 cleanly", () => {
    expect(launcherPack.settings.startFullscreen).toBe(true);
    const host = new ArcadeTrackingHost();
    const game = new Game(launcherPack, {
      gfx: new NullGfx(),
      music: new SilentMusic(launcherPack.music),
      host,
      seed: 1,
    });
    game.start();

    expect(game.window.fullscreen).toBe(true);
    expect(host.fullscreenCalls).toEqual([]);

    // Step past initial alpha fade, hover a shelf game thumbnail, and click it.
    for (let i = 0; i < 60; i++) game.step();
    const tile = game.room.all.find((inst) => launcherPack.objects[inst.object]!.name === "game" && inst.x >= 100 && inst.x <= 900)!;
    expect(tile).toBeDefined();
    game.mouseMove(tile.x + 20, tile.y + 20);
    game.mouseDown(1);
    game.step();
    game.mouseUp(1);

    expect(host.launched.length).toBe(1);
    expect(host.pendingDone).not.toBeNull();

    // Child finishes: launcher resumes and informer runs display_set_size(1024,768); window_set_fullscreen(0); window_set_fullscreen(1).
    host.pendingDone!();
    host.pendingDone = null;
    for (let i = 0; i < 5; i++) game.step();

    expect(host.fullscreenCalls).toEqual([false, true]);
    expect(game.window.fullscreen).toBe(true);
    expect(game.window.displayWidth).toBe(1024);
    expect(game.window.displayHeight).toBe(768);
  });
});
