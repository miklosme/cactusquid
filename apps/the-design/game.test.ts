import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;
const VK_F1 = 112;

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

describe("The Design", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the title/telemetry screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.one("p1")).toBeUndefined();
    expect(t.one("p2")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("F1 toggles help, Enter spawns p1 and p2, arrows/WASD/Space work", () => {
    const t = play();
    const gp = t.one("gameplay")!;
    expect(gp.vars.help).toBe(0);
    t.tap(VK_F1);
    expect(gp.vars.help).toBe(1);
    t.tap(VK_F1);
    expect(gp.vars.help).toBe(0);

    t.tap(VK_ENTER);
    const p1 = t.one("p1")!;
    const p2 = t.one("p2")!;
    expect(p1).toBeDefined();
    expect(p2).toBeDefined();

    const p1x = p1.x;
    const p2x = p2.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_A);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_A);
    expect(p1.x).toBeGreaterThan(p1x);
    expect(p2.x).toBeLessThan(p2x);

    t.tap(VK_SPACE);
    expect(t.all("bullet").length).toBeGreaterThan(0);
    expect(Number(gp.vars.shots)).toBeGreaterThan(0);
  });

  test("colliding with an enemy kills both ships and Enter restarts", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    let guard = 0;
    while (t.one("p1") && guard++ < 4000) t.game.step();
    expect(t.one("p1")).toBeUndefined();
    expect(t.one("dead_p1")).toBeDefined();
    t.tap(VK_ENTER);
    expect(t.one("p1")).toBeDefined();
    expect(t.one("p2")).toBeDefined();
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (!t.one("p1")) t.tap(VK_ENTER);
        if (s % 10 === 0) t.game.keyDown(VK_SPACE);
        if (s % 10 === 4) t.game.keyUp(VK_SPACE);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 20) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_D);
        if (s % 60 === 50) t.game.keyUp(VK_D);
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
      if (!t.one("p1")) t.tap(VK_ENTER);
      if (s % 12 === 0) t.game.keyDown(VK_SPACE);
      if (s % 12 === 5) t.game.keyUp(VK_SPACE);
      if (s % 90 === 0) t.game.keyDown(VK_RIGHT);
      if (s % 90 === 25) t.game.keyUp(VK_RIGHT);
      if (s % 90 === 45) t.game.keyDown(VK_LEFT);
      if (s % 90 === 70) t.game.keyUp(VK_LEFT);
      if (s % 110 === 0) t.game.keyDown(VK_W);
      if (s % 110 === 20) t.game.keyUp(VK_W);
      if (s % 110 === 55) t.game.keyDown(VK_S);
      if (s % 110 === 75) t.game.keyUp(VK_S);
      if (s % 130 === 0) t.game.keyDown(VK_UP);
      if (s % 130 === 20) t.game.keyUp(VK_UP);
      if (s % 130 === 65) t.game.keyDown(VK_DOWN);
      if (s % 130 === 85) t.game.keyUp(VK_DOWN);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("p1")).toBe(true);
    expect(seen.has("p2")).toBe(true);
    expect(seen.has("enemy1")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  });
});
