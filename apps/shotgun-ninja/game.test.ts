import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_X = 88;
const VK_Z = 90;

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
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

function toMenu(t: ReturnType<typeof play>) {
  t.tap(78, "N");
  t.tap(73, "I");
  t.tap(78, "N");
  t.tap(VK_ENTER);
}

function toLevel1(t: ReturnType<typeof play>) {
  toMenu(t);
  t.tap(VK_ENTER); // menuscreen -> intro
  t.tap(VK_ESCAPE); // skip intro -> level1
  // Wait for helicopter to drop player and player to land.
  let guard = 0;
  while (t.all("player").length === 0 && guard++ < 250) t.game.step();
  t.steps(60);
}

describe("Shotgun Ninja", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the ninja name prompt", () => {
    const t = play();
    expect(t.room()).toBe("entername");
    expect(t.names()).toContain("entername");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering a name reaches the menu, Escape quits from menu, and Enter starts level 1", () => {
    const t = play();
    toMenu(t);
    expect(t.room()).toBe("menuscreen");
    expect(t.game.globals.name).toBe("NIN");

    // Verify Escape quits from menuscreen.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);

    // Start fresh and play through intro into level1.
    const t2 = play();
    toLevel1(t2);
    expect(t2.room()).toBe("level1");
    expect(t2.all("player").length).toBe(1);
    expect(t2.all("gameplay").length).toBe(1);

    const p = t2.all("player")[0]!;
    const x0 = p.x;
    const ammo0 = Number(t2.all("gameplay")[0]!.vars.ammo);
    t2.game.keyDown(VK_RIGHT);
    t2.steps(15);
    t2.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    t2.tap(VK_Z);
    t2.steps(2);
    expect(Number(t2.all("gameplay")[0]!.vars.ammo)).toBeLessThan(ammo0);
  });

  test("clears level1 by input (collects key, enters door, dismisses screen_clear) and plays level2", () => {
    const t = play(2);
    toMenu(t);
    t.tap(VK_ENTER);
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("level1");

    const buildGrid = () => {
      const rm = pack.rooms[t.game.room.index]!;
      const W = Math.ceil(rm.width / 32);
      const H = Math.ceil(rm.height / 32);
      const g = new Uint8Array(W * H);
      for (const inst of t.game.room.all) {
        if (pack.objects[inst.object]!.name !== "block") continue;
        const cx = Math.floor(inst.x / 32);
        const cy = Math.floor(inst.y / 32);
        if (cx >= 0 && cx < W && cy >= 0 && cy < H) g[cy * W + cx] = 1;
      }
      const pit = new Uint8Array(W * H);
      for (let cx = 0; cx < W; cx++) {
        let hasFloor = false;
        for (let cy = H - 1; cy >= 0; cy--) {
          if (g[cy * W + cx] === 1) hasFloor = true;
          else if (!hasFloor) pit[cy * W + cx] = 1;
        }
      }
      return { g, pit, W, H };
    };

    const canClimb = (g: Uint8Array, W: number, H: number, cx: number, cy: number) => {
      if (cx > 0 && g[cy * W + (cx - 1)] === 1) return true;
      if (cx < W - 1 && g[cy * W + (cx + 1)] === 1) return true;
      for (let dy = 1; dy <= 3; dy++) {
        if (cy + dy < H && g[(cy + dy) * W + cx] === 1) return true;
      }
      return false;
    };

    const planPath = (
      g: Uint8Array,
      pit: Uint8Array,
      W: number,
      H: number,
      sx: number,
      sy: number,
      tx: number,
      ty: number,
      enemies: { x: number; y: number }[],
    ) => {
      const enemyRisk = new Uint8Array(W * H);
      for (const e of enemies) {
        const ex = Math.floor(e.x / 32);
        const ey = Math.floor(e.y / 32);
        for (let dy = -3; dy <= 0; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = ex + dx;
            const ny = ey + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H) enemyRisk[ny * W + nx] = 1;
          }
        }
      }
      const scx = Math.max(0, Math.min(W - 1, Math.floor(sx / 32)));
      const scy = Math.max(0, Math.min(H - 1, Math.floor(sy / 32)));
      const gcx = Math.max(0, Math.min(W - 1, Math.floor(tx / 32)));
      const gcy = Math.max(0, Math.min(H - 1, Math.floor(ty / 32)));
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
        const moves: [number, number, number][] = [
          [1, 0, 1],
          [-1, 0, 1],
          [0, 1, 1],
          [0, -1, canClimb(g, W, H, cx, cy) ? 3 : 18],
        ];
        for (const [dx, dy, baseCost] of moves) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const ni = ny * W + nx;
          if (g[ni] === 1) continue;
          if (dy > 0 && pit[ni] === 1) continue;
          const cost = baseCost + (pit[ni] === 1 ? 5 : 0) + (enemyRisk[ni] === 1 ? 35 : 0);
          if (d + cost < dist[ni]!) {
            dist[ni] = d + cost;
            parent[ni] = cur;
            pq.push([d + cost, ni]);
          }
        }
      }
      if (dist[goal]! >= 1e9) return [];
      const cells: [number, number][] = [];
      let cur = goal;
      while (cur !== -1 && cur !== start) {
        const cx = cur % W;
        const cy = (cur - cx) / W;
        cells.push([cx * 32 + 16, cy * 32 + 16]);
        cur = parent[cur]!;
      }
      cells.reverse();
      return cells;
    };

    const keys = new Set<number>();
    const setKeys = (want: number[]) => {
      for (const k of [VK_LEFT, VK_RIGHT]) {
        if (want.includes(k) && !keys.has(k)) { t.game.keyDown(k); keys.add(k); }
        if (!want.includes(k) && keys.has(k)) { t.game.keyUp(k); keys.delete(k); }
      }
    };

    let sawKeyCollected = false;
    let sawScreenClear = false;
    let enteredLevel2 = false;
    let maxLevel2X = 0;
    let path: [number, number][] = [];
    let replan = 0;
    let shootCd = 0;
    let jumpCd = 0;
    let wallClimbDir = 0;
    let wallClimbTimer = 0;

    for (let s = 0; s < 4000 && !t.ended(); s++) {
      const r = t.room();
      if (r === "level2") {
        enteredLevel2 = true;
        const p2 = t.all("player")[0];
        if (p2 && p2.x > maxLevel2X) maxLevel2X = p2.x;
        if (maxLevel2X > 500) break;
      }
      if (t.all("screen_clear").length > 0) {
        sawScreenClear = true;
        setKeys([]);
        t.tap(VK_ENTER);
        continue;
      }
      const p = t.all("player")[0];
      if (!p || Number(p.vars.active ?? 0) === 0) {
        setKeys([]);
        path = [];
        t.game.step();
        continue;
      }

      const { g, pit, W, H } = buildGrid();
      const gp = t.all("gameplay")[0];
      const ammo = Number(gp?.vars.ammo ?? 0);
      const key = t.all("key")[0];
      const door = t.all("door")[0];
      if (!key && Number(t.game.globals.done) === 1) sawKeyCollected = true;
      const tx = key ? key.x + 8 : door ? door.x + 16 : p.x;
      const ty = key ? key.y + 8 : door ? door.y + 24 : p.y;

      if (shootCd > 0) shootCd--;
      if (jumpCd > 0) jumpCd--;

      const enemies = t.all("enemy");
      const px = Math.floor(p.x / 32);
      const py = Math.floor((p.y + 8) / 32);
      const onFloor = p.gravity === 0;
      const wallRight = px + 1 < W && g[py * W + (px + 1)] === 1 && (px + 1) * 32 - p.x <= 18;
      const wallLeft = px - 1 >= 0 && g[py * W + (px - 1)] === 1 && p.x - px * 32 <= 18;
      const touchRight = px + 1 < W && g[py * W + (px + 1)] === 1 && (px + 1) * 32 - p.x <= 8;
      const touchLeft = px - 1 >= 0 && g[py * W + (px - 1)] === 1 && p.x - px * 32 <= 8;

      let shootTarget: (typeof enemies)[number] | null = null;
      let shootDist = 1e9;
      let closeEnemy: (typeof enemies)[number] | null = null;
      let closeDist = 1e9;
      for (const e of enemies) {
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < closeDist) { closeDist = d; closeEnemy = e; }
        if (Math.abs(dy) < 24 && Math.abs(dx) < 260 && Math.abs(dx) < shootDist) {
          const x1 = Math.min(px, Math.floor(e.x / 32));
          const x2 = Math.max(px, Math.floor(e.x / 32));
          let blocked = false;
          for (let cx = x1 + 1; cx < x2; cx++) if (g[py * W + cx] === 1) { blocked = true; break; }
          if (!blocked) { shootDist = Math.abs(dx); shootTarget = e; }
        }
      }

      if (shootTarget && shootCd === 0 && ammo > 0 && onFloor) {
        const wantDir = shootTarget.x > p.x ? VK_RIGHT : VK_LEFT;
        if ((wantDir === VK_RIGHT && Number(p.vars.scale) === 1) || (wantDir === VK_LEFT && Number(p.vars.scale) === -1)) {
          setKeys([]);
          t.tap(VK_Z);
          shootCd = 10;
          continue;
        } else {
          setKeys([wantDir]);
          t.game.step();
          continue;
        }
      }

      if (replan-- <= 0 || path.length === 0) {
        path = planPath(g, pit, W, H, p.x, p.y, tx, ty, enemies);
        replan = 16;
      }
      while (path.length && Math.hypot(path[0]![0] - p.x, path[0]![1] - p.y) < 22) path.shift();
      const wp = path[0] ?? [tx, ty];

      const want: number[] = [];
      let wantJump = false;
      let dodged = false;
      if (!onFloor && p.vspeed > 0 && closeEnemy && closeEnemy.y > p.y && closeEnemy.y - p.y < 110 && Math.abs(closeEnemy.x - p.x) < 36) {
        want.push(closeEnemy.x >= p.x ? VK_LEFT : VK_RIGHT);
        dodged = true;
      } else if (closeEnemy && Math.abs(closeEnemy.y - p.y) < 28 && Math.abs(closeEnemy.x - p.x) < 64) {
        if (onFloor) wantJump = true;
        want.push(wp[0] >= p.x ? VK_RIGHT : VK_LEFT);
        dodged = true;
      }

      if (!dodged) {
        if (wallClimbTimer > 0) {
          wallClimbTimer--;
          want.push(wallClimbDir > 0 ? VK_RIGHT : VK_LEFT);
        } else if (wp[1] < p.y - 14) {
          if (onFloor) wantJump = true;
          else if ((touchRight || touchLeft) && jumpCd === 0) {
            wantJump = true;
            jumpCd = 6;
            wallClimbDir = touchRight ? 1 : -1;
            wallClimbTimer = 11;
          }
          if (wp[0] > p.x + 6) want.push(VK_RIGHT);
          else if (wp[0] < p.x - 6) want.push(VK_LEFT);
        } else {
          if (wp[0] > p.x + 6) want.push(VK_RIGHT);
          else if (wp[0] < p.x - 6) want.push(VK_LEFT);
          if (onFloor && ((want.includes(VK_RIGHT) && wallRight) || (want.includes(VK_LEFT) && wallLeft))) {
            wantJump = true;
          }
          if (onFloor) {
            const dir = want.includes(VK_RIGHT) ? 1 : want.includes(VK_LEFT) ? -1 : 0;
            if (dir !== 0) {
              const aheadX = Math.floor((p.x + dir * 10) / 32);
              if (aheadX >= 0 && aheadX < W && py + 1 < H && g[(py + 1) * W + aheadX] === 0 && (pit[(py + 1) * W + aheadX] === 1 || wp[1] <= p.y + 16)) {
                wantJump = true;
              }
            }
          }
        }
      }

      setKeys(want);
      if (wantJump) t.tap(VK_UP);
      else t.game.step();
    }
    setKeys([]);

    expect(sawKeyCollected).toBe(true);
    expect(sawScreenClear).toBe(true);
    expect(enteredLevel2).toBe(true);
    expect(Number(t.game.globals.my_score)).toBeGreaterThan(0);
    expect(maxLevel2X).toBeGreaterThan(400);
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "menuscreen") {
        toMenu(t);
      } else if (roomName === "intro") {
        toMenu(t);
        t.tap(VK_ENTER);
      } else if (roomName === "level1") {
        toLevel1(t);
      } else if (roomName !== "entername") {
        // level2..level8 and end expect the persistent gameplay + camera created in level1 and global.name/highscore from entername.
        toLevel1(t);
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 10) t.game.keyUp(VK_UP);
        if (s % 45 === 0) t.tap(VK_Z);
        if (s % 90 === 0) t.tap(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    toLevel1(t);
    for (let s = 0; s < 20000; s++) {
      if (s % 100 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (s % 100 === 50) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (s % 35 === 0) t.game.keyDown(VK_UP);
      if (s % 35 === 15) t.game.keyUp(VK_UP);
      if (s % 40 === 0) t.tap(VK_Z);
      if (s % 110 === 0) t.tap(VK_X);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
