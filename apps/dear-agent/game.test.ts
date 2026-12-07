import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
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
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const one = (name: string): Instance | undefined => all(name)[0];
  const burnables = () =>
    game.room.all.filter((i) => {
      if (!i.isActive()) return false;
      let oi = i.object;
      while (oi >= 0) {
        if (pack.objects[oi]?.name === "objBurnable") return true;
        oi = pack.objects[oi]?.parent ?? -1;
      }
      return false;
    });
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
  return { game, gfx, names, all, one, burnables, room, tap, steps, exec, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

/** Answers the phone in rmBetween, walks into the teleporter door, and presses C to advance. */
function clearBetween(t: Harness) {
  expect(t.room()).toBe("rmBetween");
  t.steps(130);
  expect(t.all("objPlayer").length).toBe(1);
  for (let i = 0; i < 16; i++) {
    t.tap(VK_C);
    t.steps(2);
  }
  t.steps(20);

  const p = t.one("objPlayer")!;
  const door = t.one("objDoor")!;
  let guard = 0;
  while (p.y < door.y + 15 && guard++ < 700) {
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyDown(Math.floor(guard / 120) % 2 === 0 ? VK_RIGHT : VK_LEFT);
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
  expect(t.game.globals.win).toBe(1);

  t.tap(VK_C);
  t.steps(2);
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

  test("plays rmBetween -> rmLevel1 -> destroys all 18 targets -> teleports -> rmBetween -> rmLevel2 by input", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel1");

    // Wait for objAppear to spawn objPlayer in rmLevel1.
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.game.globals.battery).toBe(100);
    expect(t.burnables().length).toBe(18);

    // Verify R restarts the level cleanly before clearing it.
    t.tap(VK_R);
    t.steps(50);
    expect(t.room()).toBe("rmLevel1");
    expect(t.all("objPlayer").length).toBe(1);

    const safeWalkX = (tx: number, max = 600) => {
      for (let i = 0; i < max; i++) {
        const p = t.one("objPlayer");
        if (!p) return false;
        const sameRow = t.burnables().find((b) => Math.abs(b.y - p.y) < 10 && Math.abs(b.x - p.x) < 140);
        if (sameRow && Number(t.game.globals.battery) > 0) {
          const wantDir = sameRow.x < p.x ? -1 : 1;
          if (p.vars.xscale !== wantDir) t.tap(wantDir < 0 ? VK_LEFT : VK_RIGHT);
          t.game.keyDown(VK_Z);
          t.game.step();
          t.game.keyUp(VK_Z);
          continue;
        }
        if (Math.abs(p.x - tx) <= 1 && Math.abs(p.vspeed) < 0.01) return true;
        const vk = p.x < tx ? VK_RIGHT : VK_LEFT;
        t.game.keyDown(vk);
        t.game.step();
        t.game.keyUp(vk);
      }
      return false;
    };

    const shootRow = (dir: "L" | "R", max = 400) => {
      const p = t.one("objPlayer");
      if (!p) return;
      t.tap(dir === "L" ? VK_LEFT : VK_RIGHT);
      t.game.keyDown(VK_Z);
      for (let i = 0; i < max; i++) {
        const p2 = t.one("objPlayer");
        if (!p2) break;
        const target = t.burnables().find((b) => Math.abs(b.y - p2.y) < 12 && (dir === "L" ? b.x < p2.x : b.x > p2.x));
        if (!target) break;
        t.game.step();
      }
      t.game.keyUp(VK_Z);
    };

    // Clear all floors of rmLevel1: row 25, row 31, row 33, cut wall at col 30..31, drop to row 50, clear all enemies & equipment.
    safeWalkX(100);
    t.steps(30);
    shootRow("L");
    safeWalkX(132);
    t.steps(30);
    safeWalkX(96);
    t.steps(30);
    shootRow("R");
    safeWalkX(228);
    t.steps(40);
    shootRow("L");
    t.tap(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(40);
    t.game.keyUp(VK_Z);
    safeWalkX(288);
    t.steps(30);
    safeWalkX(270);
    t.steps(80);
    shootRow("R", 200);
    shootRow("L", 500);

    // Cut through the 2-block wall on the left of row 50 and drop onto the unlocked teleporter door.
    safeWalkX(104);
    t.tap(VK_LEFT);
    t.game.keyDown(VK_Z);
    t.steps(40);
    t.game.keyUp(VK_Z);
    safeWalkX(58);
    for (let i = 0; i < 180 && t.game.globals.win !== 1; i++) {
      const pl = t.one("objPlayer");
      const door = t.one("objDoor")!;
      if (!pl) break;
      if (pl.y >= door.y) {
        const vk = pl.x < door.x + 2 ? VK_RIGHT : VK_LEFT;
        t.game.keyDown(vk);
        t.game.step();
        t.game.keyUp(vk);
      } else {
        t.game.step();
      }
    }

    expect(t.burnables().length).toBe(0);
    expect(t.game.globals.win).toBe(1);
    expect(Number(t.game.globals.battery)).toBeLessThan(100);

    // Advance to rmBetween, complete the debrief/briefing, and teleport into rmLevel2!
    t.tap(VK_C);
    t.steps(2);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel2");
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.burnables().length).toBe(26);
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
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
        if (s % 40 === 20) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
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

  test("long session: 20000 steps of scripted play from rmInstructions through rmLevel1 without error", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel1");
    for (let s = 0; s < 20000; s++) {
      if (s % 30 === 0) t.tap(VK_C);
      if (s % 80 === 0) {
        t.game.keyUp(VK_LEFT);
        t.game.keyDown(VK_RIGHT);
      }
      if (s % 80 === 40) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyDown(VK_LEFT);
      }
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
  }, { timeout: 30_000 });
});
