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

function enterRoom0(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("room4");
  t.tap(VK_ENTER);
  // Title blocks catch fire and burn down, then objRestarter advances to room0.
  for (let i = 0; i < 600 && t.room() === "room4"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

describe("EVAC", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room4 (burning title) and Enter burns the title blocks to advance into room0", () => {
    const t = play(1);
    expect(t.room()).toBe("room4");
    expect(t.names()).toContain("objRestarter");
    expect(t.all("objBlock").length).toBeGreaterThan(0);
    expect(t.game.windowSize()).toEqual([800, 384]);
    enterRoom0(t);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.all("objMessage").length).toBeGreaterThan(0);
  });

  test("scripted player moves, jumps, climbs ladders, advances rooms, and dies/respawns in room0", () => {
    const t = play(1);
    enterRoom0(t);

    const p = t.all("objPlayer")[0]!;
    // Let player settle onto the floor before jumping.
    t.steps(15);
    const x0 = p.x;
    const y0 = p.y;
    // Jump with Up.
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    t.steps(25);

    // Move right and assert horizontal displacement directly.
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Zigzag up the building ladders in room0:
    // bottom floor (y > 230): go right to x~640, climb up;
    // middle floor (y > 90 && y <= 230): go left to x~80, climb up;
    // top floor (y <= 90): go right off-screen into room1!
    const roomsVisited = new Set<string>([t.room()]);
    let sawDeath = false;
    let sawRespawn = false;
    for (let s = 0; s < 3500; s++) {
      roomsVisited.add(t.room());
      const pl = t.all("objPlayer")[0];
      if (!pl) {
        sawDeath = true;
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        t.game.step();
        continue;
      }
      if (sawDeath && t.room() === "room0") sawRespawn = true;

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      if (t.room() === "room0" && !roomsVisited.has("room1")) {
        if (pl.y > 233) {
          if (pl.x < 626) t.game.keyDown(VK_RIGHT);
          else t.game.keyDown(VK_UP);
        } else if (pl.y > 105) {
          if (pl.x > 96) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_UP);
        } else {
          t.game.keyDown(VK_RIGHT);
          if (s % 12 === 0) t.game.keyDown(VK_UP);
        }
      } else {
        // Once in room1, run right (and into fire/pit to also exercise death & respawn).
        t.game.keyDown(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
      }
      t.game.step();
      if (roomsVisited.size >= 2 && sawRespawn) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    expect(roomsVisited.has("room0")).toBe(true);
    expect(roomsVisited.has("room1")).toBe(true);
    expect(sawDeath).toBe(true);
    expect(sawRespawn).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room4, room0, room1 (and potentially room2/room3).
    // Remaining rooms swept with room_goto after room0 initializes persistent objRestarter/objPlayer.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room4") {
        enterRoom0(t);
        if (roomName !== "room0") {
          t.exec(`room_goto(${roomIdx});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 28) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 12) t.game.keyUp(VK_UP);
        if (s % 70 === 0) t.game.keyDown(VK_DOWN);
        if (s % 70 === 10) t.game.keyUp(VK_DOWN);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(2);
    enterRoom0(t);
    const roomsVisited = new Set<string>([t.room()]);
    let deaths = 0;
    let wasAlive = true;

    for (let s = 0; s < 20000; s++) {
      roomsVisited.add(t.room());
      const alive = t.all("objPlayer").length > 0;
      if (wasAlive && !alive) deaths++;
      wasAlive = alive;

      const pl = t.all("objPlayer")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      if (pl && t.room() === "room0") {
        if (pl.y > 233) {
          if (pl.x < 626) t.game.keyDown(VK_RIGHT);
          else t.game.keyDown(VK_UP);
        } else if (pl.y > 105) {
          if (pl.x > 96) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_UP);
        } else {
          t.game.keyDown(VK_RIGHT);
          if (s % 12 === 0) t.game.keyDown(VK_UP);
        }
      } else {
        const phase = Math.floor(s / 200) % 5;
        if (phase === 4) t.game.keyDown(VK_LEFT);
        else t.game.keyDown(VK_RIGHT);
        if (s % 24 < 14) t.game.keyDown(VK_UP);
      }
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(roomsVisited.size).toBeGreaterThanOrEqual(2);
    expect(deaths).toBeGreaterThan(2);
  }, { timeout: 60000 });
});
