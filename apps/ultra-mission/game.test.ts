import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_DOWN = 40;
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
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

describe("Ultra Mission", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen, Quit Game ends the game, and Start Game enters room1", () => {
    const tQuit = play();
    expect(tQuit.room()).toBe("room8");
    expect(tQuit.names()).toContain("object25");
    expect(tQuit.game.windowSize()).toEqual([640, 480]);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_ENTER);
    expect(tQuit.ended()).toBe(true);

    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room1");
    expect(t.all("player").length).toBe(1);
    expect(t.all("gun").length).toBe(1);

    // Move player with WASD and aim/shoot with the mouse.
    const p = t.all("player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_D);
    t.game.keyDown(VK_S);
    t.steps(15);
    t.game.keyUp(VK_D);
    t.game.keyUp(VK_S);
    expect(p.x !== x0 || p.y !== y0).toBe(true);

    const target = t.all("civilian")[0];
    if (target) {
      t.game.mouseMove(target.x, target.y);
      t.game.mouseDown(1);
      t.steps(10);
      t.game.mouseUp(1);
      expect(t.names()).toEqual(expect.arrayContaining(["bullet"]));
    }
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room8") {
        // All rooms rely on the persistent objSurfacer initialized in room8.
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_A);
        if (s % 40 === 20) { t.game.keyUp(VK_A); t.game.keyDown(VK_D); }
        if (s % 40 === 39) t.game.keyUp(VK_D);
        if (s % 50 === 0) t.game.keyDown(VK_W);
        if (s % 50 === 25) { t.game.keyUp(VK_W); t.game.keyDown(VK_S); }
        if (s % 50 === 49) t.game.keyUp(VK_S);
        t.game.mouseMove((s * 17) % 640, (s * 13) % 480);
        if (s % 12 === 0) t.game.mouseDown(1);
        if (s % 12 === 3) t.game.mouseUp(1);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (s % 80 === 0) { t.game.keyUp(VK_A); t.game.keyDown(VK_D); }
      if (s % 80 === 40) { t.game.keyUp(VK_D); t.game.keyDown(VK_A); }
      if (s % 60 === 0) { t.game.keyUp(VK_W); t.game.keyDown(VK_S); }
      if (s % 60 === 30) { t.game.keyUp(VK_S); t.game.keyDown(VK_W); }
      const target = t.all("civilian")[0] ?? t.all("objEnemyGrunt")[0];
      if (target) t.game.mouseMove(target.x, target.y);
      if (s % 10 === 0) t.game.mouseDown(1);
      if (s % 10 === 3) t.game.mouseUp(1);
      t.game.step();
      if (t.ended()) break;
    }
    expect(t.ended()).toBe(false);
  });
});
