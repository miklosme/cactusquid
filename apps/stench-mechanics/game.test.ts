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
const VK_Z = 90;

const TILE = 32;
const COLS = 32; // 1024 / 32
const ROWS = 15; // 480 / 32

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
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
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
    for (const k of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_ENTER]) game.keyUp(k);
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, one, room, tap, steps, clearKeys, exec, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

function dismissMessages(t: Harness, maxSteps = 200) {
  t.clearKeys();
  for (let i = 0; i < maxSteps && t.all("objMessage").length > 0; i++) {
    if (i % 12 === 0) t.tap(VK_UP);
    else t.game.step();
  }
}

function wakeAndDismissIntro(t: Harness) {
  t.tap(VK_ENTER);
  let guard = 0;
  while (t.all("objPlayer").length === 0 && guard++ < 300) t.game.step();
  t.steps(12);
  dismissMessages(t);
}

/**
 * Navigates `objPlayer` inside the current room to tile `(gx, gy)` using only arrow keys.
 * Uses a 32x32 tile BFS over `objBlock` (solid) and `objLadder` (climbable).
 */
function walkToTile(t: Harness, gx: number, gy: number, maxSteps = 600): boolean {
  const solid = new Uint8Array(COLS * ROWS);
  const ladder = new Uint8Array(COLS * ROWS);
  for (const b of t.all("objBlock")) {
    const cx = Math.floor(b.x / TILE);
    const cy = Math.floor(b.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) solid[cy * COLS + cx] = 1;
  }
  for (const l of t.all("objLadder")) {
    const cx = Math.floor(l.x / TILE);
    const cy = Math.floor(l.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) ladder[cy * COLS + cx] = 1;
  }

  const isFree = (x: number, y: number) =>
    x >= 0 && x < COLS && y >= 0 && y < ROWS && solid[y * COLS + x] === 0 && (y === 0 || solid[(y - 1) * COLS + x] === 0);
  const hasLadder = (x: number, y: number) =>
    x >= 0 && x < COLS && y >= 0 && y < ROWS && (ladder[y * COLS + x] === 1 || (y > 0 && ladder[(y - 1) * COLS + x] === 1));
  const hasSupport = (x: number, y: number) =>
    hasLadder(x, y) || (y + 1 < ROWS && (solid[(y + 1) * COLS + x] === 1 || ladder[(y + 1) * COLS + x] === 1));

  const bfs = (sx: number, sy: number, tx: number, ty: number): [number, number][] | null => {
    const cl = (v: number, m: number) => Math.max(0, Math.min(m - 1, v));
    const start = cl(sy, ROWS) * COLS + cl(sx, COLS);
    const goal = cl(ty, ROWS) * COLS + cl(tx, COLS);
    const vis = new Uint8Array(COLS * ROWS);
    const par = new Int32Array(COLS * ROWS).fill(-1);
    vis[start] = 1;
    const q = [start];
    const push = (nx: number, ny: number, from: number) => {
      if (!isFree(nx, ny)) return;
      const ni = ny * COLS + nx;
      if (vis[ni]) return;
      vis[ni] = 1;
      par[ni] = from;
      q.push(ni);
    };
    for (let h = 0; h < q.length; h++) {
      const cur = q[h]!;
      if (cur === goal) break;
      const x = cur % COLS;
      const y = (cur - x) / COLS;
      // Walk left/right when supported
      if (hasSupport(x, y)) {
        push(x - 1, y, cur);
        push(x + 1, y, cur);
      }
      // Climb up on ladder
      if (hasLadder(x, y) && y > 0 && hasLadder(x, y - 1)) {
        push(x, y - 1, cur);
      }
      // Climb down on ladder or fall through air
      if (isFree(x, y + 1)) {
        push(x, y + 1, cur);
      }
    }
    if (!vis[goal]) return null;
    const path: [number, number][] = [];
    for (let c = goal; c !== -1; c = par[c]!) {
      path.push([c % COLS, Math.floor(c / COLS)]);
      if (c === start) break;
    }
    return path.reverse();
  };

  const startRoom = t.room();
  let path: [number, number][] | null = null;
  let pi = 0;
  let lastPlan = -100;

  for (let s = 0; s < maxSteps; s++) {
    if (t.room() !== startRoom) {
      t.clearKeys();
      return true;
    }
    if (t.all("objMessage").length > 0) {
      dismissMessages(t);
      continue;
    }
    const p = t.one("objPlayer");
    if (!p) {
      t.clearKeys();
      return false;
    }
    const px = Math.floor(p.x / TILE);
    const py = Math.floor((p.y + 8) / TILE);
    if (px === gx && py === gy && Math.abs(p.x - (gx * TILE + 16)) <= 12 && Math.abs(p.y - gy * TILE) <= 12) {
      t.clearKeys();
      return true;
    }
    if (!path || s - lastPlan >= 25) {
      path = bfs(px, py, gx, gy);
      pi = path && path.length > 1 ? 1 : 0;
      lastPlan = s;
    }
    let ax = gx * TILE + 16;
    let ay = gy * TILE;
    if (path && path.length > 1) {
      while (pi < path.length - 1) {
        const [wx, wy] = path[pi]!;
        if (Math.abs(p.x - (wx * TILE + 16)) <= 10 && Math.abs(p.y - wy * TILE) <= 10) pi++;
        else break;
      }
      const next = path[Math.min(path.length - 1, pi)]!;
      ax = next[0] * TILE + 16;
      ay = next[1] * TILE;
    }
    t.clearKeys();
    const dx = ax - p.x;
    const dy = ay - p.y;
    if (Math.abs(dy) > 4 && hasLadder(px, py) && Math.abs(p.x - (px * TILE + 16)) <= 16) {
      t.game.keyDown(dy < 0 ? VK_UP : VK_DOWN);
    } else if (Math.abs(dx) > 4) {
      t.game.keyDown(dx < 0 ? VK_LEFT : VK_RIGHT);
    } else if (Math.abs(dy) > 4) {
      t.game.keyDown(dy < 0 ? VK_UP : VK_DOWN);
    }
    t.game.step();
  }
  t.clearKeys();
  return false;
}

