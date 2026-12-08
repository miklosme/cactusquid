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
const VK_X = 88;
const VK_Z = 90;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function readStoredFile(storage: MemoryStorage, name: string): string | null {
  const lower = name.toLowerCase();
  const key = storage.keys().find((k) => {
    const norm = k.replace(/\\/g, "/").toLowerCase();
    return norm === lower || norm.endsWith(`/${lower}`);
  });
  return key !== undefined ? storage.get(key) : null;
}

function play(seed = 1) {
  const gfx = new NullGfx();
  const storage = new MemoryStorage();
  let ended = false;
  const game = new Game(pack, { gfx, storage, seed, onEnd: () => (ended = true) });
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
  return { game, gfx, storage, names, all, room, tap, steps, exec, ended: () => ended };
}

function enterGame(t: ReturnType<typeof play>) {
  t.tap(65, "A");
  t.tap(66, "B");
  t.tap(67, "C");
  t.tap(VK_ENTER);
}

const PLAYER_NAMES = new Set(["objPlayer1", "objPlayer2", "objPlayer3", "objPlayer4"]);
const ENEMY_NAMES = new Set([
  "objEnemy1",
  "objEnemy2",
  "objEnemy3",
  "objEnemy4",
  "objEnemy5",
  "objAscii1",
  "objAscii2",
  "objAscii3",
  "objAscii4",
  "objAscii5",
  "objCenterShot",
]);
const PROJ_NAMES = new Set([
  "objAsciiBullet",
  "objCenterTrail",
  "objCoin",
  "objMoney",
  "objPill",
  "objSyrringe",
  "objViagra",
]);

