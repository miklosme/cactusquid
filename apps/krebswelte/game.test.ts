import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, SilentMusic, type GamePack, type Instance } from "@cactusquid/runner";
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

  const held = new Set<number>();
  const setKeys = (...want: number[]) => {
    const next = new Set(want);
    for (const k of held) {
      if (!next.has(k)) {
        game.keyUp(k);
        held.delete(k);
      }
    }
    for (const k of next) {
      if (!held.has(k)) {
        game.keyDown(k);
        held.add(k);
      }
    }
  };
  const clearKeys = () => setKeys();
  const tap = (vk: number) => {
    clearKeys();
    setKeys(vk);
    game.step();
    clearKeys();
  };
  const steps = (n: number) => {
    for (let i = 0; i < n && !ended; i++) game.step();
  };

  const room = () => pack.rooms[game.room.index]!.name;
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const first = (name: string) => all(name)[0];

  return { game, gfx, music, storage, room, all, first, setKeys, clearKeys, tap, steps, ended: () => ended };
}

type Harness = ReturnType<typeof createHarness>;

type EdgeKind = "walk" | "drop" | "jump" | "shoot_h" | "dig_up" | "jump_shoot" | "bomb_down" | "jet";

interface StepEdge {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind: EdgeKind;
  apexY: number;
  breakTiles: [number, number][];
}

function buildMaps(t: Harness) {
  const solid = new Uint8Array(COLS * ROWS);
  const wallAt: (Instance | null)[] = new Array(COLS * ROWS).fill(null);
  for (const w of t.all("objWall")) {
    if (!w.solid) continue;
    const cx = Math.floor((w.x + 8) / TILE);
    const cy = Math.floor((w.y + 8) / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) {
      solid[cy * COLS + cx] = 1;
      wallAt[cy * COLS + cx] = w;
    }
  }
  const hazard = new Uint8Array(COLS * ROWS);
  for (const name of ["objMine", "objSpikes", "objSpike"]) {
    for (const h of t.all(name)) {
      const cx = Math.floor(h.x / TILE);
      const cy = Math.floor((h.y + 8) / TILE);
      if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) hazard[cy * COLS + cx] = 1;
    }
  }
  for (const s of t.all("objCancerSpider")) {
    const cx = Math.floor(s.x / TILE);
    const cy = Math.floor((s.y + 4) / TILE);
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS) hazard[cy * COLS + cx] = 2;
  }
  return { solid, wallAt, hazard };
}

function hasClearLOS(solid: Uint8Array, x1: number, x2: number, row: number): boolean {
  if (row < 0 || row >= ROWS) return false;
  const c1 = Math.max(0, Math.min(COLS - 1, Math.floor(Math.min(x1, x2) / TILE)));
  const c2 = Math.max(0, Math.min(COLS - 1, Math.floor(Math.max(x1, x2) / TILE)));
  for (let c = c1; c <= c2; c++) {
    if (solid[row * COLS + c] === 1) return false;
  }
  return true;
}

function needDodgeNow(t: Harness, pl: Instance): boolean {
  for (const p of [...t.all("objEnemyProjectile"), ...t.all("objBanana")]) {
    const dx = p.x - pl.x;
    const dy = p.y - pl.y;
    if (Math.abs(dy) < 20 && Math.abs(dx) < 88 && dx * p.hspeed < 0) return true;
  }
  for (const tr of t.all("objTurret")) {
    const dx = tr.x - pl.x;
    const dy = tr.y - pl.y;
    if (Math.abs(dy) < 6 && Math.abs(dx) < 240 && (tr.vars.reload as number) <= 2) return true;
  }
  for (const nm of ["objCancerBeast", "objCancerHead", "objCancerSpider"]) {
    for (const e of t.all(nm)) {
      const dx = e.x - pl.x;
      const dy = e.y - pl.y;
      if (Math.abs(dy) < 16 && Math.abs(dx) < 36) return true;
    }
  }
  return false;
}

/**
 * Standing-node Dijkstra over the 40x30 cavern grid using only physical `objPlayer` actions:
 * walking, dropping, jumping (4 tiles, or 13 with jetpack), shooting walls horizontally/upward,
 * jump-shooting footholds, and bombing downward through floors.
 */