/** Exits the current room through the given edge ("L", "R", "U", "D") into `expectedRoom`. */
function exitRoom(t: Harness, dir: "L" | "R" | "U" | "D", expectedRoom: string, preferSide?: "L" | "R") {
  const solid = new Uint8Array(COLS * ROWS);
  const ladder = new Uint8Array(COLS * ROWS);
  for (const b of t.all("objBlock")) {
    const cx = Math.floor(b.x / TILE);
    const cy = Math.floor(b.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) solid[cy * COLS + cx] = 1;
  }
  for (const l of t.all("objLadder")) {
    const cx = Math.floor(l.x / TILE);
    const cy = Math.floor(l.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) ladder[cy * COLS + cx] = 1;
  }

  const p = t.one("objPlayer")!;
  const px = Math.floor(p.x / TILE);
  const py = Math.floor(p.y / TILE);

  const candidates: [number, number][] = [];
  if (dir === "L") {
    for (let y = 0; y < ROWS; y++) if (!solid[y * COLS + 0] && y + 1 < ROWS && solid[(y + 1) * COLS + 0]) candidates.push([0, y]);
  } else if (dir === "R") {
    for (let y = 0; y < ROWS; y++) if (!solid[y * COLS + (COLS - 1)] && y + 1 < ROWS && solid[(y + 1) * COLS + (COLS - 1)]) candidates.push([COLS - 1, y]);
  } else if (dir === "U") {
    for (let x = 0; x < COLS; x++) if (!solid[0 * COLS + x] && ladder[0 * COLS + x]) candidates.push([x, 0]);
  } else {
    for (let x = 0; x < COLS; x++) if (!solid[(ROWS - 1) * COLS + x] && ladder[(ROWS - 1) * COLS + x]) candidates.push([x, ROWS - 1]);
  }
  if (preferSide === "L") candidates.sort((a, b) => a[0] - b[0]);
  else if (preferSide === "R") candidates.sort((a, b) => b[0] - a[0]);
  else candidates.sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py));

  for (const [gx, gy] of candidates) {
    if (!walkToTile(t, gx, gy, 500)) continue;
    if (t.room() === expectedRoom) return;
    const vk = dir === "L" ? VK_LEFT : dir === "R" ? VK_RIGHT : dir === "U" ? VK_UP : VK_DOWN;
    t.game.keyDown(vk);
    for (let i = 0; i < 20 && t.room() !== expectedRoom; i++) t.game.step();
    t.game.keyUp(vk);
    if (t.room() === expectedRoom) {
      dismissMessages(t);
      return;
    }
  }
  throw new Error(`Could not exit ${t.room()} via ${dir} to ${expectedRoom}`);
}

