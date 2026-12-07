import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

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
  const storage = new MemoryStorage();
  let ended = false;
  const game = new Game(pack, { gfx, storage, seed, onEnd: () => (ended = true) });
  game.start();
  const room = () => pack.rooms[game.room.index]!.name;
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]?.name === name);
  const first = (name: string) => game.room.all.find((i) => pack.objects[i.object]?.name === name);
  const globalVal = (name: string) => {
    const slot = game.globals[name];
    return Array.isArray(slot) ? slot[0] : slot;
  };
  const clearKeys = () => {
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X, VK_ESCAPE]) game.keyUp(vk);
  };
  return { game, gfx, storage, room, all, first, globalVal, clearKeys, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

/**
 * Plays from `rmIntro1` through `rmIntro2` -> `rmWolfScroll` (`objMenu`) -> `level1intro` -> `level1`
 * strictly by keyboard input.
 */
function startFromTitle(t: Harness, visited: Set<string>): number {
  let steps = 0;
  let pressedStart = false;
  for (let s = 0; s < 1200; s++) {
    const r = t.room();
    visited.add(r);
    if (r === "level1") break;
    if (r === "rmWolfScroll" && !pressedStart && t.first("objMenu")) {
      t.game.keyDown(VK_Z);
      t.game.step();
      t.game.keyUp(VK_Z);
      steps++;
      pressedStart = true;
      continue;
    }
    t.game.step();
    steps++;
  }
  return steps;
}

/**
 * Plays one step of whichever level the game is currently in, using only real keyboard input
 * (`game.keyDown` / `game.keyUp`) and reading only observable screen/instance state.
 */
function playOneStep(t: Harness, stepNum: number, state: { skeletonSolved: number }) {
  const r = t.room();
  t.clearKeys();

  if (r === "rmWolfScroll") {
    if (t.first("objMenu") && stepNum % 30 === 0) t.game.keyDown(VK_Z);
  } else if (r === "level1") {
    const player = t.first("objPlayer");
    if (player) {
      const blocks = t.all("objBlock").filter((b) => b.solid && b.y < 360);
      const pickups = t
        .all("objPickup")
        .filter((pk) => pk.y < 290 && blocks.some((b) => Math.abs(b.x + 16 - pk.x) < 48));
      let targetX = blocks.length > 0 ? blocks[Math.floor(blocks.length / 2)]!.x + 16 : 448;
      let wantJump = false;
      if (pickups.length > 0) {
        pickups.sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
        targetX = pickups[0]!.x;
        if (pickups[0]!.y < player.y - 32 && Math.abs(pickups[0]!.x - player.x) < 60) wantJump = true;
      }
      const under = (gx: number) => blocks.some((b) => gx >= b.x - 8 && gx <= b.x + 40);
      if (targetX < player.x - 10) {
        if (under(player.x - 14)) t.game.keyDown(VK_LEFT);
        else if (blocks.some((b) => b.x < player.x - 20)) {
          t.game.keyDown(VK_LEFT);
          wantJump = true;
        }
      } else if (targetX > player.x + 10) {
        if (under(player.x + 14)) t.game.keyDown(VK_RIGHT);
        else if (blocks.some((b) => b.x > player.x + 20)) {
          t.game.keyDown(VK_RIGHT);
          wantJump = true;
        }
      }
      if (!under(player.x)) wantJump = true;
      if (wantJump && stepNum % 2 === 0) t.game.keyDown(VK_Z);
    }
  } else if (r === "level1Fall") {
    const p = t.first("objFallingEskimo");
    const cubes = t.all("objEnergyCube");
    if (p && cubes.length > 0) {
      cubes.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      const c = cubes[0]!;
      if (c.x < p.x - 8) t.game.keyDown(VK_LEFT);
      else if (c.x > p.x + 8) t.game.keyDown(VK_RIGHT);
      if (c.y < p.y - 8) t.game.keyDown(VK_UP);
      else if (c.y > p.y + 8) t.game.keyDown(VK_DOWN);
    }
  } else if (r === "level2") {
    // Mash Z/X on alternate steps to charge objFlex to sprChange03 (90 presses).
    if (stepNum % 2 === 0) t.game.keyDown(VK_Z);
    else t.game.keyDown(VK_X);
  } else if (r === "level3") {
    const wolf = t.first("objWolf");
    if (wolf) {
      // Crates collide on lane `limit - 92` (objCrate.gml:20).
      const crates = t.all("objCrate").filter((c) => c.x > wolf.x - 60 && c.x < wolf.x + 200);
      const laneOf = (c: (typeof crates)[number]) => Number(c.vars.limit) - 92;
      const danger = (ly: number) => crates.some((c) => Math.abs(laneOf(c) - ly) < 32);
      if (danger(wolf.y)) {
        if (wolf.y > 280 && !danger(wolf.y - 64)) t.game.keyDown(VK_UP);
        else if (wolf.y < 384 && !danger(wolf.y + 64)) t.game.keyDown(VK_DOWN);
        else if (wolf.y > 280) t.game.keyDown(VK_UP);
        else t.game.keyDown(VK_DOWN);
      } else {
        // After speedup, align with incoming objFalling victims and saw them with Z.
        const victims = t.all("objFalling").filter((f) => f.x > wolf.x - 10).sort((a, b) => a.x - b.x);
        if (victims[0]) {
          const ty = victims[0].y - 92;
          if (ty < wolf.y - 24 && wolf.y > 280 && !danger(wolf.y - 64)) t.game.keyDown(VK_UP);
          else if (ty > wolf.y + 24 && wolf.y < 384 && !danger(wolf.y + 64)) t.game.keyDown(VK_DOWN);
          if (victims[0].x < wolf.x + 220 && Math.abs(ty - wolf.y) < 32 && stepNum % 2 === 0) t.game.keyDown(VK_Z);
        }
      }
    }
  } else if (r === "level3D") {
    // objWerewolf3D auto-turns toward nearest objSkeleton3D; tap Z to run at full speed.
    if (stepNum % 2 === 0) t.game.keyDown(VK_Z);
  } else if (r === "level4") {
    // Top-down werewolf: hunt shooters (objHumanTop / objBomber) to clear threats and survive.
    const w = t.first("objWerewolfTop");
    if (w) {
      const prey = [...t.all("objHumanTop"), ...t.all("objBomber")];
      if (prey.length > 0) {
        prey.sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y));
        const target = prey[0]!;
        const desired = ((Math.atan2(-(target.y - w.y), target.x - w.x) * 180) / Math.PI + 360) % 360;
        const diff = ((desired - w.direction + 540) % 360) - 180;
        if (diff > 6) t.game.keyDown(VK_LEFT);
        else if (diff < -6) t.game.keyDown(VK_RIGHT);
      }
    }
  } else if (r === "level6") {
    // Read the displayed arrow prompt from objSkeleton.button[current] and press it.
    const sk = t.first("objSkeleton");
    if (sk) {
      const cur = typeof sk.vars.current === "number" ? sk.vars.current : 0;
      if (cur > state.skeletonSolved) state.skeletonSolved = cur;
      const buttons = sk.vars.button;
      if (cur < 6 && Array.isArray(buttons) && stepNum % 2 === 0) {
        const needed = buttons[cur];
        if (typeof needed === "number") t.game.keyDown(needed);
      }
    }
  } else if (r === "level5") {
    // Boss fight: move to the right side of the platform and aim 45° up-right (UP+RIGHT) while firing X.
    const contra = t.first("objWerewolfContra");
    const boss = t.first("objBossHead");
    if (contra && boss) {
      const idealX = boss.x - (contra.y - boss.y);
      if (contra.x < Math.min(370, idealX - 16)) {
        t.game.keyDown(VK_RIGHT);
      } else if (contra.x > idealX + 24) {
        t.game.keyDown(VK_LEFT);
      } else {
        t.game.keyDown(VK_UP);
        t.game.keyDown(VK_RIGHT);
      }
      t.game.keyDown(VK_X);
    }
  }

  t.game.step();
}