function planRoute(
  solid: Uint8Array,
  hazard: Uint8Array,
  sx: number,
  sy: number,
  goalTiles: Set<number>,
  hasJetpack: boolean,
  hasBombs: boolean,
  penalties: Map<string, number>,
): StepEdge[] | null {
  const inB = (x: number, y: number) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
  const isSolid = (x: number, y: number) => inB(x, y) && solid[y * COLS + x] === 1;
  const isHaz = (x: number, y: number) => inB(x, y) && hazard[y * COLS + x]! > 0;
  const hasFloor = (x: number, y: number) => y + 1 < ROWS && solid[(y + 1) * COLS + x] === 1;
  const dropY = (x: number, y: number): number => {
    for (let yy = y; yy < ROWS; yy++) {
      if (isSolid(x, yy) || isHaz(x, yy)) return -1;
      if (hasFloor(x, yy)) return yy;
    }
    return -1;
  };

  const N = COLS * ROWS;
  const dist = new Float64Array(N).fill(1e9);
  const prevEdge: (StepEdge | null)[] = new Array(N).fill(null);
  const visited = new Uint8Array(N);
  const startIdx = sy * COLS + sx;
  dist[startIdx] = 0;

  const heapNode: number[] = [startIdx];
  const heapDist: number[] = [0];
  const push = (node: number, d: number, edge: StepEdge) => {
    const d2 = d + (penalties.get(`${edge.fromX},${edge.fromY}->${edge.toX},${edge.toY}:${edge.kind}`) ?? 0);
    if (d2 >= dist[node]!) return;
    dist[node] = d2;
    prevEdge[node] = edge;
    heapNode.push(node);
    heapDist.push(d2);
    let i = heapNode.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapDist[p]! <= heapDist[i]!) break;
      [heapNode[p], heapNode[i]] = [heapNode[i]!, heapNode[p]!];
      [heapDist[p], heapDist[i]] = [heapDist[i]!, heapDist[p]!];
      i = p;
    }
  };
  const pop = (): number => {
    const top = heapNode[0]!;
    const lastN = heapNode.pop()!;
    const lastD = heapDist.pop()!;
    if (heapNode.length > 0) {
      heapNode[0] = lastN;
      heapDist[0] = lastD;
      let i = 0;
      const len = heapNode.length;
      while (true) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let best = i;
        if (l < len && heapDist[l]! < heapDist[best]!) best = l;
        if (r < len && heapDist[r]! < heapDist[best]!) best = r;
        if (best === i) break;
        [heapNode[best], heapNode[i]] = [heapNode[i]!, heapNode[best]!];
        [heapDist[best], heapDist[i]] = [heapDist[i]!, heapDist[best]!];
        i = best;
      }
    }
    return top;
  };

  let foundGoal = -1;
  while (heapNode.length > 0) {
    const u = pop();
    if (visited[u]) continue;
    visited[u] = 1;
    if (goalTiles.has(u)) {
      foundGoal = u;
      break;
    }
    const x = u % COLS;
    const y = (u - x) / COLS;
    const d0 = dist[u]!;

    for (const dir of [-1, 1]) {
      const nx = x + dir;
      if (!inB(nx, y)) continue;
      if (!isSolid(nx, y)) {
        if (!isHaz(nx, y)) {
          if (hasFloor(nx, y) || goalTiles.has(y * COLS + nx)) {
            push(y * COLS + nx, d0 + 2, { fromX: x, fromY: y, toX: nx, toY: y, kind: "walk", apexY: y, breakTiles: [] });
          } else {
            const ly = dropY(nx, y);
            if (ly >= 0) {
              push(ly * COLS + nx, d0 + 2 + (ly - y), { fromX: x, fromY: y, toX: nx, toY: ly, kind: "drop", apexY: y, breakTiles: [] });
            }
          }
        }
      } else {
        const hasFl = y + 1 < ROWS && solid[(y + 1) * COLS + nx] === 1;
        const ly = hasFl ? y : dropY(nx, y + 1);
        if (ly >= 0 && !isHaz(nx, ly)) {
          push(ly * COLS + nx, d0 + 18, { fromX: x, fromY: y, toX: nx, toY: ly, kind: "shoot_h", apexY: y, breakTiles: [[nx, y]] });
        } else if (goalTiles.has(y * COLS + nx)) {
          push(y * COLS + nx, d0 + 18, { fromX: x, fromY: y, toX: nx, toY: y, kind: "shoot_h", apexY: y, breakTiles: [[nx, y]] });
        }
      }
    }

    const maxJumpH = hasJetpack ? 13 : 4;
    for (let dy = 0; dy <= maxJumpH; dy++) {
      const ay = y - dy;
      if (ay < 0) break;
      const breaksAbove: [number, number][] = [];
      let shaftBlocked = false;
      for (let k = 1; k <= dy; k++) {
        if (isHaz(x, y - k)) {
          shaftBlocked = true;
          break;
        }
        if (isSolid(x, y - k)) {
          if (breaksAbove.length < 8) breaksAbove.push([x, y - k]);
          else {
            shaftBlocked = true;
            break;
          }
        }
      }
      if (shaftBlocked) break;

      const maxDx = hasJetpack ? 9 : dy === 0 ? 4 : dy <= 2 ? 3 : dy === 3 ? 2 : 1;
      for (const dir of [-1, 1]) {
        for (let step = 1; step <= maxDx; step++) {
          const nx = x + dir * step;
          if (!inB(nx, ay)) break;
          if (isSolid(nx, ay)) {
            if (step === 1 && dy >= 1 && dy <= (hasJetpack ? 5 : 3) && !isHaz(nx, ay)) {
              const hasFl = ay + 1 < ROWS && solid[(ay + 1) * COLS + nx] === 1;
              const ly = hasFl ? ay : dropY(nx, ay + 1);
              if (ly >= 0 && !isHaz(nx, ly) && !(nx === x && ly === y)) {
                push(ly * COLS + nx, d0 + 34 + dy * 4 + breaksAbove.length * 22, {
                  fromX: x,
                  fromY: y,
                  toX: nx,
                  toY: ly,
                  kind: "jump_shoot",
                  apexY: ay,
                  breakTiles: [...breaksAbove, [nx, ay]],
                });
              }
            }
            break;
          }
          if (isHaz(nx, ay)) continue;
          if (dy === 0) {
            if (ay - 1 < 0 || isSolid(x, ay - 1) || isSolid(nx, ay - 1)) break;
            let ok = true;
            for (let s = 1; s < step; s++) {
              if (isSolid(x + dir * s, ay - 1)) {
                ok = false;
                break;
              }
            }
            if (!ok) break;
          }
          const destIdx = ay * COLS + nx;
          if (hasFloor(nx, ay) || goalTiles.has(destIdx)) {
            const kind: EdgeKind = breaksAbove.length > 0 ? "dig_up" : dy > 4 ? "jet" : "jump";
            push(destIdx, d0 + 4 + dy * 2 + step * 1.5 + breaksAbove.length * 22, {
              fromX: x,
              fromY: y,
              toX: nx,
              toY: ay,
              kind,
              apexY: dy === 0 ? ay - 1 : ay,
              breakTiles: breaksAbove,
            });
          } else {
            const ly = dropY(nx, ay);
            if (ly >= 0 && !(nx === x && ly === y)) {
              const kind: EdgeKind = breaksAbove.length > 0 ? "dig_up" : dy > 4 ? "jet" : "jump";
              push(ly * COLS + nx, d0 + 5 + dy * 2 + step * 1.5 + (ly - ay) + breaksAbove.length * 22, {
                fromX: x,
                fromY: y,
                toX: nx,
                toY: ly,
                kind,
                apexY: dy === 0 ? ay - 1 : ay,
                breakTiles: breaksAbove,
              });
            }
          }
        }
      }
    }

    if (hasBombs && y + 1 < ROWS && isSolid(x, y + 1)) {
      for (const dx of [0, -1, 1]) {
        const nx = x + dx;
        if (!inB(nx, y + 1)) continue;
        const startDrop = dx === 0 && y + 2 < ROWS && isSolid(nx, y + 2) ? y + 2 : y + 1;
        const landY =
          startDrop + 1 < ROWS && isSolid(nx, startDrop + 1) && !isHaz(nx, startDrop)
            ? startDrop
            : dropY(nx, startDrop + 1);
        if (landY >= 0 && !(nx === x && landY === y)) {
          push(landY * COLS + nx, d0 + 30 + Math.abs(dx) * 3, {
            fromX: x,
            fromY: y,
            toX: nx,
            toY: landY,
            kind: "bomb_down",
            apexY: y,
            breakTiles: [[x, y + 1]],
          });
        }
      }
    }
  }

  if (foundGoal < 0) return null;
  const edges: StepEdge[] = [];
  for (let cur = foundGoal; cur !== startIdx; ) {
    const e = prevEdge[cur];
    if (!e) break;
    edges.push(e);
    cur = e.fromY * COLS + e.fromX;
  }
  edges.reverse();
  return edges;
}

