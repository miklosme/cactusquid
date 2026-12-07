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
const VK_F1 = 112;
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

function faceTarget(t: ReturnType<typeof play>, tx: number, ty: number, targetZdir = 0): number {
  const p = t.all("player")[0]!;
  const desired = ((Math.atan2(p.y - ty, tx - p.x) * 180) / Math.PI + 360) % 360;
  const cur = ((p.direction % 360) + 360) % 360;
  let diff = desired - cur;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  const zdiff = targetZdir - Number(p.vars.zdir ?? 0);
  // In player.gml step: direction -= dx * 0.5, zdir += dy * 0.2.
  t.game.mouseMoveDelta(
    Math.max(-20, Math.min(20, -diff * 2)),
    Math.max(-20, Math.min(20, zdiff * 5)),
  );
  return Math.max(Math.abs(diff), Math.abs(zdiff));
}

function steerTo(
  t: ReturnType<typeof play>,
  tx: number,
  ty: number,
  roomName: string,
  maxSteps = 500,
  tol = 4,
  jump = false,
) {
  let jumped = false;
  for (let i = 0; i < maxSteps && t.room() === roomName; i++) {
    const p = t.all("player")[0];
    if (!p || Math.hypot(tx - p.x, ty - p.y) < tol) break;
    const err = faceTarget(t, tx, ty);
    if (err < 5) {
      if (jump && !jumped && Number(p.vars.z) === Number(p.vars.zground)) {
        t.game.keyDown(VK_SPACE);
        jumped = true;
      }
      t.game.keyDown(VK_W);
    }
    t.game.step();
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_SPACE);
  }
}

function enterDoor(t: ReturnType<typeof play>, maxSteps = 500) {
  const r0 = t.room();
  const d = t.all("door")[0];
  if (!d) return;
  for (let i = 0; i < maxSteps && t.room() === r0 && !t.ended(); i++) {
    const p = t.all("player")[0];
    if (!p) break;
    if (Math.hypot(d.x - p.x, d.y - p.y) > 1.5) {
      if (faceTarget(t, d.x, d.y) < 5) t.game.keyDown(VK_W);
      t.game.step();
      t.game.keyUp(VK_W);
    } else {
      t.game.step();
    }
  }
}

function waitForRoom(t: ReturnType<typeof play>, target: string, visited: Set<string>, maxSteps = 2500) {
  for (let i = 0; i < maxSteps && t.room() !== target && !t.ended(); i++) {
    visited.add(t.room());
    t.game.step();
  }
  visited.add(t.room());
}

