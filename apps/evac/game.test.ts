import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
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

function enterRoom0(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("room4");
  t.tap(VK_ENTER);
  // Title blocks catch fire and burn down, then objRestarter advances to room0.
  for (let i = 0; i < 600 && t.room() === "room4"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

describe("EVAC", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room4 (burning title) and Enter burns the title blocks to advance into room0", () => {
    const t = play(1);
    expect(t.room()).toBe("room4");
    expect(t.names()).toContain("objRestarter");
    expect(t.all("objBlock").length).toBeGreaterThan(0);
    expect(t.game.windowSize()).toEqual([800, 384]);
    enterRoom0(t);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.all("objMessage").length).toBeGreaterThan(0);
  });

  test("scripted player moves, jumps, climbs ladders, advances rooms, and dies/respawns in room0", () => {
    const t = play(1);
    enterRoom0(t);

    const p = t.all("objPlayer")[0]!;
    // Let player settle onto the floor before jumping.
    t.steps(15);
    const x0 = p.x;
    const y0 = p.y;
    // Jump with Up.
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    t.steps(25);

    // Move right and assert horizontal displacement directly.
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Zigzag up the building ladders in room0:
    // bottom floor (y > 230): go right to x~640, climb up;
    // middle floor (y > 90 && y <= 230): go left to x~80, climb up;
    // top floor (y <= 90): go right off-screen into room1!
    const roomsVisited = new Set<string>([t.room()]);
    let sawDeath = false;
    let sawRespawn = false;
    for (let s = 0; s < 3500; s++) {
      roomsVisited.add(t.room());
      const pl = t.all("objPlayer")[0];
      if (!pl) {
        sawDeath = true;
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        t.game.step();
        continue;
      }
      if (sawDeath && t.room() === "room0") sawRespawn = true;

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      if (t.room() === "room0" && !roomsVisited.has("room1")) {
        if (pl.y > 233) {
          if (pl.x < 626) t.game.keyDown(VK_RIGHT);
          else t.game.keyDown(VK_UP);
        } else if (pl.y > 105) {
          if (pl.x > 96) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_UP);
        } else {
          t.game.keyDown(VK_RIGHT);
          if (s % 12 === 0) t.game.keyDown(VK_UP);
        }
      } else {
        // Once in room1, run right (and into fire/pit to also exercise death & respawn).
        t.game.keyDown(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
      }
      t.game.step();
      if (roomsVisited.size >= 2 && sawRespawn) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    expect(roomsVisited.has("room0")).toBe(true);
    expect(roomsVisited.has("room1")).toBe(true);
    expect(sawDeath).toBe(true);
    expect(sawRespawn).toBe(true);
  });

  test("full playthrough by input alone: room4 -> room0 -> room1 -> room2 -> room3 to chopper escape", () => {
    const t = play(1);
    const roomsVisited: string[] = [t.room()];
    enterRoom0(t);
    roomsVisited.push(t.room());

    const hasBlockAt = (x: number, y: number) => {
      for (const b of t.all("objBlock")) {
        if (x >= b.x && x < b.x + 16 && y >= b.y && y < b.y + 16) return true;
      }
      return false;
    };
    const hasFireNear = (x: number, y: number, rx = 18, ry = 18) => {
      for (const f of t.all("objFire")) {
        if (Math.abs(f.x + 8 - x) < rx && Math.abs(f.y + 8 - y) < ry) return true;
      }
      return false;
    };
    const onLadder = (px: number, py: number) => {
      for (const l of t.all("objLadder")) {
        if (px >= l.x - 2 && px <= l.x + 18 && py >= l.y - 8 && py <= l.y + 16) return true;
      }
      return false;
    };
    const clearKeys = () => {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
    };

    interface WP {
      x: number;
      y: number;
      tolX?: number;
      tolY?: number;
      climb?: "up" | "down";
      jumpGap?: boolean;
      waitOpen?: { x: number; y: number };
    }

    const routes: Record<string, WP[]> = {
      room0: [
        { x: 648, y: 360, tolX: 8, tolY: 20 },
        { x: 648, y: 230, tolX: 12, climb: "up" },
        { x: 88, y: 232, tolX: 8, tolY: 20 },
        { x: 88, y: 102, tolX: 12, climb: "up" },
        { x: 820, y: 104, tolX: 16, tolY: 80 },
      ],
      room1: [
        // Wait at x=164 until fire burns through the floor at (88,112), opening the drop to the ladder.
        { x: 164, y: 104, tolX: 8, tolY: 20, waitOpen: { x: 88, y: 116 } },
        { x: 88, y: 180, tolX: 16, tolY: 40 },
        { x: 88, y: 352, tolX: 12, climb: "down" },
        { x: 260, y: 328, tolX: 16, tolY: 24 },
        { x: 420, y: 312, tolX: 16, tolY: 24, jumpGap: true },
        { x: 820, y: 312, tolX: 16, tolY: 40 },
      ],
      room2: [
        { x: 748, y: 312, tolX: 8, tolY: 32, jumpGap: true },
        { x: 748, y: 230, tolX: 12, climb: "up" },
        { x: 152, y: 232, tolX: 8, tolY: 24 },
        { x: 152, y: 134, tolX: 12, climb: "up" },
        { x: 416, y: 104, tolX: 14, tolY: 20 },
        { x: 500, y: 88, tolX: 16, tolY: 24, jumpGap: true },
        { x: 820, y: 88, tolX: 16, tolY: 40 },
      ],
      room3: [
        { x: 236, y: 88, tolX: 10, tolY: 40, jumpGap: true },
        { x: 236, y: 38, tolX: 12, climb: "up" },
        { x: 300, y: 40, tolX: 10, tolY: 24, jumpGap: true },
        { x: 300, y: 124, tolX: 12, climb: "down" },
        { x: 396, y: 128, tolX: 10, tolY: 20, jumpGap: true },
        { x: 396, y: 38, tolX: 12, climb: "up" },
        { x: 460, y: 40, tolX: 10, tolY: 24, jumpGap: true },
        { x: 460, y: 228, tolX: 12, climb: "down" },
        { x: 84, y: 232, tolX: 8, tolY: 24 },
        { x: 84, y: 268, tolX: 8, climb: "down" },
        { x: 432, y: 296, tolX: 8, tolY: 24, jumpGap: true },
        { x: 432, y: 352, tolX: 12, climb: "down" },
        { x: 744, y: 360, tolX: 16, tolY: 24 },
      ],
    };

    const messages = new Set<string>();
    let prevRoom = t.room();
    let wpIdx = 0;
    let lastX = -1;
    let stuckSteps = 0;
    let boardedChopper = false;

    for (let s = 0; s < 5000; s++) {
      for (const m of t.all("objMessage")) {
        const txt = String(m.vars.my_text ?? "");
        if (txt) messages.add(txt);
      }
      const r = t.room();
      if (r !== prevRoom) {
        roomsVisited.push(r);
        prevRoom = r;
        wpIdx = 0;
        stuckSteps = 0;
      }
      const ch = t.all("objChopper")[0];
      if (ch && ch.gravity > 0) {
        boardedChopper = true;
        break;
      }
      const p = t.all("objPlayer")[0];
      expect(p).toBeDefined();
      const wps = routes[r]!;
      const wp = wps[wpIdx]!;
      const tolX = wp.tolX ?? 10;
      const tolY = wp.tolY ?? 16;
      const reached = wp.waitOpen
        ? !hasBlockAt(wp.waitOpen.x, wp.waitOpen.y) && !hasFireNear(wp.waitOpen.x, wp.waitOpen.y - 12, 22, 22)
        : wp.climb === "up"
          ? Math.abs(p!.x - wp.x) <= tolX && p!.y <= wp.y
          : wp.climb === "down"
            ? Math.abs(p!.x - wp.x) <= tolX && p!.y >= wp.y
            : Math.abs(p!.x - wp.x) <= tolX && Math.abs(p!.y - wp.y) <= tolY;
      if (reached) {
        wpIdx++;
        stuckSteps = 0;
        continue;
      }
      clearKeys();
      if (wp.waitOpen) {
        if (p!.x < wp.x - 4) t.game.keyDown(VK_RIGHT);
        else if (p!.x > wp.x + 4) t.game.keyDown(VK_LEFT);
      } else if (wp.climb === "up") {
        if (p!.x < wp.x - 4) t.game.keyDown(VK_RIGHT);
        else if (p!.x > wp.x + 4) t.game.keyDown(VK_LEFT);
        t.game.keyDown(VK_UP);
      } else if (wp.climb === "down") {
        if (p!.x < wp.x - 4) t.game.keyDown(VK_RIGHT);
        else if (p!.x > wp.x + 4) t.game.keyDown(VK_LEFT);
        t.game.keyDown(VK_DOWN);
      } else {
        const dir = wp.x > p!.x ? 1 : -1;
        const wallAhead = hasBlockAt(p!.x + dir * 10, p!.y) || hasBlockAt(p!.x + dir * 14, p!.y - 4);
        const fireAhead = hasFireNear(p!.x + dir * 20, p!.y, 18, 18);
        const groundAhead = hasBlockAt(p!.x + dir * 10, p!.y + 12);
        const onGround = hasBlockAt(p!.x, p!.y + 10);
        const lad = onLadder(p!.x, p!.y);
        // While falling, avoid steering horizontally onto a fire patch below so we land safely first.
        const landingInFire =
          !onGround &&
          !lad &&
          p!.vspeed > 0 &&
          (hasFireNear(p!.x + dir * 16, p!.y + 24, 18, 28) || hasFireNear(p!.x + dir * 8, p!.y + p!.vspeed + 8, 16, 18));
        if (Math.abs(p!.x - wp.x) > 4 && !landingInFire) {
          t.game.keyDown(dir > 0 ? VK_RIGHT : VK_LEFT);
        }
        if (lad && Math.abs(p!.y - wp.y) > 8) {
          if (p!.y > wp.y) t.game.keyDown(VK_UP);
          else t.game.keyDown(VK_DOWN);
        } else if (onGround && (wallAhead || fireAhead || (wp.jumpGap && !groundAhead) || stuckSteps > 3)) {
          t.game.keyDown(VK_UP);
        }
      }
      if (Math.abs(p!.x - lastX) < 1) stuckSteps++;
      else stuckSteps = 0;
      lastX = p!.x;
      t.game.step();
    }
    clearKeys();

    expect(roomsVisited).toEqual(["room4", "room0", "room1", "room2", "room3"]);
    expect(boardedChopper).toBe(true);
    expect(t.all("objPlayer").length).toBe(0);
    expect(messages.has("OH SHIT!")).toBe(true);
    expect(messages.has("THAT WAS CLOSE!")).toBe(true);
    expect(messages.has("PHEW!")).toBe(true);
    expect(messages.has("TIME TO GET#OUT OF HERE!")).toBe(true);

    // Hold for >120 steps (objRestarter's wait countdown) to prove the chopper ascends offscreen
    // and objRestarter sees objChopper.speed > 0 rather than restarting back to room0.
    t.steps(250);
    expect(t.room()).toBe("room3");
    const chopper = t.all("objChopper")[0]!;
    expect(chopper).toBeDefined();
    expect(chopper.y).toBeLessThan(0);
    expect(chopper.speed).toBeGreaterThanOrEqual(4);
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep (seeded room_goto): every room plays 600 steps without error", () => {
    // Reached by play: room4, room0, room1 (and potentially room2/room3).
    // Remaining rooms swept with room_goto after room0 initializes persistent objRestarter/objPlayer.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room4") {
        enterRoom0(t);
        if (roomName !== "room0") {
          t.exec(`room_goto(${roomIdx});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 28) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 12) t.game.keyUp(VK_UP);
        if (s % 70 === 0) t.game.keyDown(VK_DOWN);
        if (s % 70 === 10) t.game.keyUp(VK_DOWN);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(2);
    enterRoom0(t);
    const roomsVisited = new Set<string>([t.room()]);
    let deaths = 0;
    let wasAlive = true;

    for (let s = 0; s < 20000; s++) {
      roomsVisited.add(t.room());
      const alive = t.all("objPlayer").length > 0;
      if (wasAlive && !alive) deaths++;
      wasAlive = alive;

      const pl = t.all("objPlayer")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      if (pl && t.room() === "room0") {
        if (pl.y > 233) {
          if (pl.x < 626) t.game.keyDown(VK_RIGHT);
          else t.game.keyDown(VK_UP);
        } else if (pl.y > 105) {
          if (pl.x > 96) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_UP);
        } else {
          t.game.keyDown(VK_RIGHT);
          if (s % 12 === 0) t.game.keyDown(VK_UP);
        }
      } else {
        const phase = Math.floor(s / 200) % 5;
        if (phase === 4) t.game.keyDown(VK_LEFT);
        else t.game.keyDown(VK_RIGHT);
        if (s % 24 < 14) t.game.keyDown(VK_UP);
      }
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(roomsVisited.size).toBeGreaterThanOrEqual(2);
    expect(deaths).toBeGreaterThan(2);
  }, { timeout: 60000 });
});
