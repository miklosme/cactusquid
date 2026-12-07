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
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

function advanceIntoPlay(t: ReturnType<typeof play>, opts: { ship?: 0 | 1; country?: 0 | 1 | 2 } = {}) {
  // 1. Wait through room7 (shmup_splash) into game room.
  expect(t.room()).toBe("room7");
  for (let i = 0; i < 900 && t.room() === "room7"; i++) t.game.step();
  expect(t.room()).toBe("game");
  expect(t.all("intro").length).toBe(1);

  // 2. Skip intro text with Enter -> title becomes visible.
  t.steps(5);
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.all("intro").length > 0; i++) t.game.step();
  expect(t.all("intro").length).toBe(0);
  expect(t.all("title")[0]?.visible).toBe(true);

  // 3. Press Enter on title -> title flies off-screen and spawns player_select.
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.all("player_select").length === 0; i++) t.game.step();
  expect(t.all("player_select").length).toBe(1);

  // 4. Wait for player_select to slide in (my_dir1: 90 -> 0 at 3/step = 30 steps).
  t.steps(35);
  if (opts.ship === 1) {
    t.tap(VK_RIGHT);
    t.steps(40);
  }
  t.tap(VK_ENTER);
  for (let i = 0; i < 100 && t.all("map").length === 0; i++) t.game.step();
  expect(t.all("map").length).toBe(1);

  // 5. Wait for map to slide in, optionally select country, press Enter -> new_area.
  t.steps(95);
  if (opts.country === 1) t.tap(VK_RIGHT);
  else if (opts.country === 2) t.tap(VK_LEFT);
  t.tap(VK_ENTER);
  for (let i = 0; i < 100 && t.all("new_area").length === 0; i++) t.game.step();
  expect(t.all("new_area").length).toBe(1);

  // 6. Wait for new_area intro (~350 steps) to destroy itself and spawn sound_player + player ship.
  for (let i = 0; i < 450 && t.all("new_area").length > 0; i++) t.game.step();
  expect(t.all("new_area").length).toBe(0);
  expect(t.all("sound_player").length).toBe(1);
}

