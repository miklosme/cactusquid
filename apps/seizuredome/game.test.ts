import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;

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

function enterArena(t: ReturnType<typeof play>) {
  // Type alias (>3 chars) on stage 0 of qualitysettings.
  for (const ch of "TEST") t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  // Wait for fade from stage 0 to stage 1 (alpha drops 0.025/step from 1 -> 0).
  t.steps(60);
  // Confirm quality settings -> transitions to room0.
  t.tap(VK_ENTER);
  t.steps(5);
}

describe("Seizuredome", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(3);
  });

  test("it opens on the alias/quality settings screen", () => {
    const t = play();
    expect(t.room()).toBe("room2");
    expect(t.one("qualitysettings")).toBeDefined();
    expect(t.game.windowSize()).toEqual([800, 600]);
  });

  test("entering alias and quality settings reaches the arena and plays", () => {
    const t = play();
    enterArena(t);
    expect(t.room()).toBe("room0");
    expect(t.one("court")).toBeDefined();
    expect(t.one("player")).toBeUndefined();

    // Press Enter to spawn player.
    t.tap(VK_ENTER);
    const p = t.one("player")!;
    expect(p).toBeDefined();
    expect(t.one("kill_count")).toBeDefined();

    // Move with WASD and shoot with left/right mouse buttons.
    const x0 = p.x;
    t.game.keyDown(VK_D);
    t.steps(5);
    t.game.keyUp(VK_D);
    expect(p.x).toBeGreaterThan(x0);

    t.game.mouseMove(600, 300);
    t.game.mouseDown(1);
    t.steps(3);
    t.game.mouseUp(1);
    expect(t.all("bullet").length).toBeGreaterThan(0);

    t.steps(10);
    t.game.mouseDown(2);
    t.steps(3);
    t.game.mouseUp(2);
    expect(t.all("bullet").length).toBeGreaterThan(1);
  });

  test("touching the arena border kills the player and returns to title", () => {
    const t = play(1);
    enterArena(t);
    t.tap(VK_ENTER);
    expect(t.one("player")).toBeDefined();
    // Run straight up into the court border.
    t.game.keyDown(VK_W);
    let guard = 0;
    while (t.one("player") && guard++ < 300) t.game.step();
    t.game.keyUp(VK_W);
    expect(t.one("player")).toBeUndefined();
    // After dying, title_obj reappears and alarm[1] runs.
    t.steps(70);
    expect(t.one("title_obj")).toBeDefined();
  });

  test("room sweep covers all playable rooms (room2, room0; room0__2 is unused SXMS example)", () => {
    // room2
    {
      const t = play(1);
      expect(t.room()).toBe("room2");
      for (let s = 0; s < 600; s++) {
        if (s === 10) t.game.mouseMove(400, 400);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
    // room0
    {
      const t = play(1);
      enterArena(t);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        t.game.mouseMove(400 + Math.cos(s * 0.1) * 200, 300 + Math.sin(s * 0.1) * 200);
        if (s % 10 === 0) t.game.mouseDown(1);
        if (s % 10 === 5) t.game.mouseUp(1);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    enterArena(t);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player") && t.one("court")!.vars.myscore === 0) t.tap(VK_ENTER);
      t.game.mouseMove(400 + Math.cos(s * 0.07) * 250, 300 + Math.sin(s * 0.07) * 200);
      if (s % 8 === 0) t.game.mouseDown(1);
      if (s % 8 === 4) t.game.mouseUp(1);
      if (s % 60 === 0) t.game.mouseDown(2);
      if (s % 60 === 3) t.game.mouseUp(2);
      if (s % 120 === 0) t.game.keyDown(VK_A);
      if (s % 120 === 15) t.game.keyUp(VK_A);
      if (s % 120 === 30) t.game.keyDown(VK_D);
      if (s % 120 === 45) t.game.keyUp(VK_D);
      if (s % 120 === 60) t.game.keyDown(VK_W);
      if (s % 120 === 75) t.game.keyUp(VK_W);
      if (s % 120 === 90) t.game.keyDown(VK_S);
      if (s % 120 === 105) t.game.keyUp(VK_S);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  });
});
