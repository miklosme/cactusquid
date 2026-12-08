import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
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
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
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

function toMenu(t: ReturnType<typeof play>) {
  t.tap(78, "N");
  t.tap(73, "I");
  t.tap(78, "N");
  t.tap(VK_ENTER);
}

function toLevel1(t: ReturnType<typeof play>) {
  toMenu(t);
  t.tap(VK_ENTER); // menuscreen -> intro
  t.tap(VK_ESCAPE); // skip intro -> level1
  // Wait for helicopter to drop player and player to land.
  let guard = 0;
  while (t.all("player").length === 0 && guard++ < 250) t.game.step();
  t.steps(60);
}

describe("Shotgun Ninja", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the ninja name prompt", () => {
    const t = play();
    expect(t.room()).toBe("entername");
    expect(t.names()).toContain("entername");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("entering a name reaches the menu, Escape quits from menu, and Enter starts level 1", () => {
    const t = play();
    toMenu(t);
    expect(t.room()).toBe("menuscreen");
    expect(t.game.globals.name).toBe("NIN");

    // Verify Escape quits from menuscreen.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);

    // Start fresh and play through intro into level1.
    const t2 = play();
    toLevel1(t2);
    expect(t2.room()).toBe("level1");
    expect(t2.all("player").length).toBe(1);
    expect(t2.all("gameplay").length).toBe(1);

    const p = t2.all("player")[0]!;
    const x0 = p.x;
    const ammo0 = Number(t2.all("gameplay")[0]!.vars.ammo);
    t2.game.keyDown(VK_RIGHT);
    t2.steps(15);
    t2.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    t2.tap(VK_Z);
    t2.steps(2);
    expect(Number(t2.all("gameplay")[0]!.vars.ammo)).toBeLessThan(ammo0);
  });

  test("plays through all 8 levels by input to the mission complete ending and restarts", () => {
    const t = play(2);
    toMenu(t);
    t.tap(VK_ENTER); // menuscreen -> intro
    t.tap(VK_ESCAPE); // skip intro -> level1
    expect(t.room()).toBe("level1");

    const active = (name: string) =>
      t.game.room.all.filter((i) => i.isActive() && pack.objects[i.object]?.name === name);
    const one = (name: string) => active(name)[0];

    const waitActive = () => {
      for (let i = 0; i < 300; i++) {
        const p = one("player");
        if (p && Number(p.vars.active ?? 0) === 1 && p.gravity === 0) break;
        t.game.step();
      }
      t.steps(6);
    };

    const dismissScreenClear = (nextRoom: string) => {
      expect(active("screen_clear").length).toBeGreaterThan(0);
      for (let i = 0; i < 40 && t.room() !== nextRoom; i++) {
        t.tap(VK_ENTER);
        t.steps(2);
      }
      expect(t.room()).toBe(nextRoom);
      if (nextRoom.startsWith("level")) waitActive();
    };

    // --- Shared helpers for L1..L8 ---
    const getBlocks = () => {
      const rm = pack.rooms[t.game.room.index]!;
      const W = Math.ceil(rm.width / 32);
      const H = Math.ceil(rm.height / 32);
      const g = new Uint8Array(W * H);
      for (const b of active("block")) {
        const cx = Math.floor(b.x / 32);
        const cy = Math.floor(b.y / 32);
        if (cx >= 0 && cx < W && cy >= 0 && cy < H) g[cy * W + cx] = 1;
      }
      return { g, W, H };
    };
    const isSolidCell = (g: Uint8Array, W: number, H: number, cx: number, cy: number) =>
      cx >= 0 && cx < W && cy >= 0 && cy < H && g[cy * W + cx] === 1;
    const hasLOS = (p: { x: number; y: number }, e: { x: number; y: number }, g: Uint8Array, W: number, H: number) => {
      if (Math.abs(e.y - p.y) > 26) return false;
      const py = Math.floor(p.y / 32);
      const x1 = Math.min(Math.floor(p.x / 32), Math.floor(e.x / 32));
      const x2 = Math.max(Math.floor(p.x / 32), Math.floor(e.x / 32));
      for (let cx = x1 + 1; cx < x2; cx++) if (py >= 0 && py < H && g[py * W + cx] === 1) return false;
      return true;
    };

    let held = 0;
    const hold = (vk: number) => {
      if (held === vk) return;
      if (held) t.game.keyUp(held);
      held = vk;
      if (vk) t.game.keyDown(vk);
    };

    const shootLOS = (dir = 0, maxShots = 14) => {
      hold(0);
      const { g, W, H } = getBlocks();
      for (let k = 0; k < maxShots; k++) {
        const p = one("player");
        if (!p) return;
        if (p.gravity !== 0) { t.steps(1); continue; }
        if (Number(one("gameplay")?.vars.ammo ?? 0) <= 0) return;
        const e = active("enemy").find(
          (en) => (dir > 0 ? en.x >= p.x : dir < 0 ? en.x <= p.x : true) && Math.abs(en.x - p.x) < 760 && hasLOS(p, en, g, W, H),
        );
        if (!e) return;
        const wantScale = e.x >= p.x ? 1 : -1;
        if (Number(p.vars.scale) !== wantScale) {
          hold(wantScale > 0 ? VK_RIGHT : VK_LEFT);
          t.steps(1);
          hold(0);
        }
        t.tap(VK_Z);
        t.steps(3);
      }
    };

    const shootDir = (faceDir: 1 | -1, shots = 2, wait = 14) => {
      hold(0);
      const p = one("player");
      if (!p) return;
      if (Number(p.vars.scale) !== faceDir) {
        hold(faceDir === 1 ? VK_RIGHT : VK_LEFT);
        t.steps(1);
        hold(0);
        for (let s = 0; s < 10; s++) {
          const p2 = one("player");
          if (!p2 || Math.abs(Number(p2.vars.my_hspeed ?? 0)) < 0.25) break;
          t.game.step();
        }
      }
      for (let i = 0; i < shots; i++) {
        t.tap(VK_Z);
        t.steps(wait);
      }
    };

    const clearRow = (faceDir: 1 | -1, yCenter: number, xMin: number, xMax: number, maxShots = 6, wait = 10) => {
      for (let k = 0; k < maxShots; k++) {
        if (!active("enemy").some((e) => Math.abs(e.y - yCenter) < 26 && e.x >= xMin && e.x <= xMax)) break;
        shootDir(faceDir, 1, wait);
      }
    };

    const throwGre = (dir: 1 | -1, mode: -1 | 0 | 1 = 0, wait = 55) => {
      hold(dir > 0 ? VK_RIGHT : VK_LEFT);
      t.steps(2);
      hold(0);
      if (mode < 0) t.game.keyDown(VK_DOWN);
      if (mode > 0) t.game.keyDown(VK_UP);
      t.tap(VK_X);
      if (mode < 0) t.game.keyUp(VK_DOWN);
      if (mode > 0) t.game.keyUp(VK_UP);
      t.steps(wait);
    };

    const moveToA = (tx: number, max = 500, autoShoot = true, autoHop = true) => {
      const { g, W, H } = getBlocks();
      let shootCd = 0;
      for (let i = 0; i < max; i++) {
        const p = one("player");
        if (!p) { hold(0); return false; }
        if (active("screen_clear").length > 0) { hold(0); return true; }
        if (shootCd > 0) shootCd--;
        if (autoShoot && shootCd === 0 && p.gravity === 0 && Number(one("gameplay")?.vars.ammo ?? 0) > 0) {
          const dir = tx >= p.x ? 1 : -1;
          const e = active("enemy").find(
            (en) => Math.abs(en.x - p.x) <= 440 && (en.x - p.x) * dir >= -40 && hasLOS(p, en, g, W, H),
          );
          if (e) {
            const wantScale = e.x >= p.x ? 1 : -1;
            if (Number(p.vars.scale) !== wantScale) {
              hold(wantScale > 0 ? VK_RIGHT : VK_LEFT);
              t.steps(1);
              hold(0);
            } else {
              hold(0);
              t.tap(VK_Z);
              shootCd = 5;
            }
            continue;
          }
        }
        const dx = tx - p.x;
        const vx = Number(p.vars.my_hspeed ?? 0);
        if (Math.abs(dx) <= 4 && Math.abs(vx) <= 0.3 && p.gravity === 0) { hold(0); return true; }
        const brakeDist = (vx * vx) / 0.45;
        const wantDir =
          dx > 0 ? (vx > 0 && brakeDist >= dx ? -1 : 1)
          : dx < 0 ? (vx < 0 && brakeDist >= -dx ? 1 : -1)
          : (vx > 0.2 ? -1 : vx < -0.2 ? 1 : 0);
        hold(wantDir > 0 ? VK_RIGHT : wantDir < 0 ? VK_LEFT : 0);
        if (autoHop && p.gravity === 0 && wantDir !== 0 && Math.sign(dx) === wantDir) {
          const cx = Math.floor((p.x + wantDir * 18) / 32);
          const cy = Math.floor(p.y / 32);
          if (isSolidCell(g, W, H, cx, cy) && !isSolidCell(g, W, H, cx, cy - 2)) {
            t.tap(VK_UP);
            continue;
          }
        }
        t.steps(1);
      }
      hold(0);
      return false;
    };

    const jumpGapA = (launchX: number, targetX: number, backupPx = 40, brake = true) => {
      const dir = targetX >= launchX ? 1 : -1;
      if (backupPx > 0) moveToA(launchX - dir * backupPx, 300, true, true);
      else if (backupPx === 0) moveToA(launchX, 300, true, true);
      hold(dir > 0 ? VK_RIGHT : VK_LEFT);
      for (let i = 0; i < 120; i++) {
        const p = one("player");
        if (!p) { hold(0); return false; }
        if ((dir > 0 && p.x >= launchX) || (dir < 0 && p.x <= launchX)) break;
        t.steps(1);
      }
      t.tap(VK_UP);
      for (let i = 0; i < 120; i++) {
        const p = one("player");
        if (!p) { hold(0); return false; }
        if (active("screen_clear").length > 0) { hold(0); return true; }
        const dx = targetX - p.x;
        const vx = Number(p.vars.my_hspeed ?? 0);
        if (brake) {
          const brakeDist = (vx * vx) / 0.48;
          const wantDir =
            dx > 4 ? (vx > 0 && brakeDist >= dx ? -1 : 1)
            : dx < -4 ? (vx < 0 && brakeDist >= -dx ? 1 : -1)
            : (vx > 0.3 ? -1 : vx < -0.3 ? 1 : 0);
          hold(wantDir > 0 ? VK_RIGHT : wantDir < 0 ? VK_LEFT : 0);
        } else {
          hold(dx > 4 ? VK_RIGHT : dx < -4 ? VK_LEFT : 0);
        }
        t.steps(1);
        const p2 = one("player");
        if (p2 && i > 6 && p2.gravity === 0) { hold(0); return true; }
      }
      hold(0);
      return false;
    };

    const wallClimbA = (initDir: 1 | -1, targetY: number, exitX: number, maxSteps = 700) => {
      const { g, W, H } = getBlocks();
      let dir: number = initDir;
      let lastKick = -10;
      for (let i = 0; i < maxSteps; i++) {
        const p = one("player");
        if (!p) { hold(0); return false; }
        if (active("screen_clear").length > 0) { hold(0); return true; }
        if (p.y <= targetY) {
          for (let j = 0; j < 100; j++) {
            const p2 = one("player");
            if (!p2) { hold(0); return false; }
            if (active("screen_clear").length > 0) { hold(0); return true; }
            const dx = exitX - p2.x;
            const vx = Number(p2.vars.my_hspeed ?? 0);
            const want =
              dx > 4 ? (vx > 0 && (vx * vx) / 0.45 >= dx ? -1 : 1)
              : dx < -4 ? (vx < 0 && (vx * vx) / 0.45 >= -dx ? 1 : -1)
              : 0;
            hold(want > 0 ? VK_RIGHT : want < 0 ? VK_LEFT : 0);
            t.steps(1);
            const p3 = one("player");
            if (p3 && p3.gravity === 0 && Math.abs(p3.x - exitX) <= 44) { hold(0); return true; }
          }
          hold(0);
          return true;
        }
        if (p.gravity === 0) {
          hold(dir > 0 ? VK_RIGHT : VK_LEFT);
          t.tap(VK_UP);
          lastKick = i;
          continue;
        }
        const yTop = Math.floor((p.y - 16) / 32);
        const yBot = Math.floor((p.y + 15) / 32);
        const rxCol = Math.floor((p.x + 4.5) / 32);
        const lxCol = Math.floor((p.x - 7.5) / 32);
        let touchR = false;
        let touchL = false;
        for (let cy = yTop; cy <= yBot; cy++) {
          if (isSolidCell(g, W, H, rxCol, cy)) touchR = true;
          if (isSolidCell(g, W, H, lxCol, cy)) touchL = true;
        }
        if ((touchR || touchL) && i - lastKick >= 4 && p.vspeed > -4.5) {
          const kickDir = touchR ? -1 : 1;
          t.tap(VK_UP);
          lastKick = i;
          let hasOpp = false;
          const px = Math.floor(p.x / 32);
          const py = Math.floor(p.y / 32);
          for (let d = 1; d <= 5; d++) {
            if (
              isSolidCell(g, W, H, px + kickDir * d, py) ||
              isSolidCell(g, W, H, px + kickDir * d, py - 1) ||
              isSolidCell(g, W, H, px + kickDir * d, py - 2)
            ) {
              hasOpp = true;
              break;
            }
          }
          dir = hasOpp ? kickDir : -kickDir;
          hold(dir > 0 ? VK_RIGHT : VK_LEFT);
          continue;
        }
        hold(dir > 0 ? VK_RIGHT : VK_LEFT);
        t.steps(1);
      }
      hold(0);
      return false;
    };

    const fallToB = (targetX: number, targetY: number, maxSteps = 300) => {
      hold(0);
      for (let s = 0; s < maxSteps; s++) {
        const p = one("player");
        if (!p || active("screen_clear").length > 0) break;
        const dx = targetX - p.x;
        const vx = Number(p.vars.my_hspeed ?? 0);
        const bd = (vx * vx) / 0.45;
        const want =
          Math.abs(dx) <= 4 ? 0
          : dx > 0 ? (vx > 0 && dx <= bd + 1 ? -1 : 1)
          : (vx < 0 && -dx <= bd + 1 ? 1 : -1);
        hold(want > 0 ? VK_RIGHT : want < 0 ? VK_LEFT : 0);
        t.game.step();
        if (p.y >= targetY && p.gravity === 0) break;
      }
      hold(0);
      t.steps(6);
    };

    const moveToB = (tx: number, maxSteps = 400, tol = 4) => {
      hold(0);
      for (let s = 0; s < maxSteps; s++) {
        const p = one("player");
        if (!p || Number(p.vars.active ?? 0) === 0 || active("screen_clear").length > 0) break;
        const dx = tx - p.x;
        const vx = Number(p.vars.my_hspeed ?? 0);
        if (Math.abs(dx) <= tol && Math.abs(vx) < 0.6) break;
        const bd = (vx * vx) / 0.45;
        const want = dx > 0 ? (vx > 0 && dx <= bd + 1 ? -1 : 1) : (vx < 0 && -dx <= bd + 1 ? 1 : -1);
        hold(want > 0 ? VK_RIGHT : VK_LEFT);
        t.game.step();
      }
      hold(0);
      for (let s = 0; s < 30; s++) {
        const p = one("player");
        if (!p || Math.abs(Number(p.vars.my_hspeed ?? 0)) < 0.25) break;
        t.game.step();
      }
    };

    const jumpGapB = (edgeX: number, landX: number, dir: 1 | -1, backupPx = 48, maxSteps = 120) => {
      if (backupPx >= 0) moveToB(edgeX - dir * backupPx, 300, 4);
      hold(dir === 1 ? VK_RIGHT : VK_LEFT);
      for (let s = 0; s < 120; s++) {
        const p = one("player");
        if (!p) break;
        if (dir === 1 ? p.x >= edgeX - 3 : p.x <= edgeX + 3) break;
        t.game.step();
      }
      t.tap(VK_UP);
      for (let s = 0; s < maxSteps; s++) {
        const p = one("player");
        if (!p || active("screen_clear").length > 0) break;
        const dx = landX - p.x;
        const vx = Number(p.vars.my_hspeed ?? 0);
        const past = dir === 1 ? p.x >= landX - 12 : p.x <= landX + 12;
        let want: number = dir;
        if (past || p.gravity === 0) {
          const bd = (vx * vx) / 0.45;
          want =
            Math.abs(dx) <= 4 ? 0
            : dx > 0 ? (vx > 0 && dx <= bd + 1 ? -1 : 1)
            : (vx < 0 && -dx <= bd + 1 ? 1 : -1);
        }
        hold(want > 0 ? VK_RIGHT : want < 0 ? VK_LEFT : 0);
        t.game.step();
        if (s > 8 && p.gravity === 0 && (dir === 1 ? p.x >= landX - 28 : p.x <= landX + 28)) break;
      }
      hold(0);
      t.steps(6);
    };

    const wallClimbB = (wallSide: 1 | -1, targetY: number, exitDir: 1 | -1 | 0, exitX: number, maxSteps = 600) => {
      const towardKey = wallSide === 1 ? VK_RIGHT : VK_LEFT;
      let jumpCd = 0;
      for (let s = 0; s < maxSteps; s++) {
        const p = one("player");
        if (!p || Number(p.vars.active ?? 0) === 0 || active("screen_clear").length > 0) break;
        if (p.y <= targetY) {
          hold(0);
          if (exitDir !== 0) {
            hold(exitDir === 1 ? VK_RIGHT : VK_LEFT);
            for (let e = 0; e < 90; e++) {
              const pe = one("player");
              if (!pe || active("screen_clear").length > 0) break;
              if ((exitDir === 1 ? pe.x >= exitX : pe.x <= exitX) && pe.gravity === 0) break;
              t.game.step();
            }
            hold(0);
          }
          t.steps(6);
          return;
        }
        if (jumpCd > 0) jumpCd--;
        hold(towardKey);
        const vx = Number(p.vars.my_hspeed ?? 0);
        if (p.gravity === 0 && jumpCd === 0) {
          t.tap(VK_UP);
          jumpCd = 6;
        } else if (jumpCd === 0 && Math.abs(vx) < 0.6 && p.vspeed > -1.5) {
          t.tap(VK_UP);
          jumpCd = 6;
        } else {
          t.game.step();
        }
      }
      hold(0);
    };

    const chimneyClimbB = (
      targetY: number,
      exitDir: 1 | -1 | 0,
      exitX: number,
      startDir: 1 | -1 = 1,
      maxSteps = 1000,
      extraDone?: () => boolean,
    ) => {
      let curDir: 1 | -1 = startDir;
      let jumpCd = 0;
      for (let s = 0; s < maxSteps; s++) {
        const p = one("player");
        if (!p || Number(p.vars.active ?? 0) === 0 || active("screen_clear").length > 0) break;
        if (p.y <= targetY && (!extraDone || extraDone())) {
          hold(0);
          if (exitDir !== 0) {
            hold(exitDir === 1 ? VK_RIGHT : VK_LEFT);
            for (let e = 0; e < 90; e++) {
              const pe = one("player");
              if (!pe || active("screen_clear").length > 0) break;
              if ((exitDir === 1 ? pe.x >= exitX : pe.x <= exitX) && pe.gravity === 0) break;
              t.game.step();
            }
            hold(0);
          }
          moveToB(exitX, 60, 4);
          return;
        }
        if (jumpCd > 0) jumpCd--;
        hold(curDir === 1 ? VK_RIGHT : VK_LEFT);
        const vx = Number(p.vars.my_hspeed ?? 0);
        if (p.gravity === 0 && jumpCd === 0) {
          t.tap(VK_UP);
          jumpCd = 5;
        } else if (jumpCd === 0 && Math.abs(vx) < 0.5) {
          t.tap(VK_UP);
          curDir = curDir === 1 ? -1 : 1;
          jumpCd = 4;
        } else {
          t.game.step();
        }
      }
      hold(0);
    };

    const roomsCleared: string[] = [];

    // ===== LEVEL 1 (Dijkstra grid runner) =====
    {
      const buildGrid = () => {
        const { g, W, H } = getBlocks();
        const pit = new Uint8Array(W * H);
        for (let cx = 0; cx < W; cx++) {
          let hasFloor = false;
          for (let cy = H - 1; cy >= 0; cy--) {
            if (g[cy * W + cx] === 1) hasFloor = true;
            else if (!hasFloor) pit[cy * W + cx] = 1;
          }
        }
        return { g, pit, W, H };
      };
      const canClimb = (g: Uint8Array, W: number, H: number, cx: number, cy: number) => {
        if (cx > 0 && g[cy * W + (cx - 1)] === 1) return true;
        if (cx < W - 1 && g[cy * W + (cx + 1)] === 1) return true;
        for (let dy = 1; dy <= 3; dy++) if (cy + dy < H && g[(cy + dy) * W + cx] === 1) return true;
        return false;
      };
      const planPath = (
        g: Uint8Array, pit: Uint8Array, W: number, H: number,
        sx: number, sy: number, tx: number, ty: number,
        enemies: { x: number; y: number }[],
      ) => {
        const enemyRisk = new Uint8Array(W * H);
        for (const e of enemies) {
          const ex = Math.floor(e.x / 32), ey = Math.floor(e.y / 32);
          for (let dy = -3; dy <= 0; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const nx = ex + dx, ny = ey + dy;
              if (nx >= 0 && nx < W && ny >= 0 && ny < H) enemyRisk[ny * W + nx] = 1;
            }
        }
        const scx = Math.max(0, Math.min(W - 1, Math.floor(sx / 32)));
        const scy = Math.max(0, Math.min(H - 1, Math.floor(sy / 32)));
        const gcx = Math.max(0, Math.min(W - 1, Math.floor(tx / 32)));
        const gcy = Math.max(0, Math.min(H - 1, Math.floor(ty / 32)));
        const dist = new Int32Array(W * H).fill(1e9);
        const parent = new Int32Array(W * H).fill(-1);
        const start = scy * W + scx, goal = gcy * W + gcx;
        dist[start] = 0;
        const pq: [number, number][] = [[0, start]];
        while (pq.length) {
          let bi = 0;
          for (let i = 1; i < pq.length; i++) if (pq[i]![0] < pq[bi]![0]) bi = i;
          const [d, cur] = pq[bi]!;
          pq[bi] = pq[pq.length - 1]!;
          pq.pop();
          if (d > dist[cur]!) continue;
          if (cur === goal) break;
          const cx = cur % W, cy = (cur - cx) / W;
          const moves: [number, number, number][] = [
            [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, canClimb(g, W, H, cx, cy) ? 3 : 18],
          ];
          for (const [dx, dy, baseCost] of moves) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
            const ni = ny * W + nx;
            if (g[ni] === 1 || (dy > 0 && pit[ni] === 1)) continue;
            const cost = baseCost + (pit[ni] === 1 ? 5 : 0) + (enemyRisk[ni] === 1 ? 35 : 0);
            if (d + cost < dist[ni]!) { dist[ni] = d + cost; parent[ni] = cur; pq.push([d + cost, ni]); }
          }
        }
        if (dist[goal]! >= 1e9) return [];
        const cells: [number, number][] = [];
        let cur = goal;
        while (cur !== -1 && cur !== start) {
          const cx = cur % W, cy = (cur - cx) / W;
          cells.push([cx * 32 + 16, cy * 32 + 16]);
          cur = parent[cur]!;
        }
        cells.reverse();
        return cells;
      };

      let path: [number, number][] = [];
      let replan = 0, shootCd = 0, jumpCd = 0, wallClimbDir = 0, wallClimbTimer = 0;
      for (let s = 0; s < 2500 && active("screen_clear").length === 0; s++) {
        const p = one("player");
        if (!p || Number(p.vars.active ?? 0) === 0) { hold(0); path = []; t.game.step(); continue; }
        const { g, pit, W, H } = buildGrid();
        const ammo = Number(one("gameplay")?.vars.ammo ?? 0);
        const key = one("key"), door = one("door");
        const tx = key ? key.x + 8 : door ? door.x + 16 : p.x;
        const ty = key ? key.y + 8 : door ? door.y + 24 : p.y;
        if (shootCd > 0) shootCd--;
        if (jumpCd > 0) jumpCd--;
        const enemies = active("enemy");
        const px = Math.floor(p.x / 32), py = Math.floor((p.y + 8) / 32);
        const onFloor = p.gravity === 0;
        const wallRight = px + 1 < W && g[py * W + (px + 1)] === 1 && (px + 1) * 32 - p.x <= 18;
        const wallLeft = px - 1 >= 0 && g[py * W + (px - 1)] === 1 && p.x - px * 32 <= 18;
        const touchRight = px + 1 < W && g[py * W + (px + 1)] === 1 && (px + 1) * 32 - p.x <= 8;
        const touchLeft = px - 1 >= 0 && g[py * W + (px - 1)] === 1 && p.x - px * 32 <= 8;
        let shootTarget: (typeof enemies)[number] | null = null, shootDist = 1e9;
        let closeEnemy: (typeof enemies)[number] | null = null, closeDist = 1e9;
        for (const e of enemies) {
          const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
          if (d < closeDist) { closeDist = d; closeEnemy = e; }
          if (Math.abs(dy) < 24 && Math.abs(dx) < 260 && Math.abs(dx) < shootDist) {
            const x1 = Math.min(px, Math.floor(e.x / 32)), x2 = Math.max(px, Math.floor(e.x / 32));
            let blocked = false;
            for (let cx = x1 + 1; cx < x2; cx++) if (g[py * W + cx] === 1) { blocked = true; break; }
            if (!blocked) { shootDist = Math.abs(dx); shootTarget = e; }
          }
        }
        if (shootTarget && shootCd === 0 && ammo > 0 && onFloor) {
          const wantDir = shootTarget.x > p.x ? VK_RIGHT : VK_LEFT;
          if ((wantDir === VK_RIGHT && Number(p.vars.scale) === 1) || (wantDir === VK_LEFT && Number(p.vars.scale) === -1)) {
            hold(0); t.tap(VK_Z); shootCd = 10; continue;
          } else { hold(wantDir); t.game.step(); continue; }
        }
        if (replan-- <= 0 || path.length === 0) { path = planPath(g, pit, W, H, p.x, p.y, tx, ty, enemies); replan = 16; }
        while (path.length && Math.hypot(path[0]![0] - p.x, path[0]![1] - p.y) < 22) path.shift();
        const wp = path[0] ?? [tx, ty];
        let wantKey = 0, wantJump = false, dodged = false;
        if (!onFloor && p.vspeed > 0 && closeEnemy && closeEnemy.y > p.y && closeEnemy.y - p.y < 110 && Math.abs(closeEnemy.x - p.x) < 36) {
          wantKey = closeEnemy.x >= p.x ? VK_LEFT : VK_RIGHT; dodged = true;
        } else if (closeEnemy && Math.abs(closeEnemy.y - p.y) < 28 && Math.abs(closeEnemy.x - p.x) < 64) {
          if (onFloor) wantJump = true;
          wantKey = wp[0] >= p.x ? VK_RIGHT : VK_LEFT; dodged = true;
        }
        if (!dodged) {
          if (wallClimbTimer > 0) { wallClimbTimer--; wantKey = wallClimbDir > 0 ? VK_RIGHT : VK_LEFT; }
          else if (wp[1] < p.y - 14) {
            if (onFloor) wantJump = true;
            else if ((touchRight || touchLeft) && jumpCd === 0) {
              wantJump = true; jumpCd = 6; wallClimbDir = touchRight ? 1 : -1; wallClimbTimer = 11;
            }
            if (wp[0] > p.x + 6) wantKey = VK_RIGHT; else if (wp[0] < p.x - 6) wantKey = VK_LEFT;
          } else {
            if (wp[0] > p.x + 6) wantKey = VK_RIGHT; else if (wp[0] < p.x - 6) wantKey = VK_LEFT;
            if (onFloor && ((wantKey === VK_RIGHT && wallRight) || (wantKey === VK_LEFT && wallLeft))) wantJump = true;
            if (onFloor && wantKey !== 0) {
              const dir = wantKey === VK_RIGHT ? 1 : -1;
              const aheadX = Math.floor((p.x + dir * 10) / 32);
              if (aheadX >= 0 && aheadX < W && py + 1 < H && g[(py + 1) * W + aheadX] === 0 && (pit[(py + 1) * W + aheadX] === 1 || wp[1] <= p.y + 16)) {
                wantJump = true;
              }
            }
          }
        }
        hold(wantKey);
        if (wantJump) t.tap(VK_UP); else t.game.step();
      }
      hold(0);
      roomsCleared.push("level1");
      dismissScreenClear("level2");
    }

    // ===== LEVEL 2 =====
    {
      shootLOS(1);
      jumpGapA(432, 464, 48, true);
      jumpGapA(472, 528, 16, true);
      jumpGapA(536, 592, 16, true);
      jumpGapA(600, 740, 16, false);
      shootLOS(-1);
      moveToA(936); t.steps(35);
      jumpGapA(644, 624, 24, true);
      for (let g = 0; g < 3; g++) {
        if (!active("enemy").some((e) => e.y > 200 && e.y < 300 && e.x > 420 && e.x < 610)) break;
        throwGre(-1, -1, 55);
      }
      jumpGapA(616, 520, 16, true);
      shootLOS(-1);
      jumpGapA(456, 432, 24, true);
      moveToA(48); t.steps(35); // grabs pgren (1,8) = +1 grenade
      jumpGapA(216, 336, 60, true);
      for (let g = 0; g < 2; g++) {
        if (!active("enemy").some((e) => e.y > 380 && e.x > 330 && e.x < 430)) break;
        throwGre(1, -1, 50);
      }
      jumpGapA(340, 432, 16, true);
      jumpGapA(436, 580, 16, true);
      jumpGapA(630, 720, 48, false);
      jumpGapA(718, 872, -1, false);
      moveToA(884);
      jumpGapA(838, 720, 48, true);
      jumpGapA(724, 592, -1, true);
      jumpGapA(554, 432, 56, true);
      jumpGapA(424, 336, 16, true);
      jumpGapA(336, 190, -1, true);
      moveToA(72);
      roomsCleared.push("level2");
      dismissScreenClear("level3");
    }

    // ===== LEVEL 3 =====
    {
      moveToA(374);
      hold(VK_RIGHT); t.steps(8); hold(0); t.steps(25);
      jumpGapA(408, 472, 16, false);
      moveToA(452);
      hold(VK_LEFT); t.tap(VK_UP); t.steps(15);
      wallClimbA(-1, 160, 320, 700);
      moveToA(256);
      fallToB(168, 350, 150);
      wallClimbA(-1, 160, 304, 700);
      moveToA(304);
      roomsCleared.push("level3");
      dismissScreenClear("level4");
    }

    // ===== LEVEL 4 =====
    {
      moveToA(160); t.steps(35);
      shootLOS(-1); shootLOS(1);
      jumpGapA(316, 368, 48, true);
      moveToA(340);
      for (let g = 0; g < 3; g++) {
        if (!active("enemy").some((e) => e.y < 200 && e.x > 350 && e.x < 520)) break;
        throwGre(1, 1, 55);
      }
      jumpGapA(374, 432, 16, true);
      shootLOS(1);
      moveToA(640); t.steps(25);
      for (let g = 0; g < 3; g++) {
        if (!active("enemy").some((e) => e.y > 380 && e.y < 460 && e.x > 550)) break;
        throwGre(1, -1, 55);
      }
      moveToA(690); t.steps(35);
      shootLOS(-1);
      jumpGapA(584, 520, 32, false);
      fallToB(560, 580, 120);
      for (let g = 0; g < 3; g++) {
        if (!active("enemy").some((e) => e.y > 700 && e.y < 820 && e.x > 400 && e.x < 560)) break;
        throwGre(-1, -1, 55);
      }
      moveToA(540);
      fallToB(528, 730, 120);
      // Hop right across col 17-19 to row 24 col 20-23 (gggg = +4 grenades), then hop back!
      jumpGapB(536, 656, 1, 16);
      moveToB(752);
      jumpGapB(648, 524, -1, 48);
      jumpGapA(524, 432, 16, true);
      jumpGapA(424, 304, 16, true);
      fallToB(208, 920, 140);
      for (let g = 0; g < 2; g++) {
        if (!active("enemy").some((e) => e.y > 900 && e.x < 200)) break;
        throwGre(-1, -1, 55);
      }
      moveToA(48);
      roomsCleared.push("level4");
      dismissScreenClear("level5");
    }

    // ===== LEVEL 5 (uses row 14-12 bridge, 0 grenades spent!) =====
    {
      jumpGapB(336, 372, 1, 32);
      jumpGapB(372, 432, 1, -1);
      clearRow(1, 656, 440, 620, 4, 10);
      t.steps(15);
      clearRow(1, 656, 440, 620, 4, 10);
      jumpGapB(468, 576, 1, 24);
      jumpGapB(596, 624, 1, 20);
      jumpGapB(616, 652, 1, -1);
      clearRow(-1, 496, 320, 640, 4, 10);
      jumpGapB(640, 512, -1, 8);
      jumpGapB(484, 384, -1, 20);
      jumpGapB(356, 256, -1, 20);
      jumpGapB(228, 144, -1, 20);
      jumpGapB(132, 48, -1, 8);
      jumpGapB(56, 140, 1, 8);
      jumpGapB(132, 48, -1, 4);
      jumpGapB(56, 140, 1, 8);
      jumpGapB(156, 204, 1, 8);
      jumpGapB(196, 48, -1, 8); // grabs K
      moveToB(192);
      fallToB(256, 480, 250);
      jumpGapB(276, 384, 1, 24);
      jumpGapB(404, 512, 1, 24);
      jumpGapB(532, 652, 1, 24);
      jumpGapB(636, 660, 1, -1);
      jumpGapB(660, 688, 1, 8);
      jumpGapB(696, 780, 1, 8);
      jumpGapB(790, 908, 1, 8);
      jumpGapB(916, 1040, 1, 8);
      // Climb staircase row 13 -> row 11 col 28 -> row 10 col 26-27 -> row 8 col 29 -> row 7 skybridge (gggg = +4 grenades) -> drop to D!
      jumpGapB(1000, 912, -1, 48);
      jumpGapB(904, 864, -1, -1);
      jumpGapB(884, 944, 1, 32);
      jumpGapB(948, 992, 1, 12);
      jumpGapB(1018, 1144, 1, 48);
      jumpGapB(1178, 1304, 1, 48);
      jumpGapB(1338, 1464, 1, 48);
      jumpGapB(1498, 1624, 1, 48);
      jumpGapB(1658, 1816, 1, 48);
      moveToB(1904); // grabs all 4 pgren on row 6 col 56-59 (+4 grenades)
      moveToB(1772);
      fallToB(1808, 350, 120);
      moveToB(1904);
      t.tap(VK_UP);
      t.steps(20);
      roomsCleared.push("level5");
      dismissScreenClear("level6");
    }

    // ===== LEVEL 6 =====
    {
      moveToB(212);
      // Wait for row 15 drop zone (x=240) to be clear of enemies, drop, and shoot them (0 grenades!)
      for (let w = 0; w < 300; w++) {
        if (!active("enemy").some((e) => Math.abs(e.y - 496) < 25 && e.x < 320)) break;
        t.game.step();
      }
      moveToB(240);
      fallToB(240, 480);
      clearRow(1, 496, 240, 460, 4, 8);
      moveToB(432);
      for (let i = 0; i < 300; i++) {
        const po = one("pony");
        if (!po || (po.x > 560 && po.hspeed > 0)) break;
        t.game.step();
      }
      moveToB(476);
      fallToB(476, 680);
      let cd = 0;
      for (let i = 0; i < 200 && active("pony").length > 0; i++) {
        const p = one("player"), po = one("pony");
        if (!p || !po) break;
        if (cd > 0) cd--;
        const dir = po.x >= p.x ? 1 : -1;
        if (Math.abs(po.x - p.x) < 110 && p.gravity === 0) t.tap(VK_UP);
        else if (cd === 0 && p.gravity === 0) {
          if (Number(p.vars.scale) !== dir) {
            hold(dir === 1 ? VK_RIGHT : VK_LEFT); t.game.step(); hold(0);
          } else { t.tap(VK_Z); cd = 10; }
        } else t.game.step();
      }
      jumpGapB(954, 1088, 1, 56);
      jumpGapB(1114, 1248, 1, 40);
      jumpGapB(1274, 1408, 1, 40);
      jumpGapB(1434, 1600, 1, 40);
      moveToB(1680);
      throwGre(1, -1, 55);
      if (active("enemy").filter((e) => Math.abs(e.y - 784) < 25 && e.x > 1680 && e.x < 1780).length > 0) {
        throwGre(1, -1, 55);
      }
      moveToB(1720);
      fallToB(1720, 760);
      clearRow(1, 784, 1690, 1900, 4, 10);
      moveToB(1576);
      fallToB(1576, 800);
      if (Number(t.game.globals.done) === 0) jumpGapB(1600, 1580, -1, -1);
      wallClimbB(1, 750, 1, 1732, 300);
      moveToB(1724);
      chimneyClimbB(656, 1, 1808, -1, 300);
      if ((one("player")?.x ?? 0) < 1940) jumpGapB(1882, 2016, 1, 48);
      moveToB(2096);
      throwGre(1, 1, 60);
      jumpGapB(2106, 2224, 1, 48);
      jumpGapB(2224, 2340, 1, -1);
      // Hop right across col 74-76 to grab row 21 col 77-79 (aag = +6 ammo, +1 grenade), then drop into col 74-76 chute
      jumpGapB(2356, 2480, 1, 16);
      moveToB(2540);
      moveToB(2452);
      // Wall-glide down col 74-76 past row 34-36 opening, then land on row 55 col 73 ledge
      hold(VK_RIGHT);
      for (let i = 0; i < 400; i++) {
        const p = one("player");
        if (!p || p.y >= 1250) break;
        t.game.step();
      }
      hold(VK_LEFT);
      for (let i = 0; i < 400; i++) {
        const p = one("player");
        if (!p || (p.y >= 1760 && p.gravity === 0)) break;
        t.game.step();
      }
      hold(0);
      t.steps(6);
      for (let g = 0; g < 3; g++) {
        if (!active("enemy").some((e) => e.y > 1800 && Math.abs(e.x - 2392) < 96)) break;
        if (Number(one("gameplay")?.vars.grenades ?? 0) <= 4 && g >= 2) break;
        moveToB(2352);
        throwGre(1, g % 2 === 0 ? -1 : 0, 65);
        for (let w = 0; w < 220; w++) {
          if (!active("enemy").some((e) => e.y > 1800 && Math.abs(e.x - 2392) < 96)) break;
          t.game.step();
        }
      }
      moveToB(2392);
      fallToB(2392, 1900, 150);
      for (let pass = 0; pass < 14; pass++) {
        const p = one("player");
        if (!p) break;
        const es = active("enemy").filter((e) => e.y > 1800).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
        if (es.length === 0) break;
        shootDir(es[0]!.x >= p.x ? 1 : -1, 1, 4);
      }
      jumpGapB(2260, 2128, -1, 32);
      moveToB(2128, 150);
      roomsCleared.push("level6");
      dismissScreenClear("level7");
    }

    // ===== LEVEL 7 =====
    {
      t.steps(45);
      moveToB(838);
      chimneyClimbB(1750, 0, 944, -1, 100, () => {
        const p = one("player");
        return !!p && p.x >= 930 && p.x <= 958 && p.gravity === 0;
      });
      throwGre(1, -1, 60);
      if (active("enemy").some((e) => Math.abs(e.y - 1776) < 25 && e.x > 960 && e.x < 1090)) throwGre(1, -1, 60);
      moveToB(1060);
      clearRow(1, 1776, 960, 1280, 4, 10);
      jumpGapB(1096, 1152, 1, 32);
      jumpGapB(1168, 1196, 1, 16);
      jumpGapB(1188, 1100, -1, 8);
      jumpGapB(1108, 1228, 1, 16);
      for (let w = 0; w < 250; w++) {
        if (!active("enemy").some((e) => Math.abs(e.y - 1584) < 30 && e.x > 1000)) break;
        t.game.step();
      }
      jumpGapB(1220, 1072, -1, 8);
      clearRow(-1, 1584, 700, 1080, 4, 10);
      jumpGapB(804, 640, -1, 48);
      moveToB(356);
      fallToB(356, 1900, 150);
      chimneyClimbB(1780, 0, 304, -1, 200, () => {
        const p = one("player");
        return !!p && p.x >= 290 && p.x <= 318 && p.y <= 1780 && p.gravity === 0;
      });
      throwGre(-1, -1, 60);
      if (active("enemy").some((e) => Math.abs(e.y - 1808) < 25 && e.x > 160 && e.x < 290)) throwGre(-1, -1, 60);
      moveToB(224);
      fallToB(224, 1790, 100);
      jumpGapB(192, 144, -1, 16);
      jumpGapB(156, 256, 1, 12);
      jumpGapB(232, 144, -1, 24);
      jumpGapB(136, 112, -1, 4);
      clearRow(1, 1552, 110, 720, 4, 10);
      moveToB(144);
      fallToB(144, 1600, 80);
      jumpGapB(156, 256, 1, 12);
      clearRow(1, 1584, 240, 720, 4, 10);
      jumpGapB(548, 592, 1, 32);
      jumpGapB(592, 624, 1, -1);
      jumpGapB(624, 656, 1, -1);
      jumpGapB(648, 544, -1, 12);
      jumpGapB(520, 416, -1, 24);
      jumpGapB(440, 560, 1, 24);
      jumpGapB(712, 752, 1, 32);
      jumpGapB(752, 784, 1, -1);
      jumpGapB(784, 812, 1, -1);
      moveToB(816);
      throwGre(1, -1, 60);
      if (active("enemy").some((e) => Math.abs(e.y - 1264) < 25 && e.x > 830 && e.x < 960)) {
        if (Number(one("gameplay")?.vars.grenades ?? 0) > 0) throwGre(1, -1, 60);
      }
      for (let w = 0; w < 250; w++) {
        if (!active("enemy").some((e) => Math.abs(e.y - 1264) < 25 && e.x < 888)) break;
        t.game.step();
      }
      moveToB(840);
      fallToB(840, 1240, 100);
      clearRow(1, 1264, 830, 1000, 3, 6);
      moveToB(912); // grabs pammo (28,39) = +3 ammo
      moveToB(836);
      hold(VK_LEFT); t.tap(VK_UP); t.steps(12); t.tap(VK_UP); hold(VK_RIGHT);
      for (let i = 0; i < 35; i++) {
        t.game.step();
        const p = one("player");
        if (!p || (p.gravity === 0 && p.x >= 928)) break;
      }
      hold(0);
      moveToB(944);
      moveToB(934);
      hold(VK_RIGHT);
      for (let i = 0; i < 20; i++) { t.game.step(); if ((one("player")?.x ?? 0) >= 957) break; }
      t.tap(VK_UP);
      for (let i = 0; i < 40; i++) {
        t.game.step();
        const p = one("player");
        if (!p || (p.gravity === 0 && p.x >= 1052)) break;
      }
      hold(0);
      moveToB(1072);
      jumpGapB(1064, 944, -1, 8);
      jumpGapB(936, 844, -1, -1);

      const ledgeKickUp = (wallX: number, landX: number, landY: number) => {
        moveToB(wallX + 8, 200, 1);
        t.tap(VK_UP);
        t.steps(11);
        hold(VK_LEFT);
        for (let i = 0; i < 12; i++) {
          t.game.step();
          if ((one("player")?.x ?? 999) <= wallX + 6) break;
        }
        t.tap(VK_UP);
        hold(0);
        fallToB(landX, landY - 10, 60);
        moveToB(landX);
      };
      ledgeKickUp(800, 896, 880);
      ledgeKickUp(864, 960, 784);
      jumpGapB(984, 1088, 1, 24);
      moveToB(1118, 200, 1);
      hold(VK_RIGHT);
      for (let i = 0; i < 15; i++) { t.game.step(); if ((one("player")?.gravity ?? 0) > 0) break; }
      hold(VK_LEFT);
      for (let i = 0; i < 35; i++) {
        t.game.step();
        if ((one("player")?.y ?? 0) >= 808 && (one("player")?.x ?? 999) <= 1126) break;
      }
      hold(0);
      chimneyClimbB(650, 0, 1180, -1, 500);
      fallToB(1180, 680, 120); // grabs K
      chimneyClimbB(290, -1, 1008, 1, 800);
      for (let k = 0; k < 10; k++) {
        const p = one("player");
        if (!p) break;
        const es = active("enemy").filter((e) => Math.abs(e.y - 592) < 25 && e.x > 736 && e.x < 1090);
        if (es.length === 0) break;
        shootDir(es[0]!.x < p.x ? -1 : 1, 1, 12);
      }
      jumpGapB(784, 752, -1, 32);
      for (let w = 0; w < 200; w++) {
        const e = active("enemy").find((en) => Math.abs(en.y - 592) < 30 && en.x > 630 && en.x < 740);
        if (!e || (e.x >= 668 && e.x <= 725)) break;
        t.game.step();
      }
      throwGre(-1, -1, 60);
      moveToB(688);
      chimneyClimbB(340, 1, 864, -1, 500);
      for (let w = 0; w < 350; w++) {
        const near = active("enemy").some((e) => Math.abs(e.y - 208) < 30 && e.x < 1050);
        if (!near) break;
        t.game.step();
      }
      chimneyClimbB(175, 1, 916, -1, 400);
      clearRow(1, 208, 900, 1200, 4, 10);
      jumpGapB(1156, 1200, 1, 32);
      jumpGapB(1200, 1228, 1, -1);
      chimneyClimbB(50, -1, 1120, -1, 300);
      moveToB(80, 500);
      hold(VK_LEFT);
      for (let i = 0; i < 300; i++) {
        const p = one("player");
        if (!p || (p.y >= 700 && p.gravity === 0)) break;
        t.game.step();
      }
      hold(0);
      for (let k = 0; k < 6; k++) {
        if (active("enemy").filter((e) => Math.abs(e.y - 720) < 25 && e.x < 240).length === 0) break;
        shootDir(1, 1, 10);
      }
      jumpGapB(208, 240, 1, 32);
      jumpGapB(248, 368, 1, 12);
      moveToB(368, 100);
      roomsCleared.push("level7");
      dismissScreenClear("level8");
    }

    // ===== LEVEL 8 (BOSS) =====
    {
      const sprDeadBoss = pack.sprites.findIndex((s) => s?.name === "sprDeadBoss");
      hold(VK_RIGHT);
      for (let i = 0; i < 120 && (one("player")?.x ?? 0) < 300; i++) t.steps(1);
      hold(0);
      t.steps(45);
      jumpGapA(230, 52, 48);
      hold(VK_LEFT);
      for (let k = 0; k < 250; k++) {
        const b = one("boss");
        if (!b || b.sprite_index === sprDeadBoss) break;
        const p = one("player");
        if (!p) break;
        if (p.gravity === 0) { t.tap(VK_UP); continue; }
        if (p.vspeed > 0 && p.y > b.y - 38 && p.y < b.y - 25 && Number(p.vars.scale) === 1) {
          t.tap(VK_Z);
          continue;
        }
        t.steps(1);
      }
      hold(0);
      expect(one("boss")?.sprite_index).toBe(sprDeadBoss);
      for (let w = 0; w < 220 && active("enemygrenade").length > 0; w++) {
        const p = one("player");
        if (!p) break;
        const nearG = active("enemygrenade").find((g) => Math.hypot(g.x - p.x, g.y - p.y) < 110);
        if (nearG && p.gravity === 0) t.tap(VK_UP);
        else t.steps(1);
      }
      const k8 = one("key");
      expect(k8).toBeDefined();
      moveToA(k8!.x + 8);
      t.tap(VK_UP);
      t.steps(35);
      expect(Number(t.game.globals.done)).toBe(1);
      moveToA(80);
      wallClimbA(-1, 350, 288, 700);
      moveToA(304);
      roomsCleared.push("level8");
      dismissScreenClear("end");
    }

    // ===== END SCREEN -> RESTART =====
    expect(t.room()).toBe("end");
    expect(active("highscorething").length).toBe(1);
    expect(roomsCleared).toEqual([
      "level1", "level2", "level3", "level4", "level5", "level6", "level7", "level8",
    ]);
    expect(Number(t.game.globals.my_score)).toBeGreaterThan(0);
    expect(String(one("highscorething")?.vars.my_string ?? "")).toContain("MISSION COMPLETE!");

    // Pressing Enter on the mission complete screen calls game_restart() (and with the saved
    // player name, entername advances directly to menuscreen).
    t.tap(VK_ENTER);
    t.steps(5);
    expect(t.room()).toBe("menuscreen");
    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "menuscreen") {
        toMenu(t);
      } else if (roomName === "intro") {
        toMenu(t);
        t.tap(VK_ENTER);
      } else if (roomName === "level1") {
        toLevel1(t);
      } else if (roomName !== "entername") {
        // level2..level8 and end expect the persistent gameplay + camera created in level1 and global.name/highscore from entername.
        toLevel1(t);
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 10) t.game.keyUp(VK_UP);
        if (s % 45 === 0) t.tap(VK_Z);
        if (s % 90 === 0) t.tap(VK_X);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    toLevel1(t);
    for (let s = 0; s < 20000; s++) {
      if (s % 100 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (s % 100 === 50) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (s % 35 === 0) t.game.keyDown(VK_UP);
      if (s % 35 === 15) t.game.keyUp(VK_UP);
      if (s % 40 === 0) t.tap(VK_Z);
      if (s % 110 === 0) t.tap(VK_X);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
