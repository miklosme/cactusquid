import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type AudioPort, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
const VK_X = 88;
const VK_Z = 90;
const VK_F1 = 112;
const VK_F3 = 114;

class SpyAudio implements AudioPort {
  readonly played: string[] = [];
  play(id: number): void {
    const name = pack.sounds[id]?.name;
    if (name) this.played.push(name);
  }
  stop(): void {}
  stopAll(): void {}
  isPlaying(): boolean {
    return false;
  }
  setVolume(): void {}
}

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
  const audio = new SpyAudio();
  const storage = new MemoryStorage();
  let ended = false;
  const game = new Game(pack, { gfx, audio, storage, seed, onEnd: () => (ended = true) });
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
  return { game, gfx, audio, storage, names, all, room, tap, steps, ended: () => ended };
}

function enterNameAndStart(t: ReturnType<typeof play>) {
  t.tap(65, "A");
  t.tap(66, "B");
  t.tap(67, "C");
  t.tap(VK_ENTER); // save name
  t.tap(VK_ENTER); // set restart = 1
  t.steps(25); // wait for next beat (alarm[0]) to spawn player
}

const ENEMY_NAMES = new Set(["enemy1", "enemy2", "enemy3", "enemy4", "boss"]);
const EBULLET_NAMES = new Set(["ebullet", "fricbullet"]);

function chooseMinubeatMove(
  t: ReturnType<typeof play>,
  p: Instance,
  gp: Instance,
): { dx: number; dy: number; fireZ: boolean; tapX: boolean; tapC: boolean } {
  const enemies: Instance[] = [];
  const hazards: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  let ebulletCount = 0;
  let nearestBulletDistSq = Infinity;

  for (const inst of t.game.room.all) {
    const name = pack.objects[inst.object]!.name;
    if (ENEMY_NAMES.has(name)) {
      if (Number(inst.vars.energie ?? 0) > 0) enemies.push(inst);
      const r = name === "boss" ? 128 : name === "enemy1" ? 30 : 54;
      hazards.push({ x: inst.x, y: inst.y, vx: inst.hspeed, vy: inst.vspeed, r });
    } else if (EBULLET_NAMES.has(name)) {
      ebulletCount++;
      const dx = inst.x - p.x;
      const dy = inst.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < nearestBulletDistSq) nearestBulletDistSq = d2;
      if (d2 < 240 * 240) {
        let vx = inst.hspeed;
        let vy = inst.vspeed;
        if (name === "fricbullet" && inst.speed < 0.5) {
          const sp2 = Number(inst.vars.speed2 ?? 4);
          const dir =
            Number(inst.vars.target) === 1
              ? Math.atan2(p.y - inst.y, p.x - inst.x)
              : (-inst.direction * Math.PI) / 180;
          vx = Math.cos(dir) * sp2 * 0.5;
          vy = Math.sin(dir) * sp2 * 0.5;
        }
        hazards.push({ x: inst.x, y: inst.y, vx, vy, r: 18 });
      }
    }
  }

  let aimX = 320;
  let aimY = 390;
  const activeEnemies = enemies.filter((e) => e.x > 10 && e.x < 630 && e.y > -80 && e.y < 460);
  if (activeEnemies.length > 0) {
    activeEnemies.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    const target = activeEnemies[0]!;
    const name = pack.objects[target.object]!.name;
    aimX = Math.max(36, Math.min(604, target.x));
    aimY = name === "boss" ? 380 : Math.min(430, Math.max(300, target.y + 150));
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
        if (dx !== 0) vx += dx;
        else {
          if (vx > 1) vx -= 1;
          else if (vx < 0) vx += 1;
          else vx = 0;
        }
        if (dy !== 0) vy += dy;
        else {
          if (vy > 1) vy -= 1;
          else if (vy < 0) vy += 1;
          else vy = 0;
        }
        const sp = Math.hypot(vx, vy);
        if (sp > 6) {
          vx = (vx / sp) * 6;
          vy = (vy / sp) * 6;
        }
        sx = Math.max(16, Math.min(624, sx + vx));
        sy = Math.max(16, Math.min(464, sy + vy));

        if (step <= 6 || step % 2 === 0) {
          for (const h of hazards) {
            const hx = h.x + h.vx * step;
            const hy = h.y + h.vy * step;
            const ex = sx - hx;
            const ey = sy - hy;
            const pad = h.r + (step <= 4 ? 14 : 8);
            const d2 = ex * ex + ey * ey;
            if (d2 < pad * pad) {
              const pen = pad - Math.sqrt(d2);
              score -= pen * pen * (step <= 4 ? 150 : 35);
            }
          }
        }
      }

      score -= Math.abs(sx - aimX) * 0.9 + Math.abs(sy - aimY) * 0.5;
      if (sx < 36 || sx > 604) score -= 35;
      if (sy < 120 || sy > 448) score -= 35;
      if (score > bestScore) {
        bestScore = score;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  const alarm0 = gp.alarm[0] ?? 20;
  const reload = Number(p.vars.reload ?? 0);
  const onBeat = alarm0 < 5 || alarm0 > 34;

  // On beat: wipe enemy bullets with C if any are close/numerous, or launch homing bombs with X when off-axis.
  let tapC = false;
  let tapX = false;
  if (onBeat && reload === 0) {
    if (nearestBulletDistSq < 115 * 115 || ebulletCount >= 8) {
      tapC = true;
    } else if (activeEnemies.length > 0 && !activeEnemies.some((e) => Math.abs(e.x - p.x) < 40 && e.y < p.y)) {
      tapX = true;
    }
  }

  return { dx: bestDx, dy: bestDy, fireZ: !tapC && !tapX, tapX, tapC };
}

