import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
const VK_V = 86;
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
  const held = new Set<number>();
  const setKeys = (desired: number[]) => {
    const want = new Set(desired);
    for (const vk of [...held]) {
      if (!want.has(vk)) {
        game.keyUp(vk);
        held.delete(vk);
      }
    }
    for (const vk of want) {
      if (!held.has(vk)) {
        game.keyDown(vk);
        held.add(vk);
      }
    }
  };
  const clearKeys = () => {
    held.clear();
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X, VK_C, VK_V, VK_ENTER, VK_ESCAPE]) game.keyUp(vk);
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, storage, names, all, room, tap, steps, setKeys, clearKeys, exec, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

function isChildOf(objIdx: number, parentName: string): boolean {
  let cur = objIdx;
  while (cur >= 0) {
    if (pack.objects[cur]?.name === parentName) return true;
    cur = pack.objects[cur]?.parent ?? -100;
  }
  return false;
}

function advanceIntoPlay(t: Harness, opts: { ship?: 0 | 1; country?: 0 | 1 | 2 } = {}) {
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

interface Hazard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface BeamHazard {
  x: number;
  y: number;
  ca: number;
  sa: number;
  alpha: number;
  halfW: number;
  hot: boolean;
}

function collectHazards(t: Harness, px: number, py: number, maxRange = 320) {
  const hazards: Hazard[] = [];
  const beams: BeamHazard[] = [];
  const r2 = maxRange * maxRange;
  for (const inst of t.game.room.all) {
    const oname = pack.objects[inst.object]!.name;
    if (oname === "beam" && (inst.image_alpha > 0.08 || Number(inst.vars.sound) === 1)) {
      const rad = (inst.image_angle * Math.PI) / 180;
      const sp = pack.sprites[inst.sprite_index];
      const halfH = sp ? (sp.height / 2) * Math.max(inst.image_yscale, 0.5) : 32;
      beams.push({
        x: inst.x,
        y: inst.y,
        ca: Math.cos(rad),
        sa: -Math.sin(rad),
        alpha: inst.image_alpha,
        halfW: Math.max(32, halfH + 14),
        hot: inst.image_alpha > 0.72 || Number(inst.vars.sound) === 1,
      });
      continue;
    }
    if (oname === "squid" && Number(inst.vars.imdead ?? 0) === 0) {
      const vx = inst.x - inst.xprevious;
      const vy = inst.y - inst.yprevious;
      hazards.push({ x: inst.x, y: inst.y - 30, vx, vy, r: 95 });
      hazards.push({ x: inst.x, y: inst.y - 120, vx, vy, r: 95 });
      hazards.push({ x: inst.x, y: inst.y - 210, vx, vy, r: 105 });
      continue;
    }
    const dx = inst.x - px;
    const dy = inst.y - py;
    if (dx * dx + dy * dy > r2) continue;
    if (isChildOf(inst.object, "enemy_projectile")) {
      // big_new_bullet is 8x8 (radius 4 + player2 mask radius 3 = 7); keeping r tight lets us weave dense curtains.
      const r = oname === "big_new_bullet" ? 10 : oname === "cross_shot" ? 21 : 18;
      hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r });
    } else if (isChildOf(inst.object, "piece")) {
      const r = oname === "block" ? 50 : 31;
      hazards.push({ x: inst.x, y: inst.y, vx: inst.x - inst.xprevious, vy: inst.y - inst.yprevious, r });
    } else if (oname === "rocket") {
      hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r: 26 });
    } else if (oname === "tentacle" || oname === "armed_tentacle") {
      const rad = (inst.image_angle * Math.PI) / 180;
      const ca = Math.cos(rad);
      const sa = -Math.sin(rad);
      const vx = inst.x - inst.xprevious;
      const vy = inst.y - inst.yprevious;
      hazards.push({ x: inst.x + ca * 14, y: inst.y + sa * 14, vx, vy, r: 28 });
      hazards.push({ x: inst.x + ca * 42, y: inst.y + sa * 42, vx, vy, r: 28 });
    } else if (isChildOf(inst.object, "new_enemy")) {
      hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r: 34 });
    }
  }
  return { hazards, beams };
}

/**
 * Evaluates a constant-velocity trajectory starting at (x0, y0) with step velocity (vx, vy) over t = 1..steps.
 * Returns a huge penalty for any predicted overlap, plus soft clearance and wall penalties.
 */