function chooseMove(t: ReturnType<typeof play>, p: Instance): { dx: number; dy: number; fireZ: boolean; fireX: boolean } {
  const enemies: Instance[] = [];
  const hazards: { x: number; y: number; vx: number; vy: number; gy: number; r: number }[] = [];
  const powerUps: Instance[] = [];
  let minPushableDistSq = Infinity;
  const invincible = Number(t.game.globals.invincible ?? 0) > 12;

  for (const inst of t.game.room.all) {
    const name = pack.objects[inst.object]!.name;
    if (ENEMY_NAMES.has(name)) {
      enemies.push(inst);
      const dx = inst.x - p.x;
      const dy = inst.y - p.y;
      if (dx * dx + dy * dy < 240 * 240) {
        hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, gy: 0, r: 50 });
      }
    } else if (PROJ_NAMES.has(name)) {
      const dx = inst.x - p.x;
      const dy = inst.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < minPushableDistSq) minPushableDistSq = d2;
      if (d2 < 240 * 240) {
        const r = name === "objSyrringe" ? 36 : name === "objPill" ? 32 : 28;
        let vx = inst.hspeed;
        let vy = inst.vspeed;
        const gy = inst.gravity;
        if (name === "objCoin" && inst.friction > 0 && inst.speed < 2) {
          const ang = Math.atan2(p.y - inst.y, p.x - inst.x);
          vx = Math.cos(ang) * 8;
          vy = Math.sin(ang) * 8;
        } else if (name === "objSyrringe") {
          const ang = Math.atan2(p.y - inst.y, p.x - inst.x);
          vx += Math.cos(ang) * 0.8;
          vy += Math.sin(ang) * 0.8;
        }
        hazards.push({ x: inst.x, y: inst.y, vx, vy, gy, r });
      }
    } else if (name === "objSegment") {
      const dx0 = inst.x - p.x;
      const dy0 = inst.y - p.y;
      if (dx0 * dx0 + dy0 * dy0 > 260 * 260) continue;
      const ang = (inst.image_angle * Math.PI) / 180;
      const len = 64 * Math.max(0.35, inst.image_xscale);
      const loose = !t.game.room.byId.has(Number(inst.vars.master));
      const gy = loose ? 0.15 : 0;
      const mx = inst.x + Math.cos(ang) * len * 0.5;
      const my = inst.y - Math.sin(ang) * len * 0.5;
      hazards.push({ x: mx, y: my, vx: inst.hspeed, vy: inst.vspeed, gy, r: 30 });
      if (loose) {
        const d2 = (mx - p.x) * (mx - p.x) + (my - p.y) * (my - p.y);
        if (d2 < minPushableDistSq) minPushableDistSq = d2;
      }
    } else if (name === "objPowerDown") {
      const dx = inst.x - p.x;
      const dy = inst.y - p.y;
      if (dx * dx + dy * dy < 180 * 180) {
        hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, gy: 0.1, r: 30 });
      }
    } else if (name === "objPowerUp") {
      powerUps.push(inst);
    }
  }

  let aimX = 320;
  let aimY = 415;
  const visibleEnemies = enemies.filter((e) => e.y > -60 && e.y < 460 && e.x > 16 && e.x < 624);
  const safePowerUp = powerUps.find((pu) => pu.y > 180 && pu.y < 445 && pu.x > 40 && pu.x < 600);
  if (safePowerUp && pack.objects[p.object]!.name !== "objPlayer4") {
    aimX = safePowerUp.x;
    aimY = Math.min(445, safePowerUp.y + 12);
  } else if (visibleEnemies.length > 0) {
    visibleEnemies.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const target = visibleEnemies[0]!;
    aimX = Math.max(40, Math.min(600, target.x));
    aimY = target.y < 290 ? 415 : Math.min(445, Math.max(360, target.y + 130));
  } else {
    const syr = t.all("objSyrringe");
    const pills = t.all("objPill");
    const shootables = syr.length > 0 ? syr : pills;
    if (shootables.length > 0) {
      shootables.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      const target = shootables[0]!;
      aimX = Math.max(40, Math.min(600, target.x));
      aimY = Math.min(445, Math.max(360, target.y + 130));
    }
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

      for (let step = 1; step <= 10; step++) {
        if (dx > 0) {
          if (vx < 5) vx += 1;
        } else if (dx < 0) {
          if (vx > -5) vx -= 1;
        } else {
          if (vx > 0) vx -= 1;
          else if (vx < -1) vx += 1;
          else vx = 0;
        }
        if (dy > 0) {
          if (vy < 5) vy += 1;
        } else if (dy < 0) {
          if (vy > -5) vy -= 1;
        } else {
          if (vy > 0) vy -= 1;
          else if (vy < -1) vy += 1;
          else vy = 0;
        }
        sx += vx;
        sy += vy;
        if (sx < 20) sx = 20;
        if (sx > 620) sx = 620;
        if (sy < 20) sy = 20;
        if (sy > 460) sy = 460;

        if (!invincible && (step <= 4 || step % 2 === 0)) {
          for (const h of hazards) {
            const hx = h.x + h.vx * step;
            const hy = h.y + h.vy * step + 0.5 * h.gy * step * step;
            const ex = sx - hx;
            const ey = sy - hy;
            const pad = h.r + (step <= 4 ? 14 : 6);
            const d2 = ex * ex + ey * ey;
            if (d2 < pad * pad) {
              const pen = pad - Math.sqrt(d2);
              score -= pen * pen * (step <= 4 ? 80 : 20);
            } else if (d2 < (pad + 32) * (pad + 32)) {
              score -= (pad + 32 - Math.sqrt(d2)) * 2;
            }
          }
        }
      }

      score -= Math.abs(sx - aimX) * 0.5 + Math.abs(sy - aimY) * 0.3;
      if (sx < 35 || sx > 605) score -= 25;
      if (sy < 150 || sy > 450) score -= 25;

      if (score > bestScore) {
        bestScore = score;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  const reload = Number(p.vars.reload ?? 0);
  const energie = Number(p.vars.energie ?? 0);
  if (!invincible && minPushableDistSq < 110 * 110 && reload === 0 && energie > 16) {
    return { dx: bestDx, dy: bestDy, fireZ: false, fireX: true };
  }

  const alignedEnemy = visibleEnemies.some((e) => Math.abs(e.x - p.x) < 28 && e.y < p.y - 20);
  const useHeavy = alignedEnemy && energie > 45 && minPushableDistSq > 130 * 130;
  return { dx: bestDx, dy: bestDy, fireZ: true, fireX: useHeavy };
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
    expect(readStoredFile(t.storage, "profile")).toBe("ABC");
    expect(readStoredFile(t.storage, "times")).toBe("99999999");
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

  test("full playthrough by input alone: levels 1-20 (enemies), 21-40 (ASCII), 41 (objFace1), 42 (objFace2) to victory screen, saves best time and restarts", () => {
    const t = play(1);
    enterGame(t);
    expect(t.room()).toBe("room0");
    t.steps(25);

    // Toggle Easy mode (downgrades ship on hit with invincibility frames) and start.
    t.tap(VK_RIGHT);
    expect(t.game.globals.easy).toBe(1);
    t.tap(VK_ENTER);
    t.steps(2);

    const gp = t.all("objGameplay")[0]!;
    const seenEnemies = new Set<string>();
    const seenStages = new Set<number>();
    let sawFace1 = false;
    let sawFace2 = false;
    let sawThing = false;
    let maxLevel = 0;

    for (let s = 0; s < 25000; s++) {
      const p = t.game.room.all.find((i) => PLAYER_NAMES.has(pack.objects[i.object]!.name));
      for (const inst of t.game.room.all) {
        const name = pack.objects[inst.object]!.name;
        if (ENEMY_NAMES.has(name)) seenEnemies.add(name);
        if (name === "objFace1") sawFace1 = true;
        if (name === "objFace2") sawFace2 = true;
        if (name === "objThing") sawThing = true;
      }
      const lvl = Number(gp.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      seenStages.add(Number(gp.vars.stage ?? 0));

      if (Number(t.game.globals.gameover) === 1) break;
      if (!p) break;

      const { dx, dy, fireZ, fireX } = chooseMove(t, p);
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
      t.game.keyUp(VK_X);
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else if (dx > 0) t.game.keyDown(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else if (dy > 0) t.game.keyDown(VK_DOWN);
      if (fireZ) t.game.keyDown(VK_Z);
      if (fireX) t.game.keyDown(VK_X);

      t.game.step();
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);
    t.game.keyUp(VK_X);

    // Must have cleared all 42 levels, both bosses, and reached the game-over/victory state.
    expect(maxLevel).toBe(42);
    expect(seenStages.has(0)).toBe(true);
    expect(seenStages.has(1)).toBe(true);
    expect(seenStages.has(2)).toBe(true);
    expect(sawFace1).toBe(true);
    expect(sawFace2).toBe(true);
    expect(sawThing).toBe(true);
    expect(seenEnemies.size).toBeGreaterThanOrEqual(8);
    expect(t.game.globals.gameover).toBe(1);

    // Step a few frames so objGameplay switches sprite_index to sprGameOver and fades in.
    t.steps(25);
    expect(pack.sprites[gp.sprite_index]?.name).toBe("sprGameOver");
    expect(t.all("objBoss").length).toBe(0);
    const winTime = Number(t.game.globals.time);
    expect(winTime).toBeGreaterThan(0);

    // Pressing Enter after winning saves the new best time to "times" and starts a fresh run (level resets 0 -> 1 on that step).
    t.tap(VK_ENTER);
    expect(t.game.globals.besttime).toBe(winTime);
    expect(readStoredFile(t.storage, "times")).toBe(String(winTime));
    expect(t.game.globals.gameover).toBe(0);
    expect(gp.vars.level).toBe(1);
    expect(t.all("objPlayer2").length).toBe(1);
    expect(t.ended()).toBe(false);
  }, 30000);

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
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
        if (s % 60 === 30) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
        if (s % 60 === 59) t.game.keyUp(VK_RIGHT);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });
});
