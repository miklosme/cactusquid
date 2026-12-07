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
const VK_SPACE = 32;
const VK_W = 87;
const VK_A = 65;
const VK_S = 83;
const VK_D = 68;

class CountingGfx extends NullGfx {
  totalD3dDraws = 0;
  d3dActiveCalls = 0;
  d3dProjectionCalls = 0;
  override d3dSetActive(on: boolean): void {
    super.d3dSetActive(on);
    if (on) this.d3dActiveCalls++;
  }
  override d3dSetProjection(view: Float32Array, proj: Float32Array | null): void {
    super.d3dSetProjection(view, proj);
    this.d3dProjectionCalls++;
  }
  override d3dDraw(img: Parameters<NullGfx["d3dDraw"]>[0], prim: number, vertices: Float32Array): void {
    super.d3dDraw(img, prim, vertices);
    this.totalD3dDraws++;
  }
}

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new CountingGfx();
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

function advanceThroughIntroAndTitle(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("introduction");
  expect(t.all("intro").length).toBe(1);
  // Wait for intro fade-in (alpha -1 -> 1 at 0.02/step = 100 steps) then advance all 14 lines.
  t.steps(110);
  for (let line = 0; line < 14; line++) {
    // Longest line is 38 chars; at 0.5 char/step, 85 steps guarantees typing finishes.
    t.steps(85);
    t.tap(VK_ENTER);
  }
  // Fade out (100 steps) to roomtitle.
  let guard = 0;
  while (t.room() === "introduction" && guard++ < 200) t.game.step();
  expect(t.room()).toBe("roomtitle");
  expect(t.all("showtitle").length).toBe(1);

  // roomtitle fades in (100), holds (120), fades out (100) -> level1 via execute_string.
  guard = 0;
  while (t.room() === "roomtitle" && guard++ < 400) t.game.step();
  expect(t.room()).toBe("level1");
}

