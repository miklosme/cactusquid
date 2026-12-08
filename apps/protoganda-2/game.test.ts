import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, SilentMusic, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_Z = 90;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new NullGfx();
  let ended = false;
  const game = new Game(pack, {
    gfx,
    music: new SilentMusic(pack.music),
    seed,
    onEnd: () => (ended = true),
  });
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, room, tap, steps, ended: () => ended };
}

/**
 * Space-time dynamic programming planner for Protoganda 2.
 * Uses exact `player` (`+-6 px/step`), `ebullet` (linear), and `part` (linear + `gravity = 0.1`)
 * kinematics and sprite bounding boxes from the dump. Runs 1D DP along `pl.y` with a 2D DP
 * fallback whenever a horizontal bullet curtain threatens the current row.
 */
function createProto2Planner() {
  const H = 36;
  const XMIN = 32;
  const XMAX = 608;
  const N = Math.floor((XMAX - XMIN) / 6) + 1;
  const cost = new Float64Array((H + 1) * N);
  const val = new Float64Array((H + 1) * N);

  const H2 = 24;
  const YMIN2 = 220;
  const NY2 = 33;
  const AREA2 = N * NY2;
  const cost2 = new Float64Array((H2 + 1) * AREA2);
  const val2 = new Float64Array((H2 + 1) * AREA2);
  const CRUISE_Y = 382;

  const partDims = (pt: Instance): [number, number] => {
    const sp = pack.sprites[pt.sprite_index];
    const rx = sp ? Math.max(sp.originX, sp.width - sp.originX) : 9;
    const ry = sp ? Math.max(sp.originY, sp.height - sp.originY) : 9;
    return [rx * Math.abs(pt.image_xscale) + 11, ry * Math.abs(pt.image_yscale) + 20];
  };

  const evalRow1D = (py: number, curI: number, goalI: number, ebullets: Instance[], parts: Instance[]): [number, number] => {
    cost.fill(0);
    for (const b of ebullets) {
      if (b.y > py + 28 || py - b.y > 320) continue;
      for (let k = 1; k <= H; k++) {
        const hy = b.y + b.vspeed * k;
        if (Math.abs(py - hy) > 25.5) continue;
        const hx = b.x + b.hspeed * k;
        const row = k * N;
        const i0 = Math.max(0, Math.floor((hx - 18 - XMIN) / 6));
        const i1 = Math.min(N - 1, Math.ceil((hx + 18 - XMIN) / 6));
        for (let i = i0; i <= i1; i++) {
          const dx = Math.abs(XMIN + i * 6 - hx);
          if (dx <= 13.5) cost[row + i]! -= 1e7 / k;
          else cost[row + i]! -= ((19 - dx) * 40) / k;
        }
      }
    }
    for (const pt of parts) {
      if (pt.speed === 0 && py - pt.y > 200) continue;
      if (pt.y > py + 150) continue;
      const [hw, hh] = partDims(pt);
      for (let k = 1; k <= H; k++) {
        const hy = pt.y + pt.vspeed * k + 0.5 * pt.gravity * k * (k + 1);
        if (Math.abs(py - hy) > hh) continue;
        const hx = pt.x + pt.hspeed * k;
        const row = k * N;
        const i0 = Math.max(0, Math.floor((hx - hw - 16 - XMIN) / 6));
        const i1 = Math.min(N - 1, Math.ceil((hx + hw + 16 - XMIN) / 6));
        for (let i = i0; i <= i1; i++) {
          const dx = Math.abs(XMIN + i * 6 - hx) - hw;
          if (dx <= 0) cost[row + i]! -= 1e7 / k;
          else cost[row + i]! -= ((16 - dx) * 50) / k;
        }
      }
    }
    const lastRow = H * N;
    for (let i = 0; i < N; i++) {
      const edgePen = i < 10 ? (10 - i) * 300 : i > N - 11 ? (i - (N - 11)) * 300 : 0;
      val[lastRow + i] = cost[lastRow + i]! - Math.abs(i - goalI) * 2 - edgePen;
    }
    for (let k = H - 1; k >= 1; k--) {
      const row = k * N;
      const next = (k + 1) * N;
      for (let i = 0; i < N; i++) {
        let best = val[next + i]!;
        if (i > 0 && val[next + i - 1]! > best) best = val[next + i - 1]!;
        if (i + 1 < N && val[next + i + 1]! > best) best = val[next + i + 1]!;
        const edgePen = i < 8 ? (8 - i) * 150 : i > N - 9 ? (i - (N - 9)) * 150 : 0;
        val[row + i] = cost[row + i]! + best - Math.abs(i - goalI) * 0.25 - edgePen;
      }
    }
    let bestDx = 0;
    let bestScore = -1e18;
    for (const ax of [-1, 0, 1]) {
      const ni = Math.max(0, Math.min(N - 1, curI + ax));
      if (val[N + ni]! > bestScore) {
        bestScore = val[N + ni]!;
        bestDx = ax;
      }
    }
    return [bestDx, bestScore];
  };

  const eval2D = (curI: number, curJ: number, goalI: number, ebullets: Instance[], parts: Instance[]): [number, number] => {
    cost2.fill(0);
    for (const b of ebullets) {
      if (b.y > 445 || b.y < 30) continue;
      for (let k = 1; k <= H2; k++) {
        const hy = b.y + b.vspeed * k;
        const j0 = Math.max(0, Math.floor((hy - 26 - YMIN2) / 6));
        const j1 = Math.min(NY2 - 1, Math.ceil((hy + 26 - YMIN2) / 6));
        if (j0 > j1) continue;
        const hx = b.x + b.hspeed * k;
        const i0 = Math.max(0, Math.floor((hx - 15 - XMIN) / 6));
        const i1 = Math.min(N - 1, Math.ceil((hx + 15 - XMIN) / 6));
        if (i0 > i1) continue;
        const base = k * AREA2;
        for (let j = j0; j <= j1; j++) {
          const row = base + j * N;
          const dy = Math.abs(YMIN2 + j * 6 - hy);
          for (let i = i0; i <= i1; i++) {
            if (Math.abs(XMIN + i * 6 - hx) <= 13.5 && dy <= 25.5) cost2[row + i]! -= 1e7 / k;
            else cost2[row + i]! -= 50 / k;
          }
        }
      }
    }
    for (const pt of parts) {
      if (pt.speed === 0 && pt.y < 80) continue;
      if (pt.y > 540) continue;
      const [hw, hh] = partDims(pt);
      for (let k = 1; k <= H2; k++) {
        const hy = pt.y + pt.vspeed * k + 0.5 * pt.gravity * k * (k + 1);
        const j0 = Math.max(0, Math.floor((hy - hh - YMIN2) / 6));
        const j1 = Math.min(NY2 - 1, Math.ceil((hy + hh - YMIN2) / 6));
        if (j0 > j1) continue;
        const hx = pt.x + pt.hspeed * k;
        const i0 = Math.max(0, Math.floor((hx - hw - 10 - XMIN) / 6));
        const i1 = Math.min(N - 1, Math.ceil((hx + hw + 10 - XMIN) / 6));
        if (i0 > i1) continue;
        const base = k * AREA2;
        for (let j = j0; j <= j1; j++) {
          const row = base + j * N;
          const dy = Math.abs(YMIN2 + j * 6 - hy);
          for (let i = i0; i <= i1; i++) {
            if (Math.abs(XMIN + i * 6 - hx) <= hw && dy <= hh) cost2[row + i]! -= 1e7 / k;
            else cost2[row + i]! -= 100 / k;
          }
        }
      }
    }
    const lastBase = H2 * AREA2;
    const cruiseJ = Math.round((CRUISE_Y - YMIN2) / 6);
    for (let j = 0; j < NY2; j++) {
      const row = lastBase + j * N;
      for (let i = 0; i < N; i++) {
        const edgePen = i < 8 ? (8 - i) * 300 : i > N - 9 ? (i - (N - 9)) * 300 : 0;
        val2[row + i] = cost2[row + i]! - Math.abs(i - goalI) - Math.abs(j - cruiseJ) * 3 - edgePen;
      }
    }
    for (let k = H2 - 1; k >= 1; k--) {
      const curBase = k * AREA2;
      const nxtBase = (k + 1) * AREA2;
      for (let j = 0; j < NY2; j++) {
        const row = curBase + j * N;
        const jMin = j > 0 ? j - 1 : 0;
        const jMax = j + 1 < NY2 ? j + 1 : NY2 - 1;
        for (let i = 0; i < N; i++) {
          const iMin = i > 0 ? i - 1 : 0;
          const iMax = i + 1 < N ? i + 1 : N - 1;
          let best = -1e18;
          for (let nj = jMin; nj <= jMax; nj++) {
            const nrow = nxtBase + nj * N;
            for (let ni = iMin; ni <= iMax; ni++) {
              const v = val2[nrow + ni]!;
              if (v > best) best = v;
            }
          }
          val2[row + i] = cost2[row + i]! + best;
        }
      }
    }
    let bestDx = 0;
    let bestDy = 0;
    let bestScore = -1e18;
    for (let ax = -1; ax <= 1; ax++) {
      const ni = Math.max(0, Math.min(N - 1, curI + ax));
      for (let ay = -1; ay <= 1; ay++) {
        const nj = Math.max(0, Math.min(NY2 - 1, curJ + ay));
        const v = val2[AREA2 + nj * N + ni]!;
        if (v > bestScore) {
          bestScore = v;
          bestDx = ax;
          bestDy = ay;
        }
      }
    }
    return [bestDx, bestDy];
  };

  return (pl: Instance, en: Instance | undefined, parts: Instance[], ebullets: Instance[]): [number, number] => {
    const enOn = Number(en?.vars.on ?? 0) === 1;
    const enX = en ? en.x : 320;
    let target: Instance | undefined;
    let bestDist = 1e9;
    for (const pt of parts) {
      if (pt.speed > 0 || Number(pt.vars.energie) <= 0) continue;
      const d = Math.abs(pt.x - enX) + Math.abs(pt.x - pl.x) * 0.15;
      if (d < bestDist) {
        bestDist = d;
        target = pt;
      }
    }
    let goalX = target ? Math.max(70, Math.min(570, target.x)) : 320;
    if (!enOn && ebullets.length > 12) {
      goalX = enX < 320 ? Math.min(540, enX + 200) : Math.max(100, enX - 200);
    }
    const goalI = Math.max(0, Math.min(N - 1, Math.round((goalX - XMIN) / 6)));
    const curI = Math.max(0, Math.min(N - 1, Math.round((pl.x - XMIN) / 6)));

    let bestDy = 0;
    let [bestDx, bestScore] = evalRow1D(pl.y, curI, goalI, ebullets, parts);
    if (bestScore >= -1000 && Math.abs(pl.y - CRUISE_Y) >= 6) {
      const stepY = pl.y < CRUISE_Y ? 1 : -1;
      const [dxS, scS] = evalRow1D(pl.y + stepY * 6, curI, goalI, ebullets, parts);
      if (scS >= -1000) {
        bestDx = dxS;
        bestDy = stepY;
        bestScore = scS;
      }
    }
    if (bestScore < -2000) {
      const curJ = Math.max(0, Math.min(NY2 - 1, Math.round((pl.y - YMIN2) / 6)));
      [bestDx, bestDy] = eval2D(curI, curJ, goalI, ebullets, parts);
    }
    return [bestDx, bestDy];
  };
}

