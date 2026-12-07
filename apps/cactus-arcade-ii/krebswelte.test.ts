import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, normalizeProgramPath, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const ROOT = resolve(import.meta.dir, "../..");
const launcherPack = buildPack(resolve(ROOT, "decompiled", definition.dump)).pack;
const krebsEntry = definition.programs!.krebswelte!;
const krebsPack: GamePack = buildPack(resolve(ROOT, "decompiled", krebsEntry.dump)).pack;

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_RIGHT = 39;

interface LaunchedChild {
  game: Game;
  storage: MemoryStorage;
  ended: boolean;
}

class KrebsBundleHost extends NullHost {
  active: LaunchedChild | null = null;
  readonly expectedPath = normalizeProgramPath(krebsEntry.path);

  override executeProgram(prog: string, _arg: string, wait: boolean, onDone: () => void): boolean {
    if (normalizeProgramPath(prog) !== this.expectedPath) return false;
    const storage = new MemoryStorage();
    let ended = false;
    const child = new Game(krebsPack, {
      gfx: new NullGfx(),
      music: new SilentMusic(krebsPack.music),
      storage,
      seed: 15,
      onEnd: () => {
        ended = true;
        if (this.active?.game === child) this.active.ended = true;
        if (wait) onDone();
      },
    });
    child.start();
    this.active = { game: child, storage, ended };
    return true;
  }
}

function tapKey(game: Game, vk: number, hold = 1, wait = 2): void {
  game.keyDown(vk);
  for (let i = 0; i < hold && !game.ended; i++) game.step();
  game.keyUp(vk);
  for (let i = 0; i < wait && !game.ended; i++) game.step();
}

function selectorOf(launcher: Game) {
  return launcher.room.all.find((i) => launcher.pack.objects[i.object]?.name === "objSelector")!;
}

function waitReady(launcher: Game): void {
  for (let i = 0; i < 300; i++) {
    const sel = selectorOf(launcher);
    if (
      (sel.vars.wait as number) === 0 &&
      (sel.vars.rot as number) === 0 &&
      (sel.vars.game_y1 as number) >= 1 &&
      (sel.vars.game_y2 as number) >= 1 &&
      (sel.vars.close_y as number) <= 0
    ) {
      return;
    }
    launcher.step();
  }
}

describe("cactus-arcade-ii: krebswelte", () => {
  test("launches Arcade II's krebswelte by input and plays through its first door (saving gamedata)", () => {
    expect(krebsPack.unsupported).toEqual([]);

    const host = new KrebsBundleHost();
    const launcher = new Game(launcherPack, { gfx: new NullGfx(), host, seed: 1 });
    launcher.start();
    waitReady(launcher);

    // Navigate the Arcade II carousel to index 4 (krebswelte) by real input.
    while ((selectorOf(launcher).vars.index as number) !== 4) {
      tapKey(launcher, VK_RIGHT, 1, 2);
      waitReady(launcher);
    }
    expect(selectorOf(launcher).vars.index).toBe(4);

    // Launch krebswelte with Enter and wait for the closing bars transition.
    tapKey(launcher, VK_ENTER, 1, 2);
    for (let i = 0; i < 40 && !host.active; i++) launcher.step();
    expect(host.active).not.toBeNull();
    expect(launcher.waitingForProgram).toBe(true);

    const { game, storage } = host.active!;
    const room = () => krebsPack.rooms[game.room.index]!.name;
    const first = (name: string) => game.room.all.find((i) => i.isActive() && krebsPack.objects[i.object]!.name === name);

    // Menu -> GamePlay via Enter.
    expect(room()).toBe("Menu");
    tapKey(game, VK_ENTER, 1, 0);
    let guard = 0;
    while (room() === "Menu" && guard++ < 200) game.step();
    expect(room()).toBe("GamePlay");
    expect(game.globals.seed).toBe(1);

    // Wait for objDoor to spawn objPlayer.
    guard = 0;
    while (!first("objPlayer") && guard++ < 250) game.step();
    expect(first("objPlayer")).toBeDefined();

    // Walk left by real input: collects objKey (unlocking objNextDoor) and walks into objNextDoor.
    game.keyDown(VK_LEFT);
    guard = 0;
    while ((game.globals.seed as number) < 2 && guard++ < 350) game.step();
    game.keyUp(VK_LEFT);

    // Level 1 cleared -> level 2 generated -> save_game() wrote `gamedata` without error.
    expect(game.globals.seed).toBe(2);
    const saveKey = [...storage.keys()].find((k) => k.endsWith("gamedata"));
    expect(saveKey).toBeDefined();
    const lines = storage.get(saveKey!)!.split(/\r?\n/);
    expect(lines[3]).toBe("2");
    expect(lines[5]).toBe("");
    expect(game.ended).toBe(false);

    // Exit krebswelte via Escape and confirm control returns to the Arcade II launcher.
    tapKey(game, VK_ESCAPE, 1, 10);
    expect(game.ended).toBe(true);
    expect(launcher.waitingForProgram).toBe(false);
  }, 15_000);
});
