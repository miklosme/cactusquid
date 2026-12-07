import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_Z = 90;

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
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, tap, steps, ended: () => ended };
}

describe("Fuck Space!", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("game_play")).toBeDefined();
    expect(t.one("game_play")!.vars.show_title).toBe(1);
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts play, movement and Z shooting work", () => {
    const t = play();
    t.tap(VK_ENTER);
    const gp = t.one("game_play")!;
    expect(gp.vars.show_title).toBe(0);
    const p = t.one("player")!;
    expect(p).toBeDefined();

    const x0 = p.x;
    t.game.keyDown(VK_LEFT);
    t.steps(5);
    t.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);

    t.steps(15); // reload=10 on create
    t.tap(VK_Z);
    expect(t.all("bullet").length).toBeGreaterThan(0);
  });

  test("losing lives and returning to title", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    const gp = t.one("game_play")!;
    expect(gp.vars.tries).toBe(3);

    // Play without dodging until player dies once (with score = 0)
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();

    // Press Enter to continue with one fewer life
    t.tap(VK_ENTER);
    expect(t.one("player")).toBeDefined();
    expect(gp.vars.tries).toBe(2);

    // Exhaust remaining lives
    for (let life = 0; life < 3; life++) {
      guard = 0;
      while (t.one("player") && guard++ < 3000) t.game.step();
      if (life < 2) t.tap(VK_ENTER);
    }
    expect(gp.vars.tries).toBe(0);
    t.steps(110); // alarm[0]=100 restores title
    expect(gp.vars.show_title).toBe(1);
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 10 === 0) t.game.keyDown(VK_Z);
        if (s % 10 === 5) t.game.keyUp(VK_Z);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 20) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 50) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player")) t.tap(VK_ENTER);
      if (s % 10 === 0) t.game.keyDown(VK_Z);
      if (s % 10 === 6) t.game.keyUp(VK_Z);
      if (s % 80 === 0) t.game.keyDown(VK_LEFT);
      if (s % 80 === 30) t.game.keyUp(VK_LEFT);
      if (s % 80 === 40) t.game.keyDown(VK_RIGHT);
      if (s % 80 === 70) t.game.keyUp(VK_RIGHT);
      if (s % 120 === 0) t.game.keyDown(VK_UP);
      if (s % 120 === 15) t.game.keyUp(VK_UP);
      if (s % 120 === 60) t.game.keyDown(VK_DOWN);
      if (s % 120 === 75) t.game.keyUp(VK_DOWN);
      t.game.step();
      if (s % 20 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  });
});
