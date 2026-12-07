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
      expect(t.room()).toBe(roomName === "loadroom" ? "room1" : roomName);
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

  test("long session: 16000 steps of scripted combat defeats giant and beeboss mid-bosses", () => {
    const t = play(1);
    startStoryIntoRoom0(t);

    // Akuchizoku has no score variable (//global.score+=100 is commented out in the original GML);
    // track real combat progression: bullets fired, enemies destroyed, and bosses defeated.
    const enemyParent = pack.objects.findIndex((o) => o?.name === "enemy");
    const ebulletParent = pack.objects.findIndex((o) => o?.name === "enemy_bullet");
    const bossParent = pack.objects.findIndex((o) => o?.name === "boss");
    const isChildOf = (objIdx: number, parentIdx: number) => {
      let cur = objIdx;
      while (cur >= 0) {
        if (cur === parentIdx) return true;
        cur = pack.objects[cur]?.parent ?? -100;
      }
      return false;
    };

    let bulletsSpawned = 0;
    let enemiesKilled = 0;
    const bossesDefeated = new Set<string>();
    let prevEnemyIds = new Set<number>();

    for (let s = 0; s < 16000 && !t.ended(); s++) {
      const curEnemies = t.game.room.all.filter(
        (i) => isChildOf(i.object, enemyParent) || isChildOf(i.object, bossParent),
      );
      const curIds = new Set(curEnemies.map((i) => i.id));
      for (const id of prevEnemyIds) if (!curIds.has(id)) enemiesKilled++;
      prevEnemyIds = curIds;
      for (const b of curEnemies) {
        if (isChildOf(b.object, bossParent) && Number(b.vars.energie) <= 0) {
          bossesDefeated.add(pack.objects[b.object]!.name);
        }
      }

      const p = t.all("player")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (p) {
        const hazards = t.game.room.all.filter(
          (i) => isChildOf(i.object, ebulletParent) || isChildOf(i.object, enemyParent),
        );
        const close = hazards.filter((h) => Math.hypot(h.x - p.x, h.y - p.y) < 105);
        if (close.length > 0) {
          let upDanger = 0;
          let downDanger = 0;
          for (const h of close) {
            const dy = h.y - p.y;
            const w = 1 / Math.max(8, Math.hypot(h.x - p.x, dy));
            if (dy < 0) upDanger += w;
            else downDanger += w;
          }
          if (upDanger > downDanger && p.y < 320) t.game.keyDown(VK_DOWN);
          else if (p.y > 40) t.game.keyDown(VK_UP);
          else t.game.keyDown(VK_DOWN);
          if (p.x > 40) t.game.keyDown(VK_LEFT);
        } else {
          if (p.x > 55) t.game.keyDown(VK_LEFT);
          else if (p.x < 30) t.game.keyDown(VK_RIGHT);
          const boss = curEnemies.find((e) => isChildOf(e.object, bossParent) && Number(e.vars.energie) > 0);
          const tgt = boss ?? curEnemies.find((e) => e.x > p.x) ?? curEnemies[0];
          if (tgt) {
            const bn = pack.objects[tgt.object]!.name;
            const aimY =
              bn === "beakboss"
                ? 240
                : isChildOf(tgt.object, bossParent)
                  ? Math.min(310, tgt.y + 80)
                  : tgt.y;
            if (p.y < aimY - 6 && p.y < 320) t.game.keyDown(VK_DOWN);
            else if (p.y > aimY + 6 && p.y > 40) t.game.keyDown(VK_UP);
          }
        }
        t.game.keyDown(VK_Z);
        const beforeB = t.all("bullet").length;
        if (s % 16 === 0 && Number(p.vars.missiles) > 0) t.tap(VK_X);
        else if (close.length >= 4 && Number(p.vars.bombs) > 0 && Number(p.vars.rage) === 0) t.tap(VK_C);
        else t.game.step();
        if (t.all("bullet").length > beforeB) bulletsSpawned++;
      } else {
        t.game.step();
      }
      if (bossesDefeated.has("giant") && bossesDefeated.has("beeboss") && enemiesKilled >= 60) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(t.ended()).toBe(false);
    expect(bulletsSpawned).toBeGreaterThan(50);
    expect(enemiesKilled).toBeGreaterThanOrEqual(50);
    expect(bossesDefeated.has("giant")).toBe(true);
    expect(bossesDefeated.has("beeboss")).toBe(true);
  }, { timeout: 60000 });
});