function evalTrajectory(
  x0: number,
  y0: number,
  vx: number,
  vy: number,
  steps: number,
  hazards: Hazard[],
  beams: BeamHazard[],
): number {
  let cost = 0;
  for (let s = 1; s <= steps; s++) {
    const px = Math.max(6, Math.min(634, x0 + vx * s));
    const py = Math.max(6, Math.min(474, y0 + vy * s));
    const w = 1 / (1 + (s - 1) * 0.12);
    if (px < 44) cost += (44 - px) * (44 - px) * 1.5 * w;
    if (px > 596) cost += (px - 596) * (px - 596) * 1.5 * w;
    if (py < 52) cost += (52 - py) * (52 - py) * 1.5 * w;
    if (py > 448) cost += (py - 448) * (py - 448) * 1.5 * w;

    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i]!;
      const hx = h.x + h.vx * s;
      const hy = h.y + h.vy * s;
      const dx = hx - px;
      const dy = hy - py;
      const d2 = dx * dx + dy * dy;
      const r = h.r;
      if (d2 < r * r) {
        cost += (60_000 + (r * r - d2) * 50) * w;
      } else if (d2 < (r + 16) * (r + 16)) {
        const d = Math.sqrt(d2);
        cost += (r + 16 - d) * (r + 16 - d) * 3.5 * w;
      }
    }

    for (let b = 0; b < beams.length; b++) {
      const bm = beams[b]!;
      const dx = px - bm.x;
      const dy = py - bm.y;
      const along = dx * bm.ca + dy * bm.sa;
      if (along >= -16 && along <= 1300) {
        const perp = Math.abs(-dx * bm.sa + dy * bm.ca);
        const safe = bm.hot ? bm.halfW : Math.max(26, bm.halfW * 0.85);
        if (perp < safe) {
          cost += (bm.hot ? 50_000 : 1800 * bm.alpha) * w + (safe - perp) * 50 * w;
        }
      }
    }
  }
  return cost;
}

/** Picks the best (dx, dy) in {-3, 0, +3}^2 by checking 2-stage escape trajectories over the next 24 steps. */
function chooseSafeMove(
  px: number,
  py: number,
  targetX: number,
  targetY: number,
  hazards: Hazard[],
  beams: BeamHazard[],
  bossCenter: [number, number] | null,
  goalWeight = 0.55,
): { dx: number; dy: number; danger: number } {
  const dirs: [number, number][] = [
    [0, 0], [-3, 0], [3, 0], [0, -3], [0, 3],
    [-3, -3], [3, -3], [-3, 3], [3, 3],
  ];
  let bestDx = 0;
  let bestDy = 0;
  let bestTotal = Infinity;
  let bestDanger = Infinity;

  for (const [dx1, dy1] of dirs) {
    // Take 2 steps in (dx1, dy1), then pick the safest continuation over the next 22 steps (sampled every 2 steps).
    const step1Cost = evalTrajectory(px, py, dx1, dy1, 2, hazards, beams);
    const mx = Math.max(6, Math.min(634, px + dx1 * 2));
    const my = Math.max(6, Math.min(474, py + dy1 * 2));
    let bestCont = Infinity;
    for (const [dx2, dy2] of dirs) {
      let c = 0;
      for (let s = 2; s <= 22; s += 2) {
        const ts = s + 2;
        const cx = Math.max(6, Math.min(634, mx + dx2 * s));
        const cy = Math.max(6, Math.min(474, my + dy2 * s));
        const w = 1 / (1 + ts * 0.1);
        if (cx < 40) c += (40 - cx) * (40 - cx) * 1.2 * w;
        if (cx > 600) c += (cx - 600) * (cx - 600) * 1.2 * w;
        if (cy < 48) c += (48 - cy) * (48 - cy) * 1.2 * w;
        if (cy > 450) c += (cy - 450) * (cy - 450) * 1.2 * w;
        for (let i = 0; i < hazards.length; i++) {
          const h = hazards[i]!;
          const dx = h.x + h.vx * ts - cx;
          const dy = h.y + h.vy * ts - cy;
          const d2 = dx * dx + dy * dy;
          const r = h.r;
          if (d2 < r * r) c += (50_000 + (r * r - d2) * 30) * w;
          else if (d2 < (r + 12) * (r + 12)) c += (r + 12 - Math.sqrt(d2)) * 10 * w;
        }
        for (let b = 0; b < beams.length; b++) {
          const bm = beams[b]!;
          const dx = cx - bm.x;
          const dy = cy - bm.y;
          const along = dx * bm.ca + dy * bm.sa;
          if (along >= -16 && along <= 1300) {
            const perp = Math.abs(-dx * bm.sa + dy * bm.ca);
            const safe = bm.hot ? bm.halfW : Math.max(24, bm.halfW * 0.8);
            if (perp < safe) c += (bm.hot ? 40_000 : 1200 * bm.alpha) * w;
          }
        }
        if (c >= bestCont) break;
      }
      if (c < bestCont) bestCont = c;
    }

    const danger = step1Cost + bestCont * 0.55;
    const nx = Math.max(6, Math.min(634, px + dx1));
    const ny = Math.max(6, Math.min(474, py + dy1));
    let goal = (Math.abs(nx - targetX) + Math.abs(ny - targetY) * 0.7) * goalWeight;
    // Softly repel from boss core if getting squeezed near a wall.
    if (bossCenter) {
      const bd = Math.hypot(nx - bossCenter[0], ny - bossCenter[1]);
      if (bd < 170) goal += (170 - bd) * 2.5;
    }
    const total = danger + goal;
    if (total < bestTotal) {
      bestTotal = total;
      bestDanger = danger;
      bestDx = dx1;
      bestDy = dy1;
    }
  }
  return { dx: bestDx, dy: bestDy, danger: bestDanger };
}

