import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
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
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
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

function toMenu(t: ReturnType<typeof play>) {
  t.tap(78, "N");
  t.tap(73, "I");
  t.tap(78, "N");
  t.tap(VK_ENTER);
}

function toLevel1(t: ReturnType<typeof play>) {
  toMenu(t);
  t.tap(VK_ENTER); // menuscreen -> intro
  t.tap(VK_ESCAPE); // skip intro -> level1
  // Wait for helicopter to drop player and player to land.
  let guard = 0;
  while (t.all("player").length === 0 && guard++ < 250) t.game.step();
  t.steps(60);
}

describe("Shotgun Ninja", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the ninja name prompt", () => {
    const t = play();
    expect(t.room()).toBe("entername");
    expect(t.names()).toContain("entername");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering a name reaches the menu, Escape quits from menu, and Enter starts level 1", () => {
    const t = play();
    toMenu(t);
    expect(t.room()).toBe("menuscreen");
    expect(t.game.globals.name).toBe("NIN");

    // Verify Escape quits from menuscreen.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);

    // Start fresh and play through intro into level1.
    const t2 = play();
    toLevel1(t2);
    expect(t2.room()).toBe("level1");
    expect(t2.all("player").length).toBe(1);
    expect(t2.all("gameplay").length).toBe(1);

    const p = t2.all("player")[0]!;
    const x0 = p.x;
    const ammo0 = Number(t2.all("gameplay")[0]!.vars.ammo);
    t2.game.keyDown(VK_RIGHT);
    t2.steps(15);
    t2.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    t2.tap(VK_Z);
    t2.steps(2);
    expect(Number(t2.all("gameplay")[0]!.vars.ammo)).toBeLessThan(ammo0);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "menuscreen") {
        toMenu(t);
      } else if (roomName === "intro") {
        toMenu(t);
        t.tap(VK_ENTER);
      } else if (roomName === "level1") {
        toLevel1(t);
      } else if (roomName !== "entername") {
        // level2..level8 and end expect the persistent gameplay + camera created in level1 and global.name/highscore from entername.
        toLevel1(t);
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 10) t.game.keyUp(VK_UP);
        if (s % 45 === 0) t.tap(VK_Z);
        if (s % 90 === 0) t.tap(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    toLevel1(t);
    for (let s = 0; s < 20000; s++) {
      if (s % 100 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (s % 100 === 50) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (s % 35 === 0) t.game.keyDown(VK_UP);
      if (s % 35 === 15) t.game.keyUp(VK_UP);
      if (s % 40 === 0) t.tap(VK_Z);
      if (s % 110 === 0) t.tap(VK_X);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