function shootThreatIfAny(t: Harness, pl: Instance, solid: Uint8Array): boolean {
  if (needDodgeNow(t, pl)) {
    t.setKeys(VK_Z);
    return true;
  }
  const enemies = [
    ...t.all("objTurret"),
    ...t.all("objCancerBeast"),
    ...t.all("objCancerHead"),
    ...t.all("objCancerApe"),
    ...t.all("objCancerBat"),
  ];
  const pyRow = Math.floor((pl.y + 8) / TILE);
  for (const en of enemies) {
    const dx = en.x - pl.x;
    const dy = en.y - pl.y;
    if (Math.abs(dy) <= 12 && Math.abs(dx) < 220 && hasClearLOS(solid, pl.x, en.x, pyRow)) {
      if (pl.image_xscale * dx < 0) t.setKeys(dx < 0 ? VK_LEFT : VK_RIGHT);
      else t.setKeys(VK_X);
      return true;
    }
    if (pack.objects[en.object]!.name === "objCancerBat" && Math.abs(dx) < 28 && dy < 0 && dy > -140) {
      t.setKeys(VK_UP, VK_X);
      return true;
    }
  }
  return false;
}

function waitGrounded(t: Harness, maxS = 120, needFuel = false): boolean {
  t.clearKeys();
  for (let i = 0; i < maxS && !t.ended(); i++) {
    const pl = t.first("objPlayer");
    if (!pl) return false;
    const grounded = Math.abs(pl.vspeed) < 0.01 && Math.abs(pl.gravity) < 0.01;
    if (grounded && needDodgeNow(t, pl)) {
      t.setKeys(VK_Z);
      t.game.step();
      continue;
    }
    if (grounded && (!needFuel || (pl.vars.fuel as number) >= 3.9)) {
      t.clearKeys();
      return true;
    }
    t.clearKeys();
    t.game.step();
  }
  t.clearKeys();
  return false;
}

