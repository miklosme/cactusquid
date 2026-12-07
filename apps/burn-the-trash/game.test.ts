import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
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

describe("Burn the Trash", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title state in room0", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.all("player").length).toBe(0);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts play, movement and shooting work, and overheating destroys the player", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(2);
    expect(t.all("player").length).toBe(1);
    const p = t.all("player")[0]!;
    const x0 = p.x;

    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("shot");

    // Holding Z+X overheats the player (image_speed >= 1) and returns to the title state.
    t.game.keyDown(VK_X);
    let guard = 0;
    while (t.all("player").length > 0 && guard++ < 500) t.game.step();
    t.game.keyUp(VK_Z);
    t.game.keyUp(VK_X);
    expect(t.all("player").length).toBe(0);
    expect(t.all("gameplay")[0]!.vars.level).toBe(0);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      expect(t.room()).toBe(roomName);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_Z);
        if (s % 40 === 20) t.game.keyUp(VK_Z);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 30) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 60 === 59) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
    }
  });

  test("long session: 20000 steps of scripted play with scoring and deaths", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    let deaths = 0;
    let hadPlayer = true;
    let maxScore = 0;
    for (let s = 0; s < 20000; s++) {
      const players = t.all("player");
      if (players.length === 0) {
        if (hadPlayer) deaths++;
        hadPlayer = false;
        if (s % 30 === 0) {
          t.tap(VK_ENTER);
          if (t.all("player").length > 0) hadPlayer = true;
        }
      } else {
        const p = players[0]!;
        const target = t.all("enemy1").find((e) => e.vars.start === 1) ?? t.all("enemy1")[0] ?? t.all("big_enemy")[0];
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        if (target) {
          if (p.x < target.x - 8) t.game.keyDown(VK_RIGHT);
          else if (p.x > target.x + 8) t.game.keyDown(VK_LEFT);
        }
        // Hold Z to ramp up flame width, releasing before overheat (image_speed >= 1).
        if (p.image_speed < 0.85) t.game.keyDown(VK_Z);
        else t.game.keyUp(VK_Z);
      }
      t.game.step();
      const sc = Number(t.all("gameplay")[0]?.vars.myscore ?? 0);
      if (sc > maxScore) maxScore = sc;
    }
    expect(deaths).toBeGreaterThan(0);
    expect(maxScore).toBeGreaterThan(0);
  });
});
