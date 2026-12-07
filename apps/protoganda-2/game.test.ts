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
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, room, tap, steps, ended: () => ended };
}

describe("Protoganda 2", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the Poppenkast splash screen", () => {
    const t = play();
    expect(t.room()).toBe("room2");
    expect(t.names()).toContain("poppenkast");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter advances to the title, starts play, moves and shoots, and Escape quits", () => {
    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.all("player").length).toBe(0);

    t.tap(VK_ENTER);
    expect(t.all("player").length).toBe(1);
    expect(t.all("enemy").length).toBe(1);
    expect(t.game.globals.level).toBe(2);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_Z);
    expect(p.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("bullet");

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "room0") t.tap(VK_ENTER);
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s === 10 && roomName === "room0") t.tap(VK_ENTER);
        if (s % 20 === 0) t.game.keyDown(VK_Z);
        if (s % 20 === 10) t.game.keyUp(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play with deaths and level progression", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    let deaths = 0;
    let hadPlayer = true;
    let maxLevel = 1;
    for (let s = 0; s < 20000; s++) {
      const players = t.all("player");
      if (players.length === 0) {
        if (hadPlayer) deaths++;
        hadPlayer = false;
        if (t.all("part").length === 0 && s % 10 === 0) {
          t.tap(VK_ENTER);
          if (t.all("player").length > 0) hadPlayer = true;
        }
      } else {
        const p = players[0]!;
        const threat = t.all("ebullet").find((b) => Math.abs(b.x - p.x) < 35 && b.y < p.y && p.y - b.y < 140);
        const target = t.all("enemy")[0] ?? t.all("part")[0];
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        if (threat) {
          if (threat.x >= p.x && p.x > 60) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_RIGHT);
        } else if (target) {
          if (p.x < target.x - 10) t.game.keyDown(VK_RIGHT);
          else if (p.x > target.x + 10) t.game.keyDown(VK_LEFT);
        }
      }
      t.game.keyDown(VK_Z);
      t.game.step();
      if (Number(t.game.globals.level) > maxLevel) maxLevel = Number(t.game.globals.level);
    }
    expect(deaths).toBeGreaterThan(0);
    expect(maxLevel).toBeGreaterThanOrEqual(3);
  });
});