function executeEdge(
  t: Harness,
  edge: StepEdge,
  wallAt: (Instance | null)[],
  stopCond: () => boolean,
  onBomb?: () => void,
): boolean {
  const targetX = edge.toX * TILE + 8;
  const targetY = edge.toY * TILE;
  const fromXpx = edge.fromX * TILE + 8;

  if (edge.kind === "shoot_h") {
    const dir = edge.toX > edge.fromX ? 1 : -1;
    const [bx, by] = edge.breakTiles[0]!;
    const wallInst = wallAt[by * COLS + bx];
    for (let s = 0; s < 260 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (needDodgeNow(t, pl)) {
        t.setKeys(VK_Z);
        t.game.step();
        continue;
      }
      if (!wallInst || !wallInst.isActive() || !wallInst.solid) break;
      if (Math.abs(pl.x - fromXpx) > 6) t.setKeys(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
      else if (pl.image_xscale !== dir) t.setKeys(dir > 0 ? VK_RIGHT : VK_LEFT);
      else t.setKeys(VK_X);
      t.game.step();
    }
    for (let s = 0; s < 120 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (needDodgeNow(t, pl)) {
        t.setKeys(VK_Z);
        t.game.step();
        continue;
      }
      if (pl.x < targetX - 2) t.setKeys(VK_RIGHT);
      else if (pl.x > targetX + 2) t.setKeys(VK_LEFT);
      else {
        t.setKeys();
        if (Math.abs(pl.y - targetY) < 12 && Math.abs(pl.vspeed) < 0.01) return true;
      }
      t.game.step();
    }
    t.clearKeys();
    return true;
  }

  if (edge.kind === "jump_shoot") {
    const ceilTiles = edge.breakTiles.slice(0, -1);
    if (ceilTiles.length > 0) {
      const walls = ceilTiles.map(([cx, cy]) => wallAt[cy * COLS + cx]).filter((w): w is Instance => w !== null);
      for (let s = 0; s < 450 && !t.ended(); s++) {
        if (stopCond()) return true;
        const pl = t.first("objPlayer");
        if (!pl) return false;
        if (!walls.some((w) => w.isActive() && w.solid)) break;
        if (Math.abs(pl.x - fromXpx) > 3) t.setKeys(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
        else t.setKeys(VK_UP, VK_X);
        t.game.step();
      }
    }
    const [bx, by] = edge.breakTiles[edge.breakTiles.length - 1]!;
    const wallInst = wallAt[by * COLS + bx];
    const dir = bx > edge.fromX ? 1 : -1;
    const aimY = by * TILE;
    for (let s = 0; s < 480 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (!wallInst || !wallInst.isActive() || !wallInst.solid) break;
      const grounded = Math.abs(pl.vspeed) < 0.01 && Math.abs(pl.gravity) < 0.01;
      const keys: number[] = [];
      if (grounded) {
        if (Math.abs(pl.x - fromXpx) > 3) keys.push(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
        else if (pl.image_xscale !== dir) keys.push(dir > 0 ? VK_RIGHT : VK_LEFT);
        else keys.push(VK_Z);
      } else {
        if (pl.vspeed < 0 && pl.y > aimY - 8) keys.push(VK_Z);
        if (Math.abs(pl.y - aimY) < 12) keys.push(VK_X);
      }
      t.setKeys(...keys);
      t.game.step();
    }
    waitGrounded(t, 80, t.game.globals.jetpack === 1);
  }

  if (edge.kind === "dig_up") {
    const walls = edge.breakTiles.map(([bx, by]) => wallAt[by * COLS + bx]).filter((w): w is Instance => w !== null);
    for (let s = 0; s < 650 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (needDodgeNow(t, pl)) {
        t.setKeys(VK_Z);
        t.game.step();
        continue;
      }
      if (!walls.some((w) => w.isActive() && w.solid)) break;
      if (Math.abs(pl.x - fromXpx) > 3) t.setKeys(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
      else t.setKeys(VK_UP, VK_X);
      t.game.step();
    }
  }

  if (edge.kind === "bomb_down") {
    for (let s = 0; s < 160 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (Math.abs(pl.x - fromXpx) > 3) {
        t.setKeys(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
        t.game.step();
      } else {
        const beforeBombs = t.game.globals.bombs as number;
        t.tap(VK_C);
        if ((t.game.globals.bombs as number) < beforeBombs) onBomb?.();
        for (let w = 0; w < 140 && !t.ended(); w++) {
          if (stopCond()) return true;
          const p2 = t.first("objPlayer");
          if (!p2) return false;
          if (w > 92) {
            if (p2.x < targetX - 2) t.setKeys(VK_RIGHT);
            else if (p2.x > targetX + 2) t.setKeys(VK_LEFT);
            else t.clearKeys();
          }
          if (Math.abs(p2.y - targetY) < 12 && Math.abs(p2.vspeed) < 0.01 && w > 90) {
            t.clearKeys();
            return true;
          }
          t.game.step();
        }
        t.clearKeys();
        return true;
      }
    }
    t.clearKeys();
    return true;
  }

  if (edge.kind === "walk" || edge.kind === "drop") {
    for (let s = 0; s < 140 && !t.ended(); s++) {
      if (stopCond()) return true;
      const pl = t.first("objPlayer");
      if (!pl) return false;
      if (needDodgeNow(t, pl)) {
        t.setKeys(VK_Z);
        t.game.step();
        continue;
      }
      if (pl.x < targetX - 2) t.setKeys(VK_RIGHT);
      else if (pl.x > targetX + 2) t.setKeys(VK_LEFT);
      else t.setKeys();
      const grounded = Math.abs(pl.vspeed) < 0.01 && Math.abs(pl.gravity) < 0.01;
      if (Math.abs(pl.x - targetX) <= 4 && Math.abs(pl.y - targetY) <= 10 && grounded) {
        t.clearKeys();
        return true;
      }
      t.game.step();
    }
    t.clearKeys();
    return true;
  }

  const apexYpx = edge.apexY * TILE;
  const needJet = edge.kind === "jet" || (t.game.globals.jetpack === 1 && edge.fromY - edge.apexY >= 4);
  if (needJet) waitGrounded(t, 40, true);
  let jumped = false;
  let releasedForJet = false;
  for (let s = 0; s < 220 && !t.ended(); s++) {
    if (stopCond()) {
      t.clearKeys();
      return true;
    }
    const pl = t.first("objPlayer");
    if (!pl) {
      t.clearKeys();
      return false;
    }
    const grounded = Math.abs(pl.vspeed) < 0.01 && Math.abs(pl.gravity) < 0.01;
    if (!jumped) {
      if (Math.abs(pl.x - fromXpx) > 3) {
        t.setKeys(pl.x < fromXpx ? VK_RIGHT : VK_LEFT);
        t.game.step();
        continue;
      }
      if (grounded) {
        t.setKeys(VK_Z);
        jumped = true;
        t.game.step();
        continue;
      }
    } else {
      const keys: number[] = [];
      if (needJet && pl.y > apexYpx - 2) {
        if (!releasedForJet) {
          if (pl.vspeed > -1.2) releasedForJet = true;
          else keys.push(VK_Z);
        } else {
          keys.push(VK_Z);
        }
      } else if (pl.vspeed < 0 && pl.y > apexYpx - 10) {
        keys.push(VK_Z);
      }
      const sameLevelJump = edge.toY >= edge.fromY;
      const clearVert = sameLevelJump ? pl.y <= edge.fromY * TILE - 10 || pl.vspeed >= 0 : pl.y <= apexYpx;
      if (clearVert) {
        if (pl.x < targetX - 2) keys.push(VK_RIGHT);
        else if (pl.x > targetX + 2) keys.push(VK_LEFT);
      }
      t.setKeys(...keys);
      if (grounded && s > 6) {
        t.clearKeys();
        return true;
      }
    }
    t.game.step();
  }
  t.clearKeys();
  return true;
}

/**
 * Navigates `objPlayer` to `getTarget()` using only keyboard input (`VK_LEFT`, `VK_RIGHT`, `VK_UP`, `VK_Z`, `VK_X`, `VK_C`).
 */
function navigateTo(
  t: Harness,
  getTarget: () => { x: number; y: number } | undefined,
  stopCond: () => boolean,
  maxSteps = 2200,
  onBomb?: () => void,
): boolean {
  const startStep = t.game.steps;
  let retries = 0;
  let shootBudget = 0;
  const penalties = new Map<string, number>();

  while (t.game.steps - startStep < maxSteps && !t.ended()) {
    if (stopCond()) {
      t.clearKeys();
      return true;
    }
    const pl = t.first("objPlayer");
    if (!pl) {
      t.clearKeys();
      t.game.step();
      continue;
    }
    if (!waitGrounded(t, 60)) {
      if (!t.first("objPlayer")) continue;
    }
    const pl2 = t.first("objPlayer");
    if (!pl2) continue;
    if (stopCond()) {
      t.clearKeys();
      return true;
    }

    const { solid, wallAt, hazard } = buildMaps(t);
    if (shootBudget < 45 && shootThreatIfAny(t, pl2, solid)) {
      shootBudget++;
      t.game.step();
      continue;
    }
    shootBudget = 0;

    const tgt = getTarget();
    if (!tgt) return stopCond();
    const tx = Math.max(0, Math.min(COLS - 1, Math.floor(tgt.x / TILE)));
    const ty = Math.max(0, Math.min(ROWS - 1, Math.floor((tgt.y + 8) / TILE)));
    const sx = Math.max(0, Math.min(COLS - 1, Math.floor(pl2.x / TILE)));
    const sy = Math.max(0, Math.min(ROWS - 1, Math.floor((pl2.y + 8) / TILE)));

    if (sx === tx && sy === ty) {
      if (pl2.x < tgt.x - 1) t.setKeys(VK_RIGHT);
      else if (pl2.x > tgt.x + 1) t.setKeys(VK_LEFT);
      else t.clearKeys();
      t.game.step();
      continue;
    }

    const route = planRoute(
      solid,
      hazard,
      sx,
      sy,
      new Set([ty * COLS + tx]),
      t.game.globals.jetpack === 1,
      (t.game.globals.bombs as number) > 0,
      penalties,
    );
    if (!route || route.length === 0) {
      retries++;
      if (retries > 3) return false;
      t.setKeys(VK_Z);
      for (let k = 0; k < 10; k++) t.game.step();
      t.clearKeys();
      continue;
    }
    retries = 0;

    const edge = route[0]!;
    executeEdge(t, edge, wallAt, stopCond, onBomb);
    const after = t.first("objPlayer");
    if (after) {
      const ax = Math.floor(after.x / TILE);
      const ay = Math.floor((after.y + 8) / TILE);
      if (ax === sx && ay === sy) {
        const key = `${edge.fromX},${edge.fromY}->${edge.toX},${edge.toY}:${edge.kind}`;
        penalties.set(key, (penalties.get(key) ?? 0) + 200);
      }
    }
  }
  t.clearKeys();
  return stopCond();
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
    expect(roomNames).toEqual(["GamePlay", "GunShop", "room2", "Menu", "room4"]);
  });

  test("plays levels 1 through 16 by input alone, unlocking every enemy tier through objCancerApe, GunShop jetpack/bombs, mercenaries, and objGallery", () => {
    const storage = new MemoryStorage();
    const t = createHarness(10, storage);
    enterGamePlay(t);
    expect(t.game.globals.seed).toBe(1);

    let boughtJetpack = false;
    let bombsUsed = 0;
    let galleryUses = 0;
    let maxPlayers = 0;
    let shopVisits = 0;
    const seen = new Set<string>();
    const trackedObjects = [
      "objDealer",
      "objChest",
      "objMercenary",
      "objSpike",
      "objSpikes",
      "objMine",
      "objTurret",
      "objCancerBeast",
      "objCancerBat",
      "objCancerHead",
      "objCancerApe",
    ];

    for (let lvl = 1; lvl <= 16; lvl++) {
      let g = 0;
      while (!t.first("objPlayer") && g++ < 300) {
        if (t.first("objGallery")) {
          galleryUses++;
          t.tap(VK_Z);
        } else if (t.first("objDoor")?.vars.gameover === 1) {
          break;
        }
        t.game.step();
      }
      expect(t.first("objPlayer")).toBeDefined();
      expect(t.game.globals.seed).toBe(lvl);

      for (const nm of trackedObjects) {
        if (t.all(nm).length > 0) seen.add(nm);
      }
      const playersNow = (t.game.globals.players as number) ?? 0;
      if (playersNow > maxPlayers) maxPlayers = playersNow;

      // Reached level 16 (global.seed === 16 > 15, the final content unlock tier in create_level.gml).
      if (lvl === 16) break;

      if ((t.game.globals.money as number) < 60000 && t.game.globals.jetpack === 0) {
        for (const chest of t.all("objChest")) {
          if (chest.image_index !== 0) continue;
          const ok = navigateTo(
            t,
            () => (chest.isActive() ? { x: chest.x + 8, y: chest.y } : undefined),
            () => !chest.isActive() || chest.image_index !== 0 || !t.first("objPlayer"),
            600,
            () => bombsUsed++,
          );
          if (!t.first("objPlayer")) break;
          if (ok) {
            for (let w = 0; w < 45; w++) {
              const pl = t.first("objPlayer");
              if (!pl) break;
              const coin = t.all("objCoin").find((c) => Math.abs(c.y - pl.y) < 20 && Math.abs(c.x - pl.x) < 48);
              if (coin) t.setKeys(coin.x < pl.x ? VK_LEFT : VK_RIGHT);
              else t.clearKeys();
              t.game.step();
            }
            t.clearKeys();
          }
        }
        if (!t.first("objPlayer")) {
          lvl--;
          continue;
        }
      }

      const merc = t.all("objMercenary").find((m) => m.vars.taken === 0 && (t.game.globals.money as number) > (m.vars.price as number));
      if (merc && (t.game.globals.players as number) < 3 && boughtJetpack) {
        const ok = navigateTo(
          t,
          () => (merc.isActive() ? { x: merc.x, y: merc.y } : undefined),
          () => !merc.isActive() || (merc.vars.amount as number) > 0 || !t.first("objPlayer"),
          600,
          () => bombsUsed++,
        );
        if (ok && t.first("objPlayer")) {
          t.tap(VK_DOWN);
          t.steps(5);
        }
        if (!t.first("objPlayer")) {
          lvl--;
          continue;
        }
      }

      const dealer = t.first("objDealer");
      const wantShop =
        dealer &&
        (((t.game.globals.bombs as number) < 5 && (t.game.globals.money as number) > 1000) ||
          (t.game.globals.jetpack === 0 && (t.game.globals.money as number) > 50500));
      if (wantShop) {
        const ok = navigateTo(
          t,
          () => (dealer.isActive() ? { x: dealer.x + 8, y: dealer.y } : undefined),
          () => !dealer.isActive() || dealer.image_index > 0 || !t.first("objPlayer"),
          700,
          () => bombsUsed++,
        );
        if (ok && t.first("objPlayer")) {
          t.tap(VK_DOWN);
          if (t.room() === "GunShop") {
            shopVisits++;
            if (t.game.globals.jetpack === 0 && (t.game.globals.money as number) > 50000) {
              for (let i = 0; i < 9; i++) {
                t.tap(VK_RIGHT);
                t.game.step();
              }
              t.tap(VK_Z);
              t.game.step();
              boughtJetpack = true;
              t.tap(VK_RIGHT);
              t.game.step();
            } else {
              for (let i = 0; i < 10; i++) {
                t.tap(VK_RIGHT);
                t.game.step();
              }
            }
            while ((t.game.globals.bombs as number) < 10 && (t.game.globals.money as number) > 500) {
              t.tap(VK_Z);
              t.game.step();
            }
            t.tap(VK_X);
            t.game.step();
          }
        }
        if (!t.first("objPlayer")) {
          lvl--;
          continue;
        }
      }

      const gotKey = navigateTo(
        t,
        () => {
          const k = t.first("objKey");
          return k ? { x: k.x + 8, y: k.y } : undefined;
        },
        () => t.first("objKey") === undefined || t.first("objPlayer") === undefined,
        2000,
        () => bombsUsed++,
      );
      if (!t.first("objPlayer")) {
        lvl--;
        continue;
      }
      expect(gotKey).toBe(true);
      expect(t.first("objNextDoor")!.vars.locked).toBe(0);

      const gotDoor = navigateTo(
        t,
        () => {
          const d = t.first("objNextDoor");
          return d ? { x: d.x, y: d.y } : undefined;
        },
        () => {
          const d = t.first("objNextDoor");
          return !d || (d.vars.alpha as number) > 0 || (t.game.globals.seed as number) > lvl || !t.first("objPlayer");
        },
        2000,
        () => bombsUsed++,
      );
      if (!t.first("objPlayer") && !((t.first("objNextDoor")?.vars.alpha as number) > 0) && t.game.globals.seed === lvl) {
        lvl--;
        continue;
      }
      expect(gotDoor).toBe(true);

      let w = 0;
      while ((t.game.globals.seed as number) <= lvl && w++ < 300) t.game.step();
      expect(t.game.globals.seed).toBe(lvl + 1);
    }

    expect(t.game.globals.seed).toBe(16);
    expect(boughtJetpack).toBe(true);
    expect(t.game.globals.jetpack).toBe(1);
    expect(shopVisits).toBeGreaterThanOrEqual(2);
    expect(bombsUsed).toBeGreaterThanOrEqual(1);
    expect(maxPlayers).toBeGreaterThanOrEqual(2);
    expect(galleryUses).toBeGreaterThanOrEqual(10);

    // Every create_level.gml content tier unlocked and observed by input alone:
    for (const nm of trackedObjects) {
      expect(seen.has(nm)).toBe(true);
    }

    // Verify save_game() persisted level 16 to gamedata.
    const saveKey = [...storage.keys()].find((k) => k.endsWith("gamedata"));
    expect(saveKey).toBeDefined();
    const lines = storage.get(saveKey!)!.split(/\r?\n/);
    expect(lines[3]).toBe("16");

    expect(t.ended()).toBe(false);
    expect(t.game.steps).toBeGreaterThanOrEqual(15_000);
    expect(t.gfx.quads).toBeGreaterThan(0);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, 55_000);

  test("saves gamedata on level 2, shops in GunShop, dies to Game Over (deleting save), toggles Menu random mode, reloads save into level 3, and exits via Escape", () => {
    const storage = new MemoryStorage();
    const t = createHarness(15, storage);
    enterGamePlay(t);
    expect(t.game.globals.seed).toBe(1);

    // 1. Clear level 1 -> level 2 and verify `gamedata` was written to storage by save_game().
    const gotKey = navigateTo(
      t,
      () => {
        const k = t.first("objKey");
        return k ? { x: k.x + 8, y: k.y } : undefined;
      },
      () => t.first("objKey") === undefined,
      2000,
    );
    expect(gotKey).toBe(true);
    expect(t.first("objNextDoor")!.vars.locked).toBe(0);

    const enteredDoor = navigateTo(
      t,
      () => {
        const d = t.first("objNextDoor");
        return d ? { x: d.x, y: d.y } : undefined;
      },
      () => ((t.first("objNextDoor")?.vars.alpha as number) ?? 0) > 0 || (t.game.globals.seed as number) >= 2,
      2000,
    );
    expect(enteredDoor).toBe(true);

    let guard = 0;
    while ((t.game.globals.seed as number) < 2 && guard++ < 250) t.game.step();
    expect(t.game.globals.seed).toBe(2);
    guard = 0;
    while (!t.first("objPlayer") && guard++ < 250) t.game.step();
    expect(t.first("objPlayer")).toBeDefined();

    const saveKey = [...storage.keys()].find((k) => k.endsWith("gamedata"));
    expect(saveKey).toBeDefined();
    const savedMoney = t.game.globals.money as number;
    const savedBombs = t.game.globals.bombs as number;
    const lines = storage.get(saveKey!)!.split(/\r?\n/);
    expect(lines[0]).toBe("0"); // global.current
    expect(lines[1]).toBe(String(savedMoney)); // global.money
    expect(lines[2]).toBe(String(savedBombs)); // global.bombs
    expect(lines[3]).toBe("2"); // global.seed
    expect(lines[4]).toBe("0"); // global.players
    // add_zeros omits return -> real 0 -> coerced to "" on lines 5..17.
    expect(lines[5]).toBe("");

    // Snapshot storage before visiting GunShop / dying so we can test reloading this save from Menu.
    const reloadStorage = new MemoryStorage();
    for (const k of storage.keys()) {
      const v = storage.get(k);
      if (v !== null) reloadStorage.set(k, v);
    }

    // 2. Visit objDealer on level 2, enter GunShop, buy a bomb ($250), and exit back to GamePlay.
    const dealer = t.first("objDealer");
    expect(dealer).toBeDefined();
    const reachedDealer = navigateTo(
      t,
      () => {
        const d = t.first("objDealer");
        return d ? { x: d.x + 8, y: d.y } : undefined;
      },
      () => (t.first("objDealer")?.image_index ?? 0) > 0,
      2500,
    );
    expect(reachedDealer).toBe(true);
    t.tap(VK_DOWN);
    expect(t.room()).toBe("GunShop");
    expect(t.first("objShop")).toBeDefined();

    const moneyBefore = t.game.globals.money as number;
    const bombsBefore = t.game.globals.bombs as number;
    for (let i = 0; i < 10; i++) {
      t.tap(VK_RIGHT);
      t.steps(2);
    }
    t.tap(VK_Z); // buy bomb ($250)
    t.steps(2);
    expect(t.game.globals.money as number).toBe(moneyBefore - 250);
    expect(t.game.globals.bombs as number).toBe(bombsBefore + 1);

    t.tap(VK_X); // exit GunShop back to GamePlay
    expect(t.room()).toBe("GamePlay");
    expect(t.first("objPlayer")).toBeDefined();

    // 3. Fire a shot and die naturally -> Game Over -> Enter returns to Menu and deletes `gamedata`.
    t.tap(VK_X);
    t.steps(5);

    let deathGuard = 0;
    while (t.first("objPlayer") && deathGuard++ < 1500) {
      const dir = deathGuard % 400 < 200 ? VK_LEFT : VK_RIGHT;
      if (deathGuard % 50 === 0) t.setKeys(dir, VK_Z);
      else t.setKeys(dir);
      t.game.step();
    }
    t.clearKeys();
    expect(t.first("objPlayer")).toBeUndefined();

    deathGuard = 0;
    while (t.first("objDoor")?.vars.gameover !== 1 && deathGuard++ < 100) t.game.step();
    expect(t.first("objDoor")?.vars.gameover).toBe(1);
    expect(t.game.globals.seed).toBe(0);

    t.tap(VK_ENTER);
    expect(t.room()).toBe("Menu");
    expect(storage.get(saveKey!)).toBeNull();

    // 4. Toggle object35 deterministic/random mode on Menu (`global.random` 0 -> 1 -> 0), then reload saved `gamedata`.
    const t2 = createHarness(15, reloadStorage);
    expect(t2.room()).toBe("Menu");
    t2.steps(2);
    expect(t2.game.globals.random).toBe(0);
    t2.tap(VK_DOWN);
    t2.steps(2);
    expect(t2.game.globals.random).toBe(1);
    t2.tap(VK_UP);
    t2.steps(2);
    expect(t2.game.globals.random).toBe(0);

    enterGamePlay(t2);
    expect(t2.game.globals.seed).toBe(3);
    expect(t2.game.globals.money).toBe(savedMoney);
    expect(t2.game.globals.bombs).toBe(savedBombs);
    expect(t2.ended()).toBe(false);

    // 5. Pressing Escape triggers persistent objLoad -> jbfmod_stop/close + game_end().
    t2.tap(VK_ESCAPE);
    t2.steps(5);
    expect(t2.ended()).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t2.game.ignoredErrorCount).toBe(0);
  }, 25_000);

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
    expect(t.game.ignoredErrorCount).toBe(0);
  }, 20_000);
});