describe("MinuBeat", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens in room0 asking for a name", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.game.globals.name).toBe("");
    expect(t.all("player").length).toBe(0);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("rhythm metronome (alarm[0]=40): beat sounds, F1/F3 toggles, scale pulse, off-beat penalty, and on-beat X bombs & C bullet clear", () => {
    const t = play(1);
    enterNameAndStart(t);
    const gp = t.all("gameplay")[0]!;
    const p = t.all("player")[0]!;

    // Step until strictly off-beat (alarm[0] == 20) while player is alive: pressing X is rejected (reload=30, no bombs).
    let guard = 0;
    while (guard++ < 60 && (gp.alarm[0] ?? 0) !== 20) t.game.step();
    expect(t.all("player").length).toBe(1);
    expect(gp.alarm[0]).toBe(20);
    t.tap(VK_X);
    expect(t.all("bomb").length).toBe(0);
    expect(Number(p.vars.reload)).toBeGreaterThanOrEqual(29);

    // Wait for reload to clear and an on-beat window (alarm[0] < 5 || > 34) with an enemy present: pressing X launches 4 bombs.
    guard = 0;
    while (
      guard++ < 120 &&
      !(
        Number(p.vars.reload) === 0 &&
        ((gp.alarm[0] ?? 20) < 5 || (gp.alarm[0] ?? 20) > 34) &&
        t.all("enemy1").length + t.all("enemy2").length + t.all("enemy3").length + t.all("enemy4").length > 0
      )
    ) {
      // Dodge away from any enemy while waiting so player stays alive.
      const { dx, dy } = chooseMinubeatMove(t, p, gp);
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else if (dx > 0) t.game.keyDown(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else if (dy > 0) t.game.keyDown(VK_DOWN);
      t.game.step();
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    expect(t.all("player").length).toBe(1);
    expect(Number(p.vars.reload)).toBe(0);
    t.tap(VK_X);
    expect(t.all("bomb").length).toBe(4);

    // Verify rythm() fires every 40 steps, pulsing player.image_xscale to 1.2 and playing bassl/snarel (vol=1),
    // and F1 toggles global.vol to 0 (playing bass/snare).
    expect(t.game.globals.vol).toBe(1);
    t.audio.played.length = 0;
    let sawPulse = false;
    for (let i = 0; i < 85; i++) {
      const cur = t.all("player")[0];
      if (cur) {
        const { dx, dy } = chooseMinubeatMove(t, cur, gp);
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        t.game.keyUp(VK_DOWN);
        if (dx < 0) t.game.keyDown(VK_LEFT);
        else if (dx > 0) t.game.keyDown(VK_RIGHT);
        if (dy < 0) t.game.keyDown(VK_UP);
        else if (dy > 0) t.game.keyDown(VK_DOWN);
      }
      t.game.step();
      if (cur && cur.image_xscale >= 1.18) sawPulse = true;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    expect(sawPulse).toBe(true);
    expect(t.audio.played).toContain("bassl");
    expect(t.audio.played).toContain("snarel");

    t.tap(VK_F1);
    expect(t.game.globals.vol).toBe(0);
    t.audio.played.length = 0;
    t.steps(85);
    expect(t.audio.played).toContain("bass");
    expect(t.audio.played).toContain("snare");

    // Kill player with Escape (if still alive), test F3 color inversion toggle on title, then Escape quits.
    if (t.all("player").length > 0) {
      t.tap(VK_ESCAPE);
      t.steps(25);
    }
    expect(t.all("player").length).toBe(0);
    expect(t.game.globals.inverted).toBe(0);
    t.tap(VK_F3);
    expect(t.game.globals.inverted).toBe(1);
    t.tap(VK_F3);
    expect(t.game.globals.inverted).toBe(0);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("full playthrough by input alone: all 12 waves (level 0..108) and final boss within 60s, GAMOVER score screen, saves minusettings, restarts, and quits", () => {
    const t = play(1);
    enterNameAndStart(t);
    expect(t.game.globals.name).toBe("ABC");
    expect(t.all("player").length).toBe(1);

    const gp = t.all("gameplay")[0]!;
    const seenEnemies = new Set<string>();
    let sawBoss = false;
    let sawBomb = false;
    let sawBulletClear = false;
    let maxLevel = 0;

    for (let s = 0; s < 5000; s++) {
      const p = t.all("player")[0];
      if (!p) break;

      const lvl = Number(gp.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;

      for (const inst of t.game.room.all) {
        const name = pack.objects[inst.object]!.name;
        if (ENEMY_NAMES.has(name)) seenEnemies.add(name);
        if (name === "boss") sawBoss = true;
        if (name === "bomb") sawBomb = true;
      }

      // Victory condition: bossfight == 1 and boss destroyed while player survives -> GAMOVER banner slides in.
      if (Number(gp.vars.bossfight) === 1 && t.all("boss").length === 0) {
        break;
      }

      const { dx, dy, fireZ, tapX, tapC } = chooseMinubeatMove(t, p, gp);
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else if (dx > 0) t.game.keyDown(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else if (dy > 0) t.game.keyDown(VK_DOWN);
      if (fireZ) t.game.keyDown(VK_Z);
      if (tapC) {
        if (t.all("ebullet").length + t.all("fricbullet").length > 0) sawBulletClear = true;
        t.game.keyDown(VK_C);
      }
      if (tapX) t.game.keyDown(VK_X);

      t.game.step();

      if (tapC) t.game.keyUp(VK_C);
      if (tapX) t.game.keyUp(VK_X);
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    // All 12 waves + final boss defeated before the 60-second timer (timedir < 360) expired.
    expect(maxLevel).toBeGreaterThan(100);
    expect(seenEnemies.has("boss")).toBe(true);
    expect(sawBoss).toBe(true);
    expect(seenEnemies.size).toBeGreaterThanOrEqual(4);
    expect(sawBomb || sawBulletClear).toBe(true);
    expect(Number(gp.vars.bossfight)).toBe(1);
    expect(t.all("boss").length).toBe(0);
    expect(t.all("player").length).toBe(1);
    const pWin = t.all("player")[0]!;
    expect(Number(pWin.vars.timedir)).toBeLessThan(360);
    const winScore = Number(t.game.globals.my_score);
    expect(winScore).toBeGreaterThan(0);

    // Wait for GAMOVER banner (my_y2) to slide down to 160 while player freezes.
    t.steps(30);
    expect(Number(gp.vars.my_y2)).toBeGreaterThanOrEqual(160);
    expect(pWin.speed).toBe(0);

    // Pressing Enter records the new highscore to "minusettings" and destroys player back to title.
    t.tap(VK_ENTER);
    expect(t.game.globals.highscore).toBe(winScore);
    const saved = readStoredFile(t.storage, "minusettings");
    expect(saved).not.toBeNull();
    expect(saved!).toContain(String(winScore));
    expect(saved!).toContain("ABC");
    expect(t.all("player").length).toBe(0);

    // Pressing Enter again cleanly restarts a fresh run, then Escape kills player and quits.
    t.tap(VK_ENTER);
    t.steps(45);
    expect(t.all("player").length).toBe(1);
    expect(Number(gp.vars.level)).toBeLessThanOrEqual(18);
    expect(Number(gp.vars.bossfight)).toBe(0);

    t.tap(VK_ESCAPE);
    t.steps(25);
    expect(t.all("player").length).toBe(0);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  }, 30000);

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      expect(t.room()).toBe(roomName);
      enterNameAndStart(t);
      for (let s = 0; s < 600; s++) {
        if (s % 20 === 0) t.game.keyDown(VK_Z);
        if (s % 20 === 10) t.game.keyUp(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
    }
  });
});
