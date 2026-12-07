import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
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
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

function startStoryIntoRoom0(t: ReturnType<typeof play>) {
  // loadroom immediately advances to room1 (main menu).
  expect(t.room()).toBe("room1");
  // Enter twice: current 0->1, then my_select=0 starts story mode (fade_out -> institute_intro).
  t.tap(VK_ENTER);
  t.steps(2);
  t.tap(VK_ENTER);
  let guard = 0;
  while (t.room() === "room1" && guard++ < 150) t.game.step();
  expect(t.room()).toBe("institute_intro");

  // Skip the three intro cutscenes with Space -> meeting_grant -> the_hangar1 -> room0.
  for (const expected of ["meeting_grant", "the_hangar1", "room0"]) {
    t.steps(20);
    t.tap(VK_SPACE);
    guard = 0;
    while (t.room() !== expected && guard++ < 200) t.game.step();
    expect(t.room()).toBe(expected);
  }
}

describe("Akuchizoku", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("loadroom transitions to room1 menu, and Escape quits", () => {
    const t = play(1);
    expect(t.room()).toBe("room1");
    expect(t.all("menu_obj").length).toBe(1);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("story mode advances through intro cutscenes into room0 where movement, shooting, missiles, rage bomb and crashing work", () => {
    const t = play(1);
    startStoryIntoRoom0(t);

    // Wait for player_create / hatch to spawn player and finish launch deceleration.
    let guard = 0;
    while ((t.all("player").length === 0 || t.all("player")[0]!.speed > 0) && guard++ < 600) {
      t.game.step();
    }
    const p = t.all("player")[0]!;
    expect(p).toBeDefined();
    expect(p.speed).toBe(0);

    // Z fires bullet.
    t.game.keyDown(VK_Z);
    t.game.step();
    t.game.keyUp(VK_Z);
    expect(t.all("bullet").length).toBeGreaterThanOrEqual(1);

    // Wait for reload to reach 0, then X fires missile.
    t.steps(15);
    const m0 = Number(p.vars.missiles);
    t.game.keyDown(VK_X);
    t.game.step();
    t.game.keyUp(VK_X);
    expect(Number(p.vars.missiles)).toBe(m0 - 1);
    expect(t.all("missile").length).toBeGreaterThanOrEqual(1);

    // Movement controls.
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    t.game.keyDown(VK_UP);
    t.steps(10);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);

    // C activates rage bomb.
    const b0 = Number(p.vars.bombs);
    t.tap(VK_C);
    expect(Number(p.vars.bombs)).toBe(b0 - 1);
    expect(Number(p.vars.rage)).toBeGreaterThan(0);

    // Flying down past y=416 crashes the player (losing a life in player_create.life).
    const pc = t.all("player_create")[0]!;
    const life0 = Number(pc.vars.life);
    t.game.keyDown(VK_DOWN);
    guard = 0;
    while (t.all("player").length > 0 && guard++ < 200) t.game.step();
    t.game.keyUp(VK_DOWN);
    expect(t.all("player").length).toBe(0);
    // Player respawns and player_create.life decrements.
    t.steps(120);
    expect(Number(pc.vars.life)).toBeLessThan(life0);
  });

  test("level select from menu reaches level2_room and room4", () => {
    for (const [downTaps, expectedRoom] of [[0, "level2_room"], [1, "room4"]] as const) {
      const t = play(1);
      expect(t.room()).toBe("room1");
      // current 0 -> 1
      t.tap(VK_ENTER);
      t.steps(2);
      // select 1 (level select) -> current 2 (my_select stays 1 = level2_room)
      t.tap(VK_DOWN);
      t.tap(VK_ENTER);
      t.steps(2);
      // move to target level
      for (let i = 0; i < downTaps; i++) t.tap(VK_DOWN);
      t.tap(VK_ENTER);
      // character_select starts with reload=10; wait 15 steps then press Enter.
      t.steps(15);
      t.tap(VK_ENTER);
      let guard = 0;
      while (t.room() === "room1" && guard++ < 250) t.game.step();
      expect(t.room()).toBe(expectedRoom);
      t.steps(120);
      expect(t.ended()).toBe(false);
    }
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "loadroom" && roomName !== "room1") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      if (roomName !== "loadroom") expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 20) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
        if (s % 50 === 0) { t.game.keyUp(VK_DOWN); t.game.keyDown(VK_UP); }
        if (s % 50 === 25) { t.game.keyUp(VK_UP); t.game.keyDown(VK_DOWN); }
        if (s % 10 === 0) t.game.keyDown(VK_Z);
        if (s % 10 === 5) t.game.keyUp(VK_Z);
        if (s % 75 === 0) t.tap(VK_X);
        if (s % 180 === 0) t.tap(VK_C);
        t.game.step();
        if (t.ended()) break;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
    }
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(1);
    startStoryIntoRoom0(t);

    const roomsSeen = new Set<string>([t.room()]);
    let bulletsSpawned = 0;
    let maxScore = 0;

    for (let s = 0; s < 20000; s++) {
      roomsSeen.add(t.room());
      maxScore = Math.max(maxScore, t.game.score);
      if (t.room() === "room1") {
        // Re-enter story mode if we returned to menu after game over.
        t.tap(VK_ENTER);
        t.steps(2);
        t.tap(VK_ENTER);
      } else if (
        t.room() === "institute_intro" ||
        t.room() === "meeting_grant" ||
        t.room() === "the_hangar1" ||
        t.room() === "hospital1" ||
        t.room() === "the_hangar2" ||
        t.room() === "hospital2" ||
        t.room() === "the_hangar3"
      ) {
        if (s % 30 === 0) t.tap(VK_SPACE);
        else t.game.step();
      } else {
        const p = t.all("player")[0];
        if (p) {
          t.game.keyUp(VK_UP);
          t.game.keyUp(VK_DOWN);
          if (p.y > 260) t.game.keyDown(VK_UP);
          else if (p.y < 140) t.game.keyDown(VK_DOWN);
          else if (s % 60 < 30) t.game.keyDown(VK_UP);
          else t.game.keyDown(VK_DOWN);
        }
        t.game.keyDown(VK_Z);
        if (s % 90 === 0) t.tap(VK_X);
        if (s % 300 === 0) t.tap(VK_C);
        const beforeB = t.all("bullet").length;
        t.game.step();
        if (t.all("bullet").length > beforeB) bulletsSpawned++;
      }
      if (t.ended()) break;
    }
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(t.ended()).toBe(false);
    expect(bulletsSpawned).toBeGreaterThan(50);
    expect(roomsSeen.has("room0")).toBe(true);
  }, { timeout: 60000 });
});