/** Walks to an instance and presses UP to interact, then dismisses any dialogue. */
function interactWith(t: Harness, inst: Instance) {
  const gx = Math.max(0, Math.min(COLS - 1, Math.floor(inst.x / TILE)));
  let gy = Math.max(0, Math.min(ROWS - 1, Math.floor(inst.y / TILE)));
  const solid = new Uint8Array(COLS * ROWS);
  for (const b of t.all("objBlock")) {
    const cx = Math.floor(b.x / TILE);
    const cy = Math.floor(b.y / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) solid[cy * COLS + cx] = 1;
  }
  while (gy + 1 < ROWS && solid[(gy + 1) * COLS + gx] === 0) gy++;
  if (!walkToTile(t, gx, gy, 600)) {
    const p = t.one("objPlayer");
    throw new Error(`walkToTile failed in ${t.room()} target=(${gx},${gy}) inst=(${inst.x},${inst.y}) player=(${p?.x},${p?.y})`);
  }
  // Nudge horizontally to overlap sprite bbox
  for (let i = 0; i < 12; i++) {
    const p = t.one("objPlayer")!;
    if (Math.abs(p.x - (inst.x + 8)) <= 4) break;
    t.tap(p.x < inst.x + 8 ? VK_RIGHT : VK_LEFT);
  }
  t.steps(12);
  t.tap(VK_UP);
  t.steps(4);
  dismissMessages(t);
}

/** Turns on every light in the current room by flipping each off switch by input. */
function turnOnRoomLights(t: Harness) {
  for (const sw of t.all("objSwitch")) {
    const idx = sw.vars.index;
    const hasOff = t.all("objLight").some((l) => l.vars.index === idx && l.vars.on === 0);
    if (hasOff) interactWith(t, sw);
  }
  expect(t.all("objLight").every((l) => l.vars.on === 1)).toBe(true);
}

