import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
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
  return { game, gfx, storage, names, all, one, room, tap, steps, ended: () => ended };
}

const PILOT_MOVES: readonly (readonly [number, number])[] = [
  [0, 0],
  [-3, 0],
  [3, 0],
  [0, -3],
  [0, 3],
  [-3, -3],
  [3, -3],
  [-3, 3],
  [3, 3],
];

/** Chooses one step of keyboard inputs for Fractal Fighter by reading room state only. */
function stepPilot(game: Game, objNames: string[], step: number): void {
  const p = game.room.all.find((i) => objNames[i.object] === "player");
  if (!p) {
    game.step();
    return;
  }
  const menu = game.room.all.find((i) => objNames[i.object] === "menu")!;
  if ((menu.vars.gameover as number) === 1) {
    game.keyUp(VK_LEFT);
    game.keyUp(VK_UP);
    game.keyUp(VK_RIGHT);
    game.keyUp(VK_DOWN);
    game.keyUp(VK_Z);
    game.keyUp(VK_X);
    game.keyUp(VK_C);
    game.step();
    return;
  }
  if (p.speed > 0) {
    game.step();
    return;
  }

  const H = 14;
  const splitT = 5;
  const invuln = ((p.vars.invisible as number) ?? 0) > 4;

  const pts: { xs: number[]; ys: number[]; r: number }[] = [];
  const rays: { x: number; y: number; dx: number; dy: number; r: number; tStart: number; tEnd: number }[] = [];

  if (!invuln) {
    for (const inst of game.room.all) {
      const n = objNames[inst.object]!;
      if (n === "bullet") {
        if (inst.y < 360 && inst.vspeed <= 0) continue;
        const xs = new Array<number>(H + 1);
        const ys = new Array<number>(H + 1);
        for (let k = 0; k <= H; k++) {
          xs[k] = inst.x + inst.hspeed * k;
          ys[k] = inst.y + inst.vspeed * k;
        }
        pts.push({ xs, ys, r: 9 });
      } else if (n === "hbullet") {
        const xs = new Array<number>(H + 1);
        const ys = new Array<number>(H + 1);
        let x = inst.x;
        let y = inst.y;
        let vx = inst.hspeed;
        let vy = inst.vspeed;
        let rel = (inst.vars.reload as number) ?? 0;
        let hom = (inst.vars.homing as number) ?? 0;
        xs[0] = x;
        ys[0] = y;
        for (let k = 1; k <= H; k++) {
          if (rel > 0) {
            rel--;
          } else if (hom > 0) {
            hom--;
            const ang = Math.atan2(p.y - y, p.x - x);
            vx += 0.14 * Math.cos(ang);
            vy += 0.14 * Math.sin(ang);
          }
          x += vx;
          y += vy;
          xs[k] = x;
          ys[k] = y;
        }
        pts.push({ xs, ys, r: 16 });
      } else if (n === "enemy_laser") {
        const rad = (inst.image_angle * Math.PI) / 180;
        rays.push({ x: inst.x, y: inst.y, dx: Math.cos(rad), dy: -Math.sin(rad), r: 24, tStart: 1, tEnd: H });
      } else if (n === "laser_grow") {
        const idx = inst.image_index;
        if (idx >= 2 && idx <= 20) {
          const masterId = inst.vars.master as number;
          const m = game.room.all.find((i) => i.id === masterId);
          if (m) {
            const rad = (m.image_angle * Math.PI) / 180;
            const tStart = Math.max(1, Math.floor(15 - idx));
            rays.push({ x: inst.x, y: inst.y, dx: Math.cos(rad), dy: -Math.sin(rad), r: 28, tStart, tEnd: H });
          }
        }
      }
    }
  }

  const guns = game.room.all.filter((i) => objNames[i.object] === "gun" && i.image_alpha >= 0.9);
  const segs = game.room.all.filter((i) => objNames[i.object] === "segment" && i.gravity === 0 && i.image_alpha >= 0.9);
  const s3 = segs.filter((i) => i.vars.split === 3);
  const s2 = segs.filter((i) => i.vars.split === 2);
  const s1 = segs.filter((i) => i.vars.split === 1);
  const tm = game.room.all.find((i) => objNames[i.object] === "targetmark");

  let targetX = 320;
  const targetY = 550;
  let fireC = false;
  let fireX = false;
  let fireZ = false;
  const targets = guns.length > 0 ? guns : s3.length > 0 ? s3 : s2.length > 0 ? s2 : s1;

  if (tm && (tm.vars.shot as number) === 0 && tm.x >= 99 && tm.x <= 541) {
    targetX = Math.max(102, Math.min(538, tm.x));
    if ((tm.vars.reload as number) > 0) fireC = true;
  } else if (targets.length > 0) {
    let bestDx = 1e9;
    for (const t of targets) {
      const rad = (t.image_angle * Math.PI) / 180;
      const len = objNames[t.object] === "gun" ? 8 : t.vars.split === 3 ? 16 : t.vars.split === 2 ? 32 : 56;
      const tx = t.x + len * Math.cos(rad);
      const d = Math.abs(tx - p.x);
      if (d < bestDx) {
        bestDx = d;
        targetX = Math.max(102, Math.min(538, tx));
      }
    }
    if (!tm && guns.length === 0 && s3.length === 0) fireC = true;
  }

  if ((p.vars.reload as number) === 0 && targets.length > 0) {
    const aligned = Math.abs(p.x - targetX) < 18;
    if (aligned && (guns.length > 0 || step % 2 === 0)) fireX = true;
    else fireZ = true;
  }

  let bestScore = -1e18;
  let bestM1 = 0;
  for (let i1 = 0; i1 < PILOT_MOVES.length; i1++) {
    const [dx1, dy1] = PILOT_MOVES[i1]!;
    const x1 = Math.max(99, Math.min(541, p.x + dx1));
    const y1 = Math.max(450, Math.min(590, p.y + dy1));
    let x = p.x;
    let y = p.y;
    let hitT1 = 999;
    let minClear1 = 1e9;
    for (let k = 1; k <= splitT; k++) {
      x = Math.max(99, Math.min(541, x + dx1));
      y = Math.max(450, Math.min(590, y + dy1));
      for (let h = 0; h < pts.length; h++) {
        const hz = pts[h]!;
        const d = Math.hypot(x - hz.xs[k]!, y - hz.ys[k]!) - hz.r;
        if (d < 0 && hitT1 === 999) hitT1 = k;
        if (d < minClear1) minClear1 = d;
      }
      for (let h = 0; h < rays.length; h++) {
        const ry = rays[h]!;
        if (k < ry.tStart || k > ry.tEnd) continue;
        const proj = (x - ry.x) * ry.dx + (y - ry.y) * ry.dy;
        if (proj < -10 || proj > 800) continue;
        const perp = Math.abs((x - ry.x) * -ry.dy + (y - ry.y) * ry.dx) - ry.r;
        if (perp < 0 && hitT1 === 999) hitT1 = k;
        if (perp < minClear1) minClear1 = perp;
      }
      if (hitT1 !== 999) break;
    }
    if (hitT1 !== 999) {
      const sc = -1e9 + hitT1 * 1e6 + minClear1 * 100;
      if (sc > bestScore) {
        bestScore = sc;
        bestM1 = i1;
      }
      continue;
    }
    for (let i2 = 0; i2 < PILOT_MOVES.length; i2++) {
      const [dx2, dy2] = PILOT_MOVES[i2]!;
      let x2 = x;
      let y2 = y;
      let hitT2 = 999;
      let minClear = minClear1;
      for (let k = splitT + 1; k <= H; k++) {
        x2 = Math.max(99, Math.min(541, x2 + dx2));
        y2 = Math.max(450, Math.min(590, y2 + dy2));
        for (let h = 0; h < pts.length; h++) {
          const hz = pts[h]!;
          const d = Math.hypot(x2 - hz.xs[k]!, y2 - hz.ys[k]!) - hz.r;
          if (d < 0 && hitT2 === 999) hitT2 = k;
          if (d < minClear) minClear = d;
        }
        for (let h = 0; h < rays.length; h++) {
          const ry = rays[h]!;
          if (k < ry.tStart || k > ry.tEnd) continue;
          const proj = (x2 - ry.x) * ry.dx + (y2 - ry.y) * ry.dy;
          if (proj < -10 || proj > 800) continue;
          const perp = Math.abs((x2 - ry.x) * -ry.dy + (y2 - ry.y) * ry.dx) - ry.r;
          if (perp < 0 && hitT2 === 999) hitT2 = k;
          if (perp < minClear) minClear = perp;
        }
        if (hitT2 !== 999) break;
      }
      const sc =
        hitT2 !== 999
          ? -1e9 + hitT2 * 1e6 + minClear * 100
          : -Math.hypot(x1 - targetX, y1 - targetY) + Math.min(minClear, 24) * 0.5;
      if (sc > bestScore) {
        bestScore = sc;
        bestM1 = i1;
      }
    }
  }

  const [dx, dy] = PILOT_MOVES[bestM1]!;
  if (dx < 0) game.keyDown(VK_LEFT);
  else game.keyUp(VK_LEFT);
  if (dx > 0) game.keyDown(VK_RIGHT);
  else game.keyUp(VK_RIGHT);
  if (dy < 0) game.keyDown(VK_UP);
  else game.keyUp(VK_UP);
  if (dy > 0) game.keyDown(VK_DOWN);
  else game.keyUp(VK_DOWN);
  if (fireX) {
    game.keyDown(VK_X);
    game.keyUp(VK_Z);
  } else if (fireZ) {
    game.keyDown(VK_Z);
    game.keyUp(VK_X);
  } else {
    game.keyUp(VK_X);
    game.keyUp(VK_Z);
  }
  if (fireC) game.keyDown(VK_C);
  else game.keyUp(VK_C);
  game.step();
  if (fireC) game.keyUp(VK_C);
}

