import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_SPACE = 32;
const VK_W = 87;
const VK_A = 65;
const VK_S = 83;
const VK_D = 68;
const MB_LEFT = 1;
const MB_RIGHT = 2;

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
  const click = (x: number, y: number, button = MB_LEFT) => {
    game.mouseMove(x, y);
    game.mouseDown(button);
    game.step();
    game.mouseUp(button);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, click, steps, exec, ended: () => ended };
}

function enterStartRoom(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("menuroom");
  // Wait for static noise alarm[0]=30.
  t.steps(35);
  // Click MAIL button at (32,24) -> (52,32) to read briefing (sets global.checkmail=1).
  t.click(52, 32);
  t.steps(5);
  expect(Number(t.game.globals.checkmail)).toBe(1);
  // Click MISSION button at (32,60) -> (52,68) to initiate mission.
  t.click(52, 68);
  expect(Number(t.game.globals.initiating)).toBe(1);
  // Wait for textfield typing + fade out to startroom.
  let guard = 0;
  while (t.room() === "menuroom" && guard++ < 800) t.game.step();
  expect(t.room()).toBe("startroom");
}

describe("Mondo Agency", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("opens on menuroom and clicking TERMINATE ends the game", () => {
    const t = play(1);
    expect(t.room()).toBe("menuroom");
    expect(t.all("menu").length).toBe(1);
    expect(t.all("button").length).toBe(4);
    t.steps(35);
    // Click TERMINATE button at (32,96) -> (52,104).
    t.click(52, 104);
    expect(t.ended()).toBe(true);
  });

  test("clicking MAIL then MISSION enters 3D startroom where WASD, mouseMoveDelta look, and gun shooting work", () => {
    const t = play(1);
    enterStartRoom(t);

    expect(t.all("player").length).toBe(1);
    const p = t.all("player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    const dir0 = p.direction;
    const zdir0 = Number(p.vars.zdir);

    // Verify 3D drawing happens in startroom.
    const drawsBefore = t.gfx.totalD3dDraws;
    t.steps(40);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(drawsBefore);
    expect(t.gfx.d3dActiveCalls).toBeGreaterThan(0);
    expect(t.gfx.d3dProjectionCalls).toBeGreaterThan(0);

    // Mouse look via mouseMoveDelta updates direction and zdir.
    t.game.mouseMoveDelta(20, -10);
    t.game.step();
    expect(p.direction).not.toBe(dir0);
    expect(Number(p.vars.zdir)).not.toBe(zdir0);

    // W moves player forward, S backward, A/D strafe.
    t.game.keyDown(VK_W);
    t.steps(10);
    t.game.keyUp(VK_W);
    expect(Math.hypot(p.x - x0, p.y - y0)).toBeGreaterThan(5);

    // Once the player has the gun (global.gun=1, as after getgun_level), right-click raises it and left-click fires.
    t.exec("global.gun = 1;");
    t.game.mouseDown(MB_RIGHT);
    t.steps(15);
    t.game.mouseDown(MB_LEFT);
    t.game.step();
    t.game.mouseUp(MB_LEFT);
    t.game.mouseUp(MB_RIGHT);
    expect(t.all("bullet").length).toBeGreaterThanOrEqual(1);
  });

  test("natural progression: walking through startroom door reaches toptobottom_talk, toptobottom_title, and toptobottom_level", () => {
    const t = play(1);
    enterStartRoom(t);
    t.steps(40);

    // Navigate startroom from (48,48) to door at (384,160) using real WASD + mouseMoveDelta.
    const steerTo = (tx: number, ty: number, maxSteps = 400) => {
      for (let i = 0; i < maxSteps && t.room() === "startroom"; i++) {
        const p = t.all("player")[0]!;
        if (Math.hypot(tx - p.x, ty - p.y) < 6) break;
        const desired = ((Math.atan2(p.y - ty, tx - p.x) * 180) / Math.PI + 360) % 360;
        const cur = ((p.direction % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        const dx = Math.max(-20, Math.min(20, -diff * 2));
        t.game.mouseMoveDelta(dx, 0);
        t.game.keyDown(VK_W);
        t.game.step();
        t.game.keyUp(VK_W);
      }
    };

    // Walk through startroom corridors out the west opening at y=224, around the perimeter to door at (384,160):
    // (48,48) -> (96,48) -> (96,160) -> (160,160) -> (160,224) -> (8,224) -> (8,8) -> (384,8) -> (384,160).
    steerTo(96, 48);
    steerTo(96, 160);
    steerTo(160, 160);
    steerTo(160, 224);
    steerTo(8, 224);
    steerTo(8, 8);
    steerTo(384, 8);
    steerTo(384, 160);

    // Wait while door fades dist to 0, then through toptobottom_talk and toptobottom_title into toptobottom_level.
    const visited = new Set<string>([t.room()]);
    for (let s = 0; s < 2000 && t.room() !== "toptobottom_level"; s++) {
      visited.add(t.room());
      t.game.step();
    }
    visited.add(t.room());
    expect(visited.has("startroom")).toBe(true);
    expect(visited.has("toptobottom_talk")).toBe(true);
    expect(visited.has("toptobottom_title")).toBe(true);
    expect(visited.has("toptobottom_level")).toBe(true);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(500);
  }, { timeout: 30000 });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "menuroom") {
        t.exec(`global.gun = 1; global.start = 1; room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.mouseMoveDelta(10, 2);
        if (s % 40 === 20) t.game.mouseMoveDelta(-10, -2);
        if (s % 60 === 0) t.game.keyDown(VK_W);
        if (s % 60 === 30) t.game.keyUp(VK_W);
        if (s % 80 === 0) t.game.keyDown(VK_A);
        if (s % 80 === 20) t.game.keyUp(VK_A);
        if (s % 90 === 0) t.game.keyDown(VK_D);
        if (s % 90 === 20) t.game.keyUp(VK_D);
        if (s % 100 === 0) t.game.keyDown(VK_S);
        if (s % 100 === 20) t.game.keyUp(VK_S);
        if (s % 70 === 0) t.tap(VK_SPACE);
        if (s % 50 === 0) {
          t.game.mouseDown(MB_RIGHT);
          t.game.mouseDown(MB_LEFT);
        }
        if (s % 50 === 10) {
          t.game.mouseUp(MB_LEFT);
          t.game.mouseUp(MB_RIGHT);
        }
        t.game.step();
        if (t.ended()) break;
      }
      t.game.keyUp(VK_W);
      t.game.keyUp(VK_A);
      t.game.keyUp(VK_S);
      t.game.keyUp(VK_D);
      t.game.mouseUp(MB_LEFT);
      t.game.mouseUp(MB_RIGHT);
    }
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(1);
    enterStartRoom(t);

    const d3dBefore = t.gfx.totalD3dDraws;
    let bulletsFired = 0;
    let totalDist = 0;
    const p = t.all("player")[0]!;
    let lx = p.x;
    let ly = p.y;

    for (let s = 0; s < 20000; s++) {
      const cur = t.all("player")[0];
      if (cur) {
        totalDist += Math.hypot(cur.x - lx, cur.y - ly);
        lx = cur.x;
        ly = cur.y;
      }
      if (s % 15 === 0) t.game.mouseMoveDelta((s % 60 < 30 ? 4 : -4), 0);
      if (s % 80 < 50) t.game.keyDown(VK_W);
      else t.game.keyUp(VK_W);
      if (s % 120 < 20) t.game.keyDown(VK_D);
      else t.game.keyUp(VK_D);
      if (s % 50 === 0) t.game.mouseDown(MB_RIGHT);
      if (s % 50 === 15) {
        t.game.mouseDown(MB_LEFT);
        bulletsFired++;
      }
      if (s % 50 === 17) {
        t.game.mouseUp(MB_LEFT);
        t.game.mouseUp(MB_RIGHT);
      }
      t.game.step();
      if (t.ended()) break;
    }
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_D);
    t.game.mouseUp(MB_LEFT);
    t.game.mouseUp(MB_RIGHT);

    expect(t.ended()).toBe(false);
    expect(totalDist).toBeGreaterThan(500);
    expect(bulletsFired).toBeGreaterThan(100);
    expect(t.gfx.totalD3dDraws - d3dBefore).toBeGreaterThan(10000);
  }, { timeout: 60000 });
});
