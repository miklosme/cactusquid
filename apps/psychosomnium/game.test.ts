import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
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
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

function dismissMessages(t: ReturnType<typeof play>, maxSteps = 300) {
  for (let i = 0; i < maxSteps && t.all("messager").length > 0; i++) {
    if (i % 6 === 0) t.tap(VK_Z);
    else t.game.step();
  }
}

describe("Psychosomnium", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room22 (title splash) and Enter advances into room1", () => {
    const t = play(1);
    expect(t.room()).toBe("room22");
    expect(t.names()).toContain("object28");
    expect(t.game.windowSize()).toEqual([640, 480]);
    t.tap(VK_ENTER);
    // object28 sets alarm[0]=120 before room_goto_next(); pump sets alarm[0]=60 before spawning P1.
    t.steps(125);
    expect(t.room()).toBe("room1");
    expect(t.all("pump").length).toBe(1);
    t.steps(80);
    expect(t.all("P1").length).toBe(1);
  });

  test("scripted player moves, jumps, dismisses dialogue, advances through multiple rooms, and dies/respawns", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.steps(210);
    expect(t.room()).toBe("room1");

    const p = t.all("P1")[0]!;
    dismissMessages(t);
    const x0 = p.x;
    const y0 = p.y;

    // Jump with Up.
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    t.steps(30);

    // Walk right and jump across room1 -> room2 -> room0 (and die to pits/hazards to trigger death/respawn).
    const roomsVisited = new Set<string>([t.room()]);
    let sawDeath = false;
    for (let s = 0; s < 4000; s++) {
      roomsVisited.add(t.room());
      if (t.all("death").length > 0) sawDeath = true;
      if (t.all("messager").length > 0) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        dismissMessages(t, 120);
        continue;
      }
      t.game.keyDown(VK_RIGHT);
      // Vary jump cadence so platforms of different heights are cleared.
      const period = 20 + (Math.floor(s / 300) % 4) * 6;
      if (s % period === 0) t.game.keyDown(VK_UP);
      if (s % period === 12) t.game.keyUp(VK_UP);
      t.game.step();
      if (roomsVisited.size >= 3 && sawDeath) break;
    }
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    expect(p.x !== x0 || roomsVisited.size > 1).toBe(true);
    expect(roomsVisited.size).toBeGreaterThanOrEqual(3);
    expect(sawDeath).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room22, room1, room2, room0, room3 (and more depending on script).
    // Remaining rooms swept with room_goto after room1 initializes global.saveroom and bgm.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room22") {
        // Initialize bgm and globals by entering room1 first, then jump to target room.
        t.tap(VK_ENTER);
        t.steps(125);
        expect(t.room()).toBe("room1");
        if (roomName !== "room1") {
          t.exec(`room_goto(${roomIdx});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 15 === 0) t.tap(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 25) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 12) t.game.keyUp(VK_UP);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted exploration with milestones", () => {
    const t = play(3);
    t.tap(VK_ENTER);
    t.steps(125);
    expect(t.room()).toBe("room1");

    const roomsVisited = new Set<string>([t.room()]);
    let deaths = 0;
    let wasDying = false;

    for (let s = 0; s < 20000; s++) {
      roomsVisited.add(t.room());
      const dying = t.all("death").length > 0;
      if (dying && !wasDying) deaths++;
      wasDying = dying;

      if (t.all("messager").length > 0) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_UP);
        if (s % 6 === 0) t.tap(VK_Z);
        else t.game.step();
        continue;
      }
      // Mostly push right with varied jumps, occasionally left to unstick.
      const phase = Math.floor(s / 180) % 6;
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (phase === 5) t.game.keyDown(VK_LEFT);
      else t.game.keyDown(VK_RIGHT);

      if (s % 26 === 0) t.game.keyDown(VK_UP);
      if (s % 26 === 14) t.game.keyUp(VK_UP);
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(roomsVisited.size).toBeGreaterThanOrEqual(2);
    expect(deaths).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