describe("Fractal Fighter", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the menu screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.names()).toEqual(expect.arrayContaining(["bg_obj", "menu"]));
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 600]);
  });

  test("menu navigation, starting play, controls, and exit", () => {
    const t = play();
    const menu = t.one("menu")!;
    expect(menu.vars.level).toBe(0);
    expect(menu.vars.select).toBe(0);

    // Selecting EXIT GAME ends the game.
    t.tap(VK_DOWN);
    t.tap(VK_DOWN);
    expect(menu.vars.select).toBe(2);
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);

    // Starting normal mode: Enter to ship count, Up to add a life, Enter to start.
    const t2 = play();
    const menu2 = t2.one("menu")!;
    t2.tap(VK_ENTER);
    expect(menu2.vars.level).toBe(1);
    t2.tap(VK_UP);
    expect(menu2.vars.my_lives).toBe(1);
    t2.tap(VK_ENTER);

    const player = t2.one("player")!;
    expect(player).toBeDefined();
    // Wait for intro slide and enemy1 spawn.
    t2.steps(120);
    expect(t2.one("enemy1")).toBeDefined();
    expect(t2.all("segment").length).toBeGreaterThan(0);

    // Move left, shoot bullets (Z), fire laser (X), target (C).
    const x0 = player.x;
    t2.game.keyDown(VK_LEFT);
    t2.steps(10);
    t2.game.keyUp(VK_LEFT);
    expect(player.x).toBeLessThan(x0);

    t2.tap(VK_Z);
    expect(t2.all("pbullet").length).toBeGreaterThan(0);
    t2.steps(10);
    t2.tap(VK_X);
    expect(t2.all("laser").length).toBeGreaterThan(0);
    t2.tap(VK_C);
    expect(t2.all("targetmark").length).toBe(1);
  });

  test("losing all lives returns to the menu", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.tap(VK_ENTER); // 0 extra lives -> 1 ship total
    expect(t.one("player")).toBeDefined();
    // Stand still in the firing lane until destroyed by enemy fire.
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();
    // Menu slides back in (my_dir decreases toward 0).
    t.steps(100);
    expect(t.one("menu")!.vars.my_dir).toBe(0);
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_Z);
        if (s % 40 === 10) t.game.keyUp(VK_Z);
        if (s % 90 === 0) t.game.keyDown(VK_LEFT);
        if (s % 90 === 20) t.game.keyUp(VK_LEFT);
        if (s % 90 === 45) t.game.keyDown(VK_RIGHT);
        if (s % 90 === 65) t.game.keyUp(VK_RIGHT);
        if (s % 120 === 0) t.tap(VK_C);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player") && t.one("menu")!.vars.my_dir === 0 && !t.one("enemy")) {
        t.tap(VK_ENTER);
        t.tap(VK_ENTER);
      }
      if (s % 12 === 0) t.game.keyDown(VK_Z);
      if (s % 12 === 4) t.game.keyUp(VK_Z);
      if (s % 130 === 0) t.game.keyDown(VK_X);
      if (s % 130 === 2) t.game.keyUp(VK_X);
      if (s % 80 === 0) t.game.keyDown(VK_C);
      if (s % 80 === 2) t.game.keyUp(VK_C);
      if (s % 100 === 0) t.game.keyDown(VK_LEFT);
      if (s % 100 === 30) t.game.keyUp(VK_LEFT);
      if (s % 100 === 50) t.game.keyDown(VK_RIGHT);
      if (s % 100 === 80) t.game.keyUp(VK_RIGHT);
      t.game.step();
      if (s % 20 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("enemy1")).toBe(true);
    expect(seen.has("pbullet")).toBe(true);
    expect(seen.has("laser")).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("full Normal Mode playthrough by input alone: enemy1 through enemy10 to victory and highscore save", () => {
    const t = play(1);
    const objNames = pack.objects.map((o) => o?.name ?? "");

    // Normal Mode (select=0), 5 ships (my_lives=4 via 4 Up taps).
    t.tap(VK_ENTER);
    for (let i = 0; i < 4; i++) t.tap(VK_UP);
    expect(t.one("menu")!.vars.my_lives).toBe(4);
    t.tap(VK_ENTER);

    const bossesSeen: string[] = [];
    const weaponsSeen = new Set<string>();
    const hazardsSeen = new Set<string>();
    let won = false;

    for (let s = 0; s < 50000; s++) {
      const menu = t.one("menu")!;
      const p = t.one("player");
      for (const inst of t.game.room.all) {
        const n = objNames[inst.object]!;
        if (n.startsWith("enemy") && n !== "enemy_laser" && !bossesSeen.includes(n)) {
          bossesSeen.push(n);
        }
        if (n === "pbullet" || n === "laser" || n === "homingshot") weaponsSeen.add(n);
        if (n === "bullet" || n === "hbullet" || n === "enemy_laser") hazardsSeen.add(n);
      }
      if (menu.vars.gameover === 1 && !p) {
        won = true;
        break;
      }
      if (!p) break;
      stepPilot(t.game, objNames, s);
    }

    expect(won).toBe(true);
    expect(bossesSeen).toEqual([
      "enemy1",
      "enemy2",
      "enemy3",
      "enemy4",
      "enemy5",
      "enemy6",
      "enemy7",
      "enemy8",
      "enemy9",
      "enemy10",
    ]);
    expect(weaponsSeen.has("pbullet")).toBe(true);
    expect(weaponsSeen.has("laser")).toBe(true);
    expect(weaponsSeen.has("homingshot")).toBe(true);
    expect(hazardsSeen.has("bullet")).toBe(true);
    expect(hazardsSeen.has("hbullet")).toBe(true);
    expect(hazardsSeen.has("enemy_laser")).toBe(true);

    const menu = t.one("menu")!;
    expect(menu.vars.gameover).toBe(1);
    expect(t.one("player")).toBeUndefined();
    expect(t.one("enemy10")).toBeUndefined();
    expect(Number(menu.vars.my_score)).toBeGreaterThan(0);

    // Menu slides back in (my_dir decreases 2/step from 180 to 0) showing game_over banner.
    t.steps(100);
    expect(menu.vars.my_dir).toBe(0);
    expect(menu.vars.gameover).toBe(1);
    const winningScore = Number(menu.vars.my_score);

    // Starting a new run from the victory menu triggers save_score() -> config.dat.
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    expect(Number(menu.vars.highscore)).toBe(winningScore);
    const configKey = t.storage.keys().find((k) => k.toLowerCase().endsWith("config.dat"));
    expect(configKey).toBeDefined();
    expect(t.storage.get(configKey!)?.trim()).toBe(String(winningScore));

    // A fresh session sharing storage reads back the saved highscore via load_score().
    const reload = new Game(pack, { gfx: new NullGfx(), storage: t.storage, seed: 1 });
    reload.start();
    const reloadedMenu = reload.room.all.find((i) => objNames[i.object] === "menu")!;
    expect(Number(reloadedMenu.vars.highscore)).toBe(winningScore);

    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t.ended()).toBe(false);
  }, 30_000);

  test("Random Mode by input alone defeats a random_enemy and spawns the next", () => {
    const t = play(1);
    const objNames = pack.objects.map((o) => o?.name ?? "");

    // Select RANDOM MODE (select=1), 5 ships (my_lives=4).
    t.tap(VK_DOWN);
    expect(t.one("menu")!.vars.select).toBe(1);
    t.tap(VK_ENTER);
    for (let i = 0; i < 4; i++) t.tap(VK_UP);
    t.tap(VK_ENTER);

    const seenRandomIds = new Set<number>();
    for (let s = 0; s < 15000; s++) {
      for (const re of t.all("random_enemy")) seenRandomIds.add(re.id);
      if (seenRandomIds.size >= 2) break;
      if (!t.one("player")) break;
      stepPilot(t.game, objNames, s);
    }

    expect(seenRandomIds.size).toBeGreaterThanOrEqual(2);
    expect(t.one("player")).toBeDefined();
    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t.ended()).toBe(false);
  });
});
