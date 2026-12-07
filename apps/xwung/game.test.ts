import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;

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
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, tap, steps, ended: () => ended };
}

function enterNameAndStart(t: ReturnType<typeof play>) {
  for (const ch of "TEST") t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  t.tap(VK_ENTER);
}

describe("xWUNG", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the name prompt", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.one("gameplay")!.vars.name).toBe("");
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering name, starting play, mouse movement, and Escape to quit", () => {
    const t = play();
    enterNameAndStart(t);
    expect(t.one("gameplay")!.vars.name).toBe("TEST");
    const p = t.one("player")!;
    expect(p).toBeDefined();
    expect(t.one("sledge")).toBeDefined();

    t.game.mouseMove(450, 200);
    t.steps(3);
    expect(Math.abs(p.x - 450)).toBeLessThan(2);
    expect(Math.abs(p.y - 200)).toBeLessThan(2);

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("colliding with an enemy kills the player and fades title back in", () => {
    const t = play(1);
    enterNameAndStart(t);
    t.game.mouseMove(320, 240);
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();
    expect(t.one("sledge")).toBeUndefined();
    t.steps(60);
    expect(t.one("gameplay")!.vars.alpha).toBe(1);
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      enterNameAndStart(t);
      for (let s = 0; s < 600; s++) {
        if (!t.one("player")) t.tap(VK_ENTER);
        t.game.mouseMove(320 + Math.cos(s * 0.12) * 160, 240 + Math.sin(s * 0.12) * 120);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    enterNameAndStart(t);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player")) t.tap(VK_ENTER);
      t.game.mouseMove(320 + Math.cos(s * 0.11) * 180, 240 + Math.sin(s * 0.09) * 140);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("sledge")).toBe(true);
    expect(seen.has("enemy")).toBe(true);
    expect(t.ended()).toBe(false);
  });
});
