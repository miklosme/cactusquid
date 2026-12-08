import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import {
  Game,
  MemoryStorage,
  NullGfx,
  NullHost,
  SilentMusic,
  type GamePack,
  type Instance,
} from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_RIGHT = 39;
const VK_2 = 50;
const VK_3 = 51;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;

const ENEMY_NAMES = [
  "sumo",
  "woman",
  "baby",
  "chainman",
  "head",
  "sumolarge",
  "tank",
  "car",
] as const;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

/** Records line/triangle/quad geometry drawn both on-screen and to surfaces (such as visual2/visual3 alarm[0]). */
class SpectrumGfx extends NullGfx {
  stepMaxLineLength = 0;
  stepMaxTriSpan = 0;
  stepMaxQuadHeight = 0;

  resetStepMetrics() {
    this.stepMaxLineLength = 0;
    this.stepMaxTriSpan = 0;
    this.stepMaxQuadHeight = 0;
  }

  override line(
    x0 = 0, y0 = 0, _c0 = 0, _a0 = 1,
    x1 = 0, y1 = 0, _c1 = 0, _a1 = 1,
  ): void {
    super.line();
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len > this.stepMaxLineLength) this.stepMaxLineLength = len;
  }

  override triangle(
    x0 = 0, y0 = 0, _c0 = 0, _a0 = 1,
    x1 = 0, y1 = 0, _c1 = 0, _a1 = 1,
    x2 = 0, y2 = 0, _c2 = 0, _a2 = 1,
  ): void {
    super.triangle();
    const span = Math.max(
      Math.hypot(x1 - x0, y1 - y0),
      Math.hypot(x2 - x1, y2 - y1),
      Math.hypot(x0 - x2, y0 - y2),
    );
    if (span > this.stepMaxTriSpan) this.stepMaxTriSpan = span;
  }

  override quad(
    _img: unknown = null,
    _x0 = 0, y0 = 0, _x1 = 0, y1 = 0, _x2 = 0, y2 = 0, _x3 = 0, y3 = 0,
    _c0 = 0, _c1 = 0, _c2 = 0, _c3 = 0, _alpha = 1,
  ): void {
    super.quad();
    const h = Math.max(y0, y1, y2, y3) - Math.min(y0, y1, y2, y3);
    if (h > this.stepMaxQuadHeight) this.stepMaxQuadHeight = h;
  }
}

class ScriptedMusic extends SilentMusic {
  spectrumCalls = 0;
  spectrumProvider: (band: number, channel: number, window: number) => number = () => 0;

  override getSpectrum(band: number, channel = -1, window = 0): number {
    this.spectrumCalls++;
    return this.spectrumProvider(band, channel, window);
  }
}

function play(
  seed = 1,
  opts: { storage?: MemoryStorage; host?: NullHost; music?: ScriptedMusic; gfx?: SpectrumGfx } = {},
) {
  const gfx = opts.gfx ?? new SpectrumGfx();
  const storage = opts.storage ?? new MemoryStorage();
  const host = opts.host ?? new NullHost();
  const music = opts.music ?? new ScriptedMusic(pack.music);
  let ended = false;
  const game = new Game(pack, {
    gfx,
    seed,
    storage,
    host,
    music,
    onEnd: () => (ended = true),
  });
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
  const releaseControls = () => {
    game.keyUp(VK_A);
    game.keyUp(VK_D);
    game.keyUp(VK_W);
    game.keyUp(VK_S);
    game.mouseUp(1);
    game.mouseUp(2);
  };
  return { game, gfx, storage, host, music, names, all, one, room, tap, steps, releaseControls, ended: () => ended };
}

function enterArena(t: ReturnType<typeof play>, alias = "TEST") {
  // Type alias (>3 chars) on stage 0 of qualitysettings.
  for (const ch of alias) t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  // Wait for fade from stage 0 to stage 1 (alpha drops 0.025/step from 1 -> 0).
  t.steps(60);
  // Confirm quality settings -> transitions to room0.
  t.tap(VK_ENTER);
  t.steps(5);
}

/**
 * Closed-loop arena planner for Seizuredome (`room0`).
 * Evaluates all 9 WASD movement combinations against border distance, enemy/ball knockback
 * threats, and nearby powerup/weaponup pickups; aims and fires left/right mouse weapons.
 */
