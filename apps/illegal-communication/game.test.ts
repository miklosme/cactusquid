import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_F1 = 112;
const VK_F2 = 113;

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

function enterFirstPlayRoom(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("room17");
  t.tap(VK_ENTER);
  // intro fades alpha from 1 to 0 at 0.01/step (~101 steps) -> room4.
  for (let i = 0; i < 120 && t.room() === "room17"; i++) t.game.step();
  expect(t.room()).toBe("room4");
  // poppenkast alarm[0]=450 -> room0.
  for (let i = 0; i < 470 && t.room() === "room4"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

const CELL = 16;
const GW = 50;
const GH = 36;

function bfsPath(
  sx: number,
  sy: number,
  goalFn: (gx: number, gy: number) => boolean,
  isBlocked: (cx: number, cy: number) => boolean,
): [number, number][] | null {
  const startX = Math.max(0, Math.min(GW - 1, Math.floor(sx / CELL)));
  const startY = Math.max(0, Math.min(GH - 1, Math.floor(sy / CELL)));
  const q: [number, number][] = [[startX, startY]];
  const prev = new Int32Array(GW * GH).fill(-1);
  prev[startY * GW + startX] = -2;
  let goalIdx = -1;
  while (q.length) {
    const [gx, gy] = q.shift()!;
    if (goalFn(gx, gy)) {
      goalIdx = gy * GW + gx;
      break;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = gx + dx;
      const ny = gy + dy;
      if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
      const idx = ny * GW + nx;
      if (prev[idx] !== -1) continue;
      if (isBlocked(nx * CELL + 8, ny * CELL + 8)) continue;
      prev[idx] = gy * GW + gx;
      q.push([nx, ny]);
    }
  }
  if (goalIdx === -1) return null;
  const path: [number, number][] = [];
  for (let c = goalIdx; c >= 0; c = prev[c]!) {
    path.push([(c % GW) * CELL + 8, Math.floor(c / GW) * CELL + 8]);
  }
  path.reverse();
  return path;
}

/** Navigates Illegal Communication by mouse input: collects gun (room1), backtracks for powertank (room0), solves room6 barrier puzzle, and plays through room3 into room5. */
function runNavigator(t: ReturnType<typeof play>, maxSteps: number) {
  const roomsVisited = new Set<string>([t.room()]);
  let path: [number, number][] = [];
  let lastRoom = t.room();
  let replanTick = 0;
  let gotArmed = false;
  let gotPowerTank = false;
  let solvedRoom6Barrier = false;
  let deaths = 0;
  let respawns = 0;
  let wasAlive = t.all("player").length > 0;
  const nName = (i: { object: number }) => pack.objects[i.object]!.name;

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    if (r !== lastRoom) {
      lastRoom = r;
      path = [];
      replanTick = 0;
    }
    const p = t.all("player")[0];
    const alive = !!p;
    if (wasAlive && !alive) deaths++;
    if (!wasAlive && alive) respawns++;
    wasAlive = alive;
    if (!p || Number(p.vars.r) < 16) {
      t.game.mouseMove(320, 240);
      t.game.step();
      continue;
    }

    const armed = Number(p.vars.armed) > 0;
    const limit = Number(p.vars.limit) > 0;
    if (armed) gotArmed = true;
    if (limit) gotPowerTank = true;
    const wantBacktrack = armed && !limit && r !== "room0";
    const barrierInst = t.all("barrier")[0];
    if (r === "room6" && barrierInst && !barrierInst.visible) solvedRoom6Barrier = true;
    const barrierSolid = !!barrierInst && !barrierInst.visible;

    const makeBlocker = (ignoreShootDoors: boolean) => {
      const walls = t.game.room.all.filter((i) => {
        const n = nName(i);
        if (n === "wall") return true;
        if (n === "armed_door" && i.visible && !armed) return true;
        if (n === "shoot_door" && i.visible && !ignoreShootDoors) return true;
        if (n === "number_wall" && i.visible) return true;
        if (n === "barrier_door" && barrierSolid) return true;
        if (n === "object22" || n === "turret" || n === "turret2") return true;
        return false;
      });
      const barriers = t.all("barrier").filter((b) => b.visible && Number(b.vars.on) !== 0);
      return (cx: number, cy: number) => {
        for (const w of walls) {
          const spr = pack.sprites[w.sprite_index];
          const ww = (spr?.width ?? 32) * Math.abs(w.image_xscale);
          const wh = (spr?.height ?? 32) * Math.abs(w.image_yscale);
          const ox = (spr?.originX ?? 0) * Math.abs(w.image_xscale);
          const oy = (spr?.originY ?? 0) * Math.abs(w.image_yscale);
          if (
            cx >= w.x - ox - 16 &&
            cx <= w.x - ox + ww + 16 &&
            cy >= w.y - oy - 16 &&
            cy <= w.y - oy + wh + 16
          ) {
            return true;
          }
        }
        for (const b of barriers) {
          const bx = b.x + 16;
          const by1 = b.y;
          const by2 = Number(b.vars.my_y ?? b.y) + 30;
          if (Math.abs(cx - bx) <= 20 && cy >= by1 - 16 && cy <= by2 + 16) return true;
        }
        return false;
      };
    };
    const isBlocked = makeBlocker(false);

    const o22 = t.all("object22")[0];
    const obj6 = t.all("object6")[0];
    const needSave = r === "room6" && armed && limit && Number(obj6?.vars.savedroom) !== t.game.room.index;

    // room6 puzzle: shoot spinning turret object22 at 90/0 deg so its counter-shots hit button1/2/3.
    if (r === "room6" && !needSave && o22 && barrierInst && armed && limit) {
      const needBarrierOff = p.x < 340 && barrierInst.visible;
      const needBarrierOn = p.x >= 360 && !barrierInst.visible;
      if (needBarrierOff || needBarrierOn) {
        const hoverX = needBarrierOff ? 240 : 440;
        const dodging = t
          .all("enemy_bullet")
          .some(
            (b) =>
              b.x > 0 &&
              b.x < 800 &&
              b.y > 0 &&
              b.y < 576 &&
              Math.abs(b.y - 288) < 40 &&
              Math.abs(b.x - hoverX) < 300,
          );
        const hoverY = dodging ? 225 : 288;
        const dx = hoverX - p.x;
        const dy = hoverY - p.y;
        const dist = Math.hypot(dx, dy);
        let dvx: number;
        let dvy: number;
        if (dist > 8) {
          const sp = Math.min(3.5, dist * 0.2);
          dvx = (dx / dist) * sp - p.hspeed;
          dvy = (dy / dist) * sp - p.vspeed;
        } else {
          dvx = 0.6 - p.hspeed;
          dvy = 0 - p.vspeed;
        }
        const sens = Number(t.game.globals.sensitivity ?? 10);
        t.game.mouseMove(
          320 + Math.max(-20, Math.min(20, dvx * sens)),
          240 + Math.max(-20, Math.min(20, dvy * sens)),
        );
        const d180 = ((o22.direction % 180) + 180) % 180;
        const travel = Math.abs(o22.x - p.x) / 12.6;
        const futureDir = (d180 + travel) % 180;
        const b1 = t.all("button1")[0];
        const b2 = t.all("button2")[0];
        const b3 = t.all("button3")[0];
        const wantVert = needBarrierOff ? Number(b1?.vars.on) === 1 || Number(b3?.vars.on) === 1 : true;
        const wantHoriz = needBarrierOff ? Number(b2?.vars.on) === 1 : false;
        const shootVert = wantVert && Math.abs(futureDir - 90) < 2;
        const shootHoriz = wantHoriz && (futureDir < 2 || futureDir > 178);
        if (!dodging && dist <= 12 && Number(o22.vars.reload) === 0 && (shootVert || shootHoriz)) {
          t.game.mouseDown(1);
        } else {
          t.game.mouseUp(1);
        }
        t.game.step();
        continue;
      }
    }

    const obj9 = t.all("object9").find((x) => x.visible);
    const pt = t.all("powertank").find((x) => x.visible);
    const saveSt = t.all("savestation")[0];

    if (path.length === 0 || s >= replanTick) {
      replanTick = s + 20;
      path = [];
      if (obj9 && !armed) {
        path =
          bfsPath(p.x, p.y, (gx, gy) => Math.hypot(gx * CELL + 8 - obj9.x, gy * CELL + 8 - obj9.y) < 16, isBlocked) ??
          [];
      } else if (pt && armed && !limit) {
        path =
          bfsPath(p.x, p.y, (gx, gy) => Math.hypot(gx * CELL + 8 - pt.x, gy * CELL + 8 - pt.y) < 16, isBlocked) ?? [];
      } else if (wantBacktrack) {
        path = bfsPath(p.x, p.y, (gx, gy) => gx === 0 || gy === 0, isBlocked) ?? [];
      } else if (needSave && saveSt) {
        path =
          bfsPath(
            p.x,
            p.y,
            (gx, gy) => Math.hypot(gx * CELL + 8 - saveSt.x, gy * CELL + 8 - saveSt.y) < 16,
            isBlocked,
          ) ?? [];
      } else if (r === "room6" && p.x < 360 && barrierInst && !barrierInst.visible) {
        path = bfsPath(p.x, p.y, (gx, gy) => gx >= 26 && gy >= 16 && gy <= 20, isBlocked) ?? [];
      } else {
        path = bfsPath(p.x, p.y, (gx, gy) => gx === GW - 1 || gy === GH - 1, isBlocked) ?? [];
        if (path.length === 0 && armed && limit) {
          path = bfsPath(p.x, p.y, (gx, gy) => gx === GW - 1 || gy === GH - 1, makeBlocker(true)) ?? [];
        }
      }
    }

    while (path.length > 1 && Math.hypot(path[0]![0] - p.x, path[0]![1] - p.y) < 18) path.shift();
    let tx = path[0]?.[0] ?? (wantBacktrack ? -20 : 810);
    let ty = path[0]?.[1] ?? p.y;
    if (path.length === 1) {
      if (obj9 && !armed && Math.hypot(obj9.x - tx, obj9.y - ty) < 32) {
        tx = obj9.x;
        ty = obj9.y;
      } else if (pt && armed && !limit && Math.hypot(pt.x - tx, pt.y - ty) < 32) {
        tx = pt.x;
        ty = pt.y;
      } else if (needSave && saveSt && Math.hypot(saveSt.x - tx, saveSt.y - ty) < 32) {
        tx = saveSt.x;
        ty = saveSt.y;
      } else if (tx >= 780) tx = 820;
      else if (ty >= 560) ty = 596;
      else if (wantBacktrack && tx <= 20) tx = -20;
      else if (wantBacktrack && ty <= 20) ty = -20;
    }

    const waitTazer =
      t
        .all("tazer")
        .some(
          (tz) =>
            Number(tz.vars.time) < 130 &&
            Math.abs(tz.x - tx) < 40 &&
            Math.abs(tz.x - p.x) < 60 &&
            Math.abs(tz.x - p.x) > 22,
        ) ||
      t
        .all("tazer_hor")
        .some(
          (tz) =>
            Number(tz.vars.time) < 130 &&
            Math.abs(tz.y - ty) < 40 &&
            Math.abs(tz.y - p.y) < 60 &&
            Math.abs(tz.y - p.y) > 22,
        );

    const sdoorAhead = t.all("shoot_door").find((d) => d.visible && Math.hypot(d.x + 16 - p.x, d.y + 16 - p.y) < 110);
    const sdoorClose = sdoorAhead && Math.hypot(sdoorAhead.x + 16 - p.x, sdoorAhead.y + 16 - p.y) < 65;
    if (sdoorAhead && armed && limit) {
      tx = sdoorAhead.x + 16;
      ty = sdoorAhead.y + 16;
    }
    const dx = tx - p.x;
    const dy = ty - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const desiredSpeed = waitTazer ? 0 : sdoorClose ? 0.3 : Math.min(3.5, dist * 0.15);
    const dvx = (dx / dist) * desiredSpeed - p.hspeed;
    const dvy = (dy / dist) * desiredSpeed - p.vspeed;
    const sens = Number(t.game.globals.sensitivity ?? 10);
    t.game.mouseMove(
      320 + Math.max(-20, Math.min(20, dvx * sens)),
      240 + Math.max(-20, Math.min(20, dvy * sens)),
    );
    if (sdoorAhead && armed && limit && s % 3 === 0) t.game.mouseDown(1);
    else t.game.mouseUp(1);
    t.game.step();
    if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
    if (roomsVisited.has("room5") && maxSteps <= 15000) break;
  }
  t.game.mouseUp(1);
  return { roomsVisited, gotArmed, gotPowerTank, solvedRoom6Barrier, deaths, respawns };
}

describe("Illegal Communication", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room17 (intro), and F1/F2 reach perception (room20) and calibration (room19)", () => {
    const t1 = play(1);
    expect(t1.room()).toBe("room17");
    expect(t1.names()).toContain("intro");
    expect(t1.game.windowSize()).toEqual([800, 576]);
    t1.tap(VK_F1);
    for (let i = 0; i < 120 && t1.room() === "room17"; i++) t1.game.step();
    expect(t1.room()).toBe("room20");
    expect(t1.names()).toContain("color_adjust");

    const t2 = play(1);
    t2.tap(VK_F2);
    for (let i = 0; i < 120 && t2.room() === "room17"; i++) t2.game.step();
    expect(t2.room()).toBe("room19");
    expect(t2.names()).toContain("calibration");
  });

  test("Enter advances through poppenkast (room4) into room0, mouse steers orb, wall collision kills and respawns", () => {
    const t = play(1);
    enterFirstPlayRoom(t);

    // Wait for savestation/creator to spawn player orb and grow to r=16.
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    t.steps(40);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    // Steer right via relative mouse movement from (320, 240).
    for (let i = 0; i < 12; i++) {
      t.game.mouseMove(336, 240);
      t.game.step();
    }
    expect(p.x).toBeGreaterThan(x0);

    // Keep steering into a wall to verify player dies and respawns at savestation.
    let died = false;
    for (let i = 0; i < 250; i++) {
      t.game.mouseMove(340, 240);
      t.game.step();
      if (t.all("player").length === 0) {
        died = true;
        break;
      }
    }
    expect(died).toBe(true);

    // Wait for respawn.
    for (let i = 0; i < 250 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room17, room20, room19, room4, room0 (and later rooms via movement).
    // Remaining rooms swept with room_goto after room0 initializes object6/FMOD/globals.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room17" && roomName !== "room4" && roomName !== "room19" && roomName !== "room20") {
        enterFirstPlayRoom(t);
        // Wait for persistent player orb to spawn in room0 before jumping to later rooms.
        for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
        if (roomName !== "room0") {
          // password_generator in an earlier room sets object6.number before password rooms.
          t.exec(`object6.number = "1234"; room_goto(${roomIdx});`);
          t.steps(1);
        }
      } else if (roomName !== "room17") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        // Gentle mouse motion and clicks; avoid driving off room_last which calls game_end().
        const dx = Math.sin(s * 0.1) * 12;
        const dy = Math.cos(s * 0.1) * 12;
        t.game.mouseMove(320 + dx, 240 + dy);
        if (s % 40 === 0) t.game.mouseDown(1);
        if (s % 40 === 10) t.game.mouseUp(1);
        if (s % 90 === 0) t.game.mouseDown(2);
        if (s % 90 === 15) t.game.mouseUp(2);
        t.game.step();
        if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("natural progression: collects gun in room1, backtracks for powertank in room0, solves room6 barrier puzzle, and reaches room5", () => {
    const t = play(1);
    enterFirstPlayRoom(t);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);

    const res = runNavigator(t, 15000);
    expect(t.ended()).toBe(false);
    expect(res.gotArmed).toBe(true);
    expect(res.gotPowerTank).toBe(true);
    expect(res.solvedRoom6Barrier).toBe(true);
    for (const r of ["room0", "room2", "room1", "room6", "room3", "room5"]) {
      expect(res.roomsVisited.has(r)).toBe(true);
    }
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(4);
    enterFirstPlayRoom(t);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);

    const res = runNavigator(t, 20000);

    expect(t.ended()).toBe(false);
    expect(res.gotArmed).toBe(true);
    expect(res.gotPowerTank).toBe(true);
    expect(res.solvedRoom6Barrier).toBe(true);
    expect(res.roomsVisited.has("room5")).toBe(true);
    expect(res.deaths).toBeGreaterThan(0);
    expect(res.respawns).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
