import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;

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
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, storage, names, all, one, room, tap, steps, ended: () => ended };
}

function enterNameAndStart(t: ReturnType<typeof play>) {
  for (const ch of "TEST") t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  t.tap(VK_ENTER);
}

const HAZARD_NAMES = new Set(["enemy", "debris", "bosspart", "bossturret", "enemybullet", "rocket"]);
const BOSS_PIECE_NAMES = new Set(["bosspart", "bossturret", "rocket"]);

function chooseXwungMouse(t: ReturnType<typeof play>, p: Instance, sledge: Instance): [number, number] {
  const hazards: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  const targets: Instance[] = [];
  const bonuses: Instance[] = [];
  const hasBoss = t.all("boss").length > 0;

  for (const inst of t.game.room.all) {
    const name = pack.objects[inst.object]!.name;
    if (HAZARD_NAMES.has(name)) {
      const r =
        name === "bosspart" || name === "bossturret"
          ? 56
          : name === "enemy"
            ? 38
            : name === "rocket"
              ? 36
              : 30;
      hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r });
    }
    if (hasBoss) {
      if (BOSS_PIECE_NAMES.has(name) && inst.y > -40 && inst.y < 470 && inst.x > 10 && inst.x < 630) {
        targets.push(inst);
      }
    } else if (name === "enemy" && inst.y > 10 && inst.y < 470 && inst.x > 10 && inst.x < 630) {
      targets.push(inst);
    }
    if (name === "bonus") bonuses.push(inst);
  }

  const clearance = (mx: number, my: number): number => {
    let minClear = Infinity;
    for (const h of hazards) {
      for (const dt of [0, 1, 2]) {
        const d = Math.hypot(mx - (h.x + h.vx * dt), my - (h.y + h.vy * dt)) - h.r;
        if (d < minClear) minClear = d;
      }
    }
    return minClear;
  };

  // Grab a bonus pickup if safe to spawn duplicate sledge.
  for (const b of bonuses) {
    if (b.x >= 20 && b.x <= 620 && b.y >= 20 && b.y <= 460 && clearance(b.x, b.y) > 12) {
      return [b.x, b.y];
    }
  }

  // Place player on the opposite side of a target from the sledge so the chain slices through it.
  if (targets.length > 0) {
    // Prefer rockets first during boss fights, otherwise closest target to sledge.
    targets.sort((a, b) => {
      const aR = pack.objects[a.object]!.name === "rocket" ? 0 : 1;
      const bR = pack.objects[b.object]!.name === "rocket" ? 0 : 1;
      if (aR !== bR) return aR - bR;
      return Math.hypot(a.x - sledge.x, a.y - sledge.y) - Math.hypot(b.x - sledge.x, b.y - sledge.y);
    });

    for (const target of targets.slice(0, 6)) {
      const dx = target.x - sledge.x;
      const dy = target.y - sledge.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) continue;
      const ux = dx / dist;
      const uy = dy / dist;
      for (const extra of [95, 130, 170, 220, 70]) {
        const cx = target.x + ux * extra;
        const cy = target.y + uy * extra;
        if (cx < 20 || cx > 620 || cy < 20 || cy > 460) continue;
        if (clearance(cx, cy) > 18) return [cx, cy];
      }
    }
  }

  // Fallback: pick the safest point on a grid across the arena.
  let bestX = p.x;
  let bestY = p.y;
  let bestClear = -Infinity;
  for (let gx = 40; gx <= 600; gx += 40) {
    for (let gy = 40; gy <= 440; gy += 40) {
      const c = clearance(gx, gy);
      if (c > bestClear) {
        bestClear = c;
        bestX = gx;
        bestY = gy;
      }
    }
  }
  return [bestX, bestY];
}