describe("Keyboard Drumset Fucking Werewolf", () => {
  test("pack carries the whole game with no unsupported entries", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.roomOrder.length).toBe(18);
  });

  test("natural progression by input from title through every level (including level6 skeleton and boss) to rmEnd", () => {
    const t = play(1);
    const visited = new Set<string>();
    expect(t.room()).toBe("rmIntro1");

    startFromTitle(t, visited);
    expect(t.room()).toBe("level1");

    const state = { skeletonSolved: 0 };
    for (let s = 0; s < 11000; s++) {
      visited.add(t.room());
      if (t.room() === "rmEnd") {
        // Let rmEnd run past its credits into "THE END".
        for (let e = 0; e < 300; e++) t.game.step();
        break;
      }
      playOneStep(t, s, state);
    }

    expect(t.ended()).toBe(false);
    expect(state.skeletonSolved).toBe(6);
    expect(t.room()).toBe("rmEnd");
    for (const expectedRoom of [
      "rmIntro1",
      "rmIntro2",
      "rmWolfScroll",
      "level1intro",
      "level1",
      "level2intro",
      "level2",
      "level3intro",
      "level3",
      "level3D",
      "level4",
      "level6",
      "level5intro",
      "level5cutscene",
      "level5",
      "rmEnd",
    ]) {
      expect(visited.has(expectedRoom)).toBe(true);
    }
  });

  test("losing level1 by not collecting enough cubes reaches rmGameOver and restarts", () => {
    const t = play(1);
    const visited = new Set<string>();
    startFromTitle(t, visited);
    expect(t.room()).toBe("level1");

    // Stand still until the 40-second timer expires with < 10 pickups.
    for (let s = 0; s < 2600; s++) {
      visited.add(t.room());
      if (t.room() === "rmGameOver") break;
      t.game.step();
    }

    expect(t.room()).toBe("rmGameOver");
    expect(t.globalVal("deathcause")).toBe(1);

    // Let objGameOver play its surface glitch sequence and restart into level1intro via alarm[1].
    for (let s = 0; s < 400; s++) {
      t.game.step();
      visited.add(t.room());
      if (t.room() === "level1intro") break;
    }

    expect(t.ended()).toBe(false);
    expect(t.room()).toBe("level1intro");
  });

  test("room sweep (seeded state): every room runs 600 steps of mixed input without error", () => {
    const keys = [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X];
    for (const roomIdx of pack.roomOrder) {
      const rName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      // Seed state the game's earlier rooms set before entering later rooms directly.
      t.game.globals.deathcause = 1;
      t.game.globals.pickups = 0;
      t.game.globals.headcount = 0;
      t.game.globals.parts = 0;
      t.game.globals.points = 0;
      t.game.globals.getcd = 0;
      t.game.globals.showcd = 0;
      t.game.globals.gun = 0;
      t.game.globals.tries = 3;
      t.game.globals.mortal = 1;
      t.game.globals.respawn = 0;
      // Create objTimer (which rooms like level3D / rmEnd expect) and a dummy sprite for rmGameOver.
      const timerObj = pack.objects.findIndex((o) => o?.name === "objTimer");
      if (timerObj >= 0 && rName !== "rmIntro1" && rName !== "rmIntro2" && rName !== "rmWolfScroll" && rName !== "rmGameOver") {
        t.game.createInstance(0, 0, timerObj);
      }
      if (rName === "rmGameOver") {
        t.game.globals.sprite = 0;
      }

      t.game.requestRoom(roomIdx);
      t.game.step();

      for (let s = 0; s < 600; s++) {
        t.clearKeys();
        const k = keys[s % keys.length]!;
        if (s % 4 === 0) t.game.keyDown(k);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session (>= 20000 steps) plays through rmEnd, restarts with Escape, and plays again", () => {
    const t = play(1);
    const visited = new Set<string>();
    const state = { skeletonSolved: 0 };
    let totalSteps = 0;
    let reachedEndCount = 0;

    while (totalSteps < 20500) {
      const r = t.room();
      visited.add(r);
      if (r === "rmEnd") {
        reachedEndCount++;
        // Let the ending play for 240 steps, then press Escape (objTimer restarts the game).
        for (let e = 0; e < 240; e++) {
          t.game.step();
          totalSteps++;
        }
        t.clearKeys();
        t.game.keyDown(VK_ESCAPE);
        t.game.step();
        t.game.keyUp(VK_ESCAPE);
        totalSteps++;
        continue;
      }
      playOneStep(t, totalSteps, state);
      totalSteps++;
    }

    expect(totalSteps).toBeGreaterThanOrEqual(20000);
    expect(t.ended()).toBe(false);
    expect(reachedEndCount).toBeGreaterThanOrEqual(1);
    expect(state.skeletonSolved).toBe(6);
    expect(visited.has("level3D")).toBe(true);
    expect(visited.has("level6")).toBe(true);
    expect(visited.has("level5")).toBe(true);
    expect(visited.has("rmEnd")).toBe(true);
  });
});
