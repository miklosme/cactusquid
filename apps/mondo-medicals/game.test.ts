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
const VK_Z = 90;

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

  test("full playthrough by input alone: all 8 levels through lastroom to THE END", () => {
    const t = play(1);
    advanceThroughIntroAndTitle(t);

    const active = (name: string) =>
      t.game.room.all.filter((i) => i.isActive() && pack.objects[i.object]?.name === name);
    const one = (name: string) => active(name)[0];

    const visited = new Set<string>([t.room()]);
    const waitRoom = (target: string, maxSteps = 3500) => {
      for (let s = 0; s < maxSteps && t.room() !== target; s++) {
        visited.add(t.room());
        t.game.step();
      }
      visited.add(t.room());
      expect(t.room()).toBe(target);
    };

    const turnTo = (targetDeg: number) => {
      for (let i = 0; i < 200; i++) {
        const p = one("player_obj");
        if (!p) break;
        const cur = ((Number(p.vars.my_dir) % 360) + 360) % 360;
        let diff = (((targetDeg % 360) + 360) % 360) - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        if (Math.abs(diff) <= 2) break;
        t.game.keyDown(diff > 0 ? VK_LEFT : VK_RIGHT);
        t.game.step();
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
      }
    };

    const walkTo = (
      tx: number,
      ty: number,
      opts: {
        tol?: number;
        maxSteps?: number;
        push?: boolean;
        avoidMoving?: boolean;
        allowReverse?: boolean;
      } = {},
    ) => {
      const { tol = 4, maxSteps = 1200, push = false, avoidMoving = false, allowReverse = false } = opts;
      const startRoom = t.room();
      let stuck = 0;
      let lx = -999;
      let ly = -999;
      for (let i = 0; i < maxSteps && t.room() === startRoom; i++) {
        const p = one("player_obj");
        if (!p || Number(p.vars.dead) === 1) break;
        if (Math.hypot(tx - p.x, ty - p.y) <= tol) break;
        const desired = ((Math.atan2(p.y - ty, tx - p.x) * 180) / Math.PI + 360) % 360;
        const cur = ((Number(p.vars.my_dir) % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;

        const rev = allowReverse && Math.abs(diff) > 95;
        const turnDiff = rev ? (diff > 0 ? diff - 180 : diff + 180) : diff;

        let wait = false;
        if (avoidMoving && Math.abs(turnDiff) <= 15) {
          const moveAngle = rev ? cur + 180 : cur;
          const nx = p.x + Math.cos((moveAngle * Math.PI) / 180) * 6;
          const ny = p.y - Math.sin((moveAngle * Math.PI) / 180) * 6;
          const ctrl = one("controls");
          const alarm0 = ctrl?.alarm[0] ?? -1;
          const soon =
            (alarm0 >= 0 && alarm0 <= 18) ||
            t.game.room.all.some((m) => m.isActive() && Number(m.vars.reload ?? 0) > 0);
          for (const h of active("horwall")) {
            if (nx >= h.x - 4 && nx <= h.x + 36 && Math.abs(ny - h.y) < 7) {
              wait = true;
              break;
            }
            if (soon && Math.abs(ny - h.y) < 9 && Math.abs(p.y - h.y) >= 8 && Math.abs(nx - (h.x + 16)) < 64) {
              wait = true;
              break;
            }
          }
          if (!wait) {
            for (const v of active("vertwall")) {
              if (ny >= v.y - 4 && ny <= v.y + 36 && Math.abs(nx - v.x) < 5) {
                wait = true;
                break;
              }
            }
          }
        }

        if (Math.abs(turnDiff) > (avoidMoving ? 2 : 3)) {
          t.game.keyDown(turnDiff > 0 ? VK_LEFT : VK_RIGHT);
        }
        const cone = avoidMoving ? 10 : allowReverse ? 65 : 35;
        if (!wait && Math.abs(turnDiff) < cone) {
          t.game.keyDown(rev ? VK_DOWN : VK_UP);
        }
        t.game.step();
        t.game.keyUp(VK_LEFT);
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_UP);
        t.game.keyUp(VK_DOWN);

        if (push) {
          if (Math.hypot(p.x - lx, p.y - ly) < 0.05 && Math.abs(turnDiff) <= 3) {
            stuck++;
            if (stuck >= 3) {
              t.game.keyDown(VK_Z);
              t.steps(2);
              t.game.keyUp(VK_Z);
              t.steps(95);
              stuck = 0;
            }
          } else {
            stuck = 0;
          }
          lx = p.x;
          ly = p.y;
        }
      }
    };

    const follow = (
      pts: [number, number][],
      opts: Parameters<typeof walkTo>[2] = {},
    ) => {
      for (const [x, y] of pts) walkTo(x, y, opts);
    };

    // Level 1: trigger_0type1 opens horwall_dissappear1 -> door_bottom.
    follow([[432, 336], [432, 144], [208, 144], [208, 176]]);
    expect(Number(t.game.globals.type)).toBe(0);
    follow([[208, 144], [400, 144], [400, 336]]);
    waitRoom("level2");
    expect(Number(t.game.globals.my_room)).toBe(2);

    // Level 2: flip type 1 -> 0 -> 1 to reach tvhead, press Z to open hiddenvert -> door_right.
    follow([[256, 304], [144, 304], [144, 240], [400, 240], [400, 304], [528, 304], [528, 240]]);
    walkTo(422, 240, { tol: 2 });
    t.tap(VK_Z);
    expect(Number(one("hiddenvert")?.vars.on)).toBe(0);
    t.steps(95);
    follow([[560, 240], [636, 240]]);
    waitRoom("level3");
    expect(Number(t.game.globals.my_room)).toBe(3);

    // Level 3: alternate type 0/1 triggers through the maze -> door_right.
    follow([
      [560, 272], [560, 208], [432, 208], [432, 400], [272, 400], [272, 432],
      [208, 432], [208, 528], [368, 528], [368, 400], [336, 400], [336, 304],
      [400, 304], [400, 176], [464, 176], [464, 80], [304, 80], [304, 208],
      [336, 208], [336, 304], [240, 304], [240, 240], [176, 240], [176, 304],
      [240, 304], [240, 400], [112, 400], [112, 336], [220, 336],
    ]);
    waitRoom("level4");
    expect(Number(t.game.globals.my_room)).toBe(4);

    // Level 4: push over walls with Z -> door_right.
    follow(
      [[336, 240], [336, 176], [272, 176], [272, 112], [336, 112], [336, 48], [368, 48], [368, 112], [508, 112]],
      { push: true },
    );
    waitRoom("level5");
    expect(Number(t.game.globals.my_room)).toBe(5);

    // Level 5: step on numbers 0..14 in sequence within the 290-step timer to open hiddenvert -> door_right.
    follow(
      [
        [208, 272], [208, 176], [112, 176], [112, 272], [112, 368], [304, 368],
        [208, 368], [208, 464], [400, 464], [400, 368], [496, 368], [496, 272],
        [400, 272], [400, 176], [470, 180],
      ],
      { tol: 8, allowReverse: true },
    );
    turnTo(55);
    for (let s = 0; s < 60 && Number(t.game.globals.current) !== 12; s++) {
      t.game.keyDown(VK_UP);
      t.game.step();
      t.game.keyUp(VK_UP);
    }
    expect(Number(t.game.globals.current)).toBe(12);
    walkTo(496, 80, { tol: 18, allowReverse: true });
    walkTo(304, 80, { tol: 8, allowReverse: true });
    expect(Number(t.game.globals.current)).toBe(13);
    follow([[208, 80], [208, 112], [160, 128]], { tol: 6, allowReverse: true });
    expect(Number(t.game.globals.current)).toBe(14);
    expect(Number(one("hiddenvert")?.vars.on)).toBe(0);
    t.steps(95);
    follow([[208, 128], [208, 176], [496, 176], [496, 272], [572, 272]], { allowReverse: true });
    waitRoom("level6");
    expect(Number(t.game.globals.my_room)).toBe(6);

    // Level 6: navigate the fading-wall maze out the top-right exit -> outer hallway -> door_bottom.
    follow([
      [304, 464], [336, 464], [336, 432], [368, 432], [368, 464], [432, 464],
      [432, 432], [464, 432], [464, 464], [496, 464], [496, 400], [400, 400],
      [400, 304], [432, 304], [432, 240], [528, 240], [528, 144], [464, 144],
      [464, 112], [560, 112], [560, 496], [316, 496], [316, 540],
    ]);
    waitRoom("level7");
    expect(Number(t.game.globals.my_room)).toBe(7);

    // Level 7: dodge moving walls along the perimeter to press button1 and button2 -> door_bottom.
    follow([[72, 80], [72, 368], [38, 368]], { avoidMoving: true, tol: 2, maxSteps: 2500 });
    t.tap(VK_Z);
    expect(Number(one("button1")?.vars.on)).toBe(1);
    follow([[72, 368], [72, 608], [472, 608], [472, 368], [506, 368]], { avoidMoving: true, tol: 2, maxSteps: 2500 });
    t.tap(VK_Z);
    t.steps(5);
    expect(Number(one("button2")?.vars.on)).toBe(1);
    expect(active("transparent_horwall").length).toBe(0);
    follow([[472, 368], [472, 608]], { avoidMoving: true, tol: 2, maxSteps: 2500 });
    follow([[272, 608], [272, 670]]);
    waitRoom("level8");
    expect(Number(t.game.globals.my_room)).toBe(8);

    // Level 8: press the east decept_piece (my_b1) to open horwall_dissappear0 -> door_top -> lastroom.
    walkTo(726, 400, { tol: 3, maxSteps: 450, allowReverse: true });
    t.tap(VK_Z);
    t.steps(5);
    expect(Number(t.game.globals.type)).toBe(1);
    follow([[400, 400], [400, 688], [464, 688], [464, 644]], { allowReverse: true });
    waitRoom("lastroom");
    expect(Number(t.game.globals.my_room)).toBe(9);
    expect(active("preacher_npc").length).toBe(1);

    // Lastroom: walk to preacher_npc, press Z, hear his final lines and gunshot, fade to THE END on roomtitle.
    follow([[656, 272], [656, 224], [666, 224]], { tol: 2, allowReverse: true });
    t.tap(VK_Z);
    let sawShot = false;
    for (let s = 0; s < 1500 && t.room() === "lastroom"; s++) {
      if (Number(one("preacher_npc")?.vars.shot ?? 0) === 1) sawShot = true;
      t.game.step();
    }
    expect(sawShot).toBe(true);
    expect(t.room()).toBe("roomtitle");
    expect(Number(t.game.globals.my_room)).toBe(9);
    // showtitle with global.my_room === 9 destroys instructions_obj, displays "THE END", and stays on roomtitle.
    t.steps(350);
    expect(t.room()).toBe("roomtitle");
    expect(active("showtitle").length).toBe(1);
    expect(active("instructions_obj").length).toBe(0);
    expect(Number(one("showtitle")?.vars.alpha ?? 1)).toBeLessThanOrEqual(0);

    for (const r of ["level1", "level2", "level3", "level4", "level5", "level6", "level7", "level8", "preachroom", "roomtitle", "lastroom"]) {
      expect(visited.has(r)).toBe(true);
    }
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(10000);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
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
