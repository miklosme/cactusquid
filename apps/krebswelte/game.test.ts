import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, SilentMusic, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_X = 88;
const VK_Z = 90;

const COLS = 40;
const ROWS = 30;
const TILE = 16;

let pack: GamePack;

beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function createHarness(seed = 1, storage = new MemoryStorage()) {
  const gfx = new NullGfx();
  const music = new SilentMusic(pack.music);
  let ended = false;
  const game = new Game(pack, { gfx, music, storage, seed, onEnd: () => (ended = true) });
  game.start();

  const room = () => pack.rooms[game.room.index]!.name;
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const first = (name: string) => all(name)[0];
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n && !ended; i++) game.step();
  };
  const clearKeys = () => {
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X, VK_ENTER]) game.keyUp(vk);
  };
  return { game, gfx, music, storage, room, all, first, tap, steps, clearKeys, ended: () => ended };
}

type Harness = ReturnType<typeof createHarness>;

/** Builds a 40x30 occupancy grid of solid `objWall` tiles in the current room. */
function buildWallGrid(t: Harness): Uint8Array {
  const solid = new Uint8Array(COLS * ROWS);
  for (const w of t.all("objWall")) {
    if (!w.solid) continue;
    const cx = Math.floor(w.x / TILE);
    const cy = Math.floor(w.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) solid[cy * COLS + cx] = 1;
  }
  return solid;
}

/**
 * Finds a sequence of tile waypoints from `(sx, sy)` to `(gx, gy)` on the 40x30 grid.
 * Uses only walks, jumps (up to 4 tiles high, 5 tiles wide) and drops that `objPlayer` can perform.
 */
function findPath(solid: Uint8Array, sx: number, sy: number, gx: number, gy: number): [number, number][] | null {
  const isFree = (x: number, y: number) => x >= 0 && x < COLS && y >= 0 && y < ROWS && solid[y * COLS + x] === 0;
  const hasFloor = (x: number, y: number) => y + 1 < ROWS && solid[(y + 1) * COLS + x] === 1;
  const idx = (x: number, y: number) => y * COLS + x;

  const startX = Math.max(0, Math.min(COLS - 1, sx));
  const startY = Math.max(0, Math.min(ROWS - 1, sy));
  const goalX = Math.max(0, Math.min(COLS - 1, gx));
  const goalY = Math.max(0, Math.min(ROWS - 1, gy));

  const parent = new Int32Array(COLS * ROWS).fill(-1);
  const visited = new Uint8Array(COLS * ROWS);
  const queue: number[] = [];
  const start = idx(startX, startY);
  visited[start] = 1;
  queue.push(start);

  const push = (nx: number, ny: number, from: number) => {
    if (!isFree(nx, ny)) return;
    const ni = idx(nx, ny);
    if (visited[ni]) return;
    visited[ni] = 1;
    parent[ni] = from;
    queue.push(ni);
  };

  let goalIdx = -1;
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]!;
    const x = cur % COLS;
    const y = (cur - x) / COLS;
    if (x === goalX && y === goalY) {
      goalIdx = cur;
      break;
    }

    // Horizontal step (walk or air drift)
    if (isFree(x - 1, y)) push(x - 1, y, cur);
    if (isFree(x + 1, y)) push(x + 1, y, cur);
    // Drop straight down
    if (isFree(x, y + 1)) push(x, y + 1, cur);
    // Step up 1 tile if grounded (or jump from floor up to 4 tiles high)
    if (hasFloor(x, y)) {
      for (let dy = 1; dy <= 4; dy++) {
        if (!isFree(x, y - dy)) break;
        push(x, y - dy, cur);
        for (let dx = -3; dx <= 3; dx++) {
          if (dx === 0) continue;
          const nx = x + dx;
          if (isFree(nx, y - dy)) push(nx, y - dy, cur);
        }
      }
    }
  }

  if (goalIdx < 0) return null;
  const path: [number, number][] = [];
  for (let c = goalIdx; c !== -1; c = parent[c]!) {
    path.push([c % COLS, Math.floor(c / COLS)]);
    if (c === start) break;
  }
  path.reverse();
  return path;
}

/**
 * Steers `objPlayer` toward `target` using only keyboard input (`VK_LEFT`, `VK_RIGHT`, `VK_Z`, `VK_X`).
 * Returns true when `reached()` becomes true within `maxSteps`.
 */