describe("Clean Asia!", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room7 (sponsor splash) and transitions naturally to game", () => {
    const t = play(1);
    expect(t.room()).toBe("room7");
    expect(t.names()).toContain("object74");
    expect(t.game.windowSize()).toEqual([640, 480]);
    for (let i = 0; i < 900 && t.room() === "room7"; i++) t.game.step();
    expect(t.room()).toBe("game");
  });

  test("scripted player navigates intro, title, player_select, map into Thailand with player2, shoots enemies, and loses a life", () => {
    const t = play(1);
    advanceIntoPlay(t, { ship: 1, country: 0 });
    expect(t.all("player2").length).toBe(1);

    // Move left/right and fire with Z.
    const p = t.all("player2")[0]!;
    const x0 = p.x;
    t.game.keyDown(VK_LEFT);
    t.steps(15);
    t.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);

    // Fire bullets with Z and check p2_bullet spawns.
    t.game.keyDown(VK_Z);
    t.steps(10);
    expect(t.all("p2_bullet").length).toBeGreaterThan(0);
    t.game.keyUp(VK_Z);

    // Fight enemies in Thailand (cross is the first boss/enemy wave): steer under enemy blocks
    // and shoot them with Z to score, then steer into an enemy hazard to lose a life.
    let sawEnemy = false;
    let sawDeath = false;
    let maxScore = 0;
    for (let s = 0; s < 3500; s++) {
      if (t.all("cross").length > 0 || t.all("heart").length > 0) sawEnemy = true;
      if (t.all("player2").length === 0) sawDeath = true;
      if (Number(t.game.globals.game_score ?? 0) > maxScore) maxScore = Number(t.game.globals.game_score ?? 0);
      const pl = t.all("player2")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (pl) {
        if (maxScore === 0) {
          // Aim under the nearest destructible enemy piece/block while keeping a safe distance below it.
          const targets = [...t.all("sblock"), ...t.all("block"), ...t.all("new_enemy")];
          const target = targets.sort((a, b) => Math.abs(a.x - pl.x) - Math.abs(b.x - pl.x))[0];
          const aimX = target ? target.x : 320;
          if (pl.x < aimX - 4) t.game.keyDown(VK_RIGHT);
          else if (pl.x > aimX + 4) t.game.keyDown(VK_LEFT);
          const aimY = target ? Math.min(440, Math.max(340, target.y + 140)) : 400;
          if (pl.y < aimY - 8) t.game.keyDown(VK_DOWN);
          else if (pl.y > aimY + 8) t.game.keyDown(VK_UP);
          t.game.keyDown(VK_Z);
        } else {
          // After scoring, steer into an enemy piece or projectile to verify life loss.
          t.game.keyUp(VK_Z);
          const hazards = [...t.all("enemy_projectile"), ...t.all("piece"), ...t.all("sblock"), ...t.all("block")];
          const h = hazards.sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y))[0];
          if (h) {
            if (pl.x < h.x - 4) t.game.keyDown(VK_RIGHT);
            else if (pl.x > h.x + 4) t.game.keyDown(VK_LEFT);
            if (pl.y < h.y - 4) t.game.keyDown(VK_DOWN);
            else if (pl.y > h.y + 4) t.game.keyDown(VK_UP);
          }
        }
      }
      t.game.step();
      if (sawEnemy && sawDeath && maxScore > 0) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);
    expect(sawEnemy).toBe(true);
    expect(maxScore).toBeGreaterThan(0);
    expect(sawDeath).toBe(true);
  });

  test("player1 dash and Korea (level 1) work naturally", () => {
    const t = play(2);
    advanceIntoPlay(t, { ship: 0, country: 1 });
    expect(t.all("player1").length).toBe(1);
    const p = t.all("player1")[0]!;
    const y0 = p.y;
    // Z dashes player1 upward when no direction is held.
    t.tap(VK_Z);
    t.steps(10);
    expect(p.y).toBeLessThan(y0);
    // Korea spawns metal_ship1.
    t.steps(30);
    expect(t.all("metal_ship1").length).toBeGreaterThan(0);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room7, game.
    // Reached only by sweep: test_2, small_editor, test_1, big_editor (unused dev/editor rooms).
    // Note: pressing Enter in small_editor/big_editor calls unimplemented get_save_filename(), so the sweep
    // exercises mouse placement and arrows in those editor rooms without Enter.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room7") {
        // Initialize FMOD and globals as game room does before sweeping dev/test rooms.
        if (roomName !== "game") {
          t.exec("jbfmod_init(3, 16); global.level = 0; global.tries = 2; global.elec = 200; global.game_score = 0; global.highscore = 0; global.my_player = player2;");
        }
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      const isEditor = roomName === "small_editor" || roomName === "big_editor";
      for (let s = 0; s < 600; s++) {
        if (!isEditor && s % 60 === 0) t.tap(VK_ENTER);
        if (s % 40 === 0) {
          t.game.keyDown(VK_LEFT);
          t.game.mouseMove(120 + (s % 200), 120 + (s % 150));
          t.game.mouseDown(1);
        }
        if (s % 40 === 10) t.game.mouseUp(1);
        if (s % 40 === 20) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_Z);
        if (s % 30 === 10) t.game.keyUp(VK_Z);
        if (s % 50 === 0) t.game.keyDown(VK_X);
        if (s % 50 === 10) t.game.keyUp(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(5);
    advanceIntoPlay(t, { ship: 1, country: 0 });
    let maxScore = 0;
    let wavesReached = 0;
    let deaths = 0;
    let wasAlive = true;

    for (let s = 0; s < 20000; s++) {
      const sp = t.all("sound_player")[0];
      if (sp) {
        wavesReached = Math.max(wavesReached, Number(sp.vars.chance ?? 0));
      }
      const pl = t.all("player2")[0];
      const alive = !!pl;
      if (wasAlive && !alive) deaths++;
      wasAlive = alive;

      if (Number(t.game.globals.game_score ?? 0) > maxScore) maxScore = Number(t.game.globals.game_score ?? 0);

      // If game over / credits / back to title or map, press Enter to keep playing.
      if (t.all("credits").length > 0 || t.all("results").length > 0 || t.all("title").length > 0 || t.all("player_select").length > 0 || t.all("map").length > 0) {
        if (s % 40 === 0) t.tap(VK_ENTER);
        else t.game.step();
        continue;
      }

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (pl) {
        const targetX = 160 + ((s * 3) % 320);
        if (pl.x < targetX - 8) t.game.keyDown(VK_RIGHT);
        else if (pl.x > targetX + 8) t.game.keyDown(VK_LEFT);
        if (pl.y < 360) t.game.keyDown(VK_DOWN);
        else if (pl.y > 420) t.game.keyDown(VK_UP);
      }
      if (s % 6 < 4) t.game.keyDown(VK_Z);
      else t.game.keyUp(VK_Z);
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(maxScore).toBeGreaterThan(0);
    expect(wavesReached).toBeGreaterThanOrEqual(1);
    expect(deaths).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
