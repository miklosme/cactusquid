import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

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
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, steps, exec, ended: () => ended };
}

function steerCameraTo(t: ReturnType<typeof play>, tx: number, ty: number, expectedRoom: string, maxSteps = 900) {
  for (let i = 0; i < maxSteps && t.room() === expectedRoom; i++) {
    const cam = t.all("objCamera")[0];
    if (!cam || Math.hypot(tx - cam.x, ty - cam.y) < 2) break;
    const px = cam.x;
    const py = cam.y;
    const desired = ((Math.atan2(cam.y - ty, tx - cam.x) * 180) / Math.PI + 360) % 360;
    const cur = ((Number(cam.vars.dir) % 360) + 360) % 360;
    let diff = desired - cur;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    // objCamera Step: dir += (320 - mouse_x) * 0.05 -> mouseMoveDelta(dx, 0) changes dir by -dx * 0.05
    const dx = Math.max(-100, Math.min(100, -diff * 20));
    t.game.mouseMoveDelta(dx, 0);
    t.game.keyDown(VK_W);
    t.game.step();
    t.game.keyUp(VK_W);
    if (Math.abs(diff) < 10 && Math.hypot(cam.x - px, cam.y - py) < 0.2) {
      // Sidestep around a tree or obstacle.
      t.game.keyDown(VK_D);
      for (let k = 0; k < 12 && t.room() === expectedRoom; k++) t.game.step();
      t.game.keyUp(VK_D);
    }
  }
}

describe("This is Infinity", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("rmInit transitions to 3D rmForest where WASD and mouseMoveDelta look work and 3D drawing runs", () => {
    const t = play(1);
    expect(t.room()).toBe("rmForest");
    expect(t.all("objCamera").length).toBe(1);

    const cam = t.all("objCamera")[0]!;
    const x0 = cam.x;
    const y0 = cam.y;
    const dir0 = Number(cam.vars.dir);
    const zdir0 = Number(cam.vars.zdir);

    const drawsBefore = t.gfx.totalD3dDraws;
    t.steps(10);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(drawsBefore);
    expect(t.gfx.d3dActiveCalls).toBeGreaterThan(0);
    expect(t.gfx.d3dProjectionCalls).toBeGreaterThan(0);

    // Mouse look via mouseMoveDelta updates dir and zdir.
    t.game.mouseMoveDelta(40, -20);
    t.game.step();
    expect(Number(cam.vars.dir)).not.toBe(dir0);
    expect(Number(cam.vars.zdir)).not.toBe(zdir0);

    // W moves forward.
    t.game.keyDown(VK_W);
    t.steps(20);
    t.game.keyUp(VK_W);
    expect(Math.hypot(cam.x - x0, cam.y - y0)).toBeGreaterThan(5);
  });

  test("natural progression: entering portals from rmForest, completing rmLevel1 and rmLevel4, and entering rmLevel2", () => {
    const t = play(1);
    expect(t.room()).toBe("rmForest");
    expect(Number(t.game.globals.level)).toBe(0);

    // Walk east into objPortal1 (720, 192) -> rmLevel1.
    steerCameraTo(t, 720, 192, "rmForest", 600);
    let guard = 0;
    while (t.room() === "rmForest" && guard++ < 100) t.game.step();
    expect(t.room()).toBe("rmLevel1");

    // Collect all objPickUp instances in rmLevel1.
    for (const p of t.all("objPickUp")) {
      steerCameraTo(t, p.x, p.y, "rmLevel1", 1200);
    }
    // Wait for wait=150 countdown + fade out back to rmForest.
    guard = 0;
    while (t.room() === "rmLevel1" && guard++ < 300) t.game.step();
    expect(t.room()).toBe("rmForest");
    expect(Number(t.game.globals.level)).toBe(1);

    // Walk south-west into objPortal4 (336, 392) -> rmLevel4 and collect all objCones -> returns to rmForest with global.level=2.
    steerCameraTo(t, 336, 392, "rmForest", 1200);
    guard = 0;
    while (t.room() === "rmForest" && guard++ < 100) t.game.step();
    expect(t.room()).toBe("rmLevel4");
    for (const cone of [...t.all("objCone")]) {
      steerCameraTo(t, cone.x, cone.y, "rmLevel4", 1200);
    }
    guard = 0;
    while (t.room() === "rmLevel4" && guard++ < 100) t.game.step();
    expect(t.room()).toBe("rmForest");
    expect(Number(t.game.globals.level)).toBe(2);

    // Walk west into objPortal2 (80, 192) -> rmLevel2.
    steerCameraTo(t, 80, 192, "rmForest", 1200);
    guard = 0;
    while (t.room() === "rmForest" && guard++ < 100) t.game.step();
    expect(t.room()).toBe("rmLevel2");
    expect(t.all("objGoal").length).toBe(1);

    expect(t.gfx.totalD3dDraws).toBeGreaterThan(5000);
  }, { timeout: 60000 });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "rmInit" && roomName !== "rmForest") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName === "rmInit" ? "rmForest" : roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.mouseMoveDelta(20, 5);
        if (s % 40 === 20) t.game.mouseMoveDelta(-20, -5);
        if (s % 60 === 0) t.game.keyDown(VK_W);
        if (s % 60 === 35) t.game.keyUp(VK_W);
        if (s % 90 === 0) t.game.keyDown(VK_A);
        if (s % 90 === 20) t.game.keyUp(VK_A);
        if (s % 110 === 0) t.game.keyDown(VK_D);
        if (s % 110 === 20) t.game.keyUp(VK_D);
        if (s % 130 === 0) t.game.keyDown(VK_S);
        if (s % 130 === 20) t.game.keyUp(VK_S);
        t.game.step();
        if (t.ended()) break;
      }
      t.game.keyUp(VK_W);
      t.game.keyUp(VK_A);
      t.game.keyUp(VK_S);
      t.game.keyUp(VK_D);
    }
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(1);
    const d3dBefore = t.gfx.totalD3dDraws;
    const roomsSeen = new Set<string>([t.room()]);
    let totalDist = 0;
    let lastX = t.all("objCamera")[0]!.x;
    let lastY = t.all("objCamera")[0]!.y;

    for (let s = 0; s < 20000; s++) {
      roomsSeen.add(t.room());
      const cam = t.all("objCamera")[0];
      if (cam) {
        totalDist += Math.hypot(cam.x - lastX, cam.y - lastY);
        lastX = cam.x;
        lastY = cam.y;
      }
      // First walk straight east to enter rmLevel1 via objPortal1, then wander.
      if (s < 500) {
        t.game.keyDown(VK_W);
      } else {
        if (s % 25 === 0) t.game.mouseMoveDelta(s % 100 < 50 ? 15 : -15, 0);
        if (s % 80 < 60) t.game.keyDown(VK_W);
        else t.game.keyUp(VK_W);
        if (s % 140 < 25) t.game.keyDown(VK_D);
        else t.game.keyUp(VK_D);
      }
      t.game.step();
      if (t.ended()) break;
    }
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_D);

    expect(t.ended()).toBe(false);
    expect(roomsSeen.has("rmForest")).toBe(true);
    expect(roomsSeen.has("rmLevel1")).toBe(true);
    expect(totalDist).toBeGreaterThan(1000);
    expect(t.gfx.totalD3dDraws - d3dBefore).toBeGreaterThan(10000);
  }, { timeout: 60000 });
});