function steerTo(
  t: Harness,
  getTarget: () => { x: number; y: number } | undefined,
  reached: () => boolean,
  maxSteps = 1800,
): boolean {
  let path: [number, number][] | null = null;
  let pathStep = 0;
  let lastReplan = -100;
  let stuckCount = 0;
  let lastX = -1;
  let lastY = -1;
  let cachedGrid: Uint8Array | null = null;
  let cachedSeed: unknown = undefined;

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    if (reached()) {
      t.clearKeys();
      return true;
    }
    const player = t.first("objPlayer");
    const target = getTarget();
    if (!player || !target) {
      t.clearKeys();
      t.game.step();
      continue;
    }

    if (!cachedGrid || cachedSeed !== t.game.globals.seed) {
      cachedGrid = buildWallGrid(t);
      cachedSeed = t.game.globals.seed;
    }

    const px = Math.floor(player.x / TILE);
    const py = Math.floor(player.y / TILE);
    const tx = Math.floor(target.x / TILE);
    const ty = Math.floor(target.y / TILE);

    if (Math.abs(player.x - lastX) < 0.25 && Math.abs(player.y - lastY) < 0.25) stuckCount++;
    else stuckCount = 0;
    lastX = player.x;
    lastY = player.y;

    if (!path || s - lastReplan >= 40 || stuckCount > 20) {
      path = findPath(cachedGrid, px, py, tx, ty);
      pathStep = 0;
      lastReplan = s;
    }

    let aimX = target.x;
    let aimY = target.y;
    if (path && path.length > 1) {
      while (pathStep < path.length - 1) {
        const [wx, wy] = path[pathStep]!;
        if (Math.hypot(player.x - (wx * TILE + 8), player.y - wy * TILE) < 18) pathStep++;
        else break;
      }
      if (pathStep < path.length - 1) {
        const look = Math.min(path.length - 1, pathStep + 1);
        const [wx, wy] = path[look]!;
        aimX = wx * TILE + 8;
        aimY = wy * TILE;
      }
    }

    t.clearKeys();
    const dx = aimX - player.x;
    const dy = aimY - player.y;

    if (dx < -2) t.game.keyDown(VK_LEFT);
    else if (dx > 2) t.game.keyDown(VK_RIGHT);

    const grounded = Math.abs(player.vspeed) < 0.01 && Math.abs(player.gravity) < 0.01;
    const wantJump = dy < -10 || stuckCount > 8 || (Math.abs(dx) > 16 && dy < 4 && s % 28 === 0);
    if (grounded && wantJump) {
      t.game.keyDown(VK_Z);
    } else if (!grounded && player.vspeed < 0 && dy < -8) {
      // Hold Z while rising for full jump height (releasing Z halves vspeed)
      t.game.keyDown(VK_Z);
    }

    // Shoot periodically when enemies exist
    if (s % 12 === 0 && t.game.room.all.some((i) => i.isActive() && pack.objects[i.object]!.name.startsWith("objCancer"))) {
      t.game.keyDown(VK_X);
    }

    t.game.step();
  }
  t.clearKeys();
  return reached();
}

/** Starts from `Menu` by pressing Enter and waits until `objPlayer` spawns in `GamePlay`. */
function enterGamePlay(t: Harness): void {
  expect(t.room()).toBe("Menu");
  t.tap(VK_ENTER);
  let guard = 0;
  while (t.room() === "Menu" && guard++ < 200) t.game.step();
  expect(t.room()).toBe("GamePlay");
  guard = 0;
  while (!t.first("objPlayer") && guard++ < 250) t.game.step();
  expect(t.first("objPlayer")).toBeDefined();
}

