import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_RIGHT = 39;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;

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
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const clearKeys = () => {
    for (const vk of [VK_A, VK_D, VK_W, VK_S, VK_LEFT, VK_RIGHT, VK_ENTER, VK_ESCAPE]) game.keyUp(vk);
    game.mouseUp(1);
    game.mouseUp(2);
  };
  return { game, gfx, names, all, one, room, tap, steps, clearKeys, ended: () => ended };
}

function instCenter(inst: Instance): [number, number] {
  const si = inst.mask_index >= 0 ? inst.mask_index : inst.sprite_index;
  const s = pack.sprites[si];
  if (!s) return [inst.x, inst.y];
  const x1 = inst.x + (s.bbox.left - s.originX) * inst.image_xscale;
  const x2 = inst.x + (s.bbox.right - s.originX) * inst.image_xscale;
  const y1 = inst.y + (s.bbox.top - s.originY) * inst.image_yscale;
  const y2 = inst.y + (s.bbox.bottom - s.originY) * inst.image_yscale;
  return [(x1 + x2) / 2, (y1 + y2) / 2];
}

function instBBox(inst: Instance) {
  const si = inst.mask_index >= 0 ? inst.mask_index : inst.sprite_index;
  const s = pack.sprites[si];
  if (!s) return { left: inst.x, right: inst.x, top: inst.y, bottom: inst.y };
  const x1 = inst.x + (s.bbox.left - s.originX) * inst.image_xscale;
  const x2 = inst.x + (s.bbox.right - s.originX) * inst.image_xscale;
  const y1 = inst.y + (s.bbox.top - s.originY) * inst.image_yscale;
  const y2 = inst.y + (s.bbox.bottom - s.originY) * inst.image_yscale;
  return {
    left: Math.min(x1, x2),
    right: Math.max(x1, x2),
    top: Math.min(y1, y2),
    bottom: Math.max(y1, y2),
  };
}

/** Aims inside the 640x320 viewport along the ray from (ox, oy) toward (tx, ty). */
function aimAt(t: ReturnType<typeof play>, ox: number, oy: number, tx: number, ty: number) {
  const v = t.game.room.views[0]!;
  const sx = tx - v.x;
  const sy = ty - v.y;
  if (sx >= 2 && sx <= 638 && sy >= 2 && sy <= 318) {
    t.game.mouseMove(sx, sy);
    return;
  }
  const sox = ox - v.x;
  const soy = oy - v.y;
  const dx = sx - sox;
  const dy = sy - soy;
  let tBest = 1;
  if (dx > 0.001) tBest = Math.min(tBest, (636 - sox) / dx);
  else if (dx < -0.001) tBest = Math.min(tBest, (4 - sox) / dx);
  if (dy > 0.001) tBest = Math.min(tBest, (316 - soy) / dy);
  else if (dy < -0.001) tBest = Math.min(tBest, (4 - soy) / dy);
  tBest = Math.max(0, Math.min(1, tBest));
  const mx = Math.max(2, Math.min(638, sox + dx * tBest));
  const my = Math.max(2, Math.min(318, soy + dy * tBest));
  t.game.mouseMove(mx, my);
}

function startGameplay(t: ReturnType<typeof play>, characterIndex: 0 | 1 | 2 | 3 = 0) {
  t.tap(VK_ENTER); // menu -> intro
  expect(t.room()).toBe("intro");
  for (let c = 0; c < characterIndex; c++) {
    t.tap(VK_RIGHT);
    // objMission rotates selectdir 180->0 at 10/step (18 steps) to change select, then 0->180.
    t.steps(22);
  }
  t.tap(VK_ENTER); // confirm character -> alarm[0]=90 -> gameplay
  let guard = 0;
  while (t.room() === "intro" && guard++ < 120) t.game.step();
  expect(t.room()).toBe("gameplay");
  // Wait for parachute egg to land and spawn player.
  guard = 0;
  while (
    !t.one("objCody") &&
    !t.one("objNewman") &&
    !t.one("objMitch") &&
    !t.one("objHobie") &&
    guard++ < 300
  ) {
    t.game.step();
  }
}

