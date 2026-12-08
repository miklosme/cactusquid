import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_C = 67;
const VK_R = 82;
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
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const one = (name: string): Instance | undefined => all(name)[0];
  const burnables = () =>
    game.room.all.filter((i) => {
      if (!i.isActive()) return false;
      let oi = i.object;
      while (oi >= 0) {
        if (pack.objects[oi]?.name === "objBurnable") return true;
        oi = pack.objects[oi]?.parent ?? -1;
      }
      return false;
    });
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
  return { game, gfx, names, all, one, burnables, room, tap, steps, exec, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

/** Answers the phone in rmBetween, walks into the teleporter door, and presses C to advance. */
function clearBetween(t: Harness) {
  expect(t.room()).toBe("rmBetween");
  t.steps(130);
  expect(t.all("objPlayer").length).toBe(1);
  for (let i = 0; i < 16; i++) {
    t.tap(VK_C);
    t.steps(2);
  }
  t.steps(20);

  const p = t.one("objPlayer")!;
  const door = t.one("objDoor")!;
  let guard = 0;
  while (p.y < door.y + 15 && guard++ < 700) {
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyDown(Math.floor(guard / 120) % 2 === 0 ? VK_RIGHT : VK_LEFT);
    t.game.step();
  }
  t.game.keyUp(VK_RIGHT);
  t.game.keyUp(VK_LEFT);
  guard = 0;
  while (t.game.globals.win !== 1 && guard++ < 400) {
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    if (p.x < door.x + 2) t.game.keyDown(VK_RIGHT);
    else if (p.x > door.x + 2) t.game.keyDown(VK_LEFT);
    if (guard % 30 === 0) t.game.keyDown(VK_UP);
    if (guard % 30 === 5) t.game.keyUp(VK_UP);
    t.game.step();
  }
  t.game.keyUp(VK_UP);
  t.game.keyUp(VK_RIGHT);
  t.game.keyUp(VK_LEFT);
  expect(t.game.globals.win).toBe(1);

  t.tap(VK_C);
  t.steps(2);
}

/** Answers the final phone call in rmBetween after rmLevel4; objHud transitions to rmIntro1. */
function clearFinalBetween(t: Harness) {
  expect(t.room()).toBe("rmBetween");
  t.steps(130);
  expect(t.all("objPlayer").length).toBe(1);
  for (let i = 0; i < 20; i++) {
    t.tap(VK_C);
    t.steps(2);
  }
  // objHud sets gameover=1 on the last message and calls room_goto(rmIntro1) after 180 steps.
  for (let i = 0; i < 240 && t.room() === "rmBetween"; i++) t.game.step();
  expect(t.room()).toBe("rmIntro1");
}

function makeControls(t: Harness) {
  const walkX = (tx: number, max = 400, autoShootCivs = false) => {
    let stuck = 0;
    let prevX = -999;
    for (let i = 0; i < max; i++) {
      const p = t.one("objPlayer");
      if (!p) return false;
      if (autoShootCivs && Number(t.game.globals.battery) > 0) {
        const threat = t.all("objCivilian").find((b) => Math.abs(b.y - p.y) < 10 && Math.abs(b.x - p.x) < 140);
        if (threat) {
          const wantDir = threat.x < p.x ? -1 : 1;
          if (p.vars.xscale !== wantDir) t.tap(wantDir < 0 ? VK_LEFT : VK_RIGHT);
          t.game.keyDown(VK_Z);
          t.game.step();
          t.game.keyUp(VK_Z);
          continue;
        }
      }
      if (Math.abs(p.x - tx) <= 0.6 && Math.abs(p.vspeed) < 0.01) return true;
      if (Math.abs(p.x - prevX) < 0.01 && Math.abs(p.vspeed) < 0.01) {
        if (++stuck > 3) return false;
      } else {
        stuck = 0;
      }
      prevX = p.x;
      const vk = p.x < tx ? VK_RIGHT : VK_LEFT;
      t.game.keyDown(vk);
      t.game.step();
      t.game.keyUp(vk);
    }
    return false;
  };

  const jumpMove = (dir: "L" | "R", dur = 26) => {
    const vk = dir === "L" ? VK_LEFT : VK_RIGHT;
    t.game.keyDown(VK_UP);
    t.game.keyDown(vk);
    t.game.step();
    t.game.keyUp(VK_UP);
    for (let i = 1; i < dur; i++) t.game.step();
    t.game.keyUp(vk);
    t.steps(15);
  };

  const hopTo = (launchX: number, targetX: number, maxSteps = 45, autoShootCivs = false) => {
    walkX(launchX, 400, autoShootCivs);
    t.game.keyDown(VK_UP);
    t.game.step();
    t.game.keyUp(VK_UP);
    let grounded = 0;
    for (let i = 0; i < maxSteps; i++) {
      const p = t.one("objPlayer");
      if (!p) return false;
      if (p.x < targetX - 0.6) t.game.keyDown(VK_RIGHT);
      else if (p.x > targetX + 0.6) t.game.keyDown(VK_LEFT);
      t.game.step();
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      const p2 = t.one("objPlayer");
      if (p2 && Math.abs(p2.vspeed) < 0.01 && Math.abs(p2.x - targetX) <= 4) {
        if (++grounded >= 2) return true;
      } else {
        grounded = 0;
      }
    }
    return false;
  };

  const chimneyTo = (launchX: number, targetX: number, surfY: number, autoShootCivs = false) => {
    walkX(launchX, 400, autoShootCivs);
    t.game.keyDown(VK_UP);
    t.game.step();
    t.game.keyUp(VK_UP);
    let grounded = 0;
    for (let i = 0; i < 50; i++) {
      const p = t.one("objPlayer");
      if (!p) return false;
      if (p.y <= surfY - 3.5) {
        if (p.x < targetX - 0.6) t.game.keyDown(VK_RIGHT);
        else if (p.x > targetX + 0.6) t.game.keyDown(VK_LEFT);
      }
      t.game.step();
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      const p2 = t.one("objPlayer");
      if (p2 && Math.abs(p2.vspeed) < 0.01 && Math.abs(p2.y - (surfY - 4)) < 3 && Math.abs(p2.x - targetX) <= 4) {
        if (++grounded >= 2) return true;
      } else {
        grounded = 0;
      }
    }
    return false;
  };

  const laser = (dir: "L" | "R", n: number) => {
    t.tap(dir === "L" ? VK_LEFT : VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(n);
    t.game.keyUp(VK_Z);
  };

  const shootRow = (dir: "L" | "R", max = 500, tol = 22) => {
    const p = t.one("objPlayer");
    if (!p) return;
    t.tap(dir === "L" ? VK_LEFT : VK_RIGHT);
    const hasTarget = () => {
      const p2 = t.one("objPlayer");
      return p2
        ? t.burnables().some((b) => Math.abs(b.y - p2.y) < tol && (dir === "L" ? b.x < p2.x : b.x > p2.x))
        : false;
    };
    if (!hasTarget()) return;
    t.game.keyDown(VK_Z);
    for (let i = 0; i < max && hasTarget(); i++) t.game.step();
    t.game.keyUp(VK_Z);
  };

  const jumpLaserY = (
    dir: "L" | "R",
    yMin: number,
    yMax: number,
    stopFn: () => boolean,
    maxSteps = 1200,
    settle = 25,
    risingOnly = false,
  ) => {
    t.tap(dir === "L" ? VK_LEFT : VK_RIGHT);
    for (let k = 0; k < maxSteps; k++) {
      if (stopFn()) break;
      const p = t.one("objPlayer");
      if (!p) break;
      if (Math.abs(p.vspeed) < 0.01) {
        t.game.keyDown(VK_UP);
        t.game.step();
        t.game.keyUp(VK_UP);
      } else if (p.y >= yMin && p.y <= yMax && (!risingOnly || p.vspeed < 0)) {
        t.game.keyDown(VK_Z);
        t.game.step();
        t.game.keyUp(VK_Z);
      } else {
        t.game.step();
      }
    }
    t.steps(settle);
  };

  return { walkX, jumpMove, hopTo, chimneyTo, laser, shootRow, jumpLaserY };
}

describe("Dear Agent!", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the instructions screen and Escape quits", () => {
    const t = play();
    expect(t.room()).toBe("rmInstructions");
    expect(t.names()).toContain("objInstructions");
    expect(t.game.windowSize()).toEqual([320, 640]);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("plays the full game by input: rmInstructions -> rmLevel1..4 -> rmBetween ending -> rmIntro1 -> rmIntro2 -> game_end", () => {
    const t = play(1);
    const c = makeControls(t);

    // ===== rmInstructions -> rmBetween -> rmLevel1 =====
    t.tap(VK_ENTER);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel1");

    // Wait for objAppear to spawn objPlayer in rmLevel1.
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.game.globals.battery).toBe(100);
    expect(t.burnables().length).toBe(18);

    // Verify R restarts the level cleanly before clearing it.
    t.tap(VK_R);
    t.steps(50);
    expect(t.room()).toBe("rmLevel1");
    expect(t.all("objPlayer").length).toBe(1);

    const safeWalkL1 = (tx: number, max = 600) => {
      for (let i = 0; i < max; i++) {
        const p = t.one("objPlayer");
        if (!p) return false;
        const sameRow = t.burnables().find((b) => Math.abs(b.y - p.y) < 10 && Math.abs(b.x - p.x) < 140);
        if (sameRow && Number(t.game.globals.battery) > 0) {
          const wantDir = sameRow.x < p.x ? -1 : 1;
          if (p.vars.xscale !== wantDir) t.tap(wantDir < 0 ? VK_LEFT : VK_RIGHT);
          t.game.keyDown(VK_Z);
          t.game.step();
          t.game.keyUp(VK_Z);
          continue;
        }
        if (Math.abs(p.x - tx) <= 1 && Math.abs(p.vspeed) < 0.01) return true;
        const vk = p.x < tx ? VK_RIGHT : VK_LEFT;
        t.game.keyDown(vk);
        t.game.step();
        t.game.keyUp(vk);
      }
      return false;
    };

    // Clear all floors of rmLevel1.
    safeWalkL1(100);
    t.steps(30);
    c.shootRow("L", 400, 12);
    safeWalkL1(132);
    t.steps(30);
    safeWalkL1(96);
    t.steps(30);
    c.shootRow("R", 400, 12);
    safeWalkL1(228);
    t.steps(40);
    c.shootRow("L", 400, 12);
    c.laser("R", 40);
    safeWalkL1(288);
    t.steps(30);
    safeWalkL1(270);
    t.steps(80);
    c.shootRow("R", 200, 12);
    c.shootRow("L", 500, 12);

    safeWalkL1(104);
    c.laser("L", 40);
    safeWalkL1(58);
    for (let i = 0; i < 180 && t.game.globals.win !== 1; i++) {
      const pl = t.one("objPlayer");
      const door = t.one("objDoor")!;
      if (!pl) break;
      if (pl.y >= door.y) {
        const vk = pl.x < door.x + 2 ? VK_RIGHT : VK_LEFT;
        t.game.keyDown(vk);
        t.game.step();
        t.game.keyUp(vk);
      } else {
        t.game.step();
      }
    }

    expect(t.burnables().length).toBe(0);
    expect(t.game.globals.win).toBe(1);
    expect(Number(t.game.globals.battery)).toBeLessThan(100);

    // ===== rmBetween -> rmLevel2 =====
    t.tap(VK_C);
    t.steps(2);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel2");
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.burnables().length).toBe(26);

    // Drop col 9 -> row 27 -> col 13 -> row 34, clear both halves of row 34.
    c.walkX(75);
    t.steps(60);
    c.walkX(108);
    t.steps(60);
    c.walkX(126);
    c.shootRow("L", 350);
    c.walkX(136);
    c.jumpMove("R", 14);
    c.walkX(150);
    c.jumpMove("R", 26);
    c.walkX(180);
    c.shootRow("R", 450);

    // Drop down col 19-20 to row 38, clear row 38, drop to row 46 right.
    c.walkX(178, 400, true);
    c.jumpMove("L", 12);
    c.walkX(158, 400, true);
    t.steps(40);
    c.shootRow("L", 250);
    c.shootRow("R", 250);
    c.walkX(246, 400, true);
    t.steps(60);

    // Open the middle fluid tank (col 22), perch on col 33 row 45 while fluid melts dirt, kills M and bottom drugs.
    c.walkX(246, 400, true);
    c.shootRow("R", 120);
    c.laser("L", 18);
    c.walkX(254, 400, true);
    c.jumpMove("R", 14);
    for (let w = 0; w < 1200; w++) {
      t.steps(1);
      const mid = t.all("objFluid").filter((f) => f.y > 160 && f.y < 520);
      if (mid.length === 0) break;
    }

    // Clear row 46 left civilians through the empty tank, drop through melted shafts to row 59, clear both sides.
    c.walkX(212, 400, true);
    c.laser("L", 18);
    c.shootRow("L", 250);
    c.walkX(190, 400, true);
    t.steps(60);
    c.walkX(152, 400, true);
    t.steps(60);
    c.shootRow("R", 200);
    c.shootRow("L", 200);

    // Drop through melted row 60 hole onto row 63 platform, hop left onto the elevated door pedestal.
    c.walkX(196);
    t.steps(50);
    c.walkX(188);
    c.jumpMove("L", 26);
    c.walkX(162);
    expect(t.burnables().length).toBe(0);
    expect(t.game.globals.win).toBe(1);

    // ===== rmBetween -> rmLevel3 =====
    t.tap(VK_C);
    t.steps(2);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel3");
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.burnables().length).toBe(24);

    // Clear row 58 monsters and row 55 vault.
    c.shootRow("R", 250);
    c.walkX(156, 400, true);
    c.jumpLaserY("L", 440, 447.8, () => !t.burnables().some((b) => b.y >= 436 && b.y <= 452), 2500);

    // Climb to row 55 col 24, clear row 52 from below, hop up onto row 52.
    c.hopTo(222, 212, 45, true);
    c.hopTo(209, 196, 45, true);
    c.jumpLaserY(
      "R",
      416,
      423.8,
      () =>
        !t.all("objBlock").some((b) => b.x === 26 * 8 && b.y === 52 * 8) &&
        !t.burnables().some((b) => b.y >= 412 && b.y <= 426 && b.x > 196),
      800,
    );
    c.jumpLaserY("L", 416, 423.8, () => !t.burnables().some((b) => b.y >= 412 && b.y <= 426 && b.x < 196), 800);
    c.hopTo(199, 214, 45, true);

    // Clear civilians dropping out of the lower-right chimney before climbing it.
    for (let w = 0; w < 900; w++) {
      if (t.burnables().some((b) => b.y >= 410 && b.y <= 426 && b.x > 214)) {
        c.shootRow("R", 40);
        continue;
      }
      if (t.burnables().some((b) => b.y >= 398 && b.y <= 410 && b.x > 214)) {
        c.jumpLaserY("R", 400, 407.8, () => !t.burnables().some((b) => b.y >= 398 && b.y <= 410 && b.x > 214), 150);
        continue;
      }
      if (!t.all("objCivilian").some((civ) => civ.y >= 330 && civ.y <= 426)) break;
      t.steps(1);
    }
    c.hopTo(257, 268, 45, true);
    c.chimneyTo(268, 260, 49 * 8, true);
    c.chimneyTo(260, 268, 47 * 8, true);
    c.chimneyTo(268, 260, 45 * 8, true);
    c.chimneyTo(260, 268, 43 * 8, true);
    c.shootRow("L", 200);
    c.hopTo(266, 248, 45, true);
    c.hopTo(164, 156, 45, true);

    // Shoot row 39 monster from safety of row 41 col 19 when monster is >55px away, then grab both batteries.
    t.tap(VK_RIGHT);
    for (let k = 0; k < 600; k++) {
      const m = t.all("objMonster").find((mon) => mon.y >= 306 && mon.y <= 322);
      const civ = t.all("objCivilian").find((cv) => cv.y >= 306 && cv.y <= 322);
      if (!m && !civ) break;
      const p = t.one("objPlayer");
      if (!p) break;
      if (Math.abs(p.vspeed) < 0.01) {
        if (!m || m.x > 218) {
          t.game.keyDown(VK_UP);
          t.game.step();
          t.game.keyUp(VK_UP);
        } else {
          t.game.step();
        }
      } else if (p.y >= 310 && p.y <= 319.8) {
        t.game.keyDown(VK_Z);
        t.game.step();
        t.game.keyUp(VK_Z);
      } else {
        t.game.step();
      }
    }
    t.steps(25);
    c.hopTo(159, 178, 45, true);
    c.walkX(244, 400, true);
    c.hopTo(252, 260, 45, true);
    c.jumpLaserY("L", 288, 296, () => !t.burnables().some((b) => b.y >= 286 && b.y <= 298), 400);
    c.hopTo(257, 242, 45, true);
    c.hopTo(164, 156, 45, true);
    c.hopTo(159, 178, 45, true);
    c.hopTo(176, 156, 45, true);

    // Clear row 31 across the gap, cross to the upper-right chimney, drain the top fluid tank, clear row 23 vault.
    c.shootRow("R", 350);
    c.hopTo(159, 181, 45, true);
    c.hopTo(178, 192, 45, true);
    c.hopTo(276, 284, 45, true);
    c.chimneyTo(284, 276, 29 * 8, true);
    c.chimneyTo(276, 284, 27 * 8, true);
    c.chimneyTo(284, 276, 25 * 8, true);
    c.jumpLaserY("L", 184, 187.5, () => !t.all("objBlock").some((b) => b.y === 23 * 8 && b.x >= 32 * 8 && b.x <= 33 * 8), 1000, 15);
    c.jumpLaserY("L", 184, 187.5, () => !t.all("objBlock").some((b) => b.y === 23 * 8 && b.x === 31 * 8), 1000, 0, true);
    for (let i = 0; i < 40; i++) {
      const p = t.one("objPlayer");
      if (!p) break;
      if (p.y <= 23 * 8 - 3.5 && p.x < 284) t.game.keyDown(VK_RIGHT);
      t.game.step();
      t.game.keyUp(VK_RIGHT);
      if (p.y < 185 && Math.abs(p.vspeed) < 0.01 && p.x > 280) break;
    }
    t.steps(400);
    c.walkX(277, 400, true);
    t.steps(30);
    c.walkX(277, 400, true);
    c.jumpLaserY("L", 184, 187.5, () => !t.burnables().some((b) => b.y >= 180 && b.y <= 194), 3000);

    // Descend upper-right chimney back to row 31 and walk into the unlocked teleporter door.
    c.walkX(283, 400, true);
    t.steps(30);
    c.walkX(275, 400, true);
    t.steps(30);
    c.walkX(283, 400, true);
    t.steps(30);
    c.walkX(272, 400, true);
    t.steps(30);
    c.walkX(180, 400, true);
    t.steps(30);
    c.hopTo(176, 156, 45, true);
    c.walkX(58, 400, true);
    expect(t.burnables().length).toBe(0);
    expect(t.game.globals.win).toBe(1);

    // ===== rmBetween -> rmLevel4 =====
    t.tap(VK_C);
    t.steps(2);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel4");
    t.steps(50);
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.burnables().length).toBe(8);

    // Climb right chimney using row 47 col 24 as stepping stone, clear row 42 and row 37, then drop and clear row 47.
    c.hopTo(203, 196);
    c.hopTo(199, 211);
    c.hopTo(208, 196);
    c.shootRow("L", 250);
    c.hopTo(199, 211);
    c.hopTo(208, 196);
    c.jumpLaserY("L", 296, 303, () => !t.burnables().some((b) => b.y < 320), 600);
    c.walkX(204);
    t.steps(80);
    c.shootRow("L", 250);

    // Break left wall on row 47, drop down left edge onto row 59, break pillars + row 57 overhang, jump gap to door.
    c.walkX(150);
    c.laser("L", 80);
    t.game.keyDown(VK_LEFT);
    for (let i = 0; i < 120; i++) {
      t.game.step();
      const p = t.one("objPlayer");
      if (p && p.y > 382) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyDown(VK_RIGHT);
    for (let i = 0; i < 80; i++) {
      t.game.step();
      const p = t.one("objPlayer");
      if (!p || (p.y > 460 && Math.abs(p.vspeed) < 0.01)) break;
    }
    t.game.keyUp(VK_RIGHT);
    c.laser("R", 40);
    c.walkX(150);
    c.jumpLaserY(
      "R",
      456,
      464,
      () => !t.all("objBlock").some((b) => b.y === 57 * 8 && b.x >= 20 * 8 && b.x <= 21 * 8),
      250,
    );
    c.hopTo(157, 180);
    c.walkX(202);
    expect(t.burnables().length).toBe(0);
    expect(t.game.globals.win).toBe(1);

    // ===== Final rmBetween call -> rmIntro1 -> rmIntro2 -> game_end() =====
    t.tap(VK_C);
    t.steps(2);
    clearFinalBetween(t);
    expect(t.room()).toBe("rmIntro1");
    expect(t.names()).toContain("objNext");
    t.steps(10);
    t.tap(VK_C);
    t.steps(5);
    expect(t.room()).toBe("rmIntro2");
    expect(t.names()).toContain("objNext");
    t.steps(10);
    t.tap(VK_C);
    // objNext sets gameover=1 in rmIntro2 and calls game_end() after 180 steps.
    for (let i = 0; i < 240 && !t.ended(); i++) t.game.step();
    expect(t.ended()).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "rmInstructions") {
        // Other rooms rely on persistent objEsc initialized in rmInstructions.
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 25 === 0) t.tap(VK_C);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) {
          t.game.keyUp(VK_LEFT);
          t.game.keyDown(VK_RIGHT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 35 === 0) t.game.keyDown(VK_UP);
        if (s % 35 === 10) t.game.keyUp(VK_UP);
        if (s % 50 === 0) t.game.keyDown(VK_Z);
        if (s % 50 === 10) t.game.keyUp(VK_Z);
        if (s % 120 === 0) t.tap(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play from rmInstructions through rmLevel1 without error", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    clearBetween(t);
    expect(t.room()).toBe("rmLevel1");
    for (let s = 0; s < 20000; s++) {
      if (s % 30 === 0) t.tap(VK_C);
      if (s % 80 === 0) {
        t.game.keyUp(VK_LEFT);
        t.game.keyDown(VK_RIGHT);
      }
      if (s % 80 === 40) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyDown(VK_LEFT);
      }
      if (s % 45 === 0) t.game.keyDown(VK_UP);
      if (s % 45 === 12) t.game.keyUp(VK_UP);
      if (s % 50 === 0) t.game.keyDown(VK_Z);
      if (s % 50 === 12) t.game.keyUp(VK_Z);
      if (s % 150 === 0) t.tap(VK_X);
      if (s % 400 === 0 && t.all("objPlayer").length === 0) t.tap(VK_R);
      t.game.step();
      if (t.ended()) break;
    }
    expect(t.ended()).toBe(false);
  }, { timeout: 30_000 });
});
