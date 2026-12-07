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
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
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

function enterGame(t: ReturnType<typeof play>) {
  t.tap(65, "A");
  t.tap(66, "B");
  t.tap(67, "C");
  t.tap(VK_ENTER);
}

describe("Ad Nauseam 2", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the name entry screen", () => {
    const t = play();
    expect(t.room()).toBe("room2");
    expect(t.names()).toContain("objGameStart");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("typing a name and pressing Enter enters the title screen, and Enter starts play", () => {
    const t = play();
    enterGame(t);
    expect(t.room()).toBe("room0");
    expect(t.game.globals.name).toBe("ABC");
    expect(t.all("objGameplay").length).toBe(1);

    // Wait for title fade-in so difficulty toggle works.
    t.steps(25);
    expect(t.game.globals.easy).toBe(0);
    t.tap(VK_RIGHT);
    expect(t.game.globals.easy).toBe(1);
    t.tap(VK_LEFT);
    expect(t.game.globals.easy).toBe(0);

    // Press Enter to spawn player and start level 1.
    t.tap(VK_ENTER);
    t.steps(5);
    expect(t.all("objPlayer2").length).toBe(1);
    const gp = t.all("objGameplay")[0]!;
    expect(gp.vars.level).toBe(1);

    // Move and shoot.
    const player = t.all("objPlayer2")[0]!;
    const x0 = player.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(15);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_Z);
    expect(player.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("objBullet");
  });

  test("losing destroys the player and returns to the title screen, and Escape quits", () => {
    const t = play();
    enterGame(t);
    t.tap(VK_ENTER);
    t.steps(5);
    expect(t.all("objPlayer2").length).toBe(1);

    // Escape during play destroys the player and returns to the title state.
    t.tap(VK_ESCAPE);
    t.steps(5);
    expect(t.all("objPlayer2").length).toBe(0);
    expect(t.ended()).toBe(false);

    // Pressing Escape on the title screen ends the game.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "room0") {
        enterGame(t);
      } else if (roomName === "room1") {
        // room1 is an unused test room whose objPlayer3 reads objGameplay.level, so create objGameplay first.
        enterGame(t);
        t.exec(`room_goto(${roomName});`);
        t.steps(1);
        if (t.all("objGameplay").length === 0) {
          t.exec("instance_create(320, 180, objGameplay);");
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s === 20) t.game.keyDown(VK_ENTER);
        if (s === 22) t.game.keyUp(VK_ENTER);
        if (s % 40 === 0) t.game.keyDown(VK_Z);
        if (s % 40 === 20) t.game.keyUp(VK_Z);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 30) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 60 === 59) t.game.keyUp(VK_RIGHT);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    enterGame(t);
    t.tap(VK_ENTER);
    let maxLevel = 0;
    let died = 0;
    for (let s = 0; s < 20000; s++) {
      // Restart if player died.
      const players = [
        ...t.all("objPlayer1"),
        ...t.all("objPlayer2"),
        ...t.all("objPlayer3"),
        ...t.all("objPlayer4"),
      ];
      if (players.length === 0) {
        died++;
        t.tap(VK_ENTER);
      } else {
        const p = players[0]!;
        const target = t.game.room.all.find((i) => pack.objects[i.object]!.name.startsWith("objEnemy") && pack.objects[i.object]!.name !== "objEnemyProjectile");
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        if (target) {
          if (p.x < target.x - 10) t.game.keyDown(VK_RIGHT);
          else if (p.x > target.x + 10) t.game.keyDown(VK_LEFT);
        }
      }
      t.game.keyDown(VK_Z);
      t.game.step();
      const gp = t.all("objGameplay")[0];
      if (gp && Number(gp.vars.level) > maxLevel) maxLevel = Number(gp.vars.level);
    }
    expect(maxLevel).toBeGreaterThanOrEqual(2);
    expect(died).toBeGreaterThan(0);
  });
});
