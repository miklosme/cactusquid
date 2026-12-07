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
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, room, tap, steps, ended: () => ended };
}

function enterNameAndStart(t: ReturnType<typeof play>) {
  t.tap(65, "A");
  t.tap(66, "B");
  t.tap(67, "C");
  t.tap(VK_ENTER); // save name
  t.tap(VK_ENTER); // set restart = 1
  t.steps(25); // wait for next beat (alarm[0]) to spawn player
}

describe("MinuBeat", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens in room0 asking for a name", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.game.globals.name).toBe("");
    expect(t.all("player").length).toBe(0);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering a name and pressing Enter starts play, controls move and shoot, Escape kills player then quits", () => {
    const t = play();
    enterNameAndStart(t);
    expect(t.game.globals.name).toBe("ABC");
    expect(t.all("player").length).toBe(1);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(20);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_Z);
    expect(p.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("bullet");

    // Escape during play marks player dead -> destroys player on next beat.
    t.tap(VK_ESCAPE);
    t.steps(25);
    expect(t.all("player").length).toBe(0);
    expect(t.ended()).toBe(false);

    // Escape on title ends the game.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      expect(t.room()).toBe(roomName);
      enterNameAndStart(t);
      for (let s = 0; s < 600; s++) {
        if (s % 20 === 0) t.game.keyDown(VK_Z);
        if (s % 20 === 10) t.game.keyUp(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
    }
  });

  test("long session: 20000 steps of scripted play with wave progression and deaths", () => {
    const t = play(1);
    enterNameAndStart(t);
    let deaths = 0;
    let hadPlayer = true;
    let maxLevel = 0;
    for (let s = 0; s < 20000; s++) {
      const players = t.all("player");
      if (players.length === 0) {
        if (hadPlayer) deaths++;
        hadPlayer = false;
        if (s % 25 === 0) {
          t.tap(VK_ENTER);
        }
      } else {
        hadPlayer = true;
        const p = players[0]!;
        const target = t.game.room.all.find((i) => {
          const n = pack.objects[i.object]!.name;
          return n.startsWith("enemy") || n === "boss";
        });
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        if (target) {
          if (p.x < target.x - 10) t.game.keyDown(VK_RIGHT);
          else if (p.x > target.x + 10) t.game.keyDown(VK_LEFT);
        }
      }
      t.game.keyDown(VK_Z);
      t.game.step();
      const lvl = Number(t.all("gameplay")[0]?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
    }
    expect(deaths).toBeGreaterThan(0);
    expect(maxLevel).toBeGreaterThanOrEqual(18);
  });
});