/** One gameplay step for player2: 2-stage escape-trajectory dodge + beam X-shield + aimed firing. */
function stepPlayer2(t: Harness, pl: Instance) {
  const { hazards, beams } = collectHazards(t, pl.x, pl.y);
  const elec = Number(pl.vars.elec ?? 0);
  const startInvuln = Number(pl.vars.start ?? 0);

  let targetX = 320;
  let targetY = 415;
  let bossCenter: [number, number] | null = null;
  const squid = t.all("squid")[0];
  let aimTopY = 0;
  if (squid && Number(squid.vars.imdead ?? 0) === 0) {
    bossCenter = [squid.x, squid.y];
    const stage = Number(squid.vars.stage ?? 0);
    if (stage === 1) {
      const armed = t.all("armed_tentacle").filter((l) => l.y > 0 && l.y < 430);
      const legs = armed.length > 0 ? armed : t.all("tentacle").filter((l) => l.y > 0 && l.y < 430);
      const leg = legs.sort((a, b) => Math.abs(a.x - pl.x) - Math.abs(b.x - pl.x))[0];
      if (leg) {
        targetX = Math.max(32, Math.min(608, leg.x));
        targetY = Math.max(360, Math.min(452, leg.y + 130));
        aimTopY = leg.y;
      }
    } else {
      targetX = Math.max(32, Math.min(608, squid.x));
      targetY = Math.max(360, Math.min(452, squid.y + 185));
      aimTopY = squid.y;
    }

    // Hold C to fire 90-damage charge volleys straight up when aligned and safe for the remaining charge ticks.
    const charge = Number(pl.vars.charge ?? 0);
    const needTicks = Math.max(2, 47 - charge);
    const aligned = Math.abs(pl.x - targetX) < (stage === 1 ? 20 : 48) && pl.y > aimTopY + 35;
    if (aligned && elec >= 400 && (Number(squid.vars.wait ?? 0) > needTicks || evalTrajectory(pl.x, pl.y, 0, 0, Math.min(needTicks, 24), hazards, beams) < 200)) {
      const stayDanger = evalTrajectory(pl.x, pl.y, 0, 0, Math.min(needTicks, 26), hazards, beams);
      if (stayDanger < 100) {
        t.setKeys([VK_C]);
        t.game.step();
        return;
      }
    }
  } else {
    const boss = t.game.room.all.find((i) => isChildOf(i.object, "enemy"));
    if (boss) bossCenter = [boss.x, boss.y];
    const blocks = [...t.all("block"), ...t.all("sblock")].filter((b) => b.y > -20 && b.y < 450 && b.x > 16 && b.x < 624);
    const chinaEnemies = t.game.room.all.filter(
      (i) => isChildOf(i.object, "new_enemy") && i.y > -20 && i.y < 440 && i.x > 16 && i.x < 624,
    );
    const targets = blocks.length > 0 ? blocks : chinaEnemies;
    if (targets.length > 0) {
      const best = targets.sort((a, b) => Math.abs(a.x - pl.x) - Math.abs(b.x - pl.x) - (a.y - b.y) * 0.25)[0]!;
      targetX = Math.max(48, Math.min(592, best.x));
      targetY = Math.max(330, Math.min(435, best.y + 170));
    }
  }

  // Engage X shield early for charging/active/fading beams (sound=1 stays lethal until beam is destroyed),
  // or during squares_big's rotating pinwheel volley once no cross_shot is already on top of us.
  const onChargingBeam = beams.some((bm) => {
    if (!bm.hot && bm.alpha < 0.45) return false;
    const dx = pl.x - bm.x;
    const dy = pl.y - bm.y;
    const along = dx * bm.ca + dy * bm.sa;
    return along >= -10 && along <= 1300 && Math.abs(-dx * bm.sa + dy * bm.ca) < bm.halfW + 6;
  });
  const shieldUpAndBusy =
    pl.image_index >= 8 &&
    evalTrajectory(pl.x, pl.y, 0, 0, 6, hazards, beams) >= 15_000;
  const sqBig = t.all("squares_big")[0];
  const sqPinwheel =
    sqBig !== undefined &&
    (Number(sqBig.vars.shoot ?? 0) === 1 || t.all("cross_shot").some((cs) => Math.hypot(cs.x - pl.x, cs.y - pl.y) < 120)) &&
    (pl.image_index >= 8 || evalTrajectory(pl.x, pl.y, 0, 0, 10, hazards, beams) < 20_000);
  if (startInvuln === 0 && elec >= 15 && (onChargingBeam || shieldUpAndBusy || (sqPinwheel && elec >= 60))) {
    t.setKeys([VK_X]);
    t.game.step();
    return;
  }

  const move = chooseSafeMove(pl.x, pl.y, targetX, targetY, hazards, beams, bossCenter, 0.5);
  const keys: number[] = [];
  if (move.dx < 0) keys.push(VK_LEFT);
  else if (move.dx > 0) keys.push(VK_RIGHT);
  if (move.dy < 0) keys.push(VK_UP);
  else if (move.dy > 0) keys.push(VK_DOWN);

  const bombReload = Number(pl.vars.bomb_reload ?? 0);
  if (elec >= 960 && bombReload === 0 && Math.abs(pl.x - targetX) < 140) {
    keys.push(VK_V);
  } else {
    keys.push(VK_Z);
  }
  t.setKeys(keys);
  t.game.step();
}

