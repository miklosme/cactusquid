import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_SPACE = 32;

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

function rot4(cx: number, cy: number): [number, number][] {
  const dx = cx - 24;
  const dy = cy - 24;
  return [
    [24 + dx, 24 + dy],
    [24 + dy, 24 - dx],
    [24 - dx, 24 - dy],
    [24 - dy, 24 + dx],
  ];
}

function planGammaLevel(game: Game, blocked: Set<string>): [number, number][] | null {
  const DX = [1, 0, -1, 0];
  const DY = [0, -1, 0, 1];
  const boxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const radars: { x: number; y: number; initAngle: number }[] = [];
  const doors: { x: number; y: number; vert: boolean; initAlarm: number; initOn: boolean }[] = [];

  for (const inst of game.room.all) {
    const name = pack.objects[inst.object]!.name;
    if (name === "objHorWall") {
      const f = Math.floor(inst.image_index) & 1;
      const y = f === 0 ? inst.y - 16 : inst.y + 15;
      boxes.push({ x1: inst.x - 16, y1: y, x2: inst.x + 15, y2: y });
    } else if (name === "objVertWall") {
      const f = Math.floor(inst.image_index) & 1;
      const x = f === 0 ? inst.x - 16 : inst.x + 15;
      boxes.push({ x1: x, y1: inst.y - 16, x2: x, y2: inst.y + 15 });
    } else if (name === "objCannon") {
      boxes.push({ x1: inst.x - 19, y1: inst.y - 20, x2: inst.x + 20, y2: inst.y + 19 });
    } else if (name === "objRadar") {
      radars.push({ x: inst.x, y: inst.y, initAngle: inst.image_angle });
    } else if (name === "objHorDoor" || name === "objVertDoor") {
      doors.push({
        x: inst.x,
        y: inst.y,
        vert: name === "objVertDoor",
        initAlarm: inst.alarm[0]!,
        initOn: Boolean(inst.vars.on),
      });
    }
  }

  const pad = 5;
  const segHitsStatic = (ax: number, ay: number, bx: number, by: number) => {
    const x1 = Math.min(ax, bx) - pad;
    const x2 = Math.max(ax, bx) + pad;
    const y1 = Math.min(ay, by) - pad;
    const y2 = Math.max(ay, by) + pad;
    if (x1 <= 4 || x2 >= 764 || y1 <= 4 || y2 >= 764) return true;
    for (const b of boxes) {
      if (x2 >= b.x1 && x1 <= b.x2 && y2 >= b.y1 && y1 <= b.y2) return true;
    }
    return false;
  };

  const edgeOk = new Uint8Array(48 * 48 * 4);
  for (let cy = 1; cy < 47; cy++) {
    for (let cx = 1; cx < 47; cx++) {
      for (let d = 0; d < 4; d++) {
        const nx = cx + DX[d]!;
        const ny = cy + DY[d]!;
        if (nx <= 0 || nx >= 47 || ny <= 0 || ny >= 47) continue;
        const rA = rot4(cx, cy);
        const rB = rot4(nx, ny);
        let ok = true;
        for (let k = 0; k < 4; k++) {
          if (segHitsStatic(rA[k]![0] * 16, rA[k]![1] * 16, rB[k]![0] * 16, rB[k]![1] * 16)) {
            ok = false;
            break;
          }
        }
        if (ok) edgeOk[(cy * 48 + cx) * 4 + d] = 1;
      }
    }
  }

  const dynamicSafe = (cx: number, cy: number, nx: number, ny: number, t0: number) => {
    if (radars.length === 0 && doors.length === 0) return true;
    const rA = rot4(cx, cy);
    const rB = rot4(nx, ny);
    for (let s = 0; s <= 8; s += 2) {
      const t = t0 + s;
      const frac = s / 8;
      for (let k = 0; k < 4; k++) {
        const px = (rA[k]![0] + (rB[k]![0] - rA[k]![0]) * frac) * 16;
        const py = (rA[k]![1] + (rB[k]![1] - rA[k]![1]) * frac) * 16;
        for (const r of radars) {
          const dx = px - r.x;
          const dy = py - r.y;
          if (dx * dx + dy * dy > 102 * 102) continue;
          const ang = ((r.initAngle + t) * Math.PI) / 180;
          const ca = Math.cos(ang);
          const sa = -Math.sin(ang);
          const along = dx * ca + dy * sa;
          const perp = Math.abs(-dx * sa + dy * ca);
          if (along >= -10 && along <= 98 && perp <= 10) return false;
        }
        for (const dr of doors) {
          const bx = dr.vert ? 7 : 21;
          const by = dr.vert ? 21 : 7;
          if (Math.abs(px - dr.x) > bx || Math.abs(py - dr.y) > by) continue;
          let on = dr.initOn;
          if (t >= dr.initAlarm) {
            const flips = 1 + Math.floor((t - dr.initAlarm) / 180);
            if (flips & 1) on = !on;
          }
          const sinceFlip = t < dr.initAlarm ? t : (t - dr.initAlarm) % 180;
          if (on || sinceFlip < 20) return false;
        }
      }
    }
    return true;
  };

  const picks = game.room.all.filter((i) => pack.objects[i.object]!.name === "objPickUp");
  const pickMap = new Int8Array(48 * 48).fill(-1);
  let nGroups = 0;
  for (const p of picks) {
    const cx = Math.round(p.x / 16);
    const cy = Math.round(p.y / 16);
    if (pickMap[cy * 48 + cx] !== -1) continue;
    const gid = nGroups++;
    for (const [rx, ry] of rot4(cx, cy)) {
      if (rx >= 0 && rx < 48 && ry >= 0 && ry < 48) pickMap[ry * 48 + rx] = gid;
    }
  }
  const fullMask = (1 << nGroups) - 1;
  const size = 48 * 48 * 4 * (1 << nGroups);
  const visited = new Uint8Array(size);
  const parent = new Int32Array(size).fill(-1);
  const action = new Uint8Array(size);
  const dist = new Uint16Array(size);
  const enc = (cx: number, cy: number, dir: number, mask: number) => ((mask * 48 + cy) * 48 + cx) * 4 + dir;

  const q: number[] = [];
  let head = 0;
  const startKey = enc(24, 24, 0, 0);
  visited[startKey] = 1;
  q.push(startKey);

  let goalKey = -1;
  while (head < q.length) {
    const key = q[head++]!;
    const dir = key & 3;
    let tmp = key >> 2;
    const cx = tmp % 48;
    tmp = (tmp - cx) / 48;
    const cy = tmp % 48;
    const mask = (tmp - cy) / 48;
    if (mask === fullMask) {
      goalKey = key;
      break;
    }
    const dCells = dist[key]!;
    for (const turn of [0, 1]) {
      const ndir = (dir + turn * 3) & 3;
      if (!edgeOk[(cy * 48 + cx) * 4 + ndir]) continue;
      const nx = cx + DX[ndir]!;
      const ny = cy + DY[ndir]!;
      if (blocked.has(`${nx},${ny}`)) continue;
      if (!dynamicSafe(cx, cy, nx, ny, dCells * 8)) continue;
      let nmask = mask;
      const g = pickMap[ny * 48 + nx]!;
      if (g >= 0) nmask |= 1 << g;
      const nkey = enc(nx, ny, ndir, nmask);
      if (!visited[nkey]) {
        visited[nkey] = 1;
        parent[nkey] = key;
        action[nkey] = turn;
        dist[nkey] = dCells + 1;
        q.push(nkey);
      }
    }
  }

  if (goalKey === -1) return null;
  const turnPts: [number, number][] = [];
  let cur = goalKey;
  while (cur !== startKey) {
    const prev = parent[cur]!;
    let tmp = prev >> 2;
    const pcx = tmp % 48;
    tmp = (tmp - pcx) / 48;
    const pcy = tmp % 48;
    if (action[cur] === 1) turnPts.push([pcx * 16, pcy * 16]);
    cur = prev;
  }
  turnPts.reverse();
  return turnPts;
}

