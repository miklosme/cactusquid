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
const VK_C = 67;
const VK_R = 82;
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

describe("Dear Agent!", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the instructions screen and Escape quits", () => {
    const t = play();
    expect(t.room()).toBe("rmInstructions");
    expect(t.names()).toContain("objInstructions");
    expect(t.game.windowSize()).toEqual([320, 640]);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("Enter advances to rmBetween, answering the phone and entering the teleporter reaches rmLevel1, where laser and R work", () => {
    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("rmBetween");
    // Wait for objAppear to spawn objPlayer and for the phone call (alarm[0]=120).
    t.steps(130);
    expect(t.all("objPlayer").length).toBe(1);

    // Answer the phone and advance through all 7 messages with C so the cage opens and teleporter activates.
    for (let i = 0; i < 16; i++) {
      t.tap(VK_C);
      t.steps(2);
    }
    t.steps(20);

    const p = t.all("objPlayer")[0]!;
    const door = t.all("objDoor")[0]!;
    const x0 = p.x;
    // Walk right out of the cage and zigzag down the shaft to the lower floor (y~364), then walk left into the teleporter door.
    let guard = 0;
    while (p.y < door.y + 15 && guard++ < 700) {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (Math.floor(guard / 120) % 2 === 0) t.game.keyDown(VK_RIGHT);
      else t.game.keyDown(VK_LEFT);
      t.game.step();
    }
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_LEFT);
    guard = 0;
    while (t.game.globals.win !== 1 && guard++ < 400) {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (p.x < door.x + 2) t.game.keyDown(VK_RIGHT);
      else if (p.x > door.x + 2) t.game.keyDown(VK_LEFT);
      if (guard % 30 === 0) t.game.keyDown(VK_UP);
      if (guard % 30 === 5) t.game.keyUp(VK_UP);
      t.game.step();
    }
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_LEFT);
    expect(p.x).not.toBe(x0);
    expect(t.game.globals.win).toBe(1);

    // Press C to advance into rmLevel1.
    t.tap(VK_C);
    t.steps(2);
    expect(t.room()).toBe("rmLevel1");

    // Wait for objAppear to spawn objPlayer in rmLevel1, then fire the laser.
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    const bat0 = Number(t.game.globals.battery);
    expect(bat0).toBe(100);
    t.game.keyDown(VK_Z);
    t.steps(10);
    t.game.keyUp(VK_Z);
    expect(Number(t.game.globals.battery)).toBeLessThan(bat0);

    // Pressing R restarts the level.
    t.tap(VK_R);
    t.steps(2);
    expect(t.room()).toBe("rmLevel1");
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "rmInstructions") {
        // Other rooms rely on persistent objEsc initialized in rmInstructions.
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 25 === 0) t.tap(VK_C);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 35 === 0) t.game.keyDown(VK_UP);
        if (s % 35 === 10) t.game.keyUp(VK_UP);
        if (s % 50 === 0) t.game.keyDown(VK_Z);
        if (s % 50 === 10) t.game.keyUp(VK_Z);
        if (s % 120 === 0) t.tap(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    // Enter rmLevel1 directly after rmInstructions/rmBetween setup for active combat/platforming.
    t.exec("room_goto(rmLevel1);");
    t.steps(1);
    for (let s = 0; s < 20000; s++) {
      if (s % 30 === 0) t.tap(VK_C);
      if (s % 80 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (s % 80 === 40) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (s % 45 === 0) t.game.keyDown(VK_UP);
      if (s % 45 === 12) t.game.keyUp(VK_UP);
      if (s % 50 === 0) t.game.keyDown(VK_Z);
      if (s % 50 === 12) t.game.keyUp(VK_Z);
      if (s % 150 === 0) t.tap(VK_X);
      if (s % 400 === 0 && t.all("objPlayer").length === 0) t.tap(VK_R);
      t.game.step();
      if (t.ended()) break;
    }
    expect(t.ended()).toBe(false);
  }, { timeout: 30000 });
});
