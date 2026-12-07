import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_F1 = 112;
const VK_F2 = 113;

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

function enterFirstPlayRoom(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("room17");
  t.tap(VK_ENTER);
  // intro fades alpha from 1 to 0 at 0.01/step (~101 steps) -> room4.
  for (let i = 0; i < 120 && t.room() === "room17"; i++) t.game.step();
  expect(t.room()).toBe("room4");
  // poppenkast alarm[0]=450 -> room0.
  for (let i = 0; i < 470 && t.room() === "room4"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

describe("Illegal Communication", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room17 (intro), and F1/F2 reach perception (room20) and calibration (room19)", () => {
    const t1 = play(1);
    expect(t1.room()).toBe("room17");
    expect(t1.names()).toContain("intro");
    expect(t1.game.windowSize()).toEqual([800, 576]);
    t1.tap(VK_F1);
    for (let i = 0; i < 120 && t1.room() === "room17"; i++) t1.game.step();
    expect(t1.room()).toBe("room20");
    expect(t1.names()).toContain("color_adjust");

    const t2 = play(1);
    t2.tap(VK_F2);
    for (let i = 0; i < 120 && t2.room() === "room17"; i++) t2.game.step();
    expect(t2.room()).toBe("room19");
    expect(t2.names()).toContain("calibration");
  });

  test("Enter advances through poppenkast (room4) into room0, mouse steers orb, wall collision kills and respawns", () => {
    const t = play(1);
    enterFirstPlayRoom(t);

    // Wait for savestation/creator to spawn player orb and grow to r=16.
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    t.steps(40);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    // Steer right via relative mouse movement from (320, 240).
    for (let i = 0; i < 12; i++) {
      t.game.mouseMove(336, 240);
      t.game.step();
    }
    expect(p.x).toBeGreaterThan(x0);

    // Keep steering into a wall to verify player dies and respawns at savestation.
    let died = false;
    for (let i = 0; i < 250; i++) {
      t.game.mouseMove(340, 240);
      t.game.step();
      if (t.all("player").length === 0) {
        died = true;
        break;
      }
    }
    expect(died).toBe(true);

    // Wait for respawn.
    for (let i = 0; i < 250 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room17, room20, room19, room4, room0 (and later rooms via movement).
    // Remaining rooms swept with room_goto after room0 initializes object6/FMOD/globals.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room17" && roomName !== "room4" && roomName !== "room19" && roomName !== "room20") {
        enterFirstPlayRoom(t);
        // Wait for persistent player orb to spawn in room0 before jumping to later rooms.
        for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
        if (roomName !== "room0") {
          // password_generator in an earlier room sets object6.number before password rooms.
          t.exec(`object6.number = "1234"; room_goto(${roomIdx});`);
          t.steps(1);
        }
      } else if (roomName !== "room17") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        // Gentle mouse motion and clicks; avoid driving off room_last which calls game_end().
        const dx = Math.sin(s * 0.1) * 12;
        const dy = Math.cos(s * 0.1) * 12;
        t.game.mouseMove(320 + dx, 240 + dy);
        if (s % 40 === 0) t.game.mouseDown(1);
        if (s % 40 === 10) t.game.mouseUp(1);
        if (s % 90 === 0) t.game.mouseDown(2);
        if (s % 90 === 15) t.game.mouseUp(2);
        t.game.step();
        if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(4);
    enterFirstPlayRoom(t);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);

    let deaths = 0;
    let respawns = 0;
    let wasAlive = true;

    for (let s = 0; s < 20000; s++) {
      const alive = t.all("player").length > 0;
      if (wasAlive && !alive) deaths++;
      if (!wasAlive && alive) respawns++;
      wasAlive = alive;

      const phase = Math.floor(s / 120) % 4;
      const mx = phase === 0 ? 335 : phase === 2 ? 305 : 320;
      const my = phase === 1 ? 255 : phase === 3 ? 225 : 240;
      t.game.mouseMove(mx, my);
      if (s % 50 === 0) t.game.mouseDown(1);
      if (s % 50 === 8) t.game.mouseUp(1);
      t.game.step();
      if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(deaths).toBeGreaterThan(5);
    expect(respawns).toBeGreaterThan(5);
  }, { timeout: 60000 });
});