describe("Gamma IV", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen and transitions automatically to rmLevel1", () => {
    const t = play();
    expect(t.room()).toBe("rmTitle");
    expect(t.names()).toContain("objGamma");
    expect(t.game.windowSize()).toEqual([768, 768]);

    t.steps(350);
    expect(t.room()).toBe("rmLevel1");
    expect(t.all("objPlayer").length).toBe(4);
    expect(t.all("objPickUp").length).toBeGreaterThan(0);
  });

  test("Space turns all four players 90 degrees, and hitting the boundary restarts the room", () => {
    const t = play();
    t.steps(350);
    expect(t.room()).toBe("rmLevel1");

    const p0 = t.all("objPlayer")[0]!;
    const dir0 = p0.direction;
    t.tap(VK_SPACE);
    expect((p0.direction - dir0 + 360) % 360).toBe(270);

    // Let players fly into the boundary -> death -> debris -> room_restart() respawns 4 players.
    let sawDead = false;
    let respawned = false;
    for (let s = 0; s < 500; s++) {
      t.game.step();
      if (t.all("objPlayer").length === 0) sawDead = true;
      if (sawDead && t.all("objPlayer").length === 4) {
        respawned = true;
        break;
      }
    }
    expect(sawDead).toBe(true);
    expect(respawned).toBe(true);
    expect(t.room()).toBe("rmLevel1");
  });

  test("plays all eight levels by input from rmTitle through rmLevel8 and returns to rmTitle", () => {
    const t = play(1);
    let guard = 0;
    while (t.room() === "rmTitle" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("rmLevel1");

    const cleared: string[] = [];
    for (let lvl = 1; lvl <= 8; lvl++) {
      const expectedRoom = `rmLevel${lvl}`;
      expect(t.room()).toBe(expectedRoom);
      const blocked = new Set<string>();
      for (let attempt = 0; attempt < 25 && t.room() === expectedRoom; attempt++) {
        for (let w = 0; w < 300 && t.all("objPlayer").length === 0; w++) t.game.step();
        if (t.room() !== expectedRoom) break;
        const turnPts = planGammaLevel(t.game, blocked);
        expect(turnPts).not.toBeNull();
        let ti = 0;
        let lastPx = 384;
        let lastPy = 384;
        for (let s = 0; s < 3000 && t.room() === expectedRoom; s++) {
          const ps = t.all("objPlayer");
          if (ps.length === 0) {
            if (t.all("objPickUp").length > 0) {
              blocked.add(`${Math.round(lastPx / 16)},${Math.round(lastPy / 16)}`);
              for (let w = 0; w < 300 && t.all("objPlayer").length === 0; w++) t.game.step();
              break;
            }
            t.game.step();
            continue;
          }
          const p0 = ps[0]!;
          lastPx = p0.x;
          lastPy = p0.y;
          if (ti < turnPts!.length && Math.abs(p0.x - turnPts![ti]![0]) < 1 && Math.abs(p0.y - turnPts![ti]![1]) < 1) {
            t.tap(VK_SPACE);
            ti++;
          } else {
            t.game.step();
          }
        }
      }
      expect(t.room()).not.toBe(expectedRoom);
      cleared.push(expectedRoom);
    }

    expect(cleared).toEqual([
      "rmLevel1",
      "rmLevel2",
      "rmLevel3",
      "rmLevel4",
      "rmLevel5",
      "rmLevel6",
      "rmLevel7",
      "rmLevel8",
    ]);
    expect(t.room()).toBe("rmTitle");
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "rmTitle") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 45 === 0) t.tap(VK_SPACE);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    for (let s = 0; s < 20000; s++) {
      if (s % 67 === 0) t.tap(VK_SPACE);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
