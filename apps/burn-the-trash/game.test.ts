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
  return { game, gfx, names, all, room, tap, steps, ended: () => ended };
}

function chooseBurnMove(
  t: ReturnType<typeof play>,
  p: Instance,
  gp: Instance,
  heldZ: boolean,
  heldX: boolean,
): { dx: number; dy: number; fireZ: boolean; fireX: boolean } {
  const bullets: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  let godhead: Instance | null = null;
  const arms: Instance[] = [];
  const bgunsVisible: Instance[] = [];
  const bgunsHidden: Instance[] = [];
  const bpieces: Instance[] = [];
  const enemiesReady: Instance[] = [];
  const enemiesIncoming: Instance[] = [];

  for (const inst of t.game.room.all) {
    const name = pack.objects[inst.object]!.name;
    if (name === "enemybullet") {
      const dx = inst.x - p.x;
      const dy = inst.y - p.y;
      if (dx * dx + dy * dy < 230 * 230) {
        const scale = Math.max(inst.image_xscale, inst.image_yscale, 1);
        bullets.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r: 4 + scale * 4.5 });
      }
    } else if (name === "godhead") {
      godhead = inst;
    } else if (name === "arm") {
      arms.push(inst);
    } else if (name === "bgun") {
      if (inst.y > -20) bgunsVisible.push(inst);
      else bgunsHidden.push(inst);
    } else if (name === "bpiece") {
      if (inst.y > -40) bpieces.push(inst);
    } else if (name === "enemy1") {
      if (Number(inst.vars.start) >= 1) enemiesReady.push(inst);
      else enemiesIncoming.push(inst);
    }
  }

  let aimX = 320;
  let aimY = 395;
  let wantDouble = false;

  const clampAimX = (x: number) => Math.max(16, Math.min(624, x));

  if (godhead) {
    // Z+X shoots at +-15 deg; offsetting x by ~68px at y=456 sends one wide flame beam straight into
    // godhead and its root arms at (320, 180) while the other sweeps outer arms. Once few arms remain,
    // straight Z directly under godhead finishes it without extra time drain.
    if (arms.length > 36 && Number(gp.vars.time ?? 0) > 600) {
      aimX = godhead.x + (p.x >= godhead.x ? 68 : -68);
      aimY = 456;
      wantDouble = true;
    } else {
      aimX = godhead.x;
      aimY = 435;
      wantDouble = false;
    }
  } else if (bgunsVisible.length > 0) {
    // Prefer a nearby dense cluster of open bgun petals without ping-ponging between mirror pairs.
    let bestBgun = bgunsVisible[0]!;
    let bestScoreB = -Infinity;
    for (const g of bgunsVisible) {
      let near = 0;
      for (const o of bgunsVisible) {
        if (Math.abs(o.x - g.x) < 70) near++;
      }
      const sc = near * 10 - Math.abs(g.x - p.x);
      if (sc > bestScoreB) {
        bestScoreB = sc;
        bestBgun = g;
      }
    }
    aimX = clampAimX(bestBgun.x);
    aimY = 448;
    wantDouble = true;
  } else if (bgunsHidden.length > 0) {
    bgunsHidden.sort((a, b) => Number(a.vars.reload ?? 999) - Number(b.vars.reload ?? 999));
    const target = bgunsHidden[0]!;
    aimX = clampAimX(target.x);
    aimY = 448;
  } else if (bpieces.length > 0) {
    bpieces.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const target = bpieces[0]!;
    aimX = clampAimX(target.x);
    aimY = 448;
    wantDouble = true;
  } else if (enemiesReady.length > 0) {
    // Sweep cleanly across ready enemies without zigzagging back and forth.
    enemiesReady.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const target = enemiesReady[0]!;
    aimX = clampAimX(target.x);
    aimY = 452;
  } else if (enemiesIncoming.length > 0) {
    // Pre-position under whichever side's incoming enemy will become hittable (y > target_y) soonest.
    enemiesIncoming.sort(
      (a, b) =>
        Number(a.vars.target_y) - a.y - (Number(b.vars.target_y) - b.y),
    );
    const target = enemiesIncoming[0]!;
    aimX = clampAimX(Number(target.vars.target_x ?? 320));
    aimY = 452;
  }

  let bestDx = 0;
  let bestDy = 0;
  let bestScore = -Infinity;

  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      let sx = p.x;
      let sy = p.y;
      let vx = p.hspeed;
      let vy = p.vspeed;
      let score = 0;

      for (let step = 1; step <= 18; step++) {
        const adx = step <= 10 ? dx : 0;
        const ady = step <= 10 ? dy : 0;
        if (adx > 0) {
          if (vx < 3) vx += 0.25;
        } else if (adx < 0) {
          if (vx > -3) vx -= 0.25;
        } else {
          if (vx > 0.25) vx -= 0.25;
          else if (vx < 0) vx += 0.25;
          else vx = 0;
        }
        if (ady > 0) {
          if (vy < 3) vy += 0.25;
        } else if (ady < 0) {
          if (vy > -3) vy -= 0.25;
        } else {
          if (vy > 0.25) vy -= 0.25;
          else if (vy < 0) vy += 0.25;
          else vy = 0;
        }
        sx += vx;
        sy += vy;

        const maxY = godhead ? 472 : 464;
        if (sx < 14) score -= (14 - sx) * 250;
        else if (sx > 626) score -= (sx - 626) * 250;
        if (sy < 60) score -= (60 - sy) * 250;
        else if (sy > maxY) score -= (sy - maxY) * 250;

        if (step <= 10 || step % 2 === 0) {
          for (const b of bullets) {
            const bx = b.x + b.vx * step;
            const by = b.y + b.vy * step;
            const ex = sx - bx;
            const ey = sy - by;
            const pad = b.r + (step <= 8 ? 16 : 9);
            const d2 = ex * ex + ey * ey;
            if (d2 < pad * pad) {
              const pen = pad - Math.sqrt(d2);
              score -= pen * pen * (step <= 8 ? 500 : 90);
            } else if (!godhead && d2 < (pad + 20) * (pad + 20)) {
              score -= (pad + 20 - Math.sqrt(d2)) * 1.5;
            }
          }
        }
      }

      const aimWeight = godhead ? 6.0 : 4.2;
      score -= Math.abs(sx - aimX) * aimWeight + Math.abs(sy - aimY) * (aimWeight * 0.5);
      if (sx < 18 || sx > 622) score -= 50;
      if (sy < 200 || sy > (godhead ? 472 : 458)) score -= 60;
      if (score > bestScore) {
        bestScore = score;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  // Release Z/X for 1 step before overheat (image_speed >= 1) to reset heat instantly to 0.
  if (p.image_speed >= 0.94) {
    return { dx: bestDx, dy: bestDy, fireZ: false, fireX: false };
  }

  // Only interrupt Z charge with X-only bullet cancel if a bullet hit is otherwise unavoidable.
  const imminentAbove = bullets.some(
    (b) => b.y < p.y - 4 && p.y - b.y < 70 && Math.abs(b.x + b.vx * 4 - p.x) < 36 && b.vy > 0,
  );
  if (imminentAbove && bestScore < -8000) {
    return { dx: bestDx, dy: bestDy, fireZ: false, fireX: true };
  }

  // Only hold Z+X while wantDouble is active so extra time drain (-1/step) never leaks into enemy1 waves.
  const nextX =
    wantDouble && ((heldZ && heldX) || (p.image_speed < 0.02 && Number(gp.vars.time ?? 0) > 400));
  return { dx: bestDx, dy: bestDy, fireZ: true, fireX: nextX };
}

