import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, SilentMusic, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
const VK_P = 80;
const VK_R = 82;
const VK_X = 88;
const VK_Z = 90;
const VK_F1 = 112;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1, storage = new MemoryStorage()) {
  const gfx = new NullGfx();
  let ended = false;
  const game = new Game(pack, {
    gfx,
    music: new SilentMusic(pack.music),
    storage,
    seed,
    onEnd: () => (ended = true),
  });
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, storage, names, all, room, tap, steps, ended: () => ended };
}

function isHazard(inst: Instance): boolean {
  let oi = inst.object;
  while (oi >= 0) {
    const name = pack.objects[oi]?.name;
    if (name === "bullet" || name === "rocket") return true;
    oi = pack.objects[oi]?.parent ?? -1;
  }
  return false;
}

/**
 * Picks arrow keys (dx, dy in {-1, 0, 1}) by simulating player kinematics from `player.gml`
 * against nearby active bullets and rockets for an 8-step lookahead window while staying
 * aligned under `normal_enemy` to land `pbullet` shots.
 */
function chooseStringsMove(
  game: Game,
  pl: Instance,
  en: Instance | undefined,
  absorbColor: number | null,
  goalY = 125,
): [number, number, boolean, number] {
  const hazards: { x: number; y: number; vx: number; vy: number; r: number; absorb: boolean; isRocket: boolean }[] = [];
  let interceptRocket: Instance | undefined;
  let bestRocketY = -1;
  const enY = en ? en.y : 40;
  for (const inst of game.room.all) {
    if (!inst.isActive() || !isHazard(inst)) continue;
    const isRocket = pack.objects[inst.object]?.name === "rocket";
    if (isRocket && inst.y > enY + 14 && inst.y < pl.y - 18 && inst.y > bestRocketY) {
      bestRocketY = inst.y;
      interceptRocket = inst;
    }
    const dx = inst.x - pl.x;
    const dy = inst.y - pl.y;
    if (dx * dx + dy * dy > 80 * 80) continue;
    const absorb = !isRocket && absorbColor !== null && inst.image_blend === absorbColor;
    hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r: isRocket ? 14 : 6.5, absorb, isRocket });
  }

  const rawGoalX = interceptRocket ? interceptRocket.x : en ? en.x : 160;
  const goalX = Math.max(28, Math.min(292, rawGoalX));

  let bestDx = 0;
  let bestDy = 0;
  let bestScore = -1e18;
  let immediateDanger = false;

  for (const ax of [-1, 0, 1]) {
    for (const ay of [-1, 0, 1]) {
      let x = pl.x;
      let y = pl.y;
      let vx = pl.hspeed;
      let vy = pl.vspeed;
      let score = 0;
      let minClear = 999;

      for (let t = 1; t <= 8; t++) {
        if (ax > 0) {
          if (vx < 2.6) vx += 0.4;
        } else if (ax < 0) {
          if (vx > -2.6) vx -= 0.4;
        } else {
          if (vx > 0) vx -= 0.4;
          else if (vx < -0.4) vx += 0.4;
          else vx = 0;
        }
        if (ay > 0) {
          if (vy < 2.6) vy += 0.4;
        } else if (ay < 0) {
          if (vy > -2.6) vy -= 0.4;
        } else {
          if (vy > 0) vy -= 0.4;
          else if (vy < -0.4) vy += 0.4;
          else vy = 0;
        }
        x = Math.max(18, Math.min(302, x + vx));
        y = Math.max(54, Math.min(200, y + vy));

        for (const h of hazards) {
          const hx = h.x + h.vx * t;
          const hy = h.y + h.vy * t;
          const d = Math.hypot(x - hx, y - hy);
          if (h.absorb) {
            if (d < 8) score += 50 / t;
            else if (d < 25) score += ((25 - d) * 1.5) / t;
          } else {
            const clear = d - h.r;
            if (clear < minClear) minClear = clear;
            const pad = h.isRocket ? 12 : 9;
            if (clear < 0) score -= 100000 / t;
            else if (clear < pad) score -= ((pad - clear) * 200) / t;
          }
        }
      }

      score -= Math.abs(x - goalX) * 4.5 + Math.abs(y - goalY) * 0.8;
      if (score > bestScore) {
        bestScore = score;
        bestDx = ax;
        bestDy = ay;
        immediateDanger = minClear < 2;
      }
    }
  }

  return [bestDx, bestDy, immediateDanger, bestScore];
}

