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
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, steps, exec, ended: () => ended };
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

  test("player activates after intro dialogue, moves with arrows, and interacts with buttons, crystal, and the_soul", () => {
    const t = play(1);
    advanceToCave(t);

    // Wait for player alarm[0]=120 + alarm[1]=180 -> active=1 and cursor spawns.
    t.steps(310);
    expect(t.all("cursor").length).toBe(1);
    const p = t.all("player")[0]!;
    expect(p.vars.active).toBe(1);

    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_RIGHT);
    t.steps(20);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);
    t.game.keyDown(VK_UP);
    t.steps(20);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);

    const r0 = pack.rooms[t.game.room.index]!;
    const CELL = 32;
    const GW = Math.ceil(r0.width / CELL);
    const GH = Math.ceil(r0.height / CELL);
    const bfs = (sx: number, sy: number, tx: number, ty: number, blocked: Uint8Array): [number, number][] | null => {
      const gx0 = Math.max(0, Math.min(GW - 1, Math.floor(sx / CELL)));
      const gy0 = Math.max(0, Math.min(GH - 1, Math.floor(sy / CELL)));
      const gx1 = Math.max(0, Math.min(GW - 1, Math.floor(tx / CELL)));
      const gy1 = Math.max(0, Math.min(GH - 1, Math.floor(ty / CELL)));
      const q: [number, number][] = [[gx0, gy0]];
      const prev = new Int32Array(GW * GH).fill(-1);
      prev[gy0 * GW + gx0] = -2;
      let found = -1;
      while (q.length) {
        const [gx, gy] = q.shift()!;
        if (Math.abs(gx - gx1) <= 1 && Math.abs(gy - gy1) <= 1) {
          found = gy * GW + gx;
          break;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
          const idx = ny * GW + nx;
          if (prev[idx] !== -1 || blocked[idx]) continue;
          prev[idx] = gy * GW + gx;
          q.push([nx, ny]);
        }
      }
      if (found === -1) return null;
      const path: [number, number][] = [];
      for (let c = found; c >= 0; c = prev[c]!) path.push([(c % GW) * CELL + 16, Math.floor(c / GW) * CELL + 16]);
      path.reverse();
      return path;
    };
    const walkTo = (tx: number, ty: number, stopWhen?: () => boolean, maxSteps = 2500) => {
      const blocked = new Uint8Array(GW * GH);
      for (const inst of t.game.room.all) {
        const n = pack.objects[inst.object]!.name;
        if (
          n === "block" ||
          (n.endsWith("_barrier") && inst.solid && inst.image_blend !== p.image_blend) ||
          (n.endsWith("_button") && Math.hypot(inst.x - tx, inst.y - ty) > 48)
        ) {
          const gx = Math.floor(inst.x / CELL);
          const gy = Math.floor(inst.y / CELL);
          if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) blocked[gy * GW + gx] = 1;
        }
      }
      const path = bfs(p.x, p.y, tx, ty, blocked);
      expect(path).not.toBeNull();
      path!.push([tx, ty]);
      for (let s = 0; s < maxSteps; s++) {
        if (stopWhen?.()) break;
        while (path!.length > 1 && Math.hypot(path![0]![0] - p.x, path![0]![1] - p.y) < 20) path!.shift();
        const [wx, wy] = path![0]!;
        if (!stopWhen && path!.length === 1 && Math.hypot(wx - p.x, wy - p.y) < 12) break;
        const dx = wx - p.x;
        const dy = wy - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const tvx = (dx / d) * 3.0;
        const tvy = (dy / d) * 3.0;
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        t.game.keyUp(VK_DOWN);
        if (tvx - p.hspeed > 0.3) t.game.keyDown(VK_RIGHT);
        else if (tvx - p.hspeed < -0.3) t.game.keyDown(VK_LEFT);
        if (tvy - p.vspeed > 0.3) t.game.keyDown(VK_DOWN);
        else if (tvy - p.vspeed < -0.3) t.game.keyDown(VK_UP);
        t.game.step();
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
    };

    const crystal = t.all("crystal")[0]!;
    const iface = t.all("interface")[0]!;
    const redBtn = t.all("red_button")[0]!;
    const blueBtn = t.all("blue_button")[0]!;
    const soul = t.all("the_soul")[0]!;

    // 1. Walk to crystal and hover cursor over it.
    walkTo(crystal.x, crystal.y);
    const vx1 = t.game.room.views[0]?.x ?? 0;
    const vy1 = t.game.room.views[0]?.y ?? 0;
    t.game.mouseMove(crystal.x - vx1, crystal.y - vy1);
    t.steps(5);
    expect(String(iface.vars.my_text)).toBe("IT'S THE COLOR CRYSTAL");

    // 2. Press red_button, then return to crystal to absorb red (opening red_barrier).
    walkTo(redBtn.x, redBtn.y, () => redBtn.image_index === 1);
    expect(redBtn.image_index).toBe(1);
    expect(crystal.image_blend).toBe(255); // c_red

    walkTo(crystal.x, crystal.y, () => p.image_blend === 255);
    expect(p.image_blend).toBe(255);

    // 3. Pass red_barrier to press blue_button, then reach the_soul and hover cursor over it to advance its dialogue.
    walkTo(blueBtn.x, blueBtn.y, () => blueBtn.image_index === 1);
    expect(blueBtn.image_index).toBe(1);

    const msgBefore = Number(soul.vars.message);
    walkTo(soul.x, soul.y + 64);
    expect(Math.hypot(soul.x - p.x, soul.y + 64 - p.y)).toBeLessThan(64);
    for (let i = 0; i < 200; i++) {
      const vx = t.game.room.views[0]?.x ?? 0;
      const vy = t.game.room.views[0]?.y ?? 0;
      t.game.mouseMove(soul.x - vx, soul.y - vy);
      t.game.step();
    }
    expect(Number(soul.vars.message)).toBeGreaterThan(msgBefore + 1);
  });

  test("room sweep: every room plays 600 steps without error", () => {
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

  test("long session: 20000 steps of scripted exploration with milestones", () => {
    const t = play(1);
    advanceToCave(t);
    t.steps(310);

    const p = t.all("player")[0]!;
    const iface = t.all("interface")[0]!;
    let textsShown = 0;
    let minX = p.x;
    let maxX = p.x;
    let minY = p.y;
    let maxY = p.y;

    for (let s = 0; s < 20000; s++) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (String(iface.vars.my_text ?? "").length > 0) textsShown++;

      const phase = Math.floor(s / 180) % 4;
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (phase === 0) t.game.keyDown(VK_RIGHT);
      else if (phase === 1) t.game.keyDown(VK_UP);
      else if (phase === 2) t.game.keyDown(VK_LEFT);
      else t.game.keyDown(VK_DOWN);

      t.game.mouseMove((s * 11) % 320, (s * 7) % 240);
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(maxX - minX).toBeGreaterThan(100);
    expect(maxY - minY).toBeGreaterThan(100);
    expect(textsShown).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