describe("Burn the Trash", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title state in room0", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.all("player").length).toBe(0);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts play, movement and shooting work, and overheating destroys the player", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(2);
    expect(t.all("player").length).toBe(1);
    const p = t.all("player")[0]!;
    const x0 = p.x;

    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("shot");

    // Holding Z+X overheats the player (image_speed >= 1) and returns to the title state.
    t.game.keyDown(VK_X);
    let guard = 0;
    while (t.all("player").length > 0 && guard++ < 500) t.game.step();
    t.game.keyUp(VK_Z);
    t.game.keyUp(VK_X);
    expect(t.all("player").length).toBe(0);
    expect(t.all("gameplay")[0]!.vars.level).toBe(0);
  });

  test("plays by input alone through levels 2..201+, defeating big enemies, flower waves, and all 4 god bosses (levels 50, 100, 150, 200)", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.steps(1);
    const gp = t.all("gameplay")[0]!;
    expect(t.all("player").length).toBe(1);

    const godLevelsSeen: number[] = [];
    const godSpritesSeen = new Set<number>();
    let sawEnemy1 = false;
    let sawBigEnemy = false;
    let sawFlower = false;
    let maxLevel = 0;
    let lastGodId = -1;
    let heldZ = false;
    let heldX = false;

    for (let s = 0; s < 250000; s++) {
      const p = t.all("player")[0];
      if (!p) break;

      const lvl = Number(gp.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;

      for (const inst of t.game.room.all) {
        const name = pack.objects[inst.object]!.name;
        if (name === "enemy1") sawEnemy1 = true;
        else if (name === "big_enemy") sawBigEnemy = true;
        else if (name === "bgun") sawFlower = true;
        else if (name === "godhead" && inst.id !== lastGodId) {
          lastGodId = inst.id;
          // create_god() increments level by 1 right after level == 50/100/150/200.
          godLevelsSeen.push(lvl - 1);
          godSpritesSeen.add(Math.floor(inst.image_index));
        }
      }

      if (Number(gp.vars.god) >= 4 && lvl >= 202) break;

      const { dx, dy, fireZ, fireX } = chooseBurnMove(t, p, gp, heldZ, heldX);
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else if (dx > 0) t.game.keyDown(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else if (dy > 0) t.game.keyDown(VK_DOWN);
      if (fireZ !== heldZ) {
        if (fireZ) t.game.keyDown(VK_Z);
        else t.game.keyUp(VK_Z);
        heldZ = fireZ;
      }
      if (fireX !== heldX) {
        if (fireX) t.game.keyDown(VK_X);
        else t.game.keyUp(VK_X);
        heldX = fireX;
      }

      t.game.step();
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    if (heldZ) t.game.keyUp(VK_Z);
    if (heldX) t.game.keyUp(VK_X);

    // Every enemy family and all 4 god bosses (image_index 0..3 at levels 50, 100, 150, 200) cleared.
    expect(sawEnemy1).toBe(true);
    expect(sawBigEnemy).toBe(true);
    expect(sawFlower).toBe(true);
    expect(godLevelsSeen).toEqual([50, 100, 150, 200]);
    expect([...godSpritesSeen].sort()).toEqual([0, 1, 2, 3]);
    expect(Number(gp.vars.god)).toBe(4);
    expect(maxLevel).toBeGreaterThanOrEqual(202);
    expect(Number(gp.vars.myscore)).toBeGreaterThan(5000);
    expect(t.all("player").length).toBe(1);

    // Verify blue X-only shot (type=1) and overheating resets level & god to 0.
    t.game.keyDown(VK_X);
    t.steps(2);
    expect(t.all("shot").some((sh) => Number(sh.vars.type) === 1)).toBe(true);
    t.game.keyDown(VK_Z);
    for (let i = 0; i < 400 && t.all("player").length > 0; i++) t.game.step();
    t.game.keyUp(VK_Z);
    t.game.keyUp(VK_X);
    expect(t.all("player").length).toBe(0);
    expect(Number(gp.vars.level)).toBe(0);
    expect(Number(gp.vars.god)).toBe(0);
  }, 90000);

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      expect(t.room()).toBe(roomName);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_Z);
        if (s % 40 === 20) t.game.keyUp(VK_Z);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 30) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
        if (s % 60 === 59) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
    }
  });
});
