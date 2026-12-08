import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, SilentMusic, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;
const VK_F1 = 112;
const VK_F2 = 113;

const C_RED = 255;
const C_WHITE = 0xffffff;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new NullGfx();
  const storage = new MemoryStorage();
  const music = new SilentMusic();
  let ended = false;
  const game = new Game(pack, { gfx, storage, music, seed, onEnd: () => (ended = true) });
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
  return { game, gfx, storage, music, names, all, one, room, tap, steps, ended: () => ended };
}

describe("The Design", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the title/telemetry screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.one("p1")).toBeUndefined();
    expect(t.one("p2")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("F1 toggles help, Enter spawns p1 and p2, arrows/WASD/Space work", () => {
    const t = play();
    const gp = t.one("gameplay")!;
    expect(gp.vars.help).toBe(0);
    t.tap(VK_F1);
    expect(gp.vars.help).toBe(1);
    t.tap(VK_F1);
    expect(gp.vars.help).toBe(0);

    t.tap(VK_ENTER);
    const p1 = t.one("p1")!;
    const p2 = t.one("p2")!;
    expect(p1).toBeDefined();
    expect(p2).toBeDefined();

    const p1x = p1.x;
    const p2x = p2.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_A);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_A);
    expect(p1.x).toBeGreaterThan(p1x);
    expect(p2.x).toBeLessThan(p2x);

    t.tap(VK_SPACE);
    expect(t.all("bullet").length).toBeGreaterThan(0);
    expect(Number(gp.vars.shots)).toBeGreaterThan(0);
  });

  test("colliding with an enemy kills both ships and Enter restarts", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    let guard = 0;
    while (t.one("p1") && guard++ < 4000) t.game.step();
    expect(t.one("p1")).toBeUndefined();
    expect(t.one("dead_p1")).toBeDefined();
    t.tap(VK_ENTER);
    expect(t.one("p1")).toBeDefined();
    expect(t.one("p2")).toBeDefined();
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (!t.one("p1")) t.tap(VK_ENTER);
        if (s % 10 === 0) t.game.keyDown(VK_SPACE);
        if (s % 10 === 4) t.game.keyUp(VK_SPACE);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 20) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_D);
        if (s % 60 === 50) t.game.keyUp(VK_D);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("p1")) t.tap(VK_ENTER);
      if (s % 12 === 0) t.game.keyDown(VK_SPACE);
      if (s % 12 === 5) t.game.keyUp(VK_SPACE);
      if (s % 90 === 0) t.game.keyDown(VK_RIGHT);
      if (s % 90 === 25) t.game.keyUp(VK_RIGHT);
      if (s % 90 === 45) t.game.keyDown(VK_LEFT);
      if (s % 90 === 70) t.game.keyUp(VK_LEFT);
      if (s % 110 === 0) t.game.keyDown(VK_W);
      if (s % 110 === 20) t.game.keyUp(VK_W);
      if (s % 110 === 55) t.game.keyDown(VK_S);
      if (s % 110 === 75) t.game.keyUp(VK_S);
      if (s % 130 === 0) t.game.keyDown(VK_UP);
      if (s % 130 === 20) t.game.keyUp(VK_UP);
      if (s % 130 === 65) t.game.keyDown(VK_DOWN);
      if (s % 130 === 85) t.game.keyUp(VK_DOWN);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("p1")).toBe(true);
    expect(seen.has("p2")).toBe(true);
    expect(seen.has("enemy1")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("full content playthrough by input alone: both enemies, deflection, all 3 powerups, F2 music stop, highscore save and restart", () => {
    const t = play(1);
    const objNames = pack.objects.map((o) => o?.name ?? "");

    const steerShip = (
      ship: Instance,
      tx: number,
      ty: number,
      hazards: Instance[],
      left: number,
      right: number,
      up: number,
      down: number,
    ) => {
      let bestScore = -1e18;
      let bestDx = 0;
      let bestDy = 0;
      for (const dx of [-2, 0, 2]) {
        for (const dy of [-2, 0, 2]) {
          const nx = Math.max(16, Math.min(624, ship.x + dx));
          const ny = Math.max(16, Math.min(464, ship.y + dy));
          let minD = 1e9;
          for (const hz of hazards) {
            for (let k = 1; k <= 5; k++) {
              const hx = hz.x + hz.hspeed * k;
              const hy = hz.y + hz.vspeed * k;
              const d = Math.hypot(nx + dx * (k - 1) - hx, ny + dy * (k - 1) - hy);
              if (d < minD) minD = d;
            }
          }
          let sc = -Math.hypot(nx - tx, ny - ty);
          if (minD < 32) sc -= (32 - minD) * 150;
          else if (minD < 52) sc -= (52 - minD) * 12;
          if (sc > bestScore) {
            bestScore = sc;
            bestDx = dx;
            bestDy = dy;
          }
        }
      }
      if (bestDx < 0) t.game.keyDown(left);
      else t.game.keyUp(left);
      if (bestDx > 0) t.game.keyDown(right);
      else t.game.keyUp(right);
      if (bestDy < 0) t.game.keyDown(up);
      else t.game.keyUp(up);
      if (bestDy > 0) t.game.keyDown(down);
      else t.game.keyUp(down);
    };

    // Music starts playing in gameplay Create; F2 invokes jbfmod_stop_song(1).
    t.tap(VK_F2);
    expect(t.music.isPlaying(1)).toBe(false);

    // Enter spawns p1 and p2.
    t.tap(VK_ENTER);

    let enemy1Kills = 0;
    let enemy2Kills = 0;
    let sawRedBullet = false;
    let sawThreeshot = false;
    let sawElectro = false;
    let sawLaser = false;
    let sawLaserRelease = false;
    let prevE1Ids = new Set<number>();
    let prevE2Ids = new Set<number>();
    let prevThreeshot = 0;
    let prevElectro = 0;
    let peakScore = 0;
    let phase: "play" | "die" | "done" = "play";

    for (let s = 0; s < 45000; s++) {
      const gp = t.one("gameplay")!;
      const p1 = t.one("p1");
      const p2 = t.one("p2");

      if (!p1 || !p2) {
        if (phase === "die") {
          phase = "done";
          break;
        }
        // Let gameplay.alarm[0]=2 fire to record highscore before restarting.
        t.steps(3);
        t.tap(VK_ENTER);
        prevE1Ids.clear();
        prevE2Ids.clear();
        continue;
      }

      const curE1 = t.all("enemy1");
      const curE2 = t.all("enemy2");
      const curE1Ids = new Set(curE1.map((i) => i.id));
      const curE2Ids = new Set(curE2.map((i) => i.id));
      for (const id of prevE1Ids) if (!curE1Ids.has(id)) enemy1Kills++;
      for (const id of prevE2Ids) if (!curE2Ids.has(id)) enemy2Kills++;
      prevE1Ids = curE1Ids;
      prevE2Ids = curE2Ids;

      const curScore = Number(gp.vars.the_score);
      if (curScore > peakScore) peakScore = curScore;

      const redBullets = t.all("bullet").filter((b) => b.image_blend === C_RED);
      if (redBullets.length > 0) sawRedBullet = true;

      const ts = Number(p1.vars.threeshot ?? 0);
      const el = Number(p2.vars.electro ?? 0);
      const ls = Number(p1.vars.lasershot ?? 0);
      if (ts > 0 && ts < prevThreeshot) sawThreeshot = true;
      if (el > 0 && el < prevElectro) sawElectro = true;
      if (ls > 0 && t.all("laser").length > 0) sawLaser = true;
      prevThreeshot = ts;
      prevElectro = el;

      if (sawLaser && !sawLaserRelease && t.all("laser").length > 0) {
        t.game.keyUp(VK_SPACE);
        t.game.step();
        if (t.all("laser").length === 0) sawLaserRelease = true;
        continue;
      }

      if (
        phase === "play" &&
        enemy1Kills >= 10 &&
        enemy2Kills >= 10 &&
        sawRedBullet &&
        sawThreeshot &&
        sawElectro &&
        sawLaser &&
        sawLaserRelease &&
        curScore >= 300
      ) {
        phase = "die";
      }

      if (phase === "die") {
        const anyE = curE1[0] ?? curE2[0];
        if (anyE) {
          t.game.keyUp(VK_SPACE);
          steerShip(p1, anyE.x, anyE.y, [], VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN);
          steerShip(p2, anyE.x, anyE.y, [], VK_A, VK_D, VK_W, VK_S);
          t.game.step();
          continue;
        }
      }

      const hazards = [...curE1, ...curE2, ...redBullets];
      const powerup = t.one("power_up");
      const whiteTargets = [...curE2, ...curE1.filter((e) => e.image_blend === C_WHITE)];
      const target =
        !sawRedBullet && curE1.some((e) => e.image_blend === C_RED && e.y > 40)
          ? curE1.find((e) => e.image_blend === C_RED && e.y > 40)
          : whiteTargets[0];

      let p1tx = 320;
      let p1ty = 260;
      let p2tx = 320;
      let p2ty = 310;
      let shoot = false;

      if (powerup) {
        p1tx = powerup.x;
        p1ty = powerup.y;
        p2tx = Math.max(40, Math.min(600, p1.x + 80));
        p2ty = Math.max(40, Math.min(440, p1.y));
      } else if (target) {
        const sideY = target.y > 320 ? -1 : 1;
        p1tx = Math.max(40, Math.min(600, target.x));
        p1ty = Math.max(40, Math.min(440, target.y + sideY * 85));
        p2tx = p1tx;
        p2ty = Math.max(40, Math.min(440, p1ty + sideY * 45));
        const angP1 = Math.atan2(-(p1.y - p2.y), p1.x - p2.x);
        const angToT = Math.atan2(-(target.y - p1.y), target.x - p1.x);
        let diff = Math.abs(angP1 - angToT);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;
        if (diff < 0.22 || el > 0 || ls > 0 || ts > 0) shoot = true;
      }

      steerShip(p1, p1tx, p1ty, hazards, VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN);
      steerShip(p2, p2tx, p2ty, hazards, VK_A, VK_D, VK_W, VK_S);
      if (shoot) t.game.keyDown(VK_SPACE);
      else t.game.keyUp(VK_SPACE);
      t.game.step();
    }

    // Release movement keys after death and wait for gameplay.alarm[0]=2 to save highscore.
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_A, VK_D, VK_W, VK_S, VK_SPACE]) t.game.keyUp(vk);
    t.steps(5);

    expect(phase).toBe("done");
    expect(enemy1Kills).toBeGreaterThanOrEqual(10);
    expect(enemy2Kills).toBeGreaterThanOrEqual(10);
    expect(sawRedBullet).toBe(true);
    expect(sawThreeshot).toBe(true);
    expect(sawElectro).toBe(true);
    expect(sawLaser).toBe(true);
    expect(sawLaserRelease).toBe(true);
    expect(t.one("dead_p1")).toBeDefined();
    expect(t.one("dead_p2")).toBeDefined();

    const gp = t.one("gameplay")!;
    const savedHighscore = Number(gp.vars.highscore);
    expect(savedHighscore).toBeGreaterThanOrEqual(300);
    expect(savedHighscore).toBe(peakScore);
    expect(Number(gp.vars.hits)).toBeGreaterThan(0);
    expect(Number(gp.vars.rate)).toBeGreaterThan(0);

    const controlsKey = t.storage.keys().find((k) => k.toLowerCase().endsWith("controls.dat"));
    expect(controlsKey).toBeDefined();
    expect(t.storage.get(controlsKey!)?.trim()).toBe(String(savedHighscore));

    // A fresh session sharing storage reads back highscore from controls.dat.
    const reload = new Game(pack, { gfx: new NullGfx(), storage: t.storage, seed: 1 });
    reload.start();
    const reloadedGp = reload.room.all.find((i) => objNames[i.object] === "gameplay")!;
    expect(Number(reloadedGp.vars.highscore)).toBe(savedHighscore);

    // Pressing Enter resets run telemetry while preserving highscore and respawning p1/p2.
    t.tap(VK_ENTER);
    expect(t.one("p1")).toBeDefined();
    expect(t.one("p2")).toBeDefined();
    expect(t.one("dead_p1")).toBeUndefined();
    expect(t.one("dead_p2")).toBeUndefined();
    expect(gp.vars.my_score).toBe(0);
    expect(gp.vars.the_score).toBe(0);
    expect(gp.vars.shots).toBe(0);
    expect(gp.vars.hits).toBe(0);
    expect(gp.vars.rate).toBe(0);
    expect(Number(gp.vars.highscore)).toBe(savedHighscore);
    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t.ended()).toBe(false);
  }, 30_000);
});
