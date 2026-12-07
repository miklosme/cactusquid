import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;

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
  const one = (name: string) => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, one, room, steps, exec, ended: () => ended };
}

function advanceToCave(t: ReturnType<typeof play>) {
  // room2 (poppenkast) -> room1 (intro) -> room0 (the cave).
  expect(t.room()).toBe("room2");
  for (let i = 0; i < 450 && t.room() === "room2"; i++) t.game.step();
  expect(t.room()).toBe("room1");
  for (let i = 0; i < 2000 && t.room() === "room1"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

describe("God Came to the Cave", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room2 (poppenkast), transitions through room1 (intro) into room0 (the cave)", () => {
    const t = play(1);
    expect(t.room()).toBe("room2");
    expect(t.names()).toContain("poppenkast");
    expect(t.game.windowSize()).toEqual([320, 240]);
    advanceToCave(t);
    expect(t.all("player").length).toBe(1);
    expect(t.all("the_soul").length).toBe(1);
    expect(t.all("interface").length).toBe(1);
  });

  test("full playthrough by input: all four colour buttons, crystal absorption, barriers, clothes, and the soul's final farewell", () => {
    const t = play(1);
    advanceToCave(t);

    // Wait for player alarm[0]=120 + alarm[1]=180 -> active=1 and cursor spawns.
    t.steps(310);
    expect(t.all("cursor").length).toBe(1);
    const p = t.one("player")!;
    expect(p.vars.active).toBe(1);

    const TILE = 32;
    const COLS = Math.ceil(t.game.room.width / TILE);
    const ROWS = Math.ceil(t.game.room.height / TILE);

    const buildGrid = () => {
      const g = new Uint8Array(COLS * ROWS);
      const pl = t.one("player");
      for (const inst of t.game.room.all) {
        if (!inst.isActive() || !inst.solid) continue;
        const nm = pack.objects[inst.object]?.name ?? "";
        if (nm === "red_barrier" && pl?.image_blend === 0x0000ff) continue;
        if (nm === "blue_barrier" && pl?.image_blend === 0xff0000) continue;
        if (nm === "green_barrier" && pl?.image_blend === 0x00ff00) continue;
        const cx = Math.floor(inst.x / TILE);
        const cy = Math.floor(inst.y / TILE);
        if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) g[cy * COLS + cx] = 1;
      }
      return g;
    };

    const bfs = (grid: Uint8Array, sx: number, sy: number, gx: number, gy: number): [number, number][] | null => {
      const cl = (v: number, m: number) => Math.max(0, Math.min(m - 1, v));
      const start = cl(sy, ROWS) * COLS + cl(sx, COLS);
      const goal = cl(gy, ROWS) * COLS + cl(gx, COLS);
      const vis = new Uint8Array(COLS * ROWS);
      const par = new Int32Array(COLS * ROWS).fill(-1);
      vis[start] = 1;
      const q = [start];
      for (let h = 0; h < q.length; h++) {
        const cur = q[h]!;
        if (cur === goal) break;
        const x = cur % COLS;
        const y = (cur - x) / COLS;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
          const ni = ny * COLS + nx;
          if (vis[ni] || (grid[ni] && ni !== goal)) continue;
          vis[ni] = 1;
          par[ni] = cur;
          q.push(ni);
        }
      }
      if (!vis[goal]) return null;
      const out: [number, number][] = [];
      for (let c = goal; c !== -1; c = par[c]!) {
        out.push([c % COLS, Math.floor(c / COLS)]);
        if (c === start) break;
      }
      return out.reverse();
    };

    const navigateTo = (tx: number, ty: number, stopCond: () => boolean, maxSteps = 3500): boolean => {
      let path: [number, number][] | null = null;
      let pi = 0;
      let lastPlan = -100;
      for (let s = 0; s < maxSteps; s++) {
        if (stopCond()) {
          for (const k of [VK_LEFT, VK_UP, VK_RIGHT, VK_DOWN]) t.game.keyUp(k);
          return true;
        }
        const pl = t.one("player");
        if (!pl) {
          t.game.step();
          continue;
        }
        if (!path || s - lastPlan > 60) {
          path = bfs(buildGrid(), Math.floor(pl.x / TILE), Math.floor(pl.y / TILE), Math.floor(tx / TILE), Math.floor(ty / TILE));
          pi = 0;
          lastPlan = s;
        }
        let ax = tx;
        let ay = ty;
        if (path && path.length > 1) {
          while (pi < path.length - 1 && Math.hypot(pl.x - (path[pi]![0] * TILE + 16), pl.y - (path[pi]![1] * TILE + 16)) < 24) {
            pi++;
          }
          const lk = Math.min(path.length - 1, pi + 1);
          ax = path[lk]![0] * TILE + 16;
          ay = path[lk]![1] * TILE + 16;
        }
        for (const k of [VK_LEFT, VK_UP, VK_RIGHT, VK_DOWN]) t.game.keyUp(k);
        if (ax < pl.x - 4) t.game.keyDown(VK_LEFT);
        else if (ax > pl.x + 4) t.game.keyDown(VK_RIGHT);
        if (ay < pl.y - 4) t.game.keyDown(VK_UP);
        else if (ay > pl.y + 4) t.game.keyDown(VK_DOWN);
        t.game.step();
      }
      for (const k of [VK_LEFT, VK_UP, VK_RIGHT, VK_DOWN]) t.game.keyUp(k);
      return stopCond();
    };

    const soul = t.one("the_soul")!;
    const crystal = t.one("crystal")!;
    const iface = t.one("interface")!;

    const hoverSoulUntil = (cond: () => boolean, max = 2000) => {
      navigateTo(
        soul.x,
        soul.y + 80,
        () => {
          const pl = t.one("player");
          return !!pl && Math.hypot(pl.x - soul.x, pl.y - (soul.y + 80)) < 64;
        },
        3000,
      );
      for (let i = 0; i < max && !cond(); i++) {
        const v = t.game.room.views[0]!;
        t.game.mouseMove(soul.x - v.x, soul.y - v.y);
        t.game.step();
      }
    };

    // 1. Inspect the crystal first.
    navigateTo(crystal.x + 16, crystal.y + 16, () => Math.hypot(p.x - (crystal.x + 16), p.y - (crystal.y + 16)) < 48, 2500);
    const v0 = t.game.room.views[0]!;
    t.game.mouseMove(crystal.x - v0.x, crystal.y - v0.y);
    t.steps(5);
    expect(String(iface.vars.my_text)).toBe("IT'S THE COLOR CRYSTAL");

    // 2. Press red, blue, green, yellow buttons in sequence and absorb each colour at the crystal.
    const chain = [
      ["red_button", 0x0000ff],
      ["blue_button", 0xff0000],
      ["green_button", 0x00ff00],
      ["yellow_button", 0x00ffff],
    ] as const;
    for (const [btnName, blend] of chain) {
      const btn = t.one(btnName)!;
      expect(btn).toBeDefined();
      expect(navigateTo(btn.x + 16, btn.y + 16, () => crystal.image_blend === blend, 3500)).toBe(true);
      expect(crystal.image_blend).toBe(blend);
      expect(navigateTo(crystal.x + 16, crystal.y + 16, () => p.image_blend === blend, 3500)).toBe(true);
      expect(p.image_blend).toBe(blend);
    }

    // 3. Speak to the_soul with yellow light until pants appear (message > 13).
    hoverSoulUntil(() => Boolean(t.one("pants")?.visible), 2000);
    expect(Boolean(t.one("pants")?.visible)).toBe(true);
    expect(Number(soul.vars.message)).toBeGreaterThan(13);

    // 4. Deliver pants, shoes, shirt, and head in order, advancing the_soul's messages after each.
    const clothes = [
      ["pants", "shoes", 14],
      ["shoes", "shirt", 15],
      ["shirt", "head", 16],
      ["head", "", 20],
    ] as const;
    for (const [item, nextVis, minMsg] of clothes) {
      const obj = t.one(item)!;
      expect(obj).toBeDefined();
      expect(navigateTo(obj.x, obj.y, () => obj.y === Number(obj.vars.start_y), 5000)).toBe(true);
      expect(obj.y).toBe(Number(obj.vars.start_y));
      if (nextVis) {
        hoverSoulUntil(() => Boolean(t.one(nextVis)?.visible), 600);
        expect(Boolean(t.one(nextVis)?.visible)).toBe(true);
        expect(Number(soul.vars.message)).toBeGreaterThan(minMsg);
      } else {
        hoverSoulUntil(() => Number(soul.vars.message) >= 20 && soul.image_alpha === 0, 1200);
      }
    }

    expect(Number(soul.vars.message)).toBeGreaterThanOrEqual(20);
    expect(soul.image_alpha).toBe(0);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    // All 3 rooms (room2, room1, room0) are reached naturally by play.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room2") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 20) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 50 === 0) t.game.keyDown(VK_DOWN);
        if (s % 50 === 25) {
          t.game.keyUp(VK_DOWN);
          t.game.keyDown(VK_UP);
        }
        if (s % 50 === 49) t.game.keyUp(VK_UP);
        t.game.mouseMove((s * 7) % 320, (s * 5) % 240);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });
});