function stepArenaPlanner(t: ReturnType<typeof play>, stepIdx: number) {
  const p = t.one("player");
  if (!p) {
    t.game.step();
    return;
  }

  const enemies: Instance[] = [];
  const balls: Instance[] = [];
  const pickups: Instance[] = [];
  for (const inst of t.game.room.all) {
    const n = pack.objects[inst.object]!.name;
    if (
      n === "sumo" ||
      n === "woman" ||
      n === "baby" ||
      n === "chainman" ||
      n === "head" ||
      n === "sumolarge" ||
      n === "tank" ||
      n === "car"
    ) {
      enemies.push(inst);
    } else if (n === "ball") {
      balls.push(inst);
    } else if (n === "powerup" || n === "weaponup") {
      pickups.push(inst);
    }
  }

  const dirs: [number, number][] = [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];

  let bestDir = dirs[0]!;
  let bestScore = -Infinity;

  for (const d of dirs) {
    let sx = p.x;
    let sy = p.y;
    let vx = p.hspeed;
    let vy = p.vspeed;
    let score = 0;

    for (let k = 1; k <= 6; k++) {
      const spd = Math.hypot(vx, vy);
      if (spd > 0.2) {
        const scale = (spd - 0.2) / spd;
        vx *= scale;
        vy *= scale;
      } else {
        vx = 0;
        vy = 0;
      }
      sx += d[0] * 6 + vx;
      sy += d[1] * 6 + vy;
      const w = 1 / k;

      // Strong border and corner avoidance (court_spr border is lethal around outer ~50-60px).
      const mx = Math.min(sx, 800 - sx);
      const my = Math.min(sy, 600 - sy);
      const margin = Math.min(mx, my);
      if (margin < 95) score -= (500000 + (95 - margin) * 15000) * w;
      else if (margin < 175) score -= (175 - margin) * (175 - margin) * 10 * w;
      if (mx + my < 320) score -= (320 - (mx + my)) * (320 - (mx + my)) * 4 * w;

      // Centering preference so escape routes remain open on all sides.
      score -= Math.hypot(sx - 400, sy - 300) * 0.45 * w;

      // Repel away from enemies (especially large/fast knockback threats like sumolarge/car/tank).
      for (const e of enemies) {
        const ename = pack.objects[e.object]!.name;
        const ex = e.x + e.hspeed * k;
        const ey = e.y + e.vspeed * k;
        const dist = Math.hypot(sx - ex, sy - ey);
        const safeR = ename === "sumolarge" || ename === "tank" ? 210 : ename === "car" ? 220 : 175;
        const closeR = ename === "sumolarge" ? 105 : 75;
        if (dist < safeR) {
          const weight = ename === "car" ? 2.6 : ename === "sumolarge" ? 2.2 : 1.1;
          const pen = safeR - dist;
          score -= pen * pen * 1.5 * weight * w;
        }
        if (dist < closeR) score -= 80000 * w;
      }

      // Repel away from balls (thrown by baby or fired by tank).
      for (const b of balls) {
        const bx = b.x + b.hspeed * k;
        const by = b.y + b.vspeed * k;
        const dist = Math.hypot(sx - bx, sy - by);
        if (dist < 135) {
          const pen = 135 - dist;
          score -= pen * pen * 1.6 * w;
        }
      }

      // Attract toward pickups inside the safe interior (magnetize within 112-120px).
      if (k === 6) {
        for (const pk of pickups) {
          if (pk.x > 160 && pk.x < 640 && pk.y > 140 && pk.y < 460) {
            const dist = Math.hypot(sx - pk.x, sy - pk.y);
            score -= dist * 0.7;
          }
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestDir = d;
    }
  }

  // Apply chosen WASD keys.
  if (bestDir[0] < 0) {
    t.game.keyDown(VK_A);
    t.game.keyUp(VK_D);
  } else if (bestDir[0] > 0) {
    t.game.keyDown(VK_D);
    t.game.keyUp(VK_A);
  } else {
    t.game.keyUp(VK_A);
    t.game.keyUp(VK_D);
  }
  if (bestDir[1] < 0) {
    t.game.keyDown(VK_W);
    t.game.keyUp(VK_S);
  } else if (bestDir[1] > 0) {
    t.game.keyDown(VK_S);
    t.game.keyUp(VK_W);
  } else {
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_S);
  }

  // Aim at the closest enemy inside or approaching the arena.
  const target = enemies
    .filter((e) => e.x > -100 && e.x < 900 && e.y > -100 && e.y < 700)
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];

  if (target) {
    const dist = Math.hypot(target.x - p.x, target.y - p.y);
    const lead = Math.min(8, dist / 24);
    t.game.mouseMove(target.x + target.hspeed * lead, target.y + target.vspeed * lead);

    const weapon = Number(p.vars.weapon ?? 0);
    // Use rapid primary fire (bullet / laser / rocket) for steady DPS and knockback;
    // fire secondary mode (flame / grenade) occasionally when enemies are at safe distance.
    if (weapon >= 1 && dist > 180 && stepIdx % 45 === 0) {
      t.game.mouseDown(2);
      t.game.mouseUp(1);
    } else {
      t.game.mouseDown(1);
      t.game.mouseUp(2);
    }
  } else {
    t.game.mouseMove(400, 300);
    t.game.mouseUp(1);
    t.game.mouseUp(2);
  }

  t.game.step();
}