describe("xWUNG", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the name prompt", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.one("gameplay")!.vars.name).toBe("");
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering name, starting play, mouse movement, and Escape to quit", () => {
    const t = play();
    enterNameAndStart(t);
    expect(t.one("gameplay")!.vars.name).toBe("TEST");
    expect(readStoredFile(t.storage, "profile")).toBe("TEST");
    expect(readStoredFile(t.storage, "highscore")).toBe("0");
    const p = t.one("player")!;
    expect(p).toBeDefined();
    expect(t.one("sledge")).toBeDefined();

    t.game.mouseMove(450, 200);
    t.steps(3);
    expect(Math.abs(p.x - 450)).toBeLessThan(2);
    expect(Math.abs(p.y - 200)).toBeLessThan(2);

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("colliding with an enemy kills the player and fades title back in", () => {
    const t = play(1);
    enterNameAndStart(t);
    t.game.mouseMove(320, 240);
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();
    expect(t.one("sledge")).toBeUndefined();
    t.steps(60);
    expect(t.one("gameplay")!.vars.alpha).toBe(1);
  });

  test("plays by mouse input alone through Wave 1, Boss 1, Wave 2, Boss 2, and Wave 3 (level > 2 turret enemies), triggers combo & bonus, saves highscore on death/restart, and quits", () => {
    const t = play(1);
    enterNameAndStart(t);
    const gp = t.one("gameplay")!;

    let bossesDefeated = 0;
    let inBoss = false;
    let sawBosspart = false;
    let sawBossturret = false;
    let sawEnemyBullet = false;
    let sawRocket = false;
    let sawComboDraw = false;
    let sawTurretEnemy = false;
    let sawBonus = false;
    let sawDuplicate = false;
    let maxCombo = 0;
    let maxLevel = 0;

    for (let s = 0; s < 35000; s++) {
      const p = t.one("player");
      const sledge = t.one("sledge");
      if (!p || !sledge) break;

      const lvl = Number(gp.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      const combo = Number(gp.vars.combo ?? 0);
      if (combo > maxCombo) maxCombo = combo;

      const bossNow = t.all("boss").length > 0;
      if (bossNow) inBoss = true;
      else if (inBoss) {
        inBoss = false;
        bossesDefeated++;
      }

      for (const inst of t.game.room.all) {
        const name = pack.objects[inst.object]!.name;
        if (name === "bosspart") sawBosspart = true;
        else if (name === "bossturret") {
          sawBossturret = true;
          if (!bossNow && lvl > 2) sawTurretEnemy = true;
        } else if (name === "enemybullet") sawEnemyBullet = true;
        else if (name === "rocket") sawRocket = true;
        else if (name === "combodraw_obj") sawComboDraw = true;
        else if (name === "bonus") sawBonus = true;
        else if (name === "duplicate") sawDuplicate = true;
      }

      if (bossesDefeated >= 2 && lvl > 2.15 && sawTurretEnemy && sawComboDraw && sawDuplicate) break;

      const [mx, my] = chooseXwungMouse(t, p, sledge);
      t.game.mouseMove(mx, my);
      t.game.step();
    }

    expect(t.one("player")).toBeDefined();
    expect(bossesDefeated).toBeGreaterThanOrEqual(2);
    expect(maxLevel).toBeGreaterThan(2.15);
    expect(sawBosspart).toBe(true);
    expect(sawBossturret).toBe(true);
    expect(sawEnemyBullet).toBe(true);
    expect(sawTurretEnemy).toBe(true);
    expect(sawBonus).toBe(true);
    expect(sawDuplicate).toBe(true);
    expect(maxCombo).toBeGreaterThan(5);
    expect(sawComboDraw).toBe(true);
    const finalScore = Number(gp.vars.my_score);
    expect(finalScore).toBeGreaterThan(10000);
    // Rockets spawn from turretindex==2 bossturrets; check we encountered them across two procedural bosses.
    expect(sawRocket).toBe(true);

    // Move onto a hazard to die cleanly and verify title return + highscore persistence on Enter.
    let died = false;
    for (let s = 0; s < 1500; s++) {
      const p = t.one("player");
      if (!p) {
        died = true;
        break;
      }
      const hazard = t.game.room.all.find((i) => HAZARD_NAMES.has(pack.objects[i.object]!.name));
      if (hazard) t.game.mouseMove(hazard.x, hazard.y);
      t.game.step();
    }
    expect(died).toBe(true);
    expect(t.one("player")).toBeUndefined();
    expect(t.one("sledge")).toBeUndefined();

    // Wait for title fade-in and restart with Enter: saves highscore file and resets score/level.
    t.steps(60);
    expect(Number(gp.vars.alpha)).toBe(1);
    const scoreAtDeath = Number(gp.vars.my_score);
    t.tap(VK_ENTER);
    expect(Number(gp.vars.highscore)).toBe(scoreAtDeath);
    expect(readStoredFile(t.storage, "highscore")).toBe(String(scoreAtDeath));
    expect(t.one("player")).toBeDefined();
    expect(Number(gp.vars.my_score)).toBe(0);
    expect(Number(gp.vars.level)).toBeCloseTo(0.02, 2);

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  }, 45000);

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      enterNameAndStart(t);
      for (let s = 0; s < 600; s++) {
        if (!t.one("player")) t.tap(VK_ENTER);
        t.game.mouseMove(320 + Math.cos(s * 0.12) * 160, 240 + Math.sin(s * 0.12) * 120);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });
});
