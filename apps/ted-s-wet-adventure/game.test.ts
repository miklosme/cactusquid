import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new NullGfx();
  let ended = false;
  const game = new Game(pack, { gfx, seed, onEnd: () => (ended = true) });
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const ted = (): Instance | undefined => all("tedfuzz")[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, ted, room, tap, steps, ended: () => ended };
}

describe("Ted's Wet Adventure", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.objects.length).toBe(27);
    expect(pack.sprites.length).toBe(27);
    expect(pack.atlas.length).toBe(1);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("room1");
    expect(t.names()).toEqual(expect.arrayContaining(["title", "by_cactus", "rain", "grass"]));
    expect(t.ted()).toBeUndefined();
    expect(t.gfx.quads).toBeGreaterThan(3);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts the game, and Ted speaks before he can walk", () => {
    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");
    const ted = t.ted()!;
    expect(ted.vars.message).toBe("Ted: Where's the my#bananas?");
    const start = ted.x;

    t.game.keyDown(VK_UP);
    t.steps(100);
    expect(ted.x).toBe(start);
    // The message lasts 180 steps; after it Ted walks 3 pixels a step in the direction he faces.
    t.steps(100);
    expect(ted.vars.active).toBe(1);
    t.steps(10);
    const x = ted.x;
    t.steps(10);
    expect(ted.x - x).toBe(30);
    expect(ted.y).toBe(ted.ystart);
  });

  test("walking off the edge wraps Ted around into a new jungle", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(181);
    t.game.keyDown(VK_UP);
    const ted = t.ted()!;
    let guard = 0;
    while (ted.vars.rooms === 0 && guard++ < 1000) t.game.step();
    expect(ted.vars.rooms).toBe(1);
    expect(t.room()).toBe("room0");
    // Ted is persistent and the room is too: he must come through the restart exactly once.
    expect(t.all("tedfuzz")).toEqual([ted]);
    expect(ted.x).toBeLessThan(100);
    expect(t.all("rain").length).toBe(1);
  });

  test("Escape restarts from the game and quits from the title", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(30);
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("room1");
    expect(t.ted()).toBeUndefined();
    expect(t.ended()).toBe(false);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
    expect(t.game.ended).toBe(true);
  });

  test("long sessions run without hitting anything the runner lacks", () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const t = play(seed);
      t.tap(VK_ENTER);
      t.game.keyDown(VK_UP);
      for (let step = 0; step < 20000; step++) {
        // Throw things and turn now and then, as a player would.
        if (step % 97 === 0) t.game.keyDown(VK_SPACE);
        if (step % 97 === 3) t.game.keyUp(VK_SPACE);
        if (step % 211 === 0) t.game.keyDown(VK_LEFT);
        if (step % 211 === 20) t.game.keyUp(VK_LEFT);
        t.game.step();
        if (step % 10 === 0) for (const name of t.names()) seen.add(name);
      }
    }
    for (const name of ["Tarry", "bootdisk", "hostile", "coconut", "flower", "ghost_banana", "blood"]) expect(seen).toContain(name);
  });

  test("the same seed gives the same game", () => {
    const snapshot = (seed: number) => {
      const t = play(seed);
      t.tap(VK_ENTER);
      t.game.keyDown(VK_UP);
      t.steps(1500);
      return t.game.room.all.map((i) => `${i.object}:${i.x.toFixed(3)},${i.y.toFixed(3)}`).join(" ");
    };
    expect(snapshot(7)).toBe(snapshot(7));
    expect(snapshot(7)).not.toBe(snapshot(8));
  });
});
