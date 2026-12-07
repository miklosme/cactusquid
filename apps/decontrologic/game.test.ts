import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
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
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const typeLine = (text: string) => {
    for (const ch of text) {
      const vk = ch === " " ? 32 : ch.toUpperCase().charCodeAt(0);
      tap(vk, ch);
    }
    tap(VK_ENTER);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, tap, typeLine, steps, ended: () => ended };
}

function enterStartRoom(t: ReturnType<typeof play>) {
  // Wait through poppen splash (145 steps) into intro.
  let guard = 0;
  while (t.room() === "poppen" && guard++ < 250) t.game.step();
  expect(t.room()).toBe("intro");
  // Advance through 11 intro slides (0..10) into start_room.
  for (let i = 0; i < 11; i++) t.tap(VK_ENTER);
  expect(t.room()).toBe("start_room");
  // Dismiss opening message bubble.
  t.tap(VK_ENTER);
}

describe("Decontrologic", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(10);
  });

  test("it opens on the poppen splash and advances to intro and start_room", () => {
    const t = play();
    expect(t.room()).toBe("poppen");
    enterStartRoom(t);
    expect(t.one("you")).toBeDefined();
    expect(t.one("message")).toBeUndefined();
  });

  test("walking between rooms, using the computer terminal, and controlling the robot", () => {
    const t = play();
    enterStartRoom(t);
    const you = t.one("you")!;
    const x0 = you.x;

    // Walk left into phone_room -> the_crack -> button_room.
    t.game.keyDown(VK_LEFT);
    t.steps(10);
    expect(you.x).toBeLessThan(x0);
    let guard = 0;
    while (t.room() === "start_room" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("phone_room");
    guard = 0;
    while (t.room() === "phone_room" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("the_crack");
    guard = 0;
    while (t.room() === "the_crack" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("button_room");
    t.game.keyUp(VK_LEFT);

    // Enter computer_screen, calibrate and arm the robot, then enter robot_room.
    const compRoom = pack.rooms.findIndex((r) => r?.name === "computer_screen");
    t.game.requestRoom(compRoom);
    t.game.step();
    expect(t.room()).toBe("computer_screen");
    t.typeLine("turn robot on");
    t.typeLine("load calibration file");
    t.typeLine("calibrate robot");
    t.typeLine("arm robot");
    t.typeLine("use robot");
    expect(t.room()).toBe("robot_room");

    // Move robot and fire Z.
    const robot = t.one("robot")!;
    expect(robot).toBeDefined();
    const ry0 = robot.y;
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(robot.y).toBeLessThan(ry0);
    t.tap(VK_Z);
    expect(t.all("bullet").length).toBeGreaterThan(0);

    // Enter returns to computer_screen.
    t.tap(VK_ENTER);
    expect(t.room()).toBe("computer_screen");
  });

  test("endroom finishes and calls game_end", () => {
    const t = play();
    const endIdx = pack.rooms.findIndex((r) => r?.name === "endroom");
    t.game.requestRoom(endIdx);
    t.game.step();
    expect(t.room()).toBe("endroom");
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(false);
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);
  });

  test("room sweep covers all 10 rooms for 600 steps", () => {
    // Rooms that depend on globals initialized by `you` in start_room:
    // button_room, the_crack, phone_room, beyond_crack, robot_room, computer_screen.
    for (let i = 0; i < pack.rooms.length; i++) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname !== "poppen" && rname !== "intro" && rname !== "endroom") {
        enterStartRoom(t);
        if (rname === "the_crack") t.one("you")!.x = 315; // entering from phone_room on the right
        if (rname === "beyond_crack") {
          // Normally reached after using the robot in robot_room to blast open the crack.
          t.game.globals.crack_open = 1;
          t.game.globals.robot_x = 160;
          t.game.globals.robot_index = 1;
        }
        if (rname === "robot_room") t.game.globals.robot_arm = 1; // initialized by computer_screen
        if (rname !== "start_room") {
          t.game.requestRoom(i);
          t.game.step();
        }
      } else if (rname !== "poppen") {
        t.game.requestRoom(i);
        t.game.step();
      }
      expect(t.room()).toBe(rname);
      for (let s = 0; s < 600; s++) {
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 15) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 45) t.game.keyUp(VK_RIGHT);
        if (s % 120 === 0 && rname !== "endroom") t.tap(VK_UP);
        if (s % 120 === 10 && rname !== "endroom") t.tap(VK_Z);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    enterStartRoom(t);
    for (let s = 0; s < 20000; s++) {
      if (t.one("message")) t.tap(VK_ENTER);
      if (s % 100 === 0) t.game.keyDown(VK_LEFT);
      if (s % 100 === 40) t.game.keyUp(VK_LEFT);
      if (s % 100 === 50) t.game.keyDown(VK_RIGHT);
      if (s % 100 === 90) t.game.keyUp(VK_RIGHT);
      if (s % 150 === 0) t.tap(VK_UP);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