describe("Stench Mechanics", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("TitleScreen");
    expect(t.names()).toContain("objTitle");
    expect(t.game.windowSize()).toEqual([1024, 480]);
  });

  test("full playthrough by input turns on all lights, finds all clues, confronts the captain, and finishes the ending", () => {
    const t = play(1);
    wakeAndDismissIntro(t);
    expect(t.room()).toBe("x4y8");
    expect(t.all("objPlayer").length).toBe(1);

    // 1. x4y8 lights -> x4y9 -> x5y9 lights + blood
    turnOnRoomLights(t);
    expect(t.game.globals.x4y8lights).toBe(1);
    exitRoom(t, "D", "x4y9");
    exitRoom(t, "R", "x5y9");
    turnOnRoomLights(t);
    expect(t.game.globals.x5y9lights).toBe(1);
    interactWith(t, t.one("objBlood")!);
    expect(t.game.globals.foundblood).toBe(1);

    // 2. x5y8 -> x5y7 lights -> x5y6 patologist
    exitRoom(t, "U", "x5y8");
    exitRoom(t, "U", "x5y7", "R");
    turnOnRoomLights(t);
    expect(t.game.globals.x5y7lights).toBe(1);
    exitRoom(t, "U", "x5y6");
    interactWith(t, t.one("objPatologist")!);
    expect(t.game.globals.patologist).toBe(1);

    // 3. Return down the right shaft to x5y8, cross to left shaft, and climb up through x5y7 -> x5y6 -> x5y5 -> x4y5 -> x4y4 -> x3y4
    exitRoom(t, "D", "x5y7", "R");
    exitRoom(t, "D", "x5y8", "R");
    exitRoom(t, "U", "x5y7", "L");
    exitRoom(t, "U", "x5y6", "L");
    exitRoom(t, "U", "x5y5");
    exitRoom(t, "L", "x4y5");
    exitRoom(t, "U", "x4y4");
    exitRoom(t, "L", "x3y4");
    turnOnRoomLights(t);
    expect(t.game.globals.x3y4lights).toBe(1);

    // 4. Return via x4y4 -> x4y5 -> x5y5 -> x5y6 -> x5y7 -> x5y8 -> x5y9 -> x4y9 -> x4y8 -> x4y7 (lights) -> x4y6 -> left side of x4y5 -> x3y5 (worker)
    exitRoom(t, "R", "x4y4");
    exitRoom(t, "D", "x4y5");
    exitRoom(t, "R", "x5y5");
    exitRoom(t, "D", "x5y6");
    exitRoom(t, "D", "x5y7", "L");
    exitRoom(t, "D", "x5y8", "L");
    exitRoom(t, "D", "x5y9", "L");
    exitRoom(t, "L", "x4y9");
    exitRoom(t, "U", "x4y8");
    exitRoom(t, "U", "x4y7");
    turnOnRoomLights(t);
    expect(t.game.globals.x4y7lights).toBe(1);
    exitRoom(t, "U", "x4y6", "L");
    exitRoom(t, "U", "x4y5");
    exitRoom(t, "L", "x3y5");
    interactWith(t, t.one("objWorker")!);
    expect(t.game.globals.worker).toBe(1);

    // 5. x3y6 (lights) -> x3y7 (right shaft) -> x3y8 -> x3y7 (left shaft: lights + stretchers 1 & 2)
    exitRoom(t, "D", "x3y6");
    turnOnRoomLights(t);
    expect(t.game.globals.x3y6lights).toBe(1);
    exitRoom(t, "D", "x3y7", "R");
    exitRoom(t, "D", "x3y8", "R");
    exitRoom(t, "U", "x3y7", "L");
    turnOnRoomLights(t);
    expect(t.game.globals.x3y7lights).toBe(1);
    interactWith(t, t.one("objStretcher1")!);
    expect(t.game.globals.findcorpse1).toBe(1);
    interactWith(t, t.one("objStretcher2")!);
    expect(t.game.globals.findcorpse2).toBe(1);
    expect(t.game.globals.lights).toBe(1);
    t.steps(40);
    dismissMessages(t);

    // 6. Head to engine room x5y4 via x3y8 -> x3y7 (right shaft) -> x3y6 -> x4y6 -> x4y7 -> x4y8 -> x4y9 -> x5y9 -> x5y8 -> x5y7 -> x5y6 -> x5y5 -> x5y4
    exitRoom(t, "D", "x3y8", "L");
    exitRoom(t, "U", "x3y7", "R");
    exitRoom(t, "U", "x3y6", "R");
    exitRoom(t, "R", "x4y6");
    exitRoom(t, "D", "x4y7");
    exitRoom(t, "D", "x4y8");
    exitRoom(t, "D", "x4y9");
    exitRoom(t, "R", "x5y9");
    exitRoom(t, "U", "x5y8", "L");
    exitRoom(t, "U", "x5y7", "L");
    exitRoom(t, "U", "x5y6", "L");
    exitRoom(t, "U", "x5y5");
    exitRoom(t, "U", "x5y4");

    const captain = t.one("objCaptain")!;
    expect(captain).toBeDefined();
    expect(captain.visible).toBe(true);
    interactWith(t, captain);
    expect(t.game.globals.theend).toBe(1);

    // Wait for the shootout cutscene and objCaptain.alarm[0]=100 to reach `ending`
    let guard = 0;
    while (t.room() !== "ending" && guard++ < 500) {
      if (t.all("objMessage").length > 0 && guard % 12 === 0) t.tap(VK_UP);
      else t.game.step();
    }
    expect(t.room()).toBe("ending");
    expect(t.names()).toContain("objEnding");

    // Pressing Enter on the ending screen calls game_end()
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "ending") {
        t.exec("room_goto(ending);");
        t.steps(1);
      } else if (roomName !== "TitleScreen") {
        // Gameplay rooms expect globals from TitleScreen and the persistent objPlayer from x4y8.
        wakeAndDismissIntro(t);
        if (roomName !== "x4y8") {
          t.exec(`room_goto(${roomName});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 25 === 0) { t.game.keyDown(VK_UP); }
        if (s % 25 === 2) { t.game.keyUp(VK_UP); }
        if (s % 55 === 0) { t.game.keyDown(VK_DOWN); }
        if (s % 55 === 10) { t.game.keyUp(VK_DOWN); }
        if (s % 70 === 0) { t.game.keyDown(VK_Z); }
        if (s % 70 === 3) { t.game.keyUp(VK_Z); }
        t.game.step();
        if (t.ended()) break;
      }
    }
  });
});