/**
 * 12-step lookahead dodger for Shield mode (every bullet is lethal, no color absorption).
 * Models bullet gravity and exact rocket homing acceleration (`0.0675/step`, max speed `1.6`),
 * keeps clear of arena edges so rockets cannot trap the player, and triggers `X+Z` shield
 * only when the best trajectory still has an unavoidable bullet collision within 8 steps.
 */
function chooseShieldMove(
  game: Game,
  pl: Instance,
  goalY = 155,
): [number, number, boolean] {
  const bullets: { x: number; y: number; vx: number; vy: number; gx: number; gy: number; r: number }[] = [];
  const rockets: { x: number; y: number; vx: number; vy: number }[] = [];
  for (const inst of game.room.all) {
    if (!inst.isActive() || !isHazard(inst)) continue;
    const isRocket = pack.objects[inst.object]?.name === "rocket";
    const dx = inst.x - pl.x;
    const dy = inst.y - pl.y;
    if (isRocket) {
      if (dx * dx + dy * dy <= 160 * 160) {
        rockets.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed });
      }
    } else if (dx * dx + dy * dy <= 115 * 115) {
      const gr = inst.gravity || 0;
      const gRad = ((inst.gravity_direction || 270) * Math.PI) / 180;
      // Bullets with friction > 0 snap toward player/angle2 when slowing down; give them a slightly wider radius.
      const r = inst.friction > 0 ? 8.5 : 6.8;
      bullets.push({
        x: inst.x,
        y: inst.y,
        vx: inst.hspeed,
        vy: inst.vspeed,
        gx: gr * Math.cos(gRad),
        gy: -gr * Math.sin(gRad),
        r,
      });
    }
  }

  let bestDx = 0;
  let bestDy = 0;
  let bestScore = -1e18;
  let bulletHitImminent = false;

  for (const ax of [-1, 0, 1]) {
    for (const ay of [-1, 0, 1]) {
      let x = pl.x;
      let y = pl.y;
      let vx = pl.hspeed;
      let vy = pl.vspeed;
      let score = 0;
      let bHit = false;
      const rks = rockets.map((r) => ({ x: r.x, y: r.y, vx: r.vx, vy: r.vy }));

      for (let t = 1; t <= 12; t++) {
        if (ax > 0) {
          if (vx < 2.6) vx += 0.4;
        } else if (ax < 0) {
          if (vx > -2.6) vx -= 0.4;
        } else {
          if (vx > 0) vx -= 0.4;
          else if (vx < -0.4) vx += 0.4;
          else vx = 0;
        }
        if (ay > 0) {
          if (vy < 2.6) vy += 0.4;
        } else if (ay < 0) {
          if (vy > -2.6) vy -= 0.4;
        } else {
          if (vy > 0) vy -= 0.4;
          else if (vy < -0.4) vy += 0.4;
          else vy = 0;
        }
        x = Math.max(18, Math.min(302, x + vx));
        y = Math.max(54, Math.min(200, y + vy));
        const halfT2 = 0.5 * t * t;

        for (let i = 0; i < bullets.length; i++) {
          const h = bullets[i]!;
          const hx = h.x + h.vx * t + h.gx * halfT2;
          const hy = h.y + h.vy * t + h.gy * halfT2;
          const clear = Math.hypot(x - hx, y - hy) - h.r;
          if (clear < 0) {
            score -= 200000 / t;
            if (t <= 5) bHit = true;
          } else if (clear < 11) {
            score -= ((11 - clear) * 280) / t;
          }
        }

        for (let i = 0; i < rks.length; i++) {
          const r = rks[i]!;
          const d = Math.hypot(x - r.x, y - r.y) || 1;
          r.vx += ((x - r.x) / d) * 0.0675;
          r.vy += ((y - r.y) / d) * 0.0675;
          const sp = Math.hypot(r.vx, r.vy);
          if (sp > 1.6) {
            r.vx = (r.vx / sp) * 1.6;
            r.vy = (r.vy / sp) * 1.6;
          }
          r.x += r.vx;
          r.y += r.vy;
          const clear = Math.hypot(x - r.x, y - r.y) - 16;
          if (clear < 0) score -= 300000 / t;
          else if (clear < 28) score -= ((28 - clear) * 350) / t;
        }
      }

      if (x < 56) score -= (56 - x) * (56 - x) * 10;
      if (x > 264) score -= (x - 264) * (x - 264) * 10;
      if (y > 176) score -= (y - 176) * (y - 176) * 12;
      if (y < 86) score -= (86 - y) * (86 - y) * 10;
      score -= Math.abs(x - 160) * 0.5 + Math.abs(y - goalY) * 0.8;
      if (score > bestScore) {
        bestScore = score;
        bestDx = ax;
        bestDy = ay;
        bulletHitImminent = bHit;
      }
    }
  }

  // If all 9 constant-acceleration trajectories face a collision, fall back to a 2-stage (5+7) escape search.
  if (bestScore < -5000) {
    const stepKin = (v: number, a: number) => {
      if (a > 0) return v < 2.6 ? v + 0.4 : v;
      if (a < 0) return v > -2.6 ? v - 0.4 : v;
      if (v > 0) return v - 0.4;
      if (v < -0.4) return v + 0.4;
      return 0;
    };
    const dirs9: [number, number][] = [
      [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1],
      [-1, -1], [1, -1], [-1, 1], [1, 1],
    ];
    bestScore = -1e18;
    for (const ax1 of [-1, 0, 1]) {
      for (const ay1 of [-1, 0, 1]) {
        let x1 = pl.x;
        let y1 = pl.y;
        let vx1 = pl.hspeed;
        let vy1 = pl.vspeed;
        let s1 = 0;
        let bHit1 = false;
        const rks1 = rockets.map((r) => ({ x: r.x, y: r.y, vx: r.vx, vy: r.vy }));
        for (let t = 1; t <= 5; t++) {
          vx1 = stepKin(vx1, ax1);
          vy1 = stepKin(vy1, ay1);
          x1 = Math.max(18, Math.min(302, x1 + vx1));
          y1 = Math.max(54, Math.min(200, y1 + vy1));
          const halfT2 = 0.5 * t * t;
          for (let i = 0; i < bullets.length; i++) {
            const h = bullets[i]!;
            const clear = Math.hypot(x1 - (h.x + h.vx * t + h.gx * halfT2), y1 - (h.y + h.vy * t + h.gy * halfT2)) - h.r;
            if (clear < 0) {
              s1 -= 250000 / t;
              bHit1 = true;
            } else if (clear < 10) {
              s1 -= ((10 - clear) * 260) / t;
            }
          }
          for (let i = 0; i < rks1.length; i++) {
            const r = rks1[i]!;
            const d = Math.hypot(x1 - r.x, y1 - r.y) || 1;
            r.vx += ((x1 - r.x) / d) * 0.0675;
            r.vy += ((y1 - r.y) / d) * 0.0675;
            const sp = Math.hypot(r.vx, r.vy);
            if (sp > 1.6) {
              r.vx = (r.vx / sp) * 1.6;
              r.vy = (r.vy / sp) * 1.6;
            }
            r.x += r.vx;
            r.y += r.vy;
            const clear = Math.hypot(x1 - r.x, y1 - r.y) - 16;
            if (clear < 0) s1 -= 300000 / t;
            else if (clear < 24) s1 -= ((24 - clear) * 320) / t;
          }
        }
        let bestCont = -1e18;
        let bestContHit = bHit1;
        for (const [ax2, ay2] of dirs9) {
          let x = x1;
          let y = y1;
          let vx = vx1;
          let vy = vy1;
          let sc = 0;
          let bHit = bHit1;
          const rks2 = rks1.map((r) => ({ x: r.x, y: r.y, vx: r.vx, vy: r.vy }));
          for (let t = 6; t <= 12; t++) {
            vx = stepKin(vx, ax2);
            vy = stepKin(vy, ay2);
            x = Math.max(18, Math.min(302, x + vx));
            y = Math.max(54, Math.min(200, y + vy));
            const halfT2 = 0.5 * t * t;
            for (let i = 0; i < bullets.length; i++) {
              const h = bullets[i]!;
              const clear = Math.hypot(x - (h.x + h.vx * t + h.gx * halfT2), y - (h.y + h.vy * t + h.gy * halfT2)) - h.r;
              if (clear < 0) sc -= 150000 / t;
              else if (clear < 9) sc -= ((9 - clear) * 160) / t;
            }
            for (let i = 0; i < rks2.length; i++) {
              const r = rks2[i]!;
              const d = Math.hypot(x - r.x, y - r.y) || 1;
              r.vx += ((x - r.x) / d) * 0.0675;
              r.vy += ((y - r.y) / d) * 0.0675;
              const sp = Math.hypot(r.vx, r.vy);
              if (sp > 1.6) {
                r.vx = (r.vx / sp) * 1.6;
                r.vy = (r.vy / sp) * 1.6;
              }
              r.x += r.vx;
              r.y += r.vy;
              const clear = Math.hypot(x - r.x, y - r.y) - 16;
              if (clear < 0) sc -= 200000 / t;
            }
          }
          if (x < 56) sc -= (56 - x) * (56 - x) * 10;
          if (x > 264) sc -= (x - 264) * (x - 264) * 10;
          if (y > 176) sc -= (y - 176) * (y - 176) * 12;
          if (y < 86) sc -= (86 - y) * (86 - y) * 10;
          if (sc > bestCont) {
            bestCont = sc;
            bestContHit = bHit;
          }
        }
        const total = s1 + bestCont - Math.abs(x1 - 160) * 0.5 - Math.abs(y1 - goalY) * 0.8;
        if (total > bestScore) {
          bestScore = total;
          bestDx = ax1;
          bestDy = ay1;
          bulletHitImminent = bestContHit;
        }
      }
    }
  }

  return [bestDx, bestDy, bulletHitImminent];
}