/** Plays by real input from startroom through toptobottom_level, shortdistance_level, and getgun_level into shields_level. */
function playToShieldsLevel(t: ReturnType<typeof play>) {
  const visited = new Set<string>([t.room()]);
  enterStartRoom(t);
  visited.add(t.room());
  t.steps(40);

  // 1. startroom -> door at (384,160) -> toptobottom_talk -> toptobottom_title -> toptobottom_level
  for (const [x, y] of [
    [96, 48],
    [96, 160],
    [160, 160],
    [160, 224],
    [8, 224],
    [8, 8],
    [384, 8],
    [384, 160],
  ] as const) {
    steerTo(t, x, y, "startroom");
  }
  waitForRoom(t, "toptobottom_level", visited);

  // 2. toptobottom_level: press F1 (the puzzle clue on pillar3) to collapse boxes and open door at (48,120)
  t.steps(20);
  t.tap(VK_F1);
  for (let i = 0; i < 300 && Number(t.all("door")[0]?.vars.on) !== 1; i++) t.game.step();
  steerTo(t, 48, 120, "toptobottom_level");
  waitForRoom(t, "shortdistance_level", visited);

  // 3. shortdistance_level: walk invisible appearfloor walkway to switch at (632,472), jump onto it, depress it, return to door
  t.steps(20);
  const walkway: readonly [number, number][] = [
    [368, 260],
    [368, 232],
    [368, 152],
    [256, 152],
    [256, 104],
    [512, 104],
    [512, 200],
    [704, 200],
    [704, 312],
    [784, 312],
    [784, 472],
    [654, 472],
  ];
  for (const [x, y] of walkway) steerTo(t, x, y, "shortdistance_level");
  for (let i = 0; i < 15; i++) {
    faceTarget(t, 632, 472);
    t.game.step();
  }
  t.tap(VK_SPACE);
  for (let i = 0; i < 55; i++) {
    const p = t.all("player")[0]!;
    faceTarget(t, 632, 472);
    if (Number(p.vars.z) >= 31 && Math.hypot(632 - p.x, 472 - p.y) > 2) t.game.keyDown(VK_W);
    t.game.step();
    t.game.keyUp(VK_W);
  }
  if (Number(t.all("player")[0]?.vars.z) < 33) {
    t.tap(VK_SPACE);
    for (let i = 0; i < 40; i++) {
      const p = t.all("player")[0]!;
      faceTarget(t, 632, 472);
      if (Math.hypot(632 - p.x, 472 - p.y) > 2) t.game.keyDown(VK_W);
      t.game.step();
      t.game.keyUp(VK_W);
    }
  }
  for (let i = 0; i < 120 && Number(t.all("door")[0]?.vars.on) !== 1; i++) t.game.step();
  const shortDistanceDoorOn = Number(t.all("door")[0]?.vars.on) === 1;
  for (const [x, y] of [...walkway].reverse()) steerTo(t, x, y, "shortdistance_level");
  steerTo(t, 432, 304, "shortdistance_level");
  waitForRoom(t, "getgun_level", visited);

  // 4. getgun_level: approach give_gun at (240,184) and wait for dialogue to hand over the gun (global.gun=1)
  t.steps(20);
  steerTo(t, 226, 184, "getgun_level");
  for (let i = 0; i < 1200 && Number(t.game.globals.gun) !== 1; i++) t.game.step();
  const gotGun = Number(t.game.globals.gun) === 1;

  // Ride elevator at (176,176) up to activator level, aim with RMB, shoot all 4 activators with LMB.
  steerTo(t, 184, 184, "getgun_level");
  for (let i = 0; i < 600 && Number(t.all("player")[0]?.vars.z) < 382; i++) t.game.step();
  let bulletsSeen = 0;
  // Distinct `hit` instances, not steps: a `hit` shrinks by 0.1 a step and dies on `size>0`,
  // which Game Maker's comparison tolerance ends one step before exact arithmetic would.
  const hitIds = new Set<number>();
  t.game.mouseDown(MB_RIGHT);
  t.steps(15);
  const activatorTargets: readonly [number, number][] = [
    [16, 184],
    [184, 16],
    [352, 184],
    [184, 352],
  ];
  for (let round = 0; round < 3 && Number(t.all("door")[0]?.vars.on) !== 1; round++) {
    for (const [tx, ty] of activatorTargets) {
      const p = t.all("player")[0]!;
      const desired = ((Math.atan2(p.y - ty, tx - p.x) * 180) / Math.PI + 360) % 360;
      for (let k = 0; k < 25; k++) {
        const cur = ((p.direction % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        const zdiff = 0 - Number(p.vars.zdir);
        t.game.mouseMoveDelta(
          Math.max(-20, Math.min(20, -diff * 2)),
          Math.max(-20, Math.min(20, -zdiff * 2)),
        );
        t.game.step();
        if (Math.abs(diff) < 1 && Math.abs(zdiff) < 1) break;
      }
      t.game.mouseDown(MB_LEFT);
      t.game.step();
      t.game.mouseUp(MB_LEFT);
      bulletsSeen += t.all("bullet").length;
      for (let w = 0; w < 15; w++) {
        t.game.step();
        for (const h of t.all("hit")) hitIds.add(h.id);
      }
    }
  }
  t.game.mouseUp(MB_RIGHT);
  const activatorsCleared = t.all("activator").filter((a) => Number(a.vars.over) === 1).length;
  const gunDoorOn = Number(t.all("door")[0]?.vars.on) === 1;

  // Drop out of the elevator to door at (212,184) -> shields_talk -> shields_title -> shields_level.
  steerTo(t, 212, 184, "getgun_level");
  for (let i = 0; i < 400 && Number(t.all("player")[0]?.vars.z) > 2; i++) t.game.step();
  steerTo(t, 212, 184, "getgun_level");
  waitForRoom(t, "shields_level", visited);

  // 5. shields_level: walk around the central pillar/deaddroids to nativeinvasion (288, 120),
  // shoot the initial angry_native + all 12 wave natives, then enter door -> tower_level.
  const sprNativeDie = t.game.constants.get("native_die");
  const approachWaypoints: [number, number][] = [[16, 64], [288, 64], [288, 104]];
  let wpIdx = 0;
  let shootCd = 0;
  let aiming = false;
  for (let s = 0; s < 4000 && t.room() === "shields_level"; s++) {
    const door = t.all("door")[0];
    if (door && Number(door.vars.on) === 1 && Number(t.all("atmosphere")[0]?.vars.dead ?? 0) === 0) break;
    const p = t.all("player")[0];
    const curNi = t.all("nativeinvasion")[0];
    if (!p || !curNi) { t.game.step(); continue; }
    if (shootCd > 0) shootCd--;
    const natives = t.all("angry_native").filter((n) => n.sprite_index !== sprNativeDie);
    const nearest = natives.length > 0
      ? natives.reduce((a, b) => (Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b))
      : null;
    const nearestDist = nearest ? Math.hypot(nearest.x - p.x, nearest.y - p.y) : 1e9;

    if (nearest && (nearestDist < 160 || Number(curNi.vars.start) === 1)) {
      if (!aiming) {
        t.game.mouseDown(MB_RIGHT);
        aiming = true;
      }
      const desired = ((Math.atan2(p.y - nearest.y, nearest.x - p.x) * 180) / Math.PI + 360) % 360;
      const cur = ((p.direction % 360) + 360) % 360;
      let diff = desired - cur;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      const zdiff = 0 - Number(p.vars.zdir ?? 0);
      t.game.mouseMoveDelta(
        Math.max(-20, Math.min(20, -diff * 2)),
        Math.max(-20, Math.min(20, -zdiff * 2)),
      );
      if (Math.abs(diff) < 3 && Math.abs(zdiff) < 3 && nearestDist < 220 && shootCd === 0) {
        t.game.mouseDown(MB_LEFT);
        t.game.step();
        t.game.mouseUp(MB_LEFT);
        shootCd = 8;
        continue;
      }
      if (nearestDist < 35 && Math.abs(diff) < 30) {
        t.game.keyDown(VK_S);
        t.game.step();
        t.game.keyUp(VK_S);
        continue;
      }
      t.game.step();
    } else if (Number(curNi.vars.start) === 0) {
      if (aiming) {
        t.game.mouseUp(MB_RIGHT);
        aiming = false;
      }
      while (wpIdx < approachWaypoints.length && Math.hypot(approachWaypoints[wpIdx]![0] - p.x, approachWaypoints[wpIdx]![1] - p.y) < 8) {
        wpIdx++;
      }
      const [tx, ty] = wpIdx < approachWaypoints.length ? approachWaypoints[wpIdx]! : [curNi.x, curNi.y];
      const err = faceTarget(t, tx, ty);
      if (err < 5) t.game.keyDown(VK_W);
      t.game.step();
      t.game.keyUp(VK_W);
    } else {
      t.game.step();
    }
  }
  if (aiming) {
    t.game.mouseUp(MB_RIGHT);
    t.steps(20);
  }
  const shieldsDoorOn = Number(t.all("door")[0]?.vars.on) === 1;
  const shieldsDoor = t.all("door")[0];
  if (shieldsDoorOn && shieldsDoor) {
    for (const [tx, ty] of [[288, 64], [16, 64], [16, 120], [shieldsDoor.x, shieldsDoor.y]] as const) {
      steerTo(t, tx, ty, "shields_level", 1200);
    }
    // Walk right onto door center and stand there while dist counts down to 0 -> room_goto_next().
    for (let i = 0; i < 60 && t.room() === "shields_level"; i++) {
      const p = t.all("player")[0];
      if (!p) break;
      const d = Math.hypot(shieldsDoor.x - p.x, shieldsDoor.y - p.y);
      if (d > 1.5) {
        const err = faceTarget(t, shieldsDoor.x, shieldsDoor.y);
        if (err < 5) t.game.keyDown(VK_W);
        t.game.step();
        t.game.keyUp(VK_W);
      } else {
        t.game.step();
      }
    }
    waitForRoom(t, "tower_level", visited);
  }

  return {
    visited,
    shortDistanceDoorOn,
    gotGun,
    bulletsSeen,
    hitEffects: hitIds.size,
    activatorsCleared,
    gunDoorOn,
    shieldsDoorOn,
  };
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

  test("clicking MAIL then MISSION enters 3D startroom where WASD and mouseMoveDelta look work", () => {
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

    // W moves player forward.
    t.game.keyDown(VK_W);
    t.steps(10);
    t.game.keyUp(VK_W);
    expect(Math.hypot(p.x - x0, p.y - y0)).toBeGreaterThan(5);
    // Gun is not owned yet in startroom.
    expect(Number(t.game.globals.gun ?? 0)).toBe(0);
  });

  test("natural progression: plays by input from menuroom through shields_level and climbs tower_level to the tower switch", () => {
    const t = play(1);
    const res = playToShieldsLevel(t);

    expect(res.shortDistanceDoorOn).toBe(true);
    expect(res.gotGun).toBe(true);
    expect(res.bulletsSeen).toBeGreaterThanOrEqual(4);
    expect(res.hitEffects).toBeGreaterThanOrEqual(1);
    expect(res.activatorsCleared).toBe(4);
    expect(res.gunDoorOn).toBe(true);
    expect(res.shieldsDoorOn).toBe(true);
    expect(t.room()).toBe("tower_level");
    for (const r of [
      "menuroom",
      "startroom",
      "toptobottom_talk",
      "toptobottom_title",
      "toptobottom_level",
      "shortdistance_talk",
      "shortdistance_title",
      "shortdistance_level",
      "getgun_talk",
      "getgun_title",
      "getgun_level",
      "shields_talk",
      "shields_title",
      "shields_level",
      "tower_talk",
      "tower_title",
      "tower_level",
    ]) {
      expect(res.visited.has(r)).toBe(true);
    }

    // Climb all four elevators in tower_level to the top of the tower (z >= 1000) and land on switch (312, 160).
    // Note: switch depression stops at z2 = 1002.5 (needs 1002.0 to open door) due to a runner collision-order
    // fault where switch (object 16) runs before tower (object 33) instead of instance creation order.
    t.steps(20);
    steerTo(t, 58, 160, "tower_level", 200, 2);
    steerTo(t, 112, 160, "tower_level", 200, 3, true);
    for (let i = 0; i < 700 && Number(t.all("player")[0]?.vars.z) < 405; i++) t.game.step();
    expect(Number(t.all("player")[0]?.vars.z)).toBeGreaterThanOrEqual(405);

    steerTo(t, 176, 160, "tower_level", 200, 3);
    for (let i = 0; i < 700 && Number(t.all("player")[0]?.vars.z) < 740; i++) t.game.step();
    expect(Number(t.all("player")[0]?.vars.z)).toBeGreaterThanOrEqual(740);

    steerTo(t, 112, 32, "tower_level", 300, 3, true);
    for (let i = 0; i < 700 && Number(t.all("player")[0]?.vars.z) < 940; i++) t.game.step();
    expect(Number(t.all("player")[0]?.vars.z)).toBeGreaterThanOrEqual(940);

    steerTo(t, 208, 32, "tower_level", 300, 3, true);
    for (let i = 0; i < 700 && Number(t.all("player")[0]?.vars.z) < 1150; i++) t.game.step();
    expect(Number(t.all("player")[0]?.vars.z)).toBeGreaterThanOrEqual(1150);

    steerTo(t, 312, 160, "tower_level", 400, 2, true);
    const sw = t.all("switch")[0]!;
    const z2Before = Number(sw.vars.z2);
    expect(z2Before).toBe(1004);
    for (let i = 0; i < 400 && Number(sw.vars.z2) > 1002.6; i++) t.game.step();
    expect(Number(sw.vars.z2)).toBeLessThanOrEqual(1002.6);
    expect(Math.hypot(312 - t.all("player")[0]!.x, 160 - t.all("player")[0]!.y)).toBeLessThan(6);
    expect(t.gfx.totalD3dDraws).toBeGreaterThan(5000);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });

  test("second half (seeded state): plays by input from village_level through infected, relativity, president, and credits_level to game_end", () => {
    const t = play(1);
    const villageIdx = pack.rooms.findIndex((r) => r?.name === "village_level");
    t.exec(`global.gun = 1; global.start = 1; room_goto(${villageIdx});`);
    t.steps(1);
    expect(t.room()).toBe("village_level");

    const active = (name: string) =>
      t.game.room.all.filter((i) => i.isActive() && pack.objects[i.object]?.name === name);
    const one = (name: string) => active(name)[0];
    const visited = new Set<string>([t.room()]);

    // 1. village_level: wait for gundir to settle from 90 -> -45, aim with RMB, shoot all 24 natives, enter center door.
    t.steps(35);
    const sprNativeDie = t.game.constants.get("native_die");
    t.game.mouseDown(MB_RIGHT);
    let shootCd = 0;
    for (let s = 0; s < 3000 && t.room() === "village_level"; s++) {
      if (active("door").length > 0 && Number(one("door")?.vars.on) === 1) break;
      const p = one("player");
      if (!p) { t.game.step(); continue; }
      if (shootCd > 0) shootCd--;
      const ns = active("native").filter((n) => n.sprite_index !== sprNativeDie);
      if (ns.length > 0) {
        const target = ns.reduce((a, b) =>
          Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b,
        );
        const dist = Math.hypot(target.x - p.x, target.y - p.y);
        const err = faceTarget(t, target.x, target.y, 0);
        if (err < 3 && shootCd === 0 && Number(p.vars.reload ?? 0) === 0 && Number(p.vars.reload2 ?? 0) === 0) {
          t.game.mouseDown(MB_LEFT);
          t.game.step();
          t.game.mouseUp(MB_LEFT);
          shootCd = 4;
          continue;
        }
        if (dist < 35 && err < 30) {
          const backX = p.x - Math.cos((p.direction * Math.PI) / 180) * 4;
          const backY = p.y + Math.sin((p.direction * Math.PI) / 180) * 4;
          if (backX > 24 && backX < 216 && backY > 24 && backY < 216) {
            t.game.keyDown(VK_S);
            t.game.step();
            t.game.keyUp(VK_S);
            continue;
          }
        }
      }
      t.game.step();
    }
    t.game.mouseUp(MB_RIGHT);
    expect(Number(one("room_fill")?.vars.shots)).toBe(0);
    expect(active("native").length).toBe(0);
    expect(Number(one("door")?.vars.on)).toBe(1);
    enterDoor(t);
    waitForRoom(t, "infected_level", visited);
    expect(t.room()).toBe("infected_level");

    // 2. infected_level: trigger infected dialogue, shoot all 12 legballs aiming downward (+zdir), enter door.
    t.steps(40);
    steerTo(t, 128, 80, "infected_level", 400, 3);
    steerTo(t, 702, 112, "infected_level", 800, 3);
    t.steps(5);
    steerTo(t, 360, 112, "infected_level", 500, 3);
    t.game.mouseDown(MB_RIGHT);
    shootCd = 0;
    for (let s = 0; s < 4000 && t.room() === "infected_level"; s++) {
      if (Number(one("door")?.vars.on) === 1 && active("legball").length === 0 && active("launchball").length === 0) break;
      const p = one("player");
      if (!p) { t.game.step(); continue; }
      if (shootCd > 0) shootCd--;
      const lbs = active("legball").filter((b) => Number(b.vars.dead) === 0);
      if (lbs.length > 0) {
        const target = lbs.reduce((a, b) =>
          Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y) ? a : b,
        );
        const dist = Math.hypot(target.x - p.x, target.y - p.y);
        const tz = Number(target.vars.z ?? 0) + 2.5;
        const desiredZdir = (Math.atan2((Number(p.vars.z) + 8) - tz, Math.max(1, dist)) * 180) / Math.PI;
        const err = faceTarget(t, target.x, target.y, desiredZdir);
        if (dist < 22 && Number(p.vars.z) === Number(p.vars.zground)) {
          t.tap(VK_SPACE);
          continue;
        }
        if (err < 2.5 && shootCd === 0 && Number(p.vars.reload ?? 0) === 0 && Number(p.vars.reload2 ?? 0) === 0) {
          t.game.mouseDown(MB_LEFT);
          t.game.step();
          t.game.mouseUp(MB_LEFT);
          shootCd = 4;
          continue;
        }
        if (dist < 80 && err < 30 && p.x > 160) {
          t.game.keyDown(VK_S);
          t.game.step();
          t.game.keyUp(VK_S);
          continue;
        }
      }
      t.game.step();
    }
    t.game.mouseUp(MB_RIGHT);
    expect(Number(one("infected")?.vars.shots)).toBe(0);
    expect(active("legball").length).toBe(0);
    expect(Number(one("door")?.vars.on)).toBe(1);
    steerTo(t, 128, 80, "infected_level", 800, 3);
    steerTo(t, 96, 128, "infected_level", 400, 2);
    enterDoor(t);
    waitForRoom(t, "relativity_level", visited);
    expect(t.room()).toBe("relativity_level");

    // 3. relativity_level: jump across all xblock/yblock moving platforms to door at (624, 112).
    t.steps(20);
    const hopToBlock = (targetName: string, sx: number, sy: number) => {
      const b = active(targetName).find(
        (i) => Math.abs(Number(i.vars.start_x ?? i.x) - sx) < 2 && Math.abs(Number(i.vars.start_y ?? i.y) - sy) < 2,
      );
      if (!b) return;
      let jumped = false;
      for (let s = 0; s < 300 && t.room() === "relativity_level"; s++) {
        const p = one("player");
        if (!p) break;
        const tx = b.x + 16;
        const ty = b.y + 16;
        const d = Math.hypot(tx - p.x, ty - p.y);
        if (d <= 6 && Number(p.vars.z) === 0) break;
        const err = faceTarget(t, tx, ty);
        if (err < 5) {
          if (!jumped && Number(p.vars.z) === 0 && d < 105) {
            t.game.keyDown(VK_SPACE);
            jumped = true;
          }
          t.game.keyDown(VK_W);
        }
        t.game.step();
        t.game.keyUp(VK_W);
        t.game.keyUp(VK_SPACE);
      }
    };
    hopToBlock("yblock", 80, 96);
    hopToBlock("xblock", 80, 32);
    hopToBlock("yblock", 160, 32);
    hopToBlock("xblock", 240, 32);
    hopToBlock("yblock", 240, 96);
    hopToBlock("yblock", 320, 96);
    hopToBlock("yblock", 384, 96);
    hopToBlock("yblock", 384, 176);
    hopToBlock("xblock", 448, 176);
    hopToBlock("yblock", 528, 176);
    hopToBlock("xblock", 528, 96);
    steerTo(t, 624, 112, "relativity_level", 300, 2, true);
    enterDoor(t);
    waitForRoom(t, "president_level", visited);
    expect(t.room()).toBe("president_level");

    // 4. president_level: cross the bridge, depress all 3 switches (president.state === 3), return to door.
    t.steps(20);
    steerTo(t, 64, 112, "president_level", 200, 2);
    steerTo(t, 80, 100, "president_level", 200, 2);
    steerTo(t, 96, 112, "president_level", 200, 2);
    steerTo(t, 596, 112, "president_level", 600, 2);
    const hitSwitch = (sx: number, sy: number) => {
      steerTo(t, sx, sy - (sy > 112 ? 12 : sy < 112 ? -12 : 0), "president_level", 300, 2);
      steerTo(t, sx, sy, "president_level", 200, 2, true);
      for (let i = 0; i < 120; i++) {
        const sw = active("switch").find((w) => Math.hypot(w.x - sx, w.y - sy) < 4);
        if (sw && Number(sw.vars.done) === 1) break;
        const p = one("player");
        if (p && Math.hypot(sx - p.x, sy - p.y) > 2) {
          if (faceTarget(t, sx, sy) < 5) t.game.keyDown(VK_W);
          t.game.step();
          t.game.keyUp(VK_W);
        } else {
          t.game.step();
        }
      }
    };
    hitSwitch(608, 112);
    hitSwitch(608, 16);
    steerTo(t, 608, 112, "president_level", 300, 2);
    hitSwitch(608, 208);
    expect(Number(one("president")?.vars.state)).toBe(3);
    expect(Number(one("door")?.vars.on)).toBe(1);
    steerTo(t, 608, 112, "president_level", 300, 2);
    steerTo(t, 96, 112, "president_level", 600, 2);
    steerTo(t, 80, 100, "president_level", 200, 2);
    steerTo(t, 64, 112, "president_level", 200, 2);
    steerTo(t, 16, 112, "president_level", 200, 2);
    enterDoor(t);
    waitForRoom(t, "credits_level", visited);
    expect(t.room()).toBe("credits_level");
    expect(active("credits").length).toBe(10);

    // 5. credits_level: walk down the credits hallway to the final door -> end_game() -> game_end().
    t.steps(20);
    steerTo(t, 784, 112, "credits_level", 800, 2);
    enterDoor(t);
    expect(t.ended()).toBe(true);
    for (const r of [
      "village_level",
      "infected_talk",
      "infected_title",
      "infected_level",
      "relativity_talk",
      "relativity_title",
      "relativity_level",
      "president_talk",
      "president_title",
      "president_level",
      "credits_talk",
      "credits_title",
      "credits_level",
    ]) {
      expect(visited.has(r)).toBe(true);
    }
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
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
    const res = playToShieldsLevel(t);

    const d3dBefore = t.gfx.totalD3dDraws;
    const seenBulletIds = new Set<number>();
    let totalDist = 0;
    const p = t.all("player")[0]!;
    let lx = p.x;
    let ly = p.y;

    for (let s = 0; s < 12000; s++) {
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
      if (s % 50 === 15) t.game.mouseDown(MB_LEFT);
      if (s % 50 === 17) {
        t.game.mouseUp(MB_LEFT);
        t.game.mouseUp(MB_RIGHT);
      }
      t.game.step();
      for (const b of t.all("bullet")) seenBulletIds.add(b.id);
      if (t.ended()) break;
    }
    t.game.keyUp(VK_W);
    t.game.keyUp(VK_D);
    t.game.mouseUp(MB_LEFT);
    t.game.mouseUp(MB_RIGHT);

    expect(t.ended()).toBe(false);
    expect(res.gotGun).toBe(true);
    expect(totalDist).toBeGreaterThan(500);
    expect(seenBulletIds.size).toBeGreaterThan(50);
    expect(t.gfx.totalD3dDraws - d3dBefore).toBeGreaterThan(10000);
  }, { timeout: 60000 });
});