describe("Seizuredome", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(3);
  });

  test("it opens on the alias/quality settings screen", () => {
    const t = play();
    expect(t.room()).toBe("room2");
    expect(t.one("qualitysettings")).toBeDefined();
    expect(t.game.windowSize()).toEqual([800, 600]);
  });

  test("alias validation, quality slider adjustment, arena entry, and Escape exit", () => {
    const storage = new MemoryStorage();
    const t = play(1, { storage });

    // Short alias (<= 3 chars) is rejected; Enter stays on stage 0.
    for (const ch of "ABC") t.tap(ch.charCodeAt(0), ch);
    t.tap(VK_ENTER);
    expect(Number(t.one("qualitysettings")!.vars.fade)).toBe(0);
    expect(Number(t.one("qualitysettings")!.vars.stage)).toBe(0);

    // Add a fourth character -> accepted, fades to stage 1.
    t.tap("D".charCodeAt(0), "D");
    t.tap(VK_ENTER);
    expect(t.game.globals.name).toBe("ABCD");
    t.steps(60);
    expect(Number(t.one("qualitysettings")!.vars.stage)).toBe(1);

    // Adjust quality slider via Left arrow key and mouse drag.
    const qs = t.one("qualitysettings")!;
    const scaleBefore = Number(t.game.globals.scale);
    t.game.keyDown(VK_LEFT);
    t.steps(20);
    t.game.keyUp(VK_LEFT);
    expect(Number(t.game.globals.scale)).toBeLessThan(scaleBefore);

    t.game.mouseMove(500, 400);
    t.game.mouseDown(1);
    t.steps(2);
    t.game.mouseUp(1);
    expect(qs.x).toBe(500);
    const chosenScale = Number(t.game.globals.scale);
    expect(chosenScale).toBeCloseTo(0.775, 3);

    // Confirm quality settings -> writes seizurefile and enters room0.
    t.tap(VK_ENTER);
    t.steps(5);
    expect(t.room()).toBe("room0");
    expect(t.one("court")).toBeDefined();

    // Press Enter to spawn player, move with WASD, shoot with left and right mouse buttons.
    t.tap(VK_ENTER);
    const p = t.one("player")!;
    expect(p).toBeDefined();
    expect(t.one("kill_count")).toBeDefined();

    const x0 = p.x;
    t.game.keyDown(VK_D);
    t.steps(5);
    t.game.keyUp(VK_D);
    expect(p.x).toBeGreaterThan(x0);

    t.game.mouseMove(600, 300);
    t.game.mouseDown(1);
    t.steps(3);
    t.game.mouseUp(1);
    expect(t.all("bullet").length).toBeGreaterThan(0);

    t.steps(10);
    t.game.mouseDown(2);
    t.steps(3);
    t.game.mouseUp(2);
    expect(t.all("bullet").length).toBeGreaterThan(1);

    // Escape in room0 fades out, releases FMOD/SXMS, and ends the game.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("plays by input past level 24, spawns and kills all 8 enemy types, collects powerups/weapons, and persists highscore on border death", () => {
    const storage = new MemoryStorage();
    const t = play(1, { storage });
    enterArena(t, "CACTUS");
    expect(t.room()).toBe("room0");
    t.tap(VK_ENTER);
    expect(t.one("player")).toBeDefined();

    const seenEnemies = new Set<string>();
    const killedEnemies = new Set<string>();
    const seenWeapons = new Set<number>([0]);
    const seenProjectiles = new Set<string>();
    const activePowerups = new Set<string>();
    let maxLevel = 3;
    let maxKills = 0;
    let maxCombo = 0;
    let sawComboBonus = false;
    let prevAlive = new Map<number, string>();

    for (let s = 0; s < 18000; s++) {
      const p = t.one("player");
      if (!p) break;

      const court = t.one("court")!;
      const prevCombo = Number(court.vars.combo ?? 0);
      const prevRealScore = Number(court.vars.realscore ?? 0);
      const prevKills = Number(court.vars.kills ?? 0);

      stepArenaPlanner(t, s);

      const level = Number(court.vars.level ?? 3);
      const kills = Number(court.vars.kills ?? 0);
      const combo = Number(court.vars.combo ?? 0);
      const realscore = Number(court.vars.realscore ?? 0);
      if (level > maxLevel) maxLevel = level;
      if (kills > maxKills) maxKills = kills;
      if (combo > maxCombo) maxCombo = combo;
      if (prevCombo > 2 && combo === 0 && realscore > prevRealScore) sawComboBonus = true;

      const curAlive = new Map<number, string>();
      for (const inst of t.game.room.all) {
        const n = pack.objects[inst.object]!.name;
        if ((ENEMY_NAMES as readonly string[]).includes(n)) {
          seenEnemies.add(n);
          curAlive.set(inst.id, n);
        } else if (n === "bullet" || n === "laser" || n === "flame" || n === "rocket" || n === "grenade") {
          seenProjectiles.add(n);
        }
      }
      if (kills > prevKills) {
        for (const [id, name] of prevAlive) {
          if (!curAlive.has(id)) killedEnemies.add(name);
        }
      }
      prevAlive = curAlive;

      const pNow = t.one("player");
      if (pNow) seenWeapons.add(Number(pNow.vars.weapon ?? 0));
      if (Number(t.game.globals.home) === 1) activePowerups.add("home");
      if (Number(t.game.globals.speedup) < 1) activePowerups.add("speedup");
      if (Number(t.game.globals.weak) === 1) activePowerups.add("weak");
      if (Number(t.game.globals.explup) === 1) activePowerups.add("explup");
      if (Number(t.game.globals.bounce) === 1) activePowerups.add("bounce");

      if (
        maxLevel >= 24 &&
        killedEnemies.size === ENEMY_NAMES.length &&
        activePowerups.size >= 1 &&
        seenWeapons.size >= 2 &&
        sawComboBonus
      ) {
        break;
      }
    }

    t.releaseControls();

    // Assert late-wave unlock cap (level >= 24 unlocks all 8 enemy types) and every enemy type spawned & killed.
    expect(t.one("player")).toBeDefined();
    expect(maxLevel).toBeGreaterThanOrEqual(24);
    for (const enemy of ENEMY_NAMES) {
      expect(seenEnemies.has(enemy)).toBe(true);
      expect(killedEnemies.has(enemy)).toBe(true);
    }
    expect(maxKills).toBeGreaterThanOrEqual(80);
    expect(maxCombo).toBeGreaterThanOrEqual(3);
    expect(sawComboBonus).toBe(true);
    expect(activePowerups.size).toBeGreaterThan(0);
    expect(seenWeapons.size).toBeGreaterThanOrEqual(2);
    expect(seenProjectiles.has("bullet")).toBe(true);

    const court = t.one("court")!;
    const finalRealScore = Number(court.vars.realscore);
    expect(finalRealScore).toBeGreaterThan(0);

    // Deliberately run up into the arena border to die and trigger submit_score().
    t.game.keyDown(VK_W);
    let guard = 0;
    while (t.one("player") && guard++ < 300) t.game.step();
    t.game.keyUp(VK_W);
    expect(t.one("player")).toBeUndefined();

    // Wait for court.alarm[1] (60 steps) -> submit_score() updates highscore & seizurefile, resets score, shows title.
    t.steps(70);
    expect(t.one("title_obj")).toBeDefined();
    expect(Number(t.game.globals.highscore)).toBeGreaterThanOrEqual(finalRealScore);
    expect(Number(court.vars.myscore)).toBe(0);
    expect(Number(court.vars.realscore)).toBe(0);

    // Pressing Enter on title restarts a fresh arena run cleanly.
    t.tap(VK_ENTER);
    expect(t.one("player")).toBeDefined();
    expect(Number(court.vars.kills)).toBe(0);
    expect(Number(court.vars.level)).toBe(3);

    // A fresh session sharing storage reloads alias, highscore, and scale from seizurefile.
    const t2 = play(2, { storage });
    expect(t2.room()).toBe("room2");
    expect(t2.game.globals.name).toBe("CACTUS");
    expect(t2.game.globals.highscore).toBe(t.game.globals.highscore);
    expect(Number(t2.game.globals.scale)).toBe(1);
    t2.tap(VK_ESCAPE);
    expect(t2.ended()).toBe(true);
  }, 45000);

  test("seeded room sweep covers unreachable SXMS example room (room0__2) and verifies sxfmod spectrum reaction", () => {
    // Note: room0 (the playable arena) plays Mother.mp3 via sxfmod_system_playSound and never calls
    // sxfmod_*getSpectrum*. Only the unused SXMS SDK example room (room0__2, index 1, unreachable by
    // player input) instantiates visual1/visual2/visual3 which query the FMOD spectrum.
    const host = new NullHost();
    host.integerAnswers.push(1); // constant creates example1
    const music = new ScriptedMusic(pack.music);
    const gfx = new SpectrumGfx();
    const t = play(1, { host, music, gfx });

    t.game.requestRoom(1); // room0__2
    t.game.step();
    expect(t.one("constant")).toBeDefined();
    expect(t.one("example1")).toBeDefined();
    expect(t.one("sxms")).toBeDefined();

    // Key '2' spawns visual2 ("Nightly Storm"): calls sxfmod_system_getSpectrumStereo + sxfmod_getSpectrum
    // and draws bars of height level*200 and circles of radius level*200.
    t.tap(VK_2);
    const v2 = t.one("visual2")!;
    expect(v2).toBeDefined();

    music.spectrumProvider = () => 0;
    gfx.resetStepMetrics();
    t.game.step();
    expect(music.spectrumCalls).toBeGreaterThan(0);
    expect(Number(v2.vars.level)).toBe(0);
    const silentV2TriSpan = gfx.stepMaxTriSpan;

    music.spectrumProvider = (_band, _ch) => 0.8;
    gfx.resetStepMetrics();
    t.game.step();
    expect(Number(v2.vars.level)).toBeCloseTo(0.8, 5);
    expect(gfx.stepMaxTriSpan).toBeGreaterThan(silentV2TriSpan + 80);

    // Key '3' destroys visual2 and spawns visual3 ("Atomic Scribble"): calls sxfmod_channel_getSpectrum
    // for left (0) and right (1) channels and draws stereo lines of length l*100 and circles of radius r*20.
    t.tap(VK_3);
    expect(t.one("visual2")).toBeUndefined();
    expect(t.one("visual3")).toBeDefined();

    const callsBeforeV3 = music.spectrumCalls;
    music.spectrumProvider = () => 0;
    gfx.resetStepMetrics();
    t.game.step();
    expect(music.spectrumCalls).toBeGreaterThan(callsBeforeV3);
    const silentV3Line = gfx.stepMaxLineLength;

    // Drive distinct stereo left (0.9) and right (0.5) channel magnitudes.
    const seenChannels = new Set<number>();
    music.spectrumProvider = (_band, ch) => {
      seenChannels.add(ch);
      return ch === 0 ? 0.9 : 0.5;
    };
    gfx.resetStepMetrics();
    t.game.step();
    expect(seenChannels.has(0)).toBe(true);
    expect(seenChannels.has(1)).toBe(true);
    expect(gfx.stepMaxLineLength).toBeGreaterThan(silentV3Line + 60);
    expect(t.ended()).toBe(false);
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    enterArena(t);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player") && t.one("court")!.vars.myscore === 0) t.tap(VK_ENTER);
      t.game.mouseMove(400 + Math.cos(s * 0.07) * 250, 300 + Math.sin(s * 0.07) * 200);
      if (s % 8 === 0) t.game.mouseDown(1);
      if (s % 8 === 4) t.game.mouseUp(1);
      if (s % 60 === 0) t.game.mouseDown(2);
      if (s % 60 === 3) t.game.mouseUp(2);
      if (s % 120 === 0) t.game.keyDown(VK_A);
      if (s % 120 === 15) t.game.keyUp(VK_A);
      if (s % 120 === 30) t.game.keyDown(VK_D);
      if (s % 120 === 45) t.game.keyUp(VK_D);
      if (s % 120 === 60) t.game.keyDown(VK_W);
      if (s % 120 === 75) t.game.keyUp(VK_W);
      if (s % 120 === 90) t.game.keyDown(VK_S);
      if (s % 120 === 105) t.game.keyUp(VK_S);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  }, 30000);
});