describe("Protoganda 2", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the Poppenkast splash screen", () => {
    const t = play();
    expect(t.room()).toBe("room2");
    expect(t.names()).toContain("poppenkast");
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter advances to the title, starts play, moves and shoots, and Escape quits", () => {
    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");
    expect(t.names()).toContain("gameplay");
    expect(t.all("player").length).toBe(0);

    t.tap(VK_ENTER);
    expect(t.all("player").length).toBe(1);
    expect(t.all("enemy").length).toBe(1);
    expect(t.game.globals.level).toBe(2);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_Z);
    expect(p.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("bullet");

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "room0") t.tap(VK_ENTER);
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s === 10 && roomName === "room0") t.tap(VK_ENTER);
        if (s % 20 === 0) t.game.keyDown(VK_Z);
        if (s % 20 === 10) t.game.keyUp(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("full content by input: plays from room2 through 22 consecutive bosses (level 24), hits the 100-step fire-rate floor, sees all sprites/colors/debris, dies, resets, and quits", () => {
    const t = play(1);
    expect(t.room()).toBe("room2");
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");
    t.tap(VK_ENTER);
    expect(t.all("player").length).toBe(1);
    expect(t.all("enemy").length).toBe(1);
    expect(t.game.globals.level).toBe(2);

    const plan = createProto2Planner();
    const partSpritesSeen = new Set<string>();
    const bossColorsSeen = new Set<number>();
    let maxLevel = 2;
    let prevLevel = 2;
    let bossesDefeated = 0;
    let minFrequency = 9999;
    let sawFallingDebris = false;
    let sawBurstFlash = false;
    let sawInvulnCycle = false;
    let sawVulnCycle = false;
    let diedNaturally = false;

    for (let s = 0; s < 140_000 && !t.ended(); s++) {
      const pl = t.all("player")[0];
      const en = t.all("enemy")[0];
      const gp = t.all("gameplay")[0];
      const lvl = Number(t.game.globals.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      if (lvl > prevLevel) {
        bossesDefeated++;
        if (Number(gp?.vars.dist ?? 0) >= 0.95) sawBurstFlash = true;
        prevLevel = lvl;
      }
      if (en) {
        bossColorsSeen.add(en.image_blend);
        if (Number(en.vars.on ?? 0) === 0) sawInvulnCycle = true;
        else sawVulnCycle = true;
        if (Array.isArray(en.vars.frequency)) {
          for (const f of en.vars.frequency) {
            if (typeof f === "number" && f < minFrequency) minFrequency = f;
          }
        }
      }
      const parts = t.all("part");
      for (const pt of parts) {
        const sp = pack.sprites[pt.sprite_index]?.name;
        if (sp) partSpritesSeen.add(sp);
        if (pt.speed > 0 && pt.gravity > 0) sawFallingDebris = true;
      }

      if (!pl) {
        diedNaturally = true;
        break;
      }

      const ebullets = t.all("ebullet");
      const allMilestonesDone =
        maxLevel >= 24 &&
        bossesDefeated >= 22 &&
        minFrequency <= 100.1 &&
        sawFallingDebris &&
        sawBurstFlash &&
        sawInvulnCycle &&
        sawVulnCycle &&
        partSpritesSeen.size >= 5 &&
        bossColorsSeen.size >= 5;

      let dx = 0;
      let dy = 0;
      if (allMilestonesDone) {
        // All campaign milestones reached alive; steer into the nearest ebullet or boss part to verify natural death + retreat.
        const killer =
          ebullets.sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y))[0] ??
          parts[0];
        if (killer) {
          dx = killer.x < pl.x - 4 ? -1 : killer.x > pl.x + 4 ? 1 : 0;
          dy = killer.y < pl.y - 4 ? -1 : killer.y > pl.y + 4 ? 1 : 0;
        } else {
          dy = -1;
        }
      } else {
        [dx, dy] = plan(pl, en, parts, ebullets);
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else if (dx > 0) t.game.keyDown(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else if (dy > 0) t.game.keyDown(VK_DOWN);
      t.game.keyDown(VK_Z);
      t.game.step();
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(diedNaturally).toBe(true);
    expect(maxLevel).toBeGreaterThanOrEqual(24);
    expect(bossesDefeated).toBeGreaterThanOrEqual(22);
    expect(minFrequency).toBeLessThanOrEqual(100.1);
    expect(sawFallingDebris).toBe(true);
    expect(sawBurstFlash).toBe(true);
    expect(sawInvulnCycle).toBe(true);
    expect(sawVulnCycle).toBe(true);
    for (const sp of ["p1", "p2", "p3", "p4", "p5"]) {
      expect(partSpritesSeen.has(sp)).toBe(true);
    }
    expect(bossColorsSeen.size).toBeGreaterThanOrEqual(5);

    // Wait for boss retreat (y <= -200 destroys all parts and enemy) and leftover ebullets to clear.
    let retreated = false;
    for (let s = 0; s < 400; s++) {
      t.game.step();
      if (t.all("part").length === 0 && t.all("enemy").length === 0 && t.all("ebullet").length === 0) {
        retreated = true;
        break;
      }
    }
    expect(retreated).toBe(true);

    // Pressing Enter restarts a fresh run with global.level reset back to 2 (1 + enemy create).
    t.tap(VK_ENTER);
    expect(t.all("player").length).toBe(1);
    expect(t.all("enemy").length).toBe(1);
    expect(t.game.globals.level).toBe(2);

    // Also verify direct part collision death (fly upward into the boss parts), then Escape -> game_end().
    t.game.keyDown(VK_UP);
    let hitPart = false;
    for (let s = 0; s < 300; s++) {
      t.game.step();
      if (t.all("player").length === 0) {
        hitPart = true;
        break;
      }
    }
    t.game.keyUp(VK_UP);
    expect(hitPart).toBe(true);

    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 55_000 });
});