/** Types a player name on room7, waits for the title boss in room0, and enters stage 1 play. */
function enterStage1(t: ReturnType<typeof play>, roomsSeen?: Set<string>) {
  const record = () => roomsSeen?.add(t.room());
  record();
  expect(t.room()).toBe("room7");
  for (const ch of "PROTO") {
    t.tap(ch.charCodeAt(0), ch);
  }
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
  record();
  expect(t.room()).toBe("room0");

  // Wait for the title boss to descend, decelerate to 0 (epsilon 1e-13), and expand to size >= 1.
  for (let i = 0; i < 300; i++) {
    t.game.step();
    const boss = t.all("boss")[0];
    if (boss && Number(boss.vars.size ?? 0) >= 1) break;
  }
  const boss = t.all("boss")[0];
  expect(boss).toBeDefined();
  expect(Number(boss!.vars.size ?? 0)).toBeGreaterThanOrEqual(1);

  // Press Enter on title: first start opens pauseroom (instructions).
  t.tap(VK_ENTER);
  record();
  expect(t.room()).toBe("pauseroom");
  expect(t.all("pause_obj").length).toBe(1);

  // Press Enter in pauseroom to return to room0 (Strings intro).
  t.steps(20);
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.room() === "pauseroom"; i++) t.game.step();
  record();
  expect(t.room()).toBe("room0");

  // Wait for the Strings intro fade (amount1 >= 1 && amount2 >= 1 && timestart === 1), then press Enter to spawn player + enemy.
  for (let i = 0; i < 120; i++) {
    t.game.step();
    const atm = t.all("atmosphere")[0];
    if (atm && Number(atm.vars.amount1 ?? 0) >= 1 && Number(atm.vars.amount2 ?? 0) >= 1 && atm.vars.timestart === 1) break;
  }
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
  record();
  expect(t.all("player").length).toBe(1);
  expect(t.all("normal_enemy").length).toBe(1);
}

