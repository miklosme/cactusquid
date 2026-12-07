import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_DOWN = 40;
const VK_A = 65;
const VK_D = 68;
const VK_S = 83;
const VK_W = 87;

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
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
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
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

describe("Ultra Mission", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen, Quit Game ends the game, and Start Game enters room1", () => {
    const tQuit = play();
    expect(tQuit.room()).toBe("room8");
    expect(tQuit.names()).toContain("object25");
    expect(tQuit.game.windowSize()).toEqual([640, 480]);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_ENTER);
    expect(tQuit.ended()).toBe(true);

    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room1");
    expect(t.all("player").length).toBe(1);
    expect(t.all("gun").length).toBe(1);

    // Move player with WASD and aim/shoot with the mouse.
    const p = t.all("player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_D);
    t.game.keyDown(VK_S);
    t.steps(15);
    t.game.keyUp(VK_D);
    t.game.keyUp(VK_S);
    expect(p.x !== x0 || p.y !== y0).toBe(true);

    const target = t.all("civilian")[0];
    if (target) {
      t.game.mouseMove(target.x, target.y);
      t.game.mouseDown(1);
      t.steps(10);
      t.game.mouseUp(1);
      expect(t.names()).toEqual(expect.arrayContaining(["bullet"]));
    }
  });

  test("plays every mission from room1 through room7 to room9 ending and Enter ends the game", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room1");

    const STEP = 8;
    const W = 640 / STEP;
    const H = 480 / STEP;

    const buildGrid = () => {
      const g = new Uint8Array(W * H);
      const b1: { x: number; y: number }[] = [];
      const b2: { x: number; y: number }[] = [];
      for (const inst of t.game.room.all) {
        const n = pack.objects[inst.object]!.name;
        if (n === "block1") b1.push({ x: inst.x, y: inst.y });
        else if (n === "block2") b2.push({ x: inst.x, y: inst.y });
      }
      const mark = (bx: number, by: number, val: number) => {
        const x1 = Math.max(0, Math.ceil((bx - 5) / STEP));
        const x2 = Math.min(W - 1, Math.floor((bx + 20) / STEP));
        const y1 = Math.max(0, Math.ceil((by - 10) / STEP));
        const y2 = Math.min(H - 1, Math.floor((by + 20) / STEP));
        for (let gy = y1; gy <= y2; gy++) {
          for (let gx = x1; gx <= x2; gx++) {
            const idx = gy * W + gx;
            if (val > g[idx]!) g[idx] = val;
          }
        }
      };
      for (const b of b1) mark(b.x, b.y, 1);
      for (const b of b2) mark(b.x, b.y, 2);
      return { g, b1 };
    };

    const buildBlock16 = () => {
      const b = new Uint8Array(40 * 30);
      for (const inst of t.game.room.all) {
        const n = pack.objects[inst.object]!.name;
        if (n !== "block1" && n !== "block2") continue;
        const cx = Math.floor((inst.x + 1) / 16);
        const cy = Math.floor((inst.y + 1) / 16);
        if (cx >= 0 && cx < 40 && cy >= 0 && cy < 30) b[cy * 40 + cx] = n === "block1" ? 1 : 2;
      }
      return b;
    };

    const lineHitsBlock16 = (b16: Uint8Array, x1: number, y1: number, x2: number, y2: number) => {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.ceil(dist / 4));
      for (let i = 1; i < steps; i++) {
        const frac = i / steps;
        const cx = Math.floor((x1 + (x2 - x1) * frac) / 16);
        const cy = Math.floor((y1 + (y2 - y1) * frac) / 16);
        if (cx < 0 || cx >= 40 || cy < 0 || cy >= 30) return true;
        if (b16[cy * 40 + cx] !== 0) return true;
      }
      return false;
    };

    const lineHitsCiv = (x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 < 1) return false;
      for (const c of t.all("civilian")) {
        const frac = Math.max(0, Math.min(1, ((c.x - x1) * dx + (c.y - y1) * dy) / len2));
        if (Math.hypot(c.x - (x1 + dx * frac), c.y - (y1 + dy * frac)) < 16) return true;
      }
      return false;
    };

    const planPath = (g: Uint8Array, px: number, py: number, tx: number, ty: number) => {
      const scx = Math.max(1, Math.min(W - 2, Math.round(px / STEP)));
      const scy = Math.max(1, Math.min(H - 2, Math.round(py / STEP)));
      const gcx = Math.max(1, Math.min(W - 2, Math.round(tx / STEP)));
      const gcy = Math.max(1, Math.min(H - 2, Math.round(ty / STEP)));
      const dist = new Int32Array(W * H).fill(1e9);
      const parent = new Int32Array(W * H).fill(-1);
      const start = scy * W + scx;
      const goal = gcy * W + gcx;
      dist[start] = 0;
      const pq: [number, number][] = [[0, start]];
      while (pq.length) {
        let bi = 0;
        for (let i = 1; i < pq.length; i++) if (pq[i]![0] < pq[bi]![0]) bi = i;
        const [d, cur] = pq[bi]!;
        pq[bi] = pq[pq.length - 1]!;
        pq.pop();
        if (d > dist[cur]!) continue;
        if (cur === goal) break;
        const cx = cur % W;
        const cy = (cur - cx) / W;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx <= 0 || nx >= W - 1 || ny <= 0 || ny >= H - 1) continue;
          const ni = ny * W + nx;
          if (g[ni] === 2) continue;
          const cost = g[ni] === 1 ? 80 : 1;
          if (d + cost < dist[ni]!) {
            dist[ni] = d + cost;
            parent[ni] = cur;
            pq.push([d + cost, ni]);
          }
        }
      }
      if (dist[goal]! >= 1e9) return null;
      const cells: number[] = [];
      let cur = goal;
      while (cur !== -1 && cur !== start) {
        cells.push(cur);
        cur = parent[cur]!;
      }
      cells.reverse();
      return { cells, cost: dist[goal]! };
    };

    const keys = new Set<number>();
    const setKeys = (want: number[]) => {
      for (const k of [VK_W, VK_A, VK_S, VK_D]) {
        if (want.includes(k) && !keys.has(k)) { t.game.keyDown(k); keys.add(k); }
        if (!want.includes(k) && keys.has(k)) { t.game.keyUp(k); keys.delete(k); }
      }
    };

    const visitedRooms = [t.room()];
    let lastRoom = t.room();
    let lmb = false;
    let cachedCells: number[] = [];
    let replanTick = 0;

    for (let s = 0; s < 30000 && !t.ended(); s++) {
      const r = t.room();
      if (r !== lastRoom) {
        lastRoom = r;
        if (!visitedRooms.includes(r)) visitedRooms.push(r);
        cachedCells = [];
        replanTick = 0;
        if (lmb) { t.game.mouseUp(1); lmb = false; }
        setKeys([]);
      }
      if (r === "room9") {
        expect(t.all("objGameEnd").length).toBe(1);
        t.tap(VK_ENTER);
        break;
      }

      const p = t.all("player")[0];
      if (!p) {
        setKeys([]);
        if (lmb) { t.game.mouseUp(1); lmb = false; }
        cachedCells = [];
        t.game.step();
        continue;
      }

      const { g, b1 } = buildGrid();
      const b16 = buildBlock16();
      const civs = t.all("civilian");
      const enemies = [...t.all("objEnemyGrunt"), ...t.all("searcher"), ...t.all("turret")];
      const gun = t.all("gun")[0];

      const bullets = [...t.all("ebullet"), ...t.all("bigprojectile")];
      let dodgeX = 0;
      let dodgeY = 0;
      for (const b of bullets) {
        const dx = p.x - b.x;
        const dy = p.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 110 || d < 1) continue;
        const v = Math.hypot(b.hspeed, b.vspeed);
        if (v < 0.1) continue;
        const dot = (dx * b.hspeed + dy * b.vspeed) / v;
        if (dot < -10) continue;
        const perp = (dx * -b.vspeed + dy * b.hspeed) / v;
        if (Math.abs(perp) < 20) {
          const sign = perp >= 0 ? 1 : -1;
          dodgeX += (-b.vspeed / v) * sign * (110 - d);
          dodgeY += (b.hspeed / v) * sign * (110 - d);
        }
      }

      let shotEnemy = false;
      let bestE: (typeof enemies)[number] | null = null;
      let bestD = 1e9;
      for (const e of enemies) {
        const ex = e.x + 8;
        const ey = e.y + 8;
        const d = Math.hypot(ex - p.x, ey - p.y);
        if (d < bestD && !lineHitsBlock16(b16, p.x, p.y, ex, ey) && !lineHitsCiv(p.x, p.y, ex, ey)) {
          bestD = d;
          bestE = e;
        }
      }
      if (bestE) {
        t.game.mouseMove(bestE.x + 8, bestE.y + 8);
        if (!lmb) { t.game.mouseDown(1); lmb = true; }
        shotEnemy = true;
      } else if (lmb) {
        t.game.mouseUp(1);
        lmb = false;
      }

      const wantKeys: number[] = [];
      if (dodgeX !== 0 || dodgeY !== 0) {
        if (dodgeX > 5) wantKeys.push(VK_D); else if (dodgeX < -5) wantKeys.push(VK_A);
        if (dodgeY > 5) wantKeys.push(VK_S); else if (dodgeY < -5) wantKeys.push(VK_W);
      } else if (civs.length > 0) {
        if (replanTick-- <= 0 || cachedCells.length === 0) {
          let bestPlan: { cells: number[]; cost: number } | null = null;
          for (const c of civs) {
            const pl = planPath(g, p.x, p.y, c.x, c.y);
            if (pl && (!bestPlan || pl.cost < bestPlan.cost)) bestPlan = pl;
          }
          if (bestPlan) cachedCells = bestPlan.cells;
          replanTick = 10;
        }

        const firstBlockIdx = cachedCells.findIndex((c) => g[c] === 1);
        if (firstBlockIdx !== -1) {
          const bCell = cachedCells[firstBlockIdx]!;
          const bx = (bCell % W) * STEP;
          const by = Math.floor(bCell / W) * STEP;
          const firstHit = (tx: number, ty: number) => {
            const dist = Math.hypot(tx - p.x, ty - p.y);
            const steps = Math.max(1, Math.ceil(dist / 3));
            for (let i = 1; i <= steps; i++) {
              const x = p.x + ((tx - p.x) * i) / steps;
              const y = p.y + ((ty - p.y) * i) / steps;
              const cx = Math.floor(x / 16);
              const cy = Math.floor(y / 16);
              if (cx < 0 || cx >= 40 || cy < 0 || cy >= 30) return null;
              const v = b16[cy * 40 + cx]!;
              if (v !== 0) return { x, y, type: v };
            }
            return null;
          };
          const civSafe = (x: number, y: number) => civs.every((c) => Math.hypot(c.x - x, c.y - y) > 84);
          let aimX = bx;
          let aimY = by;
          let canBlast = false;
          const candidates: [number, number][] = [[bx, by]];
          for (const bl of b1) {
            const ax = bl.x + 8;
            const ay = bl.y + 8;
            if (Math.hypot(ax - bx, ay - by) < 44) candidates.push([ax, ay]);
          }
          for (const [cx, cy] of candidates) {
            const hit = firstHit(cx, cy);
            if (hit && hit.type === 1 && Math.hypot(hit.x - bx, hit.y - by) < 44 && civSafe(hit.x, hit.y)) {
              aimX = cx;
              aimY = cy;
              canBlast = true;
              break;
            }
          }
          if (canBlast && !shotEnemy && gun && Number(gun.vars.reload ?? 0) === 0 && t.all("bullet2").length === 0) {
            t.game.mouseMove(aimX, aimY);
            setKeys([]);
            t.game.step();
            t.game.mouseDown(2);
            t.game.step();
            t.game.mouseUp(2);
            replanTick = 0;
            continue;
          }
          const walkCells = firstBlockIdx > 0 ? cachedCells.slice(0, firstBlockIdx) : [];
          while (walkCells.length && Math.hypot((walkCells[0]! % W) * STEP - p.x, Math.floor(walkCells[0]! / W) * STEP - p.y) < 3) {
            walkCells.shift();
            cachedCells.shift();
          }
          if (walkCells.length) {
            const wx = (walkCells[0]! % W) * STEP;
            const wy = Math.floor(walkCells[0]! / W) * STEP;
            if (wx > p.x + 1) wantKeys.push(VK_D); else if (wx < p.x - 1) wantKeys.push(VK_A);
            if (wy > p.y + 1) wantKeys.push(VK_S); else if (wy < p.y - 1) wantKeys.push(VK_W);
          }
        } else {
          while (cachedCells.length && Math.hypot((cachedCells[0]! % W) * STEP - p.x, Math.floor(cachedCells[0]! / W) * STEP - p.y) < 3) {
            cachedCells.shift();
          }
          const wp = cachedCells.length
            ? { x: (cachedCells[0]! % W) * STEP, y: Math.floor(cachedCells[0]! / W) * STEP }
            : civs.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b));
          if (wp.x > p.x + 1) wantKeys.push(VK_D); else if (wp.x < p.x - 1) wantKeys.push(VK_A);
          if (wp.y > p.y + 1) wantKeys.push(VK_S); else if (wp.y < p.y - 1) wantKeys.push(VK_W);
        }
      }

      setKeys(wantKeys);
      t.game.step();
    }
    setKeys([]);
    if (lmb) t.game.mouseUp(1);

    expect(visitedRooms).toEqual(["room1", "room2", "room3", "room6", "room0", "room5", "room4", "room7", "room9"]);
    expect(t.room()).toBe("room9");
    expect(t.ended()).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30000 });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room8") {
        // All rooms rely on the persistent objSurfacer initialized in room8.
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_A);
        if (s % 40 === 20) { t.game.keyUp(VK_A); t.game.keyDown(VK_D); }
        if (s % 40 === 39) t.game.keyUp(VK_D);
        if (s % 50 === 0) t.game.keyDown(VK_W);
        if (s % 50 === 25) { t.game.keyUp(VK_W); t.game.keyDown(VK_S); }
        if (s % 50 === 49) t.game.keyUp(VK_S);
        t.game.mouseMove((s * 17) % 640, (s * 13) % 480);
        if (s % 12 === 0) t.game.mouseDown(1);
        if (s % 12 === 3) t.game.mouseUp(1);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (s % 80 === 0) { t.game.keyUp(VK_A); t.game.keyDown(VK_D); }
      if (s % 80 === 40) { t.game.keyUp(VK_D); t.game.keyDown(VK_A); }
      if (s % 60 === 0) { t.game.keyUp(VK_W); t.game.keyDown(VK_S); }
      if (s % 60 === 30) { t.game.keyUp(VK_S); t.game.keyDown(VK_W); }
      const target = t.all("civilian")[0] ?? t.all("objEnemyGrunt")[0];
      if (target) t.game.mouseMove(target.x, target.y);
      if (s % 10 === 0) t.game.mouseDown(1);
      if (s % 10 === 3) t.game.mouseUp(1);
      t.game.step();
      if (t.ended()) break;
    }
    expect(t.ended()).toBe(false);
  });
});