describe("Krebswelte", () => {
  test("pack carries the full game with no unsupported features", () => {
    expect(pack.unsupported).toEqual([]);
    const roomNames = pack.rooms.map((r) => r?.name);
    expect(roomNames).toContain("Menu");
    expect(roomNames).toContain("GamePlay");
    expect(roomNames).toContain("GunShop");
  });

  test("plays level 1 by input: collects key, clears door, saves gamedata, visits GunShop if present, dies, and reloads save from Menu", () => {
    const storage = new MemoryStorage();
    const t = createHarness(15, storage);
    enterGamePlay(t);
    expect(t.game.globals.seed).toBe(1);

    // 1. Visit GunShop via objDealer if present and reachable on level 1.
    let visitedShop = false;
    const visitShopIfReachable = () => {
      const dealer = t.first("objDealer");
      if (!dealer || visitedShop) return;
      const reachedDealer = steerTo(
        t,
        () => t.first("objDealer"),
        () => {
          const p = t.first("objPlayer");
          const d = t.first("objDealer");
          return !!p && !!d && Math.abs(p.x - d.x) < 12 && Math.abs(p.y - d.y) < 12;
        },
        800,
      );
      if (!reachedDealer) return;
      t.tap(VK_DOWN);
      expect(t.room()).toBe("GunShop");
      expect(t.first("objShop")).toBeDefined();
      const moneyBefore = t.game.globals.money as number;
      for (let i = 0; i < 10; i++) {
        t.tap(VK_RIGHT);
        t.steps(2);
      }
      t.tap(VK_Z); // buy bomb ($250)
      t.steps(2);
      expect(t.game.globals.money as number).toBe(moneyBefore - 250);
      t.tap(VK_X); // exit GunShop back to GamePlay
      expect(t.room()).toBe("GamePlay");
      expect(t.first("objPlayer")).toBeDefined();
      visitedShop = true;
    };

    visitShopIfReachable();

    // Wait briefly so level 1 is settled, then navigate to objKey and unlock objNextDoor.
    t.steps(45);
    const gotKey = steerTo(
      t,
      () => t.first("objKey"),
      () => t.first("objKey") === undefined,
      1500,
    );
    expect(gotKey).toBe(true);
    expect(t.first("objNextDoor")!.vars.locked).toBe(0);

    // 3. Navigate into unlocked objNextDoor to clear level 1 and write `gamedata`.
    const enteredDoor = steerTo(
      t,
      () => t.first("objNextDoor"),
      () => (t.first("objNextDoor")?.vars.alpha as number) > 0 || (t.game.globals.seed as number) >= 2,
      1500,
    );
    expect(enteredDoor).toBe(true);

    // Wait for fade-out and next-level creation + save_game().
    let guard = 0;
    while ((t.game.globals.seed as number) < 2 && guard++ < 250) t.game.step();
    expect(t.game.globals.seed).toBe(2);

    // 4. Verify `gamedata` was written to storage by save_game() (despite add_zeros returning 0).
    const saveKey = [...storage.keys()].find((k) => k.endsWith("gamedata"));
    expect(saveKey).toBeDefined();
    const savedMoney = t.game.globals.money as number;
    const savedBombs = t.game.globals.bombs as number;
    const saveText = storage.get(saveKey!)!;
    const lines = saveText.split(/\r?\n/);
    expect(lines[0]).toBe("0"); // global.current
    expect(lines[1]).toBe(String(savedMoney)); // global.money
    expect(lines[2]).toBe(String(savedBombs)); // global.bombs
    expect(lines[3]).toBe("2"); // global.seed
    expect(lines[4]).toBe("0"); // global.players
    // add_zeros omits return -> real 0 -> coerced to "" on lines 5..17.
    expect(lines[5]).toBe("");

    // Snapshot storage before dying so we can also test reloading this save from Menu.
    const reloadStorage = new MemoryStorage();
    for (const k of storage.keys()) {
      const v = storage.get(k);
      if (v !== null) reloadStorage.set(k, v);
    }

    // 5. Wait for player to spawn in level 2, play on, and die by real input (falling through the gap at bottom).
    guard = 0;
    while (!t.first("objPlayer") && guard++ < 250) t.game.step();
    expect(t.first("objPlayer")).toBeDefined();

    // 5. Wait for player to spawn in level 2, fire a shot, then walk left into the open floor shaft to die naturally.
    guard = 0;
    while (!t.first("objPlayer") && guard++ < 250) t.game.step();
    expect(t.first("objPlayer")).toBeDefined();

    t.tap(VK_X);
    t.steps(5);

    t.game.keyDown(VK_LEFT);
    let deathGuard = 0;
    while (t.first("objPlayer") && deathGuard++ < 600) t.game.step();
    t.game.keyUp(VK_LEFT);
    expect(t.first("objPlayer")).toBeUndefined();

    // Wait for objDoor reload countdown (30 steps) to trigger Game Over.
    deathGuard = 0;
    while (t.first("objDoor")?.vars.gameover !== 1 && deathGuard++ < 100) t.game.step();
    expect(t.first("objDoor")?.vars.gameover).toBe(1);
    expect(t.game.globals.seed).toBe(0);

    // Pressing Enter on Game Over returns to Menu and deletes `gamedata`.
    t.tap(VK_ENTER);
    expect(t.room()).toBe("Menu");
    expect(storage.get(saveKey!)).toBeNull();

    // 6. Load the saved `gamedata` from Menu in a fresh session.
    const t2 = createHarness(15, reloadStorage);
    enterGamePlay(t2);
    // load_game() restored global.seed = 2, and objLevel Create incremented it to 3.
    expect(t2.game.globals.seed).toBe(3);
    expect(t2.game.globals.money).toBe(savedMoney);
    expect(t2.game.globals.bombs).toBe(savedBombs);
    expect(t2.ended()).toBe(false);
  }, 15_000);

  test("room sweep (seeded state): every room runs 600 steps of mixed input cleanly", () => {
    const init = createHarness(15);
    enterGamePlay(init);
    const t = createHarness(15);
    const keys = [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X, VK_ENTER];
    for (let r = 0; r < pack.rooms.length; r++) {
      const roomName = pack.rooms[r]!.name;
      // Seed globals from a real GamePlay session so rooms like GunShop/GamePlay have their expected state.
      Object.assign(t.game.globals, init.game.globals);
      t.game.globals.shop = 1;
      t.game.globals.my_screen = 0;
      t.game.requestRoom(r);
      t.game.step();
      // `room2` is an unused dev room containing only `objGallery` with no `objDoor`; pressing Z there
      // runs `objDoor.image_index` in the original GML, so sweep it with Left/Right gallery browsing.
      const roomKeys = roomName === "room2" ? [VK_LEFT, VK_RIGHT] : keys;
      for (let s = 0; s < 600 && !t.ended(); s++) {
        const k = roomKeys[s % roomKeys.length]!;
        if (s % 15 === 0) t.game.keyDown(k);
        if (s % 15 === 7) t.game.keyUp(k);
        t.game.step();
      }
      t.clearKeys();
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20,000 steps of natural play hits progression milestones cleanly", () => {
    const storage = new MemoryStorage();
    const t = createHarness(15, storage);
    enterGamePlay(t);

    let maxSeed = 1;
    let keysCollected = 0;
    let totalSteps = 0;
    let targetSteps = 20000;
    let hadKey = t.first("objKey") !== undefined;

    while (totalSteps < targetSteps && !t.ended()) {
      if (t.room() === "Menu") {
        t.tap(VK_ENTER);
        t.steps(120);
        totalSteps += 121;
        continue;
      }
      if (t.room() === "GunShop") {
        t.tap(VK_X);
        totalSteps += 1;
        continue;
      }

      const door = t.first("objDoor");
      if (door && door.vars.gameover === 1) {
        t.tap(VK_ENTER);
        totalSteps += 1;
        continue;
      }

      const seedNow = (t.game.globals.seed as number) ?? 0;
      if (seedNow > maxSeed) maxSeed = seedNow;

      const hasKeyNow = t.first("objKey") !== undefined;
      if (hadKey && !hasKeyNow) keysCollected++;
      hadKey = hasKeyNow;

      const player = t.first("objPlayer");
      if (!player) {
        t.game.step();
        totalSteps++;
        continue;
      }

      // On level 1 (before clearing it), steer cleanly to key and exit door; afterwards play mixed exploration/shooting.
      if (maxSeed < 2) {
        const chunk = Math.min(240, targetSteps - totalSteps);
        const before = t.game.steps;
        steerTo(
          t,
          () => t.first("objKey") ?? t.first("objNextDoor"),
          () => {
            const kNow = t.first("objKey") !== undefined;
            if (hasKeyNow && !kNow) return true;
            const nd = t.first("objNextDoor");
            return !nd || (nd.vars.alpha as number) > 0;
          },
          chunk,
        );
        totalSteps += Math.max(1, t.game.steps - before);
      } else {
        const phase = Math.floor(totalSteps / 90) % 4;
        t.clearKeys();
        if (phase === 0 || phase === 1) t.game.keyDown(VK_LEFT);
        else t.game.keyDown(VK_RIGHT);
        if (totalSteps % 45 === 0) t.game.keyDown(VK_Z);
        if (totalSteps % 20 === 0) t.game.keyDown(VK_X);
        const chunk = Math.min(30, targetSteps - totalSteps);
        t.steps(chunk);
        totalSteps += chunk;
      }
    }

    expect(t.ended()).toBe(false);
    expect(totalSteps).toBeGreaterThanOrEqual(20000);
    expect(maxSeed).toBeGreaterThanOrEqual(2);
    expect(keysCollected).toBeGreaterThanOrEqual(1);
    expect(t.gfx.quads).toBeGreaterThan(0);
  }, 60_000);
});
