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
const VK_C = 67;
const VK_X = 88;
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

describe("Fractal Fighter", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the menu screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toEqual(expect.arrayContaining(["bg_obj", "menu"]));
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 600]);
  });

  test("menu navigation, starting play, controls, and exit", () => {
    const t = play();
    const menu = t.one("menu")!;
    expect(menu.vars.level).toBe(0);
    expect(menu.vars.select).toBe(0);

    // Selecting EXIT GAME ends the game.
    t.tap(VK_DOWN);
    t.tap(VK_DOWN);
    expect(menu.vars.select).toBe(2);
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);

    // Starting normal mode: Enter to ship count, Up to add a life, Enter to start.
    const t2 = play();
    const menu2 = t2.one("menu")!;
    t2.tap(VK_ENTER);
    expect(menu2.vars.level).toBe(1);
    t2.tap(VK_UP);
    expect(menu2.vars.my_lives).toBe(1);
    t2.tap(VK_ENTER);

    const player = t2.one("player")!;
    expect(player).toBeDefined();
    // Wait for intro slide and enemy1 spawn.
    t2.steps(120);
    expect(t2.one("enemy1")).toBeDefined();
    expect(t2.all("segment").length).toBeGreaterThan(0);

    // Move left, shoot bullets (Z), fire laser (X), target (C).
    const x0 = player.x;
    t2.game.keyDown(VK_LEFT);
    t2.steps(10);
    t2.game.keyUp(VK_LEFT);
    expect(player.x).toBeLessThan(x0);

    t2.tap(VK_Z);
    expect(t2.all("pbullet").length).toBeGreaterThan(0);
    t2.steps(10);
    t2.tap(VK_X);
    expect(t2.all("laser").length).toBeGreaterThan(0);
    t2.tap(VK_C);
    expect(t2.all("targetmark").length).toBe(1);
  });

  test("losing all lives returns to the menu", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.tap(VK_ENTER); // 0 extra lives -> 1 ship total
    expect(t.one("player")).toBeDefined();
    // Stand still in the firing lane until destroyed by enemy fire.
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();
    // Menu slides back in (my_dir decreases toward 0).
    t.steps(100);
    expect(t.one("menu")!.vars.my_dir).toBe(0);
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_Z);
        if (s % 40 === 10) t.game.keyUp(VK_Z);
        if (s % 90 === 0) t.game.keyDown(VK_LEFT);
        if (s % 90 === 20) t.game.keyUp(VK_LEFT);
        if (s % 90 === 45) t.game.keyDown(VK_RIGHT);
        if (s % 90 === 65) t.game.keyUp(VK_RIGHT);
        if (s % 120 === 0) t.tap(VK_C);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player") && t.one("menu")!.vars.my_dir === 0 && !t.one("enemy")) {
        t.tap(VK_ENTER);
        t.tap(VK_ENTER);
      }
      if (s % 12 === 0) t.game.keyDown(VK_Z);
      if (s % 12 === 4) t.game.keyUp(VK_Z);
      if (s % 130 === 0) t.game.keyDown(VK_X);
      if (s % 130 === 2) t.game.keyUp(VK_X);
      if (s % 80 === 0) t.game.keyDown(VK_C);
      if (s % 80 === 2) t.game.keyUp(VK_C);
      if (s % 100 === 0) t.game.keyDown(VK_LEFT);
      if (s % 100 === 30) t.game.keyUp(VK_LEFT);
      if (s % 100 === 50) t.game.keyDown(VK_RIGHT);
      if (s % 100 === 80) t.game.keyUp(VK_RIGHT);
      t.game.step();
      if (s % 20 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("enemy1")).toBe(true);
    expect(seen.has("pbullet")).toBe(true);
    expect(seen.has("laser")).toBe(true);
    expect(t.ended()).toBe(false);
  });
});