describe("Mondo Medicals", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("opens on introduction, advances all 14 lines via Enter through roomtitle into 3D level1, controls move and rotate player", () => {
    const t = play(1);
    advanceThroughIntroAndTitle(t);

    expect(t.all("player_obj").length).toBe(1);
    const p = t.all("player_obj")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    const dir0 = Number(p.vars.my_dir);

    // Step a few frames and verify 3D drawing happens.
    const drawsBefore = t.gfx.totalD3dDraws;
    t.steps(5);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(drawsBefore);
    expect(t.gfx.d3dActiveCalls).toBeGreaterThan(0);
    expect(t.gfx.d3dProjectionCalls).toBeGreaterThan(0);

    // Left/Right rotate my_dir by +/-2 deg/step.
    t.game.keyDown(VK_LEFT);
    t.steps(10);
    t.game.keyUp(VK_LEFT);
    expect(Number(p.vars.my_dir)).toBe((dir0 + 20) % 360);

    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(Number(p.vars.my_dir)).toBe(dir0);

    // Up moves forward in direction my_dir.
    t.game.keyDown(VK_UP);
    t.steps(20);
    t.game.keyUp(VK_UP);
    expect(Math.hypot(p.x - x0, p.y - y0)).toBeGreaterThan(5);

    // Down moves backward.
    const x1 = p.x;
    const y1 = p.y;
    t.game.keyDown(VK_DOWN);
    t.steps(10);
    t.game.keyUp(VK_DOWN);
    expect(Math.hypot(p.x - x1, p.y - y1)).toBeGreaterThan(2);
  });

  test("natural progression: solving level1 puzzle reaches door_bottom, preachroom, roomtitle and level2", () => {
    const t = play(1);
    advanceThroughIntroAndTitle(t);

    const door = t.all("door_bottom")[0]!;
    expect(door).toBeDefined();

    // Helper: turn player_obj toward target angle using VK_LEFT / VK_RIGHT, then walk forward with VK_UP.
    const walkTo = (tx: number, ty: number, maxSteps = 600) => {
      for (let i = 0; i < maxSteps && t.room() === "level1"; i++) {
        const p = t.all("player_obj")[0]!;
        if (Math.hypot(tx - p.x, ty - p.y) < 10) break;
        const desired = ((Math.atan2(p.y - ty, tx - p.x) * 180) / Math.PI + 360) % 360;
        const cur = ((Number(p.vars.my_dir) % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        if (Math.abs(diff) > 3) {
          t.game.keyDown(diff > 0 ? VK_LEFT : VK_RIGHT);
          t.game.step();
          t.game.keyUp(VK_LEFT);
          t.game.keyUp(VK_RIGHT);
        } else {
          t.game.keyDown(VK_UP);
          t.game.step();
          t.game.keyUp(VK_UP);
        }
      }
    };

    const visited = new Set<string>([t.room()]);
    // Follow the corridor loop counterclockwise to trigger_0type1 at (192,160) (opens horwall_dissappear1 at (384,160)),
    // then go east to (400,144) and south down the opened corridor into door_bottom at (384,320).
    walkTo(432, 336);
    walkTo(432, 144);
    walkTo(208, 144);
    walkTo(208, 176);
    expect(Number(t.game.globals.type)).toBe(0);
    walkTo(208, 144);
    walkTo(400, 144);
    walkTo(400, 336);

    // Wait while door_bottom fades dist1 to 0, then watch preachroom and roomtitle advance into level2.
    for (let s = 0; s < 2500 && t.room() !== "level2"; s++) {
      visited.add(t.room());
      t.game.step();
    }
    visited.add(t.room());

    expect(visited.has("level1")).toBe(true);
    expect(visited.has("preachroom")).toBe(true);
    expect(visited.has("roomtitle")).toBe(true);
    expect(visited.has("level2")).toBe(true);
    expect(Number(t.game.globals.my_room)).toBe(2);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(1000);
  }, { timeout: 30000 });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "introduction") {
        // preachroom expects global.my_room in 2..8 (set when finishing level1..level7).
        const myRoom = roomName === "preachroom" ? 2 : roomName === "lastroom" ? 9 : 1;
        t.exec(`global.my_room = ${myRoom}; room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.tap(VK_ENTER);
        if (s % 60 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 60 === 30) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
        if (s % 50 === 0) t.game.keyDown(VK_UP);
        if (s % 50 === 35) t.game.keyUp(VK_UP);
        if (s % 90 === 0) t.tap(VK_SPACE);
        if (s % 75 === 0) t.tap(VK_W);
        if (s % 85 === 0) t.tap(VK_A);
        if (s % 95 === 0) t.tap(VK_S);
        if (s % 105 === 0) t.tap(VK_D);
        t.game.step();
        if (t.ended()) break;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
    }
  }, { timeout: 30000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(1);
    advanceThroughIntroAndTitle(t);

    let totalDist = 0;
    const d3dBefore = t.gfx.totalD3dDraws;
    const p = t.all("player_obj")[0]!;
    let lx = p.x;
    let ly = p.y;

    for (let s = 0; s < 20000; s++) {
      if (t.room() === "level1") {
        const cur = t.all("player_obj")[0];
        if (cur) {
          totalDist += Math.hypot(cur.x - lx, cur.y - ly);
          lx = cur.x;
          ly = cur.y;
        }
      }
      if (s % 120 < 80) t.game.keyDown(VK_UP);
      else t.game.keyUp(VK_UP);
      if (s % 90 < 25) t.game.keyDown(VK_LEFT);
      else t.game.keyUp(VK_LEFT);
      if (s % 130 < 20) t.game.keyDown(VK_RIGHT);
      else t.game.keyUp(VK_RIGHT);
      t.game.step();
      if (t.ended()) break;
    }
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);

    expect(t.ended()).toBe(false);
    expect(totalDist).toBeGreaterThan(500);
    expect(t.gfx.totalD3dDraws - d3dBefore).toBeGreaterThan(10000);
  }, { timeout: 30000 });
});