describe("Protoganda: Strings", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("opens on room7 (name prompt), accepts typed name, and reaches room0 title with descending boss", () => {
    const t = play(1);
    expect(t.room()).toBe("room7");
    expect(t.names()).toContain("profile_create");

    // Type a name and submit with Enter.
    for (const ch of "CACTUS") {
      t.tap(ch.charCodeAt(0), ch);
    }
    t.tap(VK_ENTER);
    expect(t.game.globals.name).toBe("CACTUS");

    // Profile screen fades out and transitions to room0.
    for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
    expect(t.room()).toBe("room0");
    expect(t.all("gameplay").length).toBe(1);
    expect(t.all("atmosphere").length).toBe(1);
    expect(t.all("boss").length).toBe(1);

    // Title boss descends, decelerates to 0 (requires 1e-13 comparison epsilon), and fades in title.
    let reachedReady = false;
    for (let i = 0; i < 300; i++) {
      t.game.step();
      const boss = t.all("boss")[0];
      const atm = t.all("atmosphere")[0];
      if (boss && Number(boss.vars.size ?? 0) >= 1 && atm && Number(atm.vars.alpha ?? 0) > 0.5) {
        reachedReady = true;
        break;
      }
    }
    expect(reachedReady).toBe(true);

    // Open options menu with F1, toggle an option, and close with F1.
    t.tap(VK_F1);
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(1);
    const prevIkaruga = t.game.globals.ikaruga;
    t.tap(VK_ENTER);
    expect(t.game.globals.ikaruga).not.toBe(prevIkaruga);
    t.tap(VK_ENTER); // restore
    t.tap(VK_F1);
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(0);
  });

  test("scripted player starts stage 1, moves, shoots, scores, defeats enemy units, pauses, and loses", () => {
    const t = play(1);
    enterStage1(t);

    // Verify movement with arrow keys.
    const p = t.all("player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_LEFT);
    t.game.keyDown(VK_UP);
    t.steps(12);
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_UP);
    expect(p.x).toBeLessThan(x0);
    expect(p.y).toBeLessThan(y0);

    // Verify shooting with Z spawns pbullet.
    t.game.keyDown(VK_Z);
    t.steps(6);
    expect(t.all("pbullet").length).toBeGreaterThan(0);
    t.game.keyUp(VK_Z);

    // Aim under normal_enemy and shoot with Z until we score and defeat at least one enemy unit.
    let maxScore = 0;
    let maxLevel = 0;
    for (let s = 0; s < 1800; s++) {
      const pl = t.all("player")[0];
      const en = t.all("normal_enemy")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (pl && en) {
        if (pl.x < en.x - 3) t.game.keyDown(VK_RIGHT);
        else if (pl.x > en.x + 3) t.game.keyDown(VK_LEFT);
        const targetY = Math.min(190, Math.max(120, en.y + 80));
        if (pl.y < targetY - 6) t.game.keyDown(VK_DOWN);
        else if (pl.y > targetY + 6) t.game.keyDown(VK_UP);
      }
      t.game.keyDown(VK_Z);
      t.game.step();
      const sc = Number(t.game.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      const gp = t.all("gameplay")[0];
      const lvl = Number(gp?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      if (maxScore > 0 && maxLevel >= 1) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(maxScore).toBeGreaterThan(0);
    expect(maxLevel).toBeGreaterThanOrEqual(1);

    // Pause mid-play with P -> pauseroom -> resume with P -> room0.
    // Make sure player is alive before pressing P (player owns the P keypress handler).
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    t.tap(VK_P);
    expect(t.room()).toBe("pauseroom");
    t.steps(15);
    t.tap(VK_P);
    for (let i = 0; i < 200 && t.room() === "pauseroom"; i++) t.game.step();
    expect(t.room()).toBe("room0");
    t.steps(2);

    // Trigger losing (R expires the timer to 0, destroying the player and running the restart/highscore flow).
    expect(t.all("player").length).toBe(1);
    t.tap(VK_R);
    let sawPlayerDestroyed = false;
    let sawRestarted = false;
    for (let i = 0; i < 400; i++) {
      if (t.all("player").length === 0) sawPlayerDestroyed = true;
      t.game.step();
      if (t.all("player").length === 0) sawPlayerDestroyed = true;
      if (sawPlayerDestroyed && t.all("player").length > 0) {
        sawRestarted = true;
        break;
      }
    }
    expect(sawPlayerDestroyed).toBe(true);
    expect(sawRestarted).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("room sweep (seeded state): every playable room plays 600 steps without error", () => {
    // room6 is an unreachable dev room containing gameplay_light instead of gameplay (normal_enemy reads gameplay.level).
    for (let idx = 0; idx < pack.rooms.length; idx++) {
      const r = pack.rooms[idx];
      if (!r || r.name === "room6") continue;
      const t = play(1);
      // Reach room0 naturally first so globals (bwoff, overlay, music, sprite, names, etc.) are initialized.
      for (const ch of "A") t.tap(ch.charCodeAt(0), ch);
      t.tap(VK_ENTER);
      for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
      t.game.requestRoom(idx);
      t.game.step();
      const keys = [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X];
      for (let s = 0; s < 600 && !t.ended(); s++) {
        const k = keys[s % keys.length]!;
        if (s % 20 === 0) t.game.keyDown(k);
        if (s % 20 === 10) t.game.keyUp(k);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("full content by input (Absorb mode): clears past all 50 base units into the II loop (level 90+), hits the 35-beam cap, saves highscore2, resets, and exits cleanly", () => {
    const storage = new MemoryStorage();
    const t = play(1, storage);
    const roomsSeen = new Set<string>([t.room()]);
    expect(t.room()).toBe("room7");
    for (const ch of "CACTUS") t.tap(ch.charCodeAt(0), ch);
    t.tap(VK_ENTER);
    for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
    roomsSeen.add(t.room());
    expect(t.room()).toBe("room0");

    // Wait for title boss ready, open F1 options, switch to ABSORB mode (ikaruga=1), and close menu (saves settings).
    for (let i = 0; i < 300; i++) {
      t.game.step();
      const b = t.all("boss")[0];
      if (b && Number(b.vars.size ?? 0) >= 1) break;
    }
    t.tap(VK_F1);
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(1);
    t.tap(VK_ENTER); // select=0 -> MODE: ABSORB
    expect(t.game.globals.ikaruga).toBe(1);
    t.tap(VK_F1); // saves settings & closes menu
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(0);

    // Start play -> pauseroom (first-run instructions) -> room0 -> Strings intro -> stage 1.
    t.tap(VK_ENTER);
    roomsSeen.add(t.room());
    expect(t.room()).toBe("pauseroom");
    t.steps(20);
    t.tap(VK_ENTER);
    for (let i = 0; i < 200 && t.room() === "pauseroom"; i++) t.game.step();
    roomsSeen.add(t.room());
    expect(t.room()).toBe("room0");
    for (let i = 0; i < 120; i++) {
      t.game.step();
      const atm = t.all("atmosphere")[0];
      if (atm && Number(atm.vars.amount1 ?? 0) >= 1 && Number(atm.vars.amount2 ?? 0) >= 1 && atm.vars.timestart === 1) break;
    }
    t.tap(VK_ENTER);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    expect(t.all("normal_enemy").length).toBe(1);

    // Verify polarity toggle (X -> c_blue, wait 18-step cooldown, X -> c_red).
    const pl0 = t.all("player")[0]!;
    const color0 = pl0.vars.color;
    t.tap(VK_X);
    expect(pl0.vars.color).not.toBe(color0);
    t.steps(20);
    t.tap(VK_X);
    expect(pl0.vars.color).toBe(color0);

    let maxScore = 0;
    let maxLevel = 0;
    let maxBeams = 0;
    let maxSkip = 0;
    let kills = 0;
    let sawRocket = false;
    let sawGrowshot = false;
    let sawAbsorb = false;
    let sawTimeOverflow = false;
    let lastEnemyId = -1;

    for (let s = 0; s < 22000 && !t.ended(); s++) {
      roomsSeen.add(t.room());
      const pl = t.all("player")[0];
      const en = t.all("normal_enemy")[0];
      const gp = t.all("gameplay")[0];
      const atm = t.all("atmosphere")[0];
      const lvl = Number(gp?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      if (en) {
        const b = Number(en.vars.beams ?? 0);
        if (b > maxBeams) maxBeams = b;
        if (en.id !== lastEnemyId) {
          if (lastEnemyId !== -1 && pl) kills++;
          lastEnemyId = en.id;
        }
      }
      if (t.all("rocket").length > 0) sawRocket = true;
      if (t.all("pgrowshot").length > 0) sawGrowshot = true;
      const skip = Number(atm?.vars.enemyskip ?? 0);
      if (skip > maxSkip) maxSkip = skip;
      const timeNow = Number(atm?.vars.time ?? 0);
      if (timeNow >= 7200 && kills > 0) sawTimeOverflow = true;

      // Stop advancing before gameplay.level >= 99, where original atmosphere.gml:137 indexes global.my_name[level - 49] past the 50-name table.
      if (maxLevel >= 90 && maxBeams >= 35 && sawGrowshot && sawRocket && sawAbsorb) break;

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_C);
      t.game.keyUp(VK_X);

      if (pl && en) {
        const myColor = Number(pl.vars.color);
        const shotscale = Number(pl.vars.shotscale ?? 0);
        if (shotscale > 0) sawAbsorb = true;
        let [dx, dy, , curScore] = chooseStringsMove(t.game, pl, en, myColor, 125);
        // Flip polarity via X when the opposite color offers a substantially safer/higher-absorption path.
        if (Number(pl.vars.change ?? 0) === 0) {
          const altColor = myColor === 255 ? 16711680 : 255;
          const [adx, ady, , altScore] = chooseStringsMove(t.game, pl, en, altColor, 125);
          if (altScore > curScore + 1500) {
            t.game.keyDown(VK_X);
            dx = adx;
            dy = ady;
          }
        }
        if (dx > 0) t.game.keyDown(VK_RIGHT);
        else if (dx < 0) t.game.keyDown(VK_LEFT);
        if (dy > 0) t.game.keyDown(VK_DOWN);
        else if (dy < 0) t.game.keyDown(VK_UP);
        t.game.keyDown(VK_Z);
        if (shotscale >= 0.25 && Number(en.vars.energie ?? 0) > 0) t.game.keyDown(VK_C);
      } else {
        t.game.keyUp(VK_Z);
      }

      t.game.step();
      const sc = Number(t.game.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);
    t.game.keyUp(VK_C);
    t.game.keyUp(VK_X);

    expect(t.ended()).toBe(false);
    expect(roomsSeen.has("room7")).toBe(true);
    expect(roomsSeen.has("room0")).toBe(true);
    expect(roomsSeen.has("pauseroom")).toBe(true);
    expect(maxLevel).toBeGreaterThanOrEqual(90);
    expect(maxLevel).toBeLessThanOrEqual(98);
    expect(maxBeams).toBe(35);
    expect(maxSkip).toBeGreaterThan(0);
    expect(kills).toBeGreaterThanOrEqual(25);
    expect(maxScore).toBeGreaterThan(50000);
    expect(sawRocket).toBe(true);
    expect(sawGrowshot).toBe(true);
    expect(sawAbsorb).toBe(true);
    expect(sawTimeOverflow).toBe(true);

    // End the run via R (timer -> 0), wait for submit_score() to write "highscore" and auto-restart at level 0.
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    const scoreAtEnd = Number(t.game.globals.my_score ?? 0);
    t.tap(VK_R);
    let sawReset = false;
    for (let i = 0; i < 400; i++) {
      t.game.step();
      if (
        Number(t.game.globals.highscore2 ?? 0) >= scoreAtEnd &&
        t.all("player").length === 1 &&
        Number(t.game.globals.my_score ?? 0) === 0
      ) {
        sawReset = true;
        break;
      }
    }
    expect(sawReset).toBe(true);
    expect(Number(t.all("gameplay")[0]!.vars.level)).toBe(0);
    const savedHigh2 = Number(t.game.globals.highscore2);
    expect(savedHigh2).toBeGreaterThanOrEqual(scoreAtEnd);

    const hsKey = [...storage.keys()].find((k) => k.endsWith("highscore"));
    expect(hsKey).toBeDefined();
    const hsLines = storage.get(hsKey!)!.trim().split(/\r?\n/);
    expect(Number(hsLines[0])).toBe(0);
    expect(Number(hsLines[1])).toBe(savedHigh2);

    // Press Escape during play -> returns to title (boss recreated).
    t.tap(VK_ESCAPE);
    for (let i = 0; i < 300 && t.all("boss").length === 0; i++) t.game.step();
    expect(t.all("boss").length).toBe(1);

    // Press Escape on title -> pauseroom with global.quit=1 -> Enter triggers game_end().
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("pauseroom");
    expect(t.game.globals.quit).toBe(1);
    t.steps(10);
    t.tap(VK_ENTER);
    for (let i = 0; i < 30 && !t.ended(); i++) t.game.step();
    expect(t.ended()).toBe(true);

    // Fresh session with the same storage skips room7 via saved "profile" and restores saved settings + highscore2.
    const t2 = play(1, storage);
    expect(t2.room()).toBe("room0");
    expect(t2.game.globals.name).toBe("CACTUS");
    expect(t2.game.globals.ikaruga).toBe(1);
    expect(Number(t2.game.globals.highscore2)).toBe(savedHigh2);
    expect(t2.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });

  test("full content by input (Shield mode): clears past all 50 base units into the II loop (level 90+), hits the 35-beam cap, uses pgrowshot and X+Z shield, and persists highscore1", () => {
    const storage = new MemoryStorage();
    const t = play(1, storage);
    const roomsSeen = new Set<string>();
    enterStage1(t, roomsSeen);
    expect(t.game.globals.ikaruga).toBe(0);

    let maxLevel = 0;
    let maxBeams = 0;
    let maxSkip = 0;
    let maxScore = 0;
    let kills = 0;
    let sawRocket = false;
    let sawGrowshot = false;
    let sawShield = false;
    let lastEnemyId = -1;

    for (let s = 0; s < 35000 && !t.ended(); s++) {
      roomsSeen.add(t.room());
      const pl = t.all("player")[0];
      const en = t.all("normal_enemy")[0];
      const gp = t.all("gameplay")[0];
      const atm = t.all("atmosphere")[0];
      const lvl = Number(gp?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      if (en) {
        const b = Number(en.vars.beams ?? 0);
        if (b > maxBeams) maxBeams = b;
        if (en.id !== lastEnemyId) {
          if (lastEnemyId !== -1 && pl) kills++;
          lastEnemyId = en.id;
        }
      }
      if (t.all("rocket").length > 0) sawRocket = true;
      if (t.all("pgrowshot").length > 0) sawGrowshot = true;
      const skip = Number(atm?.vars.enemyskip ?? 0);
      if (skip > maxSkip) maxSkip = skip;

      // Stop advancing before gameplay.level >= 99, where original atmosphere.gml:137 indexes global.my_name[level - 49] past the 50-name table.
      if (maxLevel >= 90 && maxBeams >= 35 && sawGrowshot && sawShield && sawRocket) break;

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);

      if (pl && en) {
        const [dx, dy, bulletDanger] = chooseShieldMove(t.game, pl, 155);
        if (dx > 0) t.game.keyDown(VK_RIGHT);
        else if (dx < 0) t.game.keyDown(VK_LEFT);
        if (dy > 0) t.game.keyDown(VK_DOWN);
        else if (dy < 0) t.game.keyDown(VK_UP);

        const inv = Number(pl.vars.invincible ?? 0);
        const shotscale = Number(pl.vars.shotscale ?? 0);
        const reload = Number(pl.vars.reload ?? 0);
        const enHp = Number(en.vars.energie ?? 0);
        // pgrowshot grows at +0.05/step before locking direction onto normal_enemy (pgrowshot.gml:17),
        // so releasing once en.y >= 45 lands the lock right as normal_enemy settles at y ~= 65-70.
        const enReady = enHp > 0 && en.y >= 45;
        const neededScale = Math.min(0.4975, Math.max(0.11, enHp / 750 + 0.01));

        if ((bulletDanger && inv === 0) || (!sawShield && inv === 0 && s > 350 && shotscale < 0.05)) {
          // Activate X+Z shield (repels bullets and charges shotscale 5x faster).
          t.game.keyDown(VK_X);
          t.game.keyDown(VK_Z);
          sawShield = true;
        } else if (inv === 0 && reload === 0 && enReady && shotscale >= neededScale) {
          // Release X to launch a full-power homing pgrowshot straight into normal_enemy.
          t.game.keyUp(VK_Z);
          t.game.keyUp(VK_X);
        } else {
          // Hold X alone to passively charge shotscale at +0.0025/step without spawning extra shield rockets.
          t.game.keyUp(VK_Z);
          t.game.keyDown(VK_X);
        }
      } else {
        t.game.keyUp(VK_X);
        t.game.keyUp(VK_Z);
      }

      t.game.step();
      const sc = Number(t.game.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_X);
    t.game.keyUp(VK_Z);

    expect(t.ended()).toBe(false);
    expect(roomsSeen.has("room7")).toBe(true);
    expect(roomsSeen.has("room0")).toBe(true);
    expect(roomsSeen.has("pauseroom")).toBe(true);
    expect(maxLevel).toBeGreaterThanOrEqual(90);
    expect(maxLevel).toBeLessThanOrEqual(98);
    expect(maxBeams).toBe(35);
    expect(maxSkip).toBeGreaterThan(0);
    expect(kills).toBeGreaterThanOrEqual(25);
    expect(maxScore).toBeGreaterThan(50000);
    expect(sawRocket).toBe(true);
    expect(sawGrowshot).toBe(true);
    expect(sawShield).toBe(true);

    // End run via R and verify highscore1 is written to storage and resets cleanly to level 0.
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    const scoreAtEnd = Number(t.game.globals.my_score ?? 0);
    t.tap(VK_R);
    let sawReset = false;
    for (let i = 0; i < 400; i++) {
      t.game.step();
      if (
        Number(t.game.globals.highscore1 ?? 0) >= scoreAtEnd &&
        t.all("player").length === 1 &&
        Number(t.game.globals.my_score ?? 0) === 0
      ) {
        sawReset = true;
        break;
      }
    }
    expect(sawReset).toBe(true);
    expect(Number(t.all("gameplay")[0]!.vars.level)).toBe(0);
    const savedHigh1 = Number(t.game.globals.highscore1);
    expect(savedHigh1).toBeGreaterThanOrEqual(scoreAtEnd);
    const hsKey = [...storage.keys()].find((k) => k.endsWith("highscore"));
    expect(hsKey).toBeDefined();
    const hsLines = storage.get(hsKey!)!.trim().split(/\r?\n/);
    expect(Number(hsLines[0])).toBe(savedHigh1);
    expect(Number(hsLines[1])).toBe(0);

    // Fresh session with the same storage skips room7 via saved "profile" and restores highscore1.
    const t2 = play(1, storage);
    expect(t2.room()).toBe("room0");
    expect(t2.game.globals.ikaruga).toBe(0);
    expect(Number(t2.game.globals.highscore1)).toBe(savedHigh1);
    expect(t2.game.ignoredErrorCount).toBe(0);
  }, { timeout: 45_000 });
});
