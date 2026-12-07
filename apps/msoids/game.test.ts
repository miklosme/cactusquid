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
const VK_RIGHT = 39;
const VK_A = 65;
const VK_C = 67;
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

function enterNameAndStart(t: ReturnType<typeof play>) {
  for (const ch of "TEST") t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  t.steps(5); // room_restart brings back cn_piece title
  t.tap(VK_ENTER); // starts play, spawns tank
}

describe("msoids", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(3);
  });

  test("it opens on the name entry prompt in room1", () => {
    const t = play();
    expect(t.room()).toBe("room1");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.game.globals.name).toBe("");
    expect(t.one("tank")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering name, starting play, WASD/mouse/Space/Escape controls", () => {
    const t = play();
    enterNameAndStart(t);
    expect(t.game.globals.name).toBe("TEST");
    const tank = t.one("tank")!;
    expect(tank).toBeDefined();

    const x0 = tank.x;
    t.game.keyDown(VK_D);
    t.steps(4);
    t.game.keyUp(VK_D);
    expect(tank.x).toBeGreaterThan(x0);

    t.game.mouseMove(500, 240);
    t.game.mouseDown(1);
    t.steps(2);
    t.game.mouseUp(1);
    expect(t.all("bullet").length).toBeGreaterThan(0);

    t.tap(VK_SPACE);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("colliding with a comet destroys the tank and restarts to title", () => {
    const t = play(1);
    enterNameAndStart(t);
    expect(t.one("tank")).toBeDefined();
    let guard = 0;
    while (t.one("tank") && guard++ < 3000) t.game.step();
    expect(t.one("tank")).toBeUndefined();
    // Wait for reload=15 countdown and room_restart -> title pieces restored.
    t.steps(30);
    expect(t.all("cn_piece").length).toBeGreaterThan(0);
  });

  test("room sweep covers all playable rooms (room1, room0; room2 is unused vector editor)", () => {
    // room1 (main game)
    {
      const t = play(1);
      enterNameAndStart(t);
      for (let s = 0; s < 600; s++) {
        if (!t.one("tank")) t.tap(VK_ENTER);
        t.game.mouseMove(320 + Math.cos(s * 0.1) * 200, 240 + Math.sin(s * 0.1) * 150);
        if (s % 10 === 0) t.game.mouseDown(1);
        if (s % 10 === 4) t.game.mouseUp(1);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
    // room0 (unused prototype room in pack)
    {
      const t = play(1);
      const r0 = pack.rooms.findIndex((r) => r?.name === "room0");
      t.game.requestRoom(r0);
      t.game.step();
      expect(t.room()).toBe("room0");
      t.tap(VK_C); // unlock movement (mode=0)
      for (let s = 0; s < 600; s++) {
        if (s % 60 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 20) t.game.keyUp(VK_RIGHT);
        if (s % 60 === 30) t.game.keyDown(VK_LEFT);
        if (s % 60 === 50) t.game.keyUp(VK_LEFT);
        if (s % 90 === 0) t.tap(VK_UP);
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
      if (!t.one("tank")) t.tap(VK_ENTER);
      t.game.mouseMove(320 + Math.cos(s * 0.09) * 250, 240 + Math.sin(s * 0.09) * 200);
      if (s % 6 === 0) t.game.mouseDown(1);
      if (s % 6 === 3) t.game.mouseUp(1);
      if (s % 80 === 0) t.game.keyDown(VK_A);
      if (s % 80 === 15) t.game.keyUp(VK_A);
      if (s % 80 === 20) t.game.keyDown(VK_D);
      if (s % 80 === 35) t.game.keyUp(VK_D);
      if (s % 80 === 40) t.game.keyDown(VK_W);
      if (s % 80 === 55) t.game.keyUp(VK_W);
      if (s % 80 === 60) t.game.keyDown(VK_S);
      if (s % 80 === 75) t.game.keyUp(VK_S);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("tank")).toBe(true);
    expect(seen.has("comet")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  }, 30000);
});