describe("Stallions in America", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.roomOrder.length).toBe(4);
  });

  test("it opens on the menu screen and difficulty toggle / Escape quit work", () => {
    const t = play();
    expect(t.room()).toBe("menu");
    expect(t.one("objTitle")).toBeDefined();
    expect(t.game.globals.difficulty).toBe(3);
    t.tap(VK_RIGHT);
    expect(t.game.globals.difficulty).toBe(1);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("entering gameplay, A/D/W movement, mouse shooting, and Escape back to menu", () => {
    const t = play();
    startGameplay(t);
    const cody = t.one("objCody")!;
    expect(cody).toBeDefined();

    const x0 = cody.x;
    t.game.keyDown(VK_D);
    t.steps(10);
    t.game.keyUp(VK_D);
    expect(cody.x).toBeGreaterThan(x0);

    const ammo0 = Number(t.game.globals.ammo);
    t.game.mouseMove(cody.x + 150, cody.y);
    t.game.mouseDown(1);
    t.steps(6);
    t.game.mouseUp(1);
    expect(Number(t.game.globals.ammo)).toBeLessThan(ammo0);

    t.tap(VK_W);
    t.steps(5);

    // Escape in gameplay returns to menu without ending the game.
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("menu");
    expect(t.ended()).toBe(false);
  });

  test("losing health destroys the player", () => {
    const t = play(1);
    startGameplay(t);
    const cody = t.one("objCody")!;
    expect(cody).toBeDefined();
    // Stand still until enemies drain energie and destroy objCody.
    let guard = 0;
    while (t.one("objCody") && guard++ < 4000) t.game.step();
    expect(t.one("objCody")).toBeUndefined();
  });

  test("room sweep (seeded) covers all 4 rooms for 600 steps", () => {
    for (const i of pack.roomOrder) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname === "intro") {
        t.tap(VK_ENTER);
      } else if (rname === "gameplay") {
        startGameplay(t);
      } else if (rname === "theend") {
        t.game.requestRoom(i);
        t.game.step();
      }
      expect(t.room()).toBe(rname);
      for (let s = 0; s < 600; s++) {
        t.game.mouseMove(320 + Math.cos(s * 0.1) * 150, 240);
        if (s % 20 === 0 && rname === "gameplay") t.game.mouseDown(1);
        if (s % 20 === 5 && rname === "gameplay") t.game.mouseUp(1);
        if (s % 60 === 0) t.game.keyDown(VK_D);
        if (s % 60 === 20) t.game.keyUp(VK_D);
        if (s % 60 === 30) t.game.keyDown(VK_A);
        if (s % 60 === 50) t.game.keyUp(VK_A);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("all four characters can be chosen on intro and fire their distinct weapons", () => {
    const cases: { idx: 0 | 1 | 2 | 3; name: string; button: 1 | 2; projectile: string }[] = [
      { idx: 0, name: "objCody", button: 1, projectile: "objBullet" },
      { idx: 1, name: "objNewman", button: 2, projectile: "objGrenade" },
      { idx: 2, name: "objMitch", button: 2, projectile: "objRocket" },
      { idx: 3, name: "objHobie", button: 1, projectile: "objGrenade" },
    ];
    for (const c of cases) {
      const t = play(1);
      startGameplay(t, c.idx);
      const p = t.one(c.name);
      expect(p).toBeDefined();
      aimAt(t, p!.x, p!.y - 8, p!.x + 150, p!.y - 40);
      t.game.mouseDown(c.button);
      t.steps(3);
      t.game.mouseUp(c.button);
      expect(t.all(c.projectile).length).toBeGreaterThan(0);
    }
  });

  test("natural playthrough by input clears all 50 missions and reaches theend", () => {
    const t = play(1);
    const enemyNames = new Set(["objZombie", "objBat", "objBalloon", "objChute", "objEgg"]);
    const seenEnemyTypes = new Set<string>();
    const roomsVisited = new Set<string>([t.room()]);

    // Select EASY difficulty on the menu screen for the 50-mission single-life campaign.
    t.tap(VK_RIGHT);
    expect(t.game.globals.difficulty).toBe(1);
    startGameplay(t, 0);
    roomsVisited.add("intro");
    roomsVisited.add("gameplay");

    const segHitsBox = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      b: { left: number; right: number; top: number; bottom: number },
    ) => {
      let t0 = 0;
      let t1 = 1;
      const dx = bx - ax;
      const dy = by - ay;
      const clip = (p: number, q: number) => {
        if (Math.abs(p) < 1e-9) return q >= 0;
        const r = q / p;
        if (p < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
        return true;
      };
      return (
        clip(-dx, ax - b.left) &&
        clip(dx, b.right - ax) &&
        clip(-dy, ay - b.top) &&
        clip(dy, b.bottom - ay)
      );
    };

    let missionsCleared = 0;
    let lastLevel = Number(t.game.globals.level ?? 1);
    const maxSteps = 220_000;
    let holdingJump = false;
    let prevX = NaN;
    let stuckMove = 0;
    let lastTargetId = -1;
    let lastTargetEn = -1;
    let noDamageTicks = 0;
    let regenMode = false;

    for (let s = 0; s < maxSteps && t.room() !== "theend" && !t.ended(); s++) {
      const r = t.room();
      roomsVisited.add(r);
      const lvl = Number(t.game.globals.level ?? 0);
      if (lvl > lastLevel) {
        missionsCleared++;
        lastLevel = lvl;
      }

      if (r !== "gameplay") {
        t.clearKeys();
        holdingJump = false;
        prevX = NaN;
        stuckMove = 0;
        lastTargetId = -1;
        noDamageTicks = 0;
        t.game.step();
        continue;
      }

      const player = t.one("objCody");
      if (!player) {
        if (!t.one("objPlayerEgg")) break;
        t.clearKeys();
        holdingJump = false;
        prevX = NaN;
        stuckMove = 0;
        lastTargetId = -1;
        noDamageTicks = 0;
        t.game.step();
        continue;
      }

      const enemies = t.game.room.all.filter((i) => enemyNames.has(pack.objects[i.object]!.name));
      for (const e of enemies) seenEnemyTypes.add(pack.objects[e.object]!.name);

      t.game.keyUp(VK_A);
      t.game.keyUp(VK_D);
      t.game.keyUp(VK_S);
      t.game.mouseUp(1);
      t.game.mouseUp(2);

      const width = Number(t.game.globals.width ?? 800);
      const minX = 1920 - width * 0.5 + 24;
      const maxX = 1920 + width * 0.5 + 256 - 24;
      const houses = t.all("objHouse").map((h) => instBBox(h));
      const ladders = t.all("objLadder").map((l) => instBBox(l));
      const pBox = instBBox(player);
      const onLadder =
        pack.sprites[player.sprite_index]?.name === "sprClimb" ||
        ladders.some(
          (l) =>
            pBox.right >= l.left - 6 &&
            pBox.left <= l.right + 6 &&
            pBox.bottom >= l.top - 4 &&
            pBox.top <= l.bottom + 4,
        );

      if (enemies.length === 0) {
        // Level cleared: during the 360-step countdown, sweep up any ground-level ammo pickups.
        const ammoDrop = !onLadder
          ? t.all("objAmmo")
              .filter((a) => Math.abs(a.y - player.y) < 48 && a.x >= minX && a.x <= maxX)
              .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0]
          : undefined;
        if (ammoDrop) {
          if (ammoDrop.x > player.x + 8) t.game.keyDown(VK_D);
          else if (ammoDrop.x < player.x - 8) t.game.keyDown(VK_A);
        }
        if (holdingJump) {
          t.game.keyUp(VK_W);
          holdingJump = false;
        }
        t.game.step();
        continue;
      }

      // Pick highest-priority enemy: touching threats first, then nearby bats/zombies, then closest remaining enemy.
      let target = enemies[0]!;
      let bestScore = Infinity;
      let nearestThreatDist = Infinity;
      let contactThreat: Instance | undefined;
      let contactDist = Infinity;
      for (const e of enemies) {
        const ename = pack.objects[e.object]!.name;
        const [ex, ey] = instCenter(e);
        const d = Math.hypot(ex - player.x, ey - (player.y - 8));
        if (Math.abs(ex - player.x) < 58 && Math.abs(ey - player.y) < 54 && d < contactDist) {
          contactDist = d;
          contactThreat = e;
        }
        if ((ename === "objBat" || ename === "objZombie" || ename === "objEgg") && d < nearestThreatDist) {
          nearestThreatDist = d;
        }
        let score = d;
        if (ename === "objBat" && d < 420) score -= 900;
        else if (ename === "objZombie" && d < 240) score -= 500;
        else if (ename === "objEgg" && d < 260) score -= 420;
        if (score < bestScore) {
          bestScore = score;
          target = e;
        }
      }
      if (contactThreat) target = contactThreat;

      const targetEn = Number(target.vars.energie ?? 0);
      if (target.id === lastTargetId && targetEn === lastTargetEn) noDamageTicks++;
      else {
        lastTargetId = target.id;
        lastTargetEn = targetEn;
        noDamageTicks = 0;
      }

      const [tx, ty] = instCenter(target);
      const dist = Math.hypot(tx - player.x, ty - (player.y - 8));
      const targetName = pack.objects[target.object]!.name;
      // Pad house boxes slightly by bullet radius so we don't shoot into house corners.
      const blockingHouse = houses.find((b) =>
        segHitsBox(player.x, player.y - 8, tx, ty, {
          left: b.left - 10,
          right: b.right + 10,
          top: b.top - 10,
          bottom: b.bottom,
        }),
      );
      const blockedByHouse = Boolean(blockingHouse);
      const forceApproach = noDamageTicks > 60;
      const clampedGoalX = Math.max(minX, Math.min(maxX, tx));

      // Decide horizontal movement: retreat only from same-level immediate contact threats, else approach.
      let moveDir = 0;
      let climbDown = false;
      let dodgeJump = false;
      const energie = Number(player.vars.energie ?? 100);
      if (energie < 56) regenMode = true;
      else if (energie >= 93) regenMode = false;
      const isGrounded = pack.sprites[player.sprite_index]?.name === "sprPlayer";
      const onHouseRoof = isGrounded && player.y < 380
        ? houses.find((h) => player.x >= h.left - 16 && player.x <= h.right + 16)
        : undefined;
      if (contactThreat || (regenMode && nearestThreatDist < 170)) {
        moveDir = tx >= player.x ? -1 : 1;
        if (moveDir < 0 && player.x <= minX + 16) moveDir = 1;
        if (moveDir > 0 && player.x >= maxX - 16) moveDir = -1;
        if (onLadder && ty < player.y - 10) climbDown = true;
        else if (!onLadder && energie < 85) dodgeJump = true;
      } else if (onHouseRoof && (blockingHouse === onHouseRoof || (forceApproach && ty > player.y + 40))) {
        // Standing on top of a house blocking line-of-sight: walk off the side closer to target.
        const mid = (onHouseRoof.left + onHouseRoof.right) / 2;
        moveDir = tx >= mid ? 1 : -1;
        if (onLadder && ty > player.y + 40) climbDown = true;
      } else {
      // Detour for unobstructed ground-level ammo if below 900 and no immediate threat.
        const ammo = Number(t.game.globals.ammo ?? 0);
        const nearAmmo = !onLadder && ammo < 900 && nearestThreatDist > 150
          ? t.all("objAmmo").find(
              (a) =>
                Math.abs(a.y - player.y) < 48 &&
                Math.abs(a.x - player.x) < 380 &&
                a.x >= minX &&
                a.x <= maxX &&
                !houses.some((h) => h.left - 16 < Math.max(player.x, a.x) && h.right + 16 > Math.min(player.x, a.x)),
            )
          : undefined;
        if (nearAmmo) {
          if (nearAmmo.x > player.x + 12) moveDir = 1;
          else if (nearAmmo.x < player.x - 12) moveDir = -1;
        } else if (blockedByHouse || forceApproach || dist > 360 || Math.abs(tx - player.x) > 260) {
          if (clampedGoalX > player.x + 16) moveDir = 1;
          else if (clampedGoalX < player.x - 16) moveDir = -1;
        }
      }

      if (moveDir !== 0 && Math.abs(player.x - prevX) < 0.5) stuckMove++;
      else stuckMove = 0;
      prevX = player.x;

      // Check if moving in moveDir hits a house or misc block.
      let needClimb = false;
      let needJump = false;
      let blockingMisc: Instance | undefined;
      if (moveDir !== 0 && !climbDown) {
        const probeX = player.x + moveDir * 22;
        const hitsHouse = houses.some(
          (h) => probeX >= h.left - 10 && probeX <= h.right + 10 && pBox.bottom > h.top - 4 && pBox.top < h.bottom,
        );
        if ((hitsHouse && onLadder) || (stuckMove >= 2 && onLadder)) {
          needClimb = true;
        } else {
          for (const mInst of t.all("objMisc")) {
            const m = instBBox(mInst);
            if (probeX >= m.left - 14 && probeX <= m.right + 14 && pBox.bottom > m.top - 4 && pBox.top < m.bottom) {
              blockingMisc = mInst;
              break;
            }
          }
          if (blockingMisc || hitsHouse || stuckMove >= 3) needJump = true;
        }
      }

      if (moveDir > 0 && player.x < maxX) t.game.keyDown(VK_D);
      else if (moveDir < 0 && player.x > minX) t.game.keyDown(VK_A);
      if (onLadder && !needClimb && (climbDown || ty > player.y + 40 || moveDir === 0)) {
        t.game.keyDown(VK_S);
      }

      if (needClimb && onLadder) {
        t.game.keyDown(VK_W);
        holdingJump = true;
      } else if ((needJump || dodgeJump) && !onLadder && (s % 10 === 0)) {
        t.game.keyUp(VK_W);
        t.game.keyDown(VK_W);
        holdingJump = true;
      } else if (holdingJump) {
        t.game.keyUp(VK_W);
        holdingJump = false;
      }

      // If wedged against a destructible objMisc, shoot it down to clear the way (and collect ammo!).
      if (blockingMisc && stuckMove >= 6 && !contactThreat && !regenMode) {
        const [mx, my] = instCenter(blockingMisc);
        aimAt(t, player.x, player.y - 8, mx, my);
        t.game.mouseDown(1);
      } else {
        // Aim and fire when target is in raycast range (640px) and not behind a house (always shoot close contact threats).
        aimAt(t, player.x, player.y - 8, tx, ty);
        const ammo = Number(t.game.globals.ammo ?? 0);
        const tanky = targetName === "objBalloon" || targetName === "objChute" || targetName === "objEgg";
        // Pause firing while regenerating (energie only regenerates when reload == 0), except against immediate threats.
        const canRegen = regenMode && nearestThreatDist > 110;
        const inRange = tanky && ammo >= 20 ? dist < 460 : dist < 590;
        const canShoot = inRange && (!blockedByHouse || dist < 110);
        if (!canRegen && canShoot) {
          if (tanky && dist < 460 && nearestThreatDist > 140 && ammo >= 20) {
            t.game.mouseDown(2); // shotgun
          } else {
            t.game.mouseDown(1); // machine gun (or free pistol if ammo=0)
          }
        }
      }

      t.game.step();
    }

    t.clearKeys();
    roomsVisited.add(t.room());
    if (Number(t.game.globals.level ?? 0) > lastLevel) missionsCleared++;
    expect(t.room()).toBe("theend");
    expect(Number(t.game.globals.level)).toBe(51);
    expect(missionsCleared).toBe(50);
    expect(t.one("objEnd")).toBeDefined();
    expect(roomsVisited).toEqual(new Set(["menu", "intro", "gameplay", "theend"]));
    expect(seenEnemyTypes).toEqual(new Set(["objZombie", "objBat", "objBalloon", "objChute", "objEgg"]));

    // Let objEnd fade in and start the end song (alarm[0]=160), then Escape returns to menu.
    t.steps(170);
    expect(t.room()).toBe("theend");
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("menu");
    expect(t.ended()).toBe(false);
  }, 60000);
});
