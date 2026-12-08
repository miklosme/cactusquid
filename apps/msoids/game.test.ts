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
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_A = 65;
const VK_C = 67;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(
  seed = 1,
  opts: { storage?: MemoryStorage; host?: NullHost; music?: SilentMusic } = {},
) {
  const gfx = new NullGfx();
  const storage = opts.storage ?? new MemoryStorage();
  const host = opts.host ?? new NullHost();
  const music = opts.music ?? new SilentMusic(pack.music);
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
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, storage, host, music, names, all, one, room, tap, steps, exec, ended: () => ended };
}

function enterNameAndStart(t: ReturnType<typeof play>, name = "TEST") {
  for (const ch of name) t.tap(ch.charCodeAt(0), ch);
  t.tap(VK_ENTER);
  t.steps(5); // room_restart brings back cn_piece title
  t.tap(VK_ENTER); // starts play, spawns tank
}

/**
 * Closed-loop input planner for msoids (`room1`).
 * Evaluates all 9 WASD movement combinations against projected comet trajectories over the next
 * 10 steps (including each comet's scaled bounding radius) and aims bullets with linear lead.
 */
function stepMsoidsPlanner(t: ReturnType<typeof play>, stepIdx: number) {
  const tank = t.one("tank");
  if (!tank) return;
  const comets = t.all("comet");

  // Evaluate 9 candidate (dx, dy) moves per step (tank moves 12px/step within (0, 640) x (0, 480)).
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

  // Precompute comet velocities (direction in GM degrees: 0=right, 90=up).
  const cdata = comets.map((c) => {
    const rad = (c.direction * Math.PI) / 180;
    return {
      x: c.x,
      y: c.y,
      vx: Math.cos(rad) * c.speed,
      vy: -Math.sin(rad) * c.speed,
      // Sprite0 is 32x32 centered (half=16), scaled by image_xscale; add diagonal + safety margin.
      rad: Math.max(16, c.image_xscale * 23) + 28,
    };
  });

  let bestDir = dirs[0]!;
  let bestScore = -Infinity;

  for (const d of dirs) {
    const nx = tank.x + d[0] * 12;
    const ny = tank.y + d[1] * 12;
    if (nx <= 12 || nx >= 628 || ny <= 12 || ny >= 468) continue;

    let score = 0;
    // Prefer staying near the arena interior so escape routes remain open on all sides.
    const centerDist = Math.hypot(nx - 320, ny - 240);
    score -= centerDist * 0.08;
    const edgeMargin = Math.min(nx, 640 - nx, ny, 480 - ny);
    if (edgeMargin < 70) score -= (70 - edgeMargin) * 4;

    // Project both tank (assuming continuation or stop) and comets over horizon t = 1..10.
    for (const c of cdata) {
      // Quick cull for far-away comets (> 450px away).
      if (Math.abs(c.x - nx) > 450 || Math.abs(c.y - ny) > 450) continue;
      let minClear = Infinity;
      for (let k = 1; k <= 10; k++) {
        const cx = c.x + c.vx * k;
        const cy = c.y + c.vy * k;
        const dist = Math.hypot(cx - nx, cy - ny);
        const clear = dist - c.rad;
        if (clear < minClear) minClear = clear;
      }
      if (minClear < 0) {
        score -= 100000 - minClear * 2000;
      } else if (minClear < 90) {
        score -= (90 - minClear) * (90 - minClear) * 0.6;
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

  // Aim at the closest on-screen/approaching comet with bullet lead (bullet speed = 48 px/step).
  let target: (typeof cdata)[number] | null = null;
  let bestDist = Infinity;
  for (const c of cdata) {
    if (c.x < -120 || c.x > 760 || c.y < -120 || c.y > 600) continue;
    const dist = Math.hypot(c.x - tank.x, c.y - tank.y);
    if (dist < bestDist) {
      bestDist = dist;
      target = c;
    }
  }
  if (target) {
    const lead = Math.min(10, Math.max(0, (bestDist - 48) / 48));
    t.game.mouseMove(target.x + target.vx * lead, target.y + target.vy * lead);
  } else {
    t.game.mouseMove(320, 240);
  }

  // Tap mouse button 1 so `global_left_released` resets `maxreload = 0` every cycle.
  if (stepIdx % 2 === 0) t.game.mouseDown(1);
  else t.game.mouseUp(1);

  t.game.step();
}

describe("msoids", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(3);
  });

  test("it opens on the name entry prompt in room1", () => {
    const t = play();
    expect(t.room()).toBe("room1");
    expect(t.one("gameplay")).toBeDefined();
    expect(t.game.globals.name).toBe("");
    expect(t.one("tank")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering name, starting play, WASD/mouse/Space/Escape controls", () => {
    const t = play();
    // Verify name length cap (12 chars) and `#` stripping in gameplay Draw.
    for (const ch of "A#BCDEFGHIJKLMNO") t.tap(ch.charCodeAt(0), ch);
    t.tap(VK_ENTER);
    expect(t.game.globals.name).toBe("ABCDEFGHIJKL");
    t.steps(5);
    expect(t.all("cn_piece").length).toBeGreaterThan(0);

    t.tap(VK_ENTER);
    const tank = t.one("tank")!;
    expect(tank).toBeDefined();

    const x0 = tank.x;
    t.game.keyDown(VK_D);
    t.steps(4);
    t.game.keyUp(VK_D);
    expect(tank.x).toBeGreaterThan(x0);

    t.game.mouseMove(500, 240);
    t.game.mouseDown(1);
    t.steps(2);
    expect(Number(tank.vars.maxreload)).toBeGreaterThan(0);
    t.game.mouseUp(1);
    t.steps(1);
    expect(Number(tank.vars.maxreload)).toBe(0);
    expect(t.all("bullet").length).toBeGreaterThan(0);

    // Space randomizes palette colors.
    const bgBefore = t.game.room.bgColor;
    t.tap(VK_SPACE);
    expect(t.game.room.bgColor).not.toBe(bgBefore);

    // jbfmod loads and loops test.xm on game_start and stops it on Escape.
    expect(t.music.isPlaying(1)).toBe(true);
    expect(t.music.isLooping(1)).toBe(true);
    t.tap(VK_ESCAPE);
    expect(t.music.isPlaying(1)).toBe(false);
    expect(t.ended()).toBe(true);
  });

  test("plays by input to the comspeed=15 cap, destroys all comet split tiers, saves highscore and reloads profile", () => {
    const storage = new MemoryStorage();
    const t = play(1, { storage });
    enterNameAndStart(t, "PLAYER1");
    expect(t.game.globals.name).toBe("PLAYER1");
    expect(t.one("tank")).toBeDefined();
    expect(Number(t.one("tank")!.vars.comspeed)).toBeLessThan(8.1);

    // Track comet size tiers observed and destroyed:
    // large (> 2, splits to medium), medium (1 < scale <= 2, splits to small), small (<= 1, no split).
    let destroyedLarge = 0;
    let destroyedMedium = 0;
    let destroyedSmall = 0;
    let sawExplosion = false;
    let reachedSpeedCap = false;
    let prevComets = new Map<number, number>();

    for (let s = 0; s < 3500; s++) {
      const tank = t.one("tank");
      if (!tank) break;
      const scoreBefore = Number(t.game.globals.my_score ?? 0);
      stepMsoidsPlanner(t, s);
      const scoreAfter = Number(t.game.globals.my_score ?? 0);

      const curComets = new Map<number, number>();
      for (const c of t.all("comet")) curComets.set(c.id, c.image_xscale);
      if (scoreAfter > scoreBefore) {
        // Count comet tiers that disappeared on a scoring step.
        for (const [id, scale] of prevComets) {
          if (!curComets.has(id)) {
            if (scale > 2) destroyedLarge++;
            else if (scale > 1) destroyedMedium++;
            else destroyedSmall++;
          }
        }
      }
      prevComets = curComets;
      if (t.all("explosion").length > 0) sawExplosion = true;

      const alive = t.one("tank");
      if (alive && Number(alive.vars.comspeed) >= 15) {
        reachedSpeedCap = true;
        if (destroyedLarge > 0 && destroyedMedium > 0 && destroyedSmall > 0 && scoreAfter >= 100) {
          break;
        }
      }
    }

    // Release movement/fire inputs.
    t.game.keyUp(VK_A);
    t.game.keyUp(VK_D);
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_S);
    t.game.mouseUp(1);

    const tankAtCap = t.one("tank")!;
    expect(tankAtCap).toBeDefined();
    expect(reachedSpeedCap).toBe(true);
    expect(Number(tankAtCap.vars.comspeed)).toBeGreaterThanOrEqual(15);
    const cappedSpeed = Number(tankAtCap.vars.comspeed);
    // Verify comspeed stays capped on subsequent comet spawns.
    for (let s = 0; s < 20 && t.one("tank"); s++) stepMsoidsPlanner(t, s);
    t.game.keyUp(VK_A);
    t.game.keyUp(VK_D);
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_S);
    t.game.mouseUp(1);
    expect(Number(t.one("tank")!.vars.comspeed)).toBe(cappedSpeed);
    expect(destroyedLarge).toBeGreaterThan(0);
    expect(destroyedMedium).toBeGreaterThan(0);
    expect(destroyedSmall).toBeGreaterThan(0);
    expect(sawExplosion).toBe(true);
    expect(Number(t.game.globals.my_score)).toBeGreaterThanOrEqual(100);

    // Deliberately collide with an approaching comet by WASD input to verify death + restart.
    let guard = 0;
    while (t.one("tank") && guard++ < 1500) {
      const tk = t.one("tank")!;
      const target = t
        .all("comet")
        .filter((c) => c.x >= 0 && c.x <= 640 && c.y >= 0 && c.y <= 480)
        .sort((a, b) => Math.hypot(a.x - tk.x, a.y - tk.y) - Math.hypot(b.x - tk.x, b.y - tk.y))[0];
      if (target) {
        if (target.x < tk.x - 6) {
          t.game.keyDown(VK_A);
          t.game.keyUp(VK_D);
        } else if (target.x > tk.x + 6) {
          t.game.keyDown(VK_D);
          t.game.keyUp(VK_A);
        } else {
          t.game.keyUp(VK_A);
          t.game.keyUp(VK_D);
        }
        if (target.y < tk.y - 6) {
          t.game.keyDown(VK_W);
          t.game.keyUp(VK_S);
        } else if (target.y > tk.y + 6) {
          t.game.keyDown(VK_S);
          t.game.keyUp(VK_W);
        } else {
          t.game.keyUp(VK_W);
          t.game.keyUp(VK_S);
        }
      }
      t.game.step();
    }
    t.game.keyUp(VK_A);
    t.game.keyUp(VK_D);
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_S);
    expect(t.one("tank")).toBeUndefined();

    // Wait for reload=15 countdown -> remaining comets explode -> room_restart -> title pieces restored.
    t.steps(30);
    expect(t.all("cn_piece").length).toBeGreaterThan(0);

    // Snapshot the final run score after death and room_restart (including any in-flight bullet hits).
    const runScore = Number(t.game.globals.my_score);
    expect(runScore).toBeGreaterThanOrEqual(100);

    // Pressing Enter after a highscore run commits global.highscore, writes "highscore", and starts a new run.
    t.tap(VK_ENTER);
    expect(t.game.globals.highscore).toBe(runScore);
    expect(t.game.globals.my_score).toBe(0);
    expect(t.one("tank")).toBeDefined();

    const storedProfile = storage.keys().find((k) => k.toLowerCase().endsWith("profile"));
    const storedHs = storage.keys().find((k) => k.toLowerCase().endsWith("highscore"));
    expect(storedProfile).toBeDefined();
    expect(storedHs).toBeDefined();
    expect(storage.get(storedProfile!)).toBe("PLAYER1");
    expect(storage.get(storedHs!)).toBe(String(runScore));

    // A fresh session sharing storage skips name entry and loads profile + highscore automatically.
    const t2 = play(2, { storage });
    expect(t2.room()).toBe("room1");
    expect(t2.game.globals.name).toBe("PLAYER1");
    expect(t2.game.globals.highscore).toBe(runScore);
    expect(t2.all("cn_piece").length).toBeGreaterThan(0);
    t2.tap(VK_ESCAPE);
    expect(t2.ended()).toBe(true);
  });

  test("seeded room sweep covers unreachable rooms (room0 prototype and room2 vector editor)", () => {
    // room0 (unused platformer prototype — no room_goto exists anywhere in msoids)
    {
      const t = play(1);
      const r0 = pack.rooms.findIndex((r) => r?.name === "room0");
      t.game.requestRoom(r0);
      t.game.step();
      expect(t.room()).toBe("room0");
      t.tap(VK_C); // unlock movement (mode=0)
      for (let s = 0; s < 400; s++) {
        if (s % 60 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 20) t.game.keyUp(VK_RIGHT);
        if (s % 60 === 30) t.game.keyDown(VK_LEFT);
        if (s % 60 === 50) t.game.keyUp(VK_LEFT);
        if (s % 90 === 0) t.tap(VK_UP);
        t.game.step();
      }
      expect(t.all("rain").length).toBeGreaterThan(0);
      expect(t.ended()).toBe(false);
    }

    // room2 (unused vector_editor room — no room_goto exists anywhere in msoids; exercises get_save_filename)
    {
      const storage = new MemoryStorage();
      const host = new NullHost();
      host.saveFilenameAnswers.push("ship_outline");
      const t = play(1, { storage, host });
      const r2 = pack.rooms.findIndex((r) => r?.name === "room2");
      t.game.requestRoom(r2);
      t.game.step();
      expect(t.room()).toBe("room2");
      expect(t.one("vector_editor")).toBeDefined();

      // Place three vector_points via global left click, then place center with Space.
      for (const [mx, my] of [
        [200, 150],
        [300, 200],
        [250, 300],
      ] as const) {
        t.game.mouseMove(mx, my);
        t.game.mouseDown(1);
        t.game.step();
        t.game.mouseUp(1);
        t.game.step();
      }
      expect(t.all("vector_point").length).toBe(3);

      t.game.mouseMove(250, 220);
      t.tap(VK_SPACE);
      expect(t.one("center")).toBeDefined();

      // Right-click the third point to remove it.
      t.game.mouseMove(250, 300);
      t.game.mouseDown(2);
      t.game.step();
      t.game.mouseUp(2);
      t.game.step();
      expect(t.all("vector_point").length).toBe(2);

      // Press Enter to invoke get_save_filename and export draw_vertex() lines.
      t.tap(VK_ENTER);
      expect(host.saveFilenameCalls.length).toBe(1);
      expect(host.saveFilenameCalls[0]!.filter).toBe("textfiles|*.txt");
      const savedKey = storage.keys().find((k) => k.toLowerCase().endsWith("ship_outline.txt"));
      expect(savedKey).toBeDefined();
      const contents = storage.get(savedKey!) ?? "";
      const vertexLines = contents.trim().split(/\r?\n/);
      expect(vertexLines.length).toBe(2);
      for (const line of vertexLines) {
        expect(line).toContain("draw_vertex(start_x+");
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    enterNameAndStart(t);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("tank")) t.tap(VK_ENTER);
      t.game.mouseMove(320 + Math.cos(s * 0.09) * 250, 240 + Math.sin(s * 0.09) * 200);
      if (s % 6 === 0) t.game.mouseDown(1);
      if (s % 6 === 3) t.game.mouseUp(1);
      if (s % 80 === 0) t.game.keyDown(VK_A);
      if (s % 80 === 15) t.game.keyUp(VK_A);
      if (s % 80 === 20) t.game.keyDown(VK_D);
      if (s % 80 === 35) t.game.keyUp(VK_D);
      if (s % 80 === 40) t.game.keyDown(VK_W);
      if (s % 80 === 55) t.game.keyUp(VK_W);
      if (s % 80 === 60) t.game.keyDown(VK_S);
      if (s % 80 === 75) t.game.keyUp(VK_S);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("tank")).toBe(true);
    expect(seen.has("comet")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  }, 30000);
});