/** One gameplay step for player1: safe-landing invincible dash slicing + X magnet debris sling + dodge. */
function stepPlayer1(t: Harness, pl: Instance, st: { magnetTicks: number; sawSlung: boolean; dashStopIn: number }) {
  const reload = Number(pl.vars.reload ?? 0);
  const speed = pl.speed;
  const hasGun = Number(pl.vars.gun ?? 0) > 0;
  const pieces = [...t.all("block"), ...t.all("sblock")].filter((b) => b.y > 0 && b.y < 460 && b.x > 16 && b.x < 624);
  const { hazards, beams } = collectHazards(t, pl.x, pl.y);

  // If currently dashing (invincible!), keep Z held continuously until our planned stop frame (and stop at the safest spot before alarm[0] expires).
  if (speed > 0) {
    const hereDanger = evalTrajectory(pl.x, pl.y, 0, 0, 8, hazards, beams);
    const alarm0 = pl.alarm[0] ?? 0;
    if (st.dashStopIn > 0) st.dashStopIn--;
    if (((st.dashStopIn === 0 || alarm0 <= 4) && hereDanger < 250) || (alarm0 <= 2 && hereDanger < 4000)) {
      t.setKeys([]); // release Z cleanly to stop at this safe spot
      t.game.step();
      return;
    }
    t.setKeys([VK_Z]);
    t.game.step();
    return;
  }

  // Exercise X magnet + release debris slinging once when plenty of shot debris exists and no immediate danger.
  const hereDanger = evalTrajectory(pl.x, pl.y, 0, 0, 10, hazards, beams);
  const nearbyShots = t.all("shot").filter((s) => Number(s.vars.dangerous ?? 0) === 0 && Math.hypot(s.x - pl.x, s.y - pl.y) < 160);
  if (!st.sawSlung && !hasGun && hereDanger < 300 && nearbyShots.length >= 4 && pieces.length > 0) {
    if (st.magnetTicks < 16) {
      t.setKeys([VK_X]); // hold X continuously without releasing!
      st.magnetTicks++;
      t.game.step();
      return;
    } else {
      t.setKeys([]); // release X once to fire all attracted debris upward!
      st.sawSlung = true;
      st.magnetTicks = 0;
      t.game.step();
      return;
    }
  }
  st.magnetTicks = 0;

  // Plan a safe invincible dash across the 8 cardinal/diagonal directions that slices >= 1 piece and lands safely!
  if (reload === 0 && !hasGun && pieces.length > 0) {
    const dirs: [number, number][] = [
      [0, -1], [0, 1], [-1, 0], [1, 0],
      [-1, -1], [1, -1], [-1, 1], [1, 1],
    ];
    let bestDir: [number, number] | null = null;
    let bestHits = 0;
    let bestStop = 0;
    for (const [dx, dy] of dirs) {
      const vx = dx * 10;
      const vy = dy * 10;
      const sliced = new Set<Instance>();
      for (let step = 1; step <= 13; step++) {
        const px = pl.x + vx * step;
        const py = pl.y + vy * step;
        if (px < 48 || px > 592 || py < 56 || py > 420) break;
        for (const pc of pieces) {
          if (!sliced.has(pc) && Math.hypot(pc.x - px, pc.y - py) < 22) sliced.add(pc);
        }
        if (sliced.size > 0 && step >= 3) {
          let safe = true;
          for (let look = 0; look <= 10 && safe; look++) {
            const ts = step + look;
            for (const pc of pieces) {
              if (sliced.has(pc)) continue;
              const d = Math.hypot(pc.x + (pc.x - pc.xprevious) * ts - px, pc.y + (pc.y - pc.yprevious) * ts - py);
              const pr = pack.objects[pc.object]!.name === "block" ? 56 : 40;
              if (d < pr) {
                safe = false;
                break;
              }
            }
            if (safe) {
              for (let i = 0; i < hazards.length; i++) {
                const h = hazards[i]!;
                if (h.r >= 27) continue; // pieces checked above excluding sliced ones
                const d = Math.hypot(h.x + h.vx * ts - px, h.y + h.vy * ts - py);
                if (d < h.r + 18) {
                  safe = false;
                  break;
                }
              }
            }
            if (safe) {
              for (const bm of beams) {
                if (bm.alpha < 0.45) continue;
                const bdx = px - bm.x;
                const bdy = py - bm.y;
                const along = bdx * bm.ca + bdy * bm.sa;
                if (along >= -16 && along <= 1300 && Math.abs(-bdx * bm.sa + bdy * bm.ca) < 34) {
                  safe = false;
                  break;
                }
              }
            }
          }
          if (safe && sliced.size > bestHits) {
            bestHits = sliced.size;
            bestDir = [dx, dy];
            bestStop = step;
          }
        }
      }
    }
    if (bestDir) {
      const keys: number[] = [VK_Z];
      if (bestDir[0] < 0) keys.push(VK_LEFT);
      else if (bestDir[0] > 0) keys.push(VK_RIGHT);
      if (bestDir[1] < 0) keys.push(VK_UP);
      else if (bestDir[1] > 0) keys.push(VK_DOWN);
      t.setKeys(keys);
      st.dashStopIn = bestStop;
      t.game.step();
      return;
    }
  }

  let goalX = 320;
  let goalY = 340;
  if (pieces.length > 0) {
    const nearest = pieces.sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y))[0]!;
    goalX = Math.max(80, Math.min(560, nearest.x));
    goalY = nearest.y < 300 ? Math.min(390, nearest.y + 85) : Math.max(90, nearest.y - 85);
  }

  const move = chooseSafeMove(pl.x, pl.y, goalX, goalY, hazards, beams, null, 0.3);
  // Emergency invincible dash toward the safest landing spot if boxed in.
  if (reload === 0 && !hasGun && move.danger > 8_000) {
    const dirs: [number, number][] = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    let safeDir: [number, number] | null = null;
    let lowest = Infinity;
    let safeStop = 8;
    for (const [dx, dy] of dirs) {
      for (const step of [5, 8, 11, 13]) {
        const px = pl.x + dx * 10 * step;
        const py = pl.y + dy * 10 * step;
        if (px < 48 || px > 592 || py < 56 || py > 420) continue;
        // Shift hazards forward by `step` frames to evaluate landing safety.
        const shifted = hazards.map((h) => ({ x: h.x + h.vx * step, y: h.y + h.vy * step, vx: h.vx, vy: h.vy, r: h.r }));
        const ld = evalTrajectory(px, py, 0, 0, 10, shifted, beams);
        if (ld < lowest) {
          lowest = ld;
          safeDir = [dx, dy];
          safeStop = step;
        }
      }
    }
    if (safeDir) {
      const keys: number[] = [VK_Z];
      if (safeDir[0] < 0) keys.push(VK_LEFT);
      else if (safeDir[0] > 0) keys.push(VK_RIGHT);
      if (safeDir[1] < 0) keys.push(VK_UP);
      else if (safeDir[1] > 0) keys.push(VK_DOWN);
      t.setKeys(keys);
      st.dashStopIn = safeStop;
      t.game.step();
      return;
    }
  }

  const keys: number[] = [];
  if (move.dx < 0) keys.push(VK_LEFT);
  else if (move.dx > 0) keys.push(VK_RIGHT);
  if (move.dy < 0) keys.push(VK_UP);
  else if (move.dy > 0) keys.push(VK_DOWN);
  if (hasGun) keys.push(VK_Z);
  t.setKeys(keys);
  t.game.step();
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

  test("scripted player2 navigates into Thailand, shoots enemies, and loses a life", () => {
    const t = play(1);
    advanceIntoPlay(t, { ship: 1, country: 0 });
    expect(t.all("player2").length).toBe(1);

    const p = t.all("player2")[0]!;
    const x0 = p.x;
    t.game.keyDown(VK_LEFT);
    t.steps(15);
    t.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);

    t.game.keyDown(VK_Z);
    t.steps(10);
    expect(t.all("p2_bullet").length).toBeGreaterThan(0);
    t.game.keyUp(VK_Z);

    let sawEnemy = false;
    let sawDeath = false;
    let maxScore = 0;
    for (let s = 0; s < 3500; s++) {
      if (t.all("cross").length > 0 || t.all("heart").length > 0) sawEnemy = true;
      if (t.all("player2").length === 0) sawDeath = true;
      if (Number(t.game.globals.game_score ?? 0) > maxScore) maxScore = Number(t.game.globals.game_score ?? 0);
      const pl = t.all("player2")[0];
      t.clearKeys();
      if (pl) {
        if (maxScore === 0) {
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
    t.clearKeys();
    expect(sawEnemy).toBe(true);
    expect(maxScore).toBeGreaterThan(0);
    expect(sawDeath).toBe(true);
  });

  test("natural playthrough by input with player2 clears Thailand, Korea, and China to end_credits", () => {
    const t = play(1);
    advanceIntoPlay(t, { ship: 1, country: 0 });

    const seenBosses = new Set<string>();
    const seenSquidStages = new Set<number>();
    let sawResults = 0;
    let sawClearChina = false;
    let mapWait = 0;

    const trackedBosses = [
      "cross", "heart", "small_cross", "ring", "squares_big", "satellite", "squares",
      "metal_ship1", "metal_ship2", "metal_ship3", "metal_ship4", "metal_ship5", "metal_ship6",
      "squid",
    ];

    for (let s = 0; s < 55_000 && t.all("end_credits").length === 0 && !t.ended(); s++) {
      for (const b of trackedBosses) {
        if (t.all(b).length > 0) seenBosses.add(b);
      }
      const sq = t.all("squid")[0];
      if (sq) seenSquidStages.add(Number(sq.vars.stage ?? 0));
      if (t.all("clear_china").length > 0) sawClearChina = true;
      if (t.all("results").length > 0 && Number(t.all("results")[0]!.vars.on ?? 0) === 1 && Number(t.all("results")[0]!.vars.fade ?? 0) === 499) {
        sawResults++;
      }

      // On map screen: wait for slide-in (my_dir2 == 0) then press Enter to start the next unfinished country.
      const m = t.all("map")[0];
      if (m) {
        t.clearKeys();
        if (Number(m.vars.my_dir2 ?? 90) <= 0 && Number(m.vars.selected ?? 0) === 0 && mapWait++ > 5) {
          t.tap(VK_ENTER);
          mapWait = 0;
        } else {
          t.game.step();
        }
        continue;
      }
      mapWait = 0;

      // Wait out new_area / results / clear_china / death respawn delays cleanly.
      const pl = t.all("player2")[0];
      if (!pl || t.all("results").length > 0 || t.all("clear_china").length > 0 || t.all("new_area").length > 0) {
        t.clearKeys();
        // If game over (credits) appeared, stop early so the assertion fails loudly.
        if (t.all("credits").length > 0) break;
        t.game.step();
        continue;
      }

      stepPlayer2(t, pl);
    }

    t.clearKeys();
    expect(t.all("end_credits").length).toBe(1);
    expect(Number(t.game.globals.finished_thailand)).toBe(1);
    expect(Number(t.game.globals.finished_korea)).toBe(1);
    expect(Number(t.game.globals.finished_china)).toBe(1);
    expect(sawResults).toBe(2);
    expect(sawClearChina).toBe(true);
    expect(seenBosses).toEqual(new Set(trackedBosses));
    expect(seenSquidStages).toEqual(new Set([0, 1, 2]));
    expect(Number(t.game.globals.game_score)).toBeGreaterThan(0);
    expect(t.game.files.fileExists("clean_asia.dat")).toBe(true);

    // Let end_credits roll through both credit panels (on=0 -> on=1), then Escape resets via restart_game.
    t.steps(450);
    expect(Number(t.all("end_credits")[0]?.vars.on)).toBe(1);
    t.tap(VK_ESCAPE);
    expect(t.all("restart_game").length).toBe(1);
    t.steps(150);
    expect(t.ended()).toBe(false);
  }, 60000);

  test("natural playthrough by input with player1 dashes, slings debris, clears Korea, and switches ship on map", () => {
    const t = play(2);
    advanceIntoPlay(t, { ship: 0, country: 1 });
    expect(t.all("player1").length).toBe(1);

    const seenKorea = new Set<string>();
    const koreaBosses = ["metal_ship1", "metal_ship2", "metal_ship3", "metal_ship4", "metal_ship5", "metal_ship6"];
    const p1State = { magnetTicks: 0, sawSlung: false, dashStopIn: 0 };
    let sawResults = false;
    let sawDangerousShot = false;

    for (let s = 0; s < 25_000 && t.all("map").length === 0 && !t.ended(); s++) {
      for (const b of koreaBosses) {
        if (t.all(b).length > 0) seenKorea.add(b);
      }
      if (t.all("results").length > 0) sawResults = true;
      if (t.all("shot").some((sh) => Number(sh.vars.dangerous ?? 0) === 1)) sawDangerousShot = true;

      const pl = t.all("player1")[0];
      if (!pl || t.all("results").length > 0) {
        t.clearKeys();
        if (t.all("credits").length > 0) break;
        t.game.step();
        continue;
      }

      stepPlayer1(t, pl, p1State);
    }

    t.clearKeys();
    expect(sawResults).toBe(true);
    expect(Number(t.game.globals.finished_korea)).toBe(1);
    expect(seenKorea).toEqual(new Set(koreaBosses));
    expect(p1State.sawSlung).toBe(true);
    expect(sawDangerousShot).toBe(true);
    expect(t.all("map").length).toBe(1);

    // Press Escape on map to return to player_select and verify switching ships works mid-campaign.
    t.steps(95);
    t.tap(VK_ESCAPE);
    for (let i = 0; i < 120 && t.all("player_select").length === 0; i++) t.game.step();
    expect(t.all("player_select").length).toBe(1);
    t.steps(35);
    t.tap(VK_RIGHT);
    t.steps(40);
    t.tap(VK_ENTER);
    for (let i = 0; i < 120 && t.all("map").length === 0; i++) t.game.step();
    expect(t.all("map").length).toBe(1);
    expect(pack.objects[Number(t.game.globals.my_player)]?.name).toBe("player2");
  }, 60000);

  test("room sweep (seeded): every room plays 600 steps without error", () => {
    // Reached by play: room7, game.
    // Reached only by sweep: test_2, small_editor, test_1, big_editor (unused dev/editor rooms).
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room7") {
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
});
