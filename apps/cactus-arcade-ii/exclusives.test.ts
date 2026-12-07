import { describe, expect, test } from "bun:test";
import {
  assertReturnedToLauncher,
  clickAt,
  instancesOf,
  launchChild,
  makeDirectChild,
  readStoredFile,
  releaseAllKeys,
  roomName,
  startLauncher,
  stepN,
  tapKey,
  typeText,
} from "./bundle-helper.ts";

describe("cactus-arcade-ii bundle-only children", () => {
  // =========================================================================
  // 1. BLOCKON (7 rooms: Menu, level1..level5, TheEnd)
  // =========================================================================
  describe("blockon", () => {
    test("launched from arcade, plays Menu -> level1..level5 -> TheEnd by input alone, verifies death reset, and quits cleanly", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "blockon");
      const g = child.game;

      expect(roomName(g)).toBe("Menu");
      expect(child.music.loaded).toEqual(["blues.xm"]);
      expect(child.music.failedLoads).toEqual([]);

      type Waypoint = { x: number; y: number; tolX?: number; tolY?: number; climb?: boolean; drop?: boolean };
      const placeRow = (y: number, x0: number, x1: number) => {
        for (let x = x0; x <= x1; x += 16) clickAt(g, x + 4, y + 4, 1);
      };

      const playLevel = (expectedRoom: string, nextRoom: string, waypoints: Waypoint[], maxSteps = 6000) => {
        expect(roomName(g)).toBe(expectedRoom);
        tapKey(g, 32, 2, 4);
        expect(instancesOf(g, "objPlayer").length).toBe(1);
        let wpIdx = 0;
        let jumping = false;
        let jumpSteps = 0;
        let shortHop = false;

        for (let s = 0; s < maxSteps && roomName(g) === expectedRoom; s++) {
          const ed = instancesOf(g, "objEditor")[0];
          if (ed && Number(ed.vars.on) === 2) {
            releaseAllKeys(g);
            g.step();
            continue;
          }
          const p = instancesOf(g, "objPlayer")[0];
          if (!p) break;

          const blocks = instancesOf(g, "objBlock");
          const hasFloor = (px: number, py: number) =>
            blocks.some((b) => px + 2 >= b.x && px - 3 <= b.x + 15 && Math.abs(py + 16 - b.y) <= 2);
          const onGround = p.vspeed === 0 && hasFloor(p.x, p.y);

          while (wpIdx < waypoints.length - 1) {
            const wp = waypoints[wpIdx]!;
            const uncollected =
              !wp.drop &&
              instancesOf(g, "objPickUp").some(
                (u) => u.visible && Math.abs(u.x - wp.x) < 10 && Math.abs(u.y - wp.y) < 22,
              );
            if (
              !uncollected &&
              (!wp.climb || onGround) &&
              Math.abs(p.x - wp.x) <= (wp.tolX ?? 10) &&
              Math.abs(p.y - wp.y) <= (wp.tolY ?? 14)
            ) {
              wpIdx++;
            } else {
              break;
            }
          }
          if (wpIdx > 0 && waypoints[wpIdx]!.climb && p.y > waypoints[wpIdx - 1]!.y + 18) wpIdx--;

          const wp = waypoints[wpIdx]!;
          const dxToWp = wp.x - p.x;
          const wantHigher = wp.y < p.y - 10;
          let dir = dxToWp > 2 ? 1 : dxToWp < -2 ? -1 : 0;

          const enemies = instancesOf(g, "objEnemy");
          const floorSpikes = instancesOf(g, "objSpikes");
          const fallSpikes = instancesOf(g, "objSpike");
          const lasers = instancesOf(g, "objLaser");

          const eTraj = enemies.map((e) => {
            const xs: number[] = [e.x];
            let ex = e.x;
            let vx = e.hspeed;
            for (let t = 1; t <= 22; t++) {
              if (!hasFloor(ex + vx * 10, e.y)) vx = -vx;
              ex += vx;
              xs.push(ex);
            }
            return { y: e.y, xs };
          });

          const isHit = (px: number, py: number, dt: number, pad = 2) => {
            const pl = px - 3 - pad;
            const pr = px + 2 + pad;
            const pt = py - pad;
            const pb = py + 15 + pad;
            for (const e of eTraj) {
              const ex = e.xs[dt]!;
              if (pr >= ex - 3 && pl <= ex + 2 && pb >= e.y && pt <= e.y + 15) return true;
            }
            for (const sp of floorSpikes) {
              if (pr >= sp.x && pl <= sp.x + 15 && pb >= sp.y + 10 && pt <= sp.y + 15) return true;
            }
            for (const sp of fallSpikes) {
              const falling = sp.gravity > 0 || sp.vspeed > 0;
              const sy = falling ? sp.y + sp.vspeed * dt + 0.05 * dt * dt : sp.y;
              if (pr >= sp.x - 5 && pl <= sp.x + 4 && pb >= sy && pt <= sy + 12) return true;
            }
            for (const l of lasers) {
              const vis = l.alarm[0]! > 0 && dt >= l.alarm[0]! ? !l.visible : l.visible;
              if (!vis) continue;
              if (pr >= l.x + 4 && pl <= l.x + 10 && pb >= l.y && pt <= l.y + 15) return true;
            }
            return false;
          };

          const lowCeiling = blocks.some(
            (b) => b.x <= p.x + 4 && b.x + 16 >= p.x - 4 && b.y < p.y && p.y - (b.y + 16) < 28,
          );

          const simSafeSteps = (d: number, doJump: boolean, horizon = 20) => {
            let x = p.x;
            let y = p.y;
            let vy = doJump ? -3.5 : p.vspeed;
            for (let t = 1; t <= horizon; t++) {
              const grounded = !doJump && vy === 0 && hasFloor(x, y);
              if (!grounded) {
                vy = Math.min(4, vy + 0.1);
                y += vy;
                if (vy > 0) {
                  const fl = blocks.find(
                    (b) => x + 2 >= b.x && x - 3 <= b.x + 15 && y + 16 >= b.y && y + 16 - vy <= b.y + 2,
                  );
                  if (fl) {
                    y = fl.y - 16;
                    vy = 0;
                  }
                }
                if (vy < 0) {
                  const cl = blocks.find(
                    (b) => x + 2 >= b.x && x - 3 <= b.x + 15 && y <= b.y + 16 && y - vy >= b.y + 14,
                  );
                  if (cl) {
                    y = cl.y + 16;
                    vy = 0;
                  }
                }
              }
              const nx = wp.drop && (wp.x - x) * d <= 0 ? x : x + d * 2;
              if (!blocks.some((b) => nx + 2 >= b.x && nx - 3 <= b.x + 15 && y + 15 >= b.y && y <= b.y + 15)) {
                x = nx;
              }
              if (y < -14 || y > 320 || x < 2 || x > 638) return t - 1;
              if (isHit(x, y, t, t === 1 ? 1 : t <= 4 ? 2 : 3)) return t - 1;
            }
            return horizon;
          };

          if (!onGround && wantHigher && wp.climb && p.vspeed < 0 && p.y > wp.y + 2) dir = 0;
          let wantJump = false;
          const desiredDir = dir;
          if (onGround) {
            const wantClimbJump = wantHigher && !lowCeiling && Math.abs(dxToWp) < 58;
            if (wantClimbJump && simSafeSteps(0, true, 16) >= 16) {
              wantJump = true;
              dir = 0;
              shortHop = false;
            } else {
              const walkSafety = simSafeSteps(desiredDir, false, 16);
              if (walkSafety < 16) {
                const laserBlocking = lasers.some(
                  (l) =>
                    (l.visible || l.alarm[0]! <= 25) &&
                    Math.abs(l.y - p.y) < 32 &&
                    (l.x + 7 - p.x) * desiredDir > 0 &&
                    (l.x + 7 - p.x) * desiredDir < 36,
                );
                const back = desiredDir !== 0 ? -desiredDir : 1;
                const options = [
                  { d: desiredDir, j: true, safe: simSafeSteps(desiredDir, true, 18), pref: wp.drop ? 0 : 6 },
                  { d: 0, j: true, safe: simSafeSteps(0, true, 18), pref: laserBlocking ? 2 : 5 },
                  { d: 0, j: false, safe: simSafeSteps(0, false, 18), pref: laserBlocking ? 5 : 2 },
                  { d: back, j: false, safe: simSafeSteps(back, false, 18), pref: 3 },
                  { d: back, j: true, safe: simSafeSteps(back, true, 18), pref: 1 },
                  { d: desiredDir, j: false, safe: walkSafety, pref: 0 },
                ];
                options.sort((a, b) => Math.min(16, b.safe) - Math.min(16, a.safe) || b.pref - a.pref);
                dir = options[0]!.d;
                wantJump = options[0]!.j;
                shortHop = wantJump;
              }
            }
          } else {
            const curSafe = simSafeSteps(desiredDir, false, 16);
            if (curSafe < 16) {
              let bestD = desiredDir;
              let bestS = curSafe;
              for (const cand of [0, -1, 1]) {
                const sc = simSafeSteps(cand, false, 16);
                if (sc > bestS) {
                  bestS = sc;
                  bestD = cand;
                }
              }
              dir = bestD;
            }
          }

          if (jumping) {
            jumpSteps++;
            const nearTopEdge = p.y < -4 && p.vspeed < -1.5;
            if (p.vspeed >= 0 || nearTopEdge || (shortHop && jumpSteps >= 18)) {
              g.keyUp(87);
              jumping = false;
            }
          }
          if (onGround && wantJump) {
            g.keyDown(87);
            jumping = true;
            jumpSteps = 0;
          }
          g.keyUp(65);
          g.keyUp(68);
          if (dir > 0) g.keyDown(68);
          else if (dir < 0) g.keyDown(65);
          g.step();
        }
        releaseAllKeys(g);
        for (let i = 0; i < 120 && roomName(g) === expectedRoom; i++) g.step();
        expect(roomName(g)).toBe(nextRoom);
      };

      // Space advances Menu -> level1.
      tapKey(g, 32, 2, 10);
      expect(roomName(g)).toBe("level1");

      // First verify life loss & editor reset in level1 (when global.level === 0, Space starts with 0 blocks):
      // objPlayer falls outside the room -> objEditor.on=4 fades out hazards and resets back to edit mode (on=0).
      tapKey(g, 32, 2, 4);
      expect(instancesOf(g, "objPlayer").length).toBe(1);
      let died = false;
      for (let i = 0; i < 300; i++) {
        g.step();
        if (instancesOf(g, "objPlayer").length === 0) {
          died = true;
          break;
        }
      }
      expect(died).toBe(true);
      for (let i = 0; i < 100 && (instancesOf(g, "objEditor")[0]?.vars.on as number) !== 0; i++) g.step();
      expect(instancesOf(g, "objEditor")[0]?.vars.on).toBe(0);

      // level1: bridge from objDormantPlayer (192,160) across objPickUp (304,160) to objGoal (400,144).
      placeRow(176, 176, 432);
      expect(instancesOf(g, "objBlock").length).toBeGreaterThanOrEqual(15);
      tapKey(g, 32, 2, 4);
      const p0 = instancesOf(g, "objPlayer")[0]!;
      expect(p0).toBeDefined();
      expect(p0.x).toBeGreaterThan(0);
      g.keyDown(68);
      for (let i = 0; i < 200 && roomName(g) === "level1"; i++) g.step();
      g.keyUp(68);
      for (let i = 0; i < 120 && roomName(g) === "level1"; i++) g.step();
      expect(roomName(g)).toBe("level2");
      expect(g.globals.level).toBe(1);

      // level2 -> level3.
      placeRow(80, 64, 416);
      placeRow(272, 160, 560);
      playLevel("level2", "level3", [
        { x: 176, y: 64 },
        { x: 400, y: 64 },
        { x: 440, y: 256, drop: true, tolX: 24 },
        { x: 400, y: 256 },
        { x: 176, y: 256 },
        { x: 556, y: 256 },
      ]);
      expect(g.globals.level).toBe(2);

      // level3 -> level4.
      placeRow(272, 16, 608);
      placeRow(224, 160, 176);
      placeRow(192, 192, 208);
      placeRow(160, 224, 240);
      placeRow(128, 256, 272);
      placeRow(96, 288, 304);
      placeRow(64, 320, 352);
      playLevel("level3", "level4", [
        { x: 320, y: 256, drop: true, tolX: 24 },
        { x: 608, y: 256 },
        { x: 32, y: 256 },
        { x: 140, y: 256, tolX: 8 },
        { x: 172, y: 208, climb: true },
        { x: 204, y: 176, climb: true },
        { x: 236, y: 144, climb: true },
        { x: 268, y: 112, climb: true },
        { x: 300, y: 80, climb: true },
        { x: 324, y: 48, climb: true },
      ]);
      expect(g.globals.level).toBe(3);

      // level4 -> level5.
      placeRow(176, 32, 48);
      placeRow(144, 64, 80);
      placeRow(112, 96, 112);
      placeRow(80, 128, 144);
      placeRow(64, 32, 96);
      placeRow(64, 160, 592);
      placeRow(128, 208, 624);
      placeRow(240, 176, 432);
      placeRow(288, 32, 608);
      placeRow(240, 480, 496);
      placeRow(208, 512, 528);
      placeRow(176, 544, 592);
      playLevel("level4", "level5", [
        { x: 76, y: 128, climb: true },
        { x: 108, y: 96, climb: true },
        { x: 140, y: 64, climb: true },
        { x: 100, y: 48, climb: true },
        { x: 48, y: 48 },
        { x: 140, y: 64, drop: true, tolX: 16 },
        { x: 172, y: 48, climb: true },
        { x: 592, y: 48 },
        { x: 616, y: 112, drop: true, tolX: 16 },
        { x: 416, y: 112 },
        { x: 224, y: 112 },
        { x: 192, y: 224, drop: true, tolX: 16 },
        { x: 224, y: 224 },
        { x: 416, y: 224 },
        { x: 460, y: 272, drop: true, tolX: 16 },
        { x: 48, y: 272 },
        { x: 592, y: 272 },
        { x: 460, y: 272, tolX: 8 },
        { x: 488, y: 224, climb: true },
        { x: 520, y: 192, climb: true },
        { x: 556, y: 160, climb: true },
        { x: 588, y: 160 },
      ]);
      expect(g.globals.level).toBe(4);

      // level5 -> TheEnd (all 14 pickups collected + goal reached).
      placeRow(48, 16, 592);
      placeRow(128, 256, 624);
      placeRow(288, 16, 624);
      placeRow(240, 432, 448);
      placeRow(208, 384, 400);
      placeRow(208, 352, 368);
      playLevel("level5", "TheEnd", [
        { x: 176, y: 32 },
        { x: 32, y: 32 },
        { x: 480, y: 32 },
        { x: 604, y: 32, tolX: 12 },
        { x: 616, y: 112, drop: true, tolX: 16 },
        { x: 400, y: 112 },
        { x: 256, y: 112 },
        { x: 224, y: 272, drop: true, tolX: 20 },
        { x: 32, y: 272 },
        { x: 256, y: 272 },
        { x: 320, y: 272 },
        { x: 336, y: 272 },
        { x: 400, y: 272 },
        { x: 608, y: 272 },
        { x: 464, y: 272, tolX: 8 },
        { x: 440, y: 224, climb: true },
        { x: 392, y: 192, climb: true },
        { x: 360, y: 192, climb: true },
        { x: 336, y: 192 },
        { x: 320, y: 192 },
        { x: 328, y: 224, drop: true },
      ]);
      expect(g.globals.level).toBe(5);
      expect(instancesOf(g, "object12").length).toBe(51);
      expect(instancesOf(g, "objEditor").length).toBe(0);
      expect(instancesOf(g, "objPlayer").length).toBe(0);

      // Quit via Escape from TheEnd -> objFrame shrinks all instances to image_yscale<=0 then game_end().
      tapKey(g, 27, 2, 4);
      for (let i = 0; i < 80 && !g.ended; i++) g.step();
      assertReturnedToLauncher(launcher, host, "blockon");
    });

    test("blockon room sweep (seeded globals & room transitions): all 7 rooms played 600 steps", () => {
      const { game, pack } = makeDirectChild("blockon", 1);
      const visited = new Set<string>();
      for (let idx = 0; idx < pack.roomOrder.length; idx++) {
        const roomId = pack.roomOrder[idx]!;
        const rName = pack.rooms[roomId]!.name;
        if (rName.startsWith("level")) {
          game.globals.level = Number(rName.slice(5)) - 1;
        }
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        // Exercise block placement, start, and WASD movement in each room without leaving via R/Escape.
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s < 25 && instancesOf(game, "objEditor").length > 0) {
            clickAt(game, 32 + (s % 15) * 16 + 4, 240 + Math.floor(s / 15) * 16 + 4, 1);
            continue;
          }
          if (s === 30 && instancesOf(game, "objEditor").length > 0) {
            tapKey(game, 32, 1, 0);
            continue;
          }
          if (s % 40 === 0) game.keyDown(68);
          if (s % 40 === 15) {
            game.keyUp(68);
            game.keyDown(65);
          }
          if (s % 40 === 30) game.keyUp(65);
          if (s % 35 === 0) game.keyDown(87);
          if (s % 35 === 6) game.keyUp(87);
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(7);
    });

    test("blockon long session with level progression and retries", () => {
      const { launcher, host } = startLauncher(2);
      const child = launchChild(launcher, host, "blockon");
      const g = child.game;
      tapKey(g, 32, 2, 10);
      expect(roomName(g)).toBe("level1");

      // Build bridge and clear level1.
      for (let bx = 176; bx <= 432; bx += 16) clickAt(g, bx + 4, 180, 1);
      tapKey(g, 32, 2, 4);
      g.keyDown(68);
      for (let i = 0; i < 200 && roomName(g) === "level1"; i++) g.step();
      g.keyUp(68);
      for (let i = 0; i < 120 && roomName(g) === "level1"; i++) g.step();
      expect(roomName(g)).toBe("level2");

      // Play 2000 steps in level2 building platforms, starting, jumping, and restarting with R.
      let restarts = 0;
      for (let s = 0; s < 2000 && !g.ended; s++) {
        const ed = instancesOf(g, "objEditor")[0];
        if (ed && ed.vars.on === 0) {
          if (instancesOf(g, "objBlock").length < 25) {
            const k = instancesOf(g, "objBlock").length;
            clickAt(g, 80 + (k % 20) * 16 + 4, 200 + Math.floor(k / 20) * 16 + 4, 1);
            continue;
          }
          tapKey(g, 32, 1, 2);
          restarts++;
          continue;
        }
        if (s % 50 < 25) g.keyDown(68);
        else g.keyUp(68);
        if (s % 40 === 0) g.keyDown(87);
        if (s % 40 === 8) g.keyUp(87);
        g.step();
      }
      releaseAllKeys(g);
      expect(restarts).toBeGreaterThanOrEqual(2);
      expect(child.gfx.frames).toBeGreaterThan(2000);
      tapKey(g, 27, 2, 4);
      for (let i = 0; i < 80 && !g.ended; i++) g.step();
      assertReturnedToLauncher(launcher, host, "blockon");
    });
  });

  // =========================================================================
  // 2. KRYZTA (2 rooms: room1 name entry, room0 endless arena)
  //    GML verified: no final wave, boss, or win state (level rises +0.1/spawn
  //    unbounded). Exercises all 4 enemy types, max energie=4, mine scoring,
  //    64-bullet radial Z burst, objSledge, objCore/objRings, game over saving
  //    kryzta.score + returning to title, and the game's own bgm_Unload() error
  //    dialog on Escape before game_end().
  // =========================================================================
  describe("kryzta", () => {
    test("launched from arcade, exercises all enemy types & drops to max energy/score, dies saving kryzta.score to title, and opens bgm_Unload error dialog on Escape", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "kryzta");
      const g = child.game;

      expect(roomName(g)).toBe("room1");
      expect(child.music.loaded).toEqual(["TRIBEOF.XM"]);
      expect(child.music.failedLoads).toEqual([]);

      // Type 3-char name + Enter -> writes kryzta.profile and enters room0.
      typeText(g, "CAT");
      tapKey(g, 13, 2, 6);
      expect(roomName(g)).toBe("room0");
      expect(g.globals.name).toBe("CAT");

      // Enter spawns objPlayer at (400, 240).
      tapKey(g, 13, 2, 4);
      const p0 = instancesOf(g, "objPlayer")[0]!;
      expect(p0).toBeDefined();
      const startX = p0.x;

      // Verify arrow controls move player.
      g.keyDown(39);
      stepN(g, 15);
      g.keyUp(39);
      expect(p0.x).toBeGreaterThan(startX + 5);

      // Play until we see all 4 enemy types (objTank, objStar, objWanderer, objPowerPlant),
      // reach max energie=4, collect mines at max energy to score (my_score >= 3), fire a
      // max-energy 64-bullet radial Z burst, activate objSledge (on=1), and spawn/use objCore + objRings.
      const seenEnemies = new Set<string>();
      let maxEnergy = 1;
      let maxScore = 0;
      let maxDestroyed = 0;
      let maxBurst = 0;
      let activatedSledge = false;
      let sawCore = false;
      let sawRings = false;
      let zappedWithCore = false;

      for (let s = 0; s < 5000 && !g.ended; s++) {
        const p = instancesOf(g, "objPlayer")[0];
        if (!p) {
          tapKey(g, 13, 2, 4);
          continue;
        }
        for (const name of ["objTank", "objStar", "objWanderer", "objPowerPlant"]) {
          if (instancesOf(g, name).length > 0) seenEnemies.add(name);
        }
        const en = Number(p.vars.energie ?? 1);
        maxEnergy = Math.max(maxEnergy, en);
        const gp = instancesOf(g, "objGameplay")[0]!;
        const curScore = Number(gp.vars.my_score ?? 0);
        maxScore = Math.max(maxScore, curScore);
        maxDestroyed = Math.max(maxDestroyed, Number(gp.vars.destroyed ?? 0));
        const sledges = instancesOf(g, "objSledge");
        if (sledges.some((sl) => Number(sl.vars.on) === 1)) activatedSledge = true;
        const cores = instancesOf(g, "objCore");
        if (cores.length > 0) {
          sawCore = true;
          if (cores.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 16)) zappedWithCore = true;
        }
        if (instancesOf(g, "objRings").length > 0) sawRings = true;

        if (
          seenEnemies.size === 4 &&
          maxEnergy === 4 &&
          curScore >= 3 &&
          maxDestroyed >= 10 &&
          maxBurst >= 50 &&
          activatedSledge &&
          sawCore &&
          sawRings &&
          zappedWithCore
        ) {
          break;
        }

        releaseAllKeys(g);
        const threats = [
          ...instancesOf(g, "objBullet").filter((b) => b.vars.parent !== p.id),
          ...instancesOf(g, "objMissile"),
          ...instancesOf(g, "objWanderer"),
        ];
        let dangerX = 0;
        let dangerY = 0;
        let inDanger = false;
        for (const t of threats) {
          const d = Math.hypot(t.x - p.x, t.y - p.y);
          const dFuture = Math.hypot(
            t.x + t.hspeed * 5 - (p.x + p.hspeed * 5),
            t.y + t.vspeed * 5 - (p.y + p.vspeed * 5),
          );
          if (d < 44 || dFuture < 26) {
            inDanger = true;
            const w = 1 / Math.max(8, Math.min(d, dFuture));
            dangerX += (p.x - t.x) * w;
            dangerY += (p.y - t.y) * w;
          }
        }

        const unactSledge = sledges.find((sl) => Number(sl.vars.on) === 0);
        const mines = instancesOf(g, "objMine");
        const powerPlants = instancesOf(g, "objPowerPlant");
        const stars = instancesOf(g, "objStar");
        const tanks = instancesOf(g, "objTank");

        const blastTarget =
          (!sawCore && powerPlants[0]) ||
          (!activatedSledge && stars[0]) ||
          powerPlants[0] ||
          stars[0] ||
          tanks[0];
        const distToBlast = blastTarget ? Math.hypot(blastTarget.x - p.x, blastTarget.y - p.y) : 999;

        const wantBlastNow =
          (en === 4 &&
            (maxBurst < 50 ||
              maxDestroyed < 10 ||
              (!activatedSledge && stars.length > 0 && distToBlast < 85) ||
              (!sawCore && powerPlants.length > 0 && distToBlast < 85)) &&
            (curScore >= 3 || mines.length === 0)) ||
          (!activatedSledge && en >= 2 && stars.length > 0 && Math.hypot(stars[0]!.x - p.x, stars[0]!.y - p.y) < 55);

        if (wantBlastNow) {
          g.keyDown(90);
          g.step();
          g.keyUp(90);
          maxBurst = Math.max(maxBurst, instancesOf(g, "objBullet").filter((b) => b.vars.parent === p.id).length);
          continue;
        }

        if (inDanger) {
          if (p.x < 40) dangerX += 0.08;
          if (p.x > 760) dangerX -= 0.08;
          if (p.y < 40) dangerY += 0.08;
          if (p.y > 440) dangerY -= 0.08;
          if (dangerX > 0) g.keyDown(39);
          else g.keyDown(37);
          if (dangerY > 0) g.keyDown(40);
          else g.keyDown(38);
        } else {
          let target: { x: number; y: number } | undefined;
          if (!zappedWithCore && cores[0]) target = cores[0];
          else if (!activatedSledge && unactSledge) target = unactSledge;
          else if (mines.length > 0 && (en < 4 || curScore < 5)) {
            target = mines.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
          } else if (en === 4 && blastTarget) {
            target = blastTarget;
          } else if (mines.length > 0) {
            target = mines.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
          } else {
            target = blastTarget ?? { x: 400, y: 240 };
          }
          if (target) {
            const px = p.x + p.hspeed * 4;
            const py = p.y + p.vspeed * 4;
            if (px < target.x - 4) g.keyDown(39);
            else if (px > target.x + 4) g.keyDown(37);
            if (py < target.y - 4) g.keyDown(40);
            else if (py > target.y + 4) g.keyDown(38);
          }
        }
        g.step();
      }
      releaseAllKeys(g);
      expect([...seenEnemies].sort()).toEqual(["objPowerPlant", "objStar", "objTank", "objWanderer"]);
      expect(maxEnergy).toBe(4);
      expect(maxScore).toBeGreaterThanOrEqual(3);
      expect(maxDestroyed).toBeGreaterThanOrEqual(10);
      expect(maxBurst).toBeGreaterThanOrEqual(50);
      expect(activatedSledge).toBe(true);
      expect(sawCore).toBe(true);
      expect(sawRings).toBe(true);
      expect(zappedWithCore).toBe(true);

      // Game over: dump energy with Z if > 1, then steer into hazard -> objPlayer destroy fades out,
      // saves global.highscore to "kryzta.score", and calls room_restart() returning to room0 title.
      const scoreBeforeDeath = Number(instancesOf(g, "objGameplay")[0]!.vars.my_score ?? 0);
      expect(scoreBeforeDeath).toBeGreaterThanOrEqual(3);
      let died = false;
      for (let s = 0; s < 1500 && !g.ended; s++) {
        const p = instancesOf(g, "objPlayer")[0];
        if (!p) {
          died = true;
          break;
        }
        releaseAllKeys(g);
        if (Number(p.vars.energie ?? 1) > 1) {
          g.keyDown(90);
          g.step();
          g.keyUp(90);
          continue;
        }
        const hazard =
          instancesOf(g, "objWanderer")[0] ??
          instancesOf(g, "objMissile")[0] ??
          instancesOf(g, "objBullet").find((b) => b.vars.parent !== p.id);
        if (hazard) {
          if (p.x < hazard.x) g.keyDown(39);
          else g.keyDown(37);
          if (p.y < hazard.y) g.keyDown(40);
          else g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(died).toBe(true);
      // Let objGameplay title banner slide from y=-240 to y=240 after room_restart().
      stepN(g, 60);
      expect(roomName(g)).toBe("room0");
      expect(instancesOf(g, "objPlayer").length).toBe(0);
      expect(instancesOf(g, "objGameplay")[0]?.y).toBe(240);
      expect(Number(g.globals.highscore)).toBeGreaterThanOrEqual(scoreBeforeDeath);
      expect(readStoredFile(child.storage, "kryzta.score")).toBe(String(g.globals.highscore));

      // Quit via Escape WITHOUT auto-dismissing dialogs: objGameplay's Escape handler calls bgm_Unload()
      // with no argument (a bug in the original GML), which opens a non-fatal error dialog before game_end().
      g.keyDown(27);
      g.step();
      g.keyUp(27);
      expect(g.dialogs.isOpen).toBe(true);
      expect(g.dialogs.active?.kind).toBe("error");
      expect(g.dialogs.active?.text).toContain("Failed to unload song");
      expect(g.ended).toBe(false);

      // Dismissing the error dialog with Enter resumes the Escape handler and completes game_end().
      g.keyDown(13);
      g.step();
      g.keyUp(13);
      expect(g.dialogs.isOpen).toBe(false);
      assertReturnedToLauncher(launcher, host, "kryzta");
    });

    test("kryzta room sweep (seeded globals & room transitions): both rooms played 600 steps", () => {
      const { game, pack } = makeDirectChild("kryzta", 1);
      const visited = new Set<string>();
      for (const roomId of pack.roomOrder) {
        game.globals.name = "CAT";
        game.globals.highscore = 0;
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        if (roomName(game) === "room0") tapKey(game, 13, 2, 4);
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s % 40 < 20) game.keyDown(39);
          else {
            game.keyUp(39);
            game.keyDown(37);
          }
          if (s % 50 === 0) game.keyDown(90);
          if (s % 50 === 3) game.keyUp(90);
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(2);
    });

    test("kryzta long session with multiple waves and score milestones", () => {
      const { launcher, host } = startLauncher(3);
      const child = launchChild(launcher, host, "kryzta");
      const g = child.game;
      typeText(g, "KRY");
      tapKey(g, 13, 2, 6);
      tapKey(g, 13, 2, 4);

      let maxDestroyed = 0;
      let lives = 1;
      for (let s = 0; s < 2500 && !g.ended; s++) {
        const p = instancesOf(g, "objPlayer")[0];
        if (!p) {
          lives++;
          tapKey(g, 13, 2, 4);
          continue;
        }
        const gp = instancesOf(g, "objGameplay")[0];
        if (gp) maxDestroyed = Math.max(maxDestroyed, Number(gp.vars.destroyed ?? 0));
        releaseAllKeys(g);
        if (Number(p.vars.energie ?? 1) >= 2 && instancesOf(g, "objEnemy").length > 0) {
          g.keyDown(90);
          g.step();
          g.keyUp(90);
          continue;
        } else {
          const mine = instancesOf(g, "objMine")[0];
          if (mine) {
            if (p.x < mine.x) g.keyDown(39);
            else g.keyDown(37);
            if (p.y < mine.y) g.keyDown(40);
            else g.keyDown(38);
          } else {
            const threats = [
              ...instancesOf(g, "objBullet").filter((b) => b.vars.parent !== p.id),
              ...instancesOf(g, "objMissile"),
              ...instancesOf(g, "objWanderer"),
            ];
            const nearest = threats.sort(
              (a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
            )[0];
            if (nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) < 90) {
              if (p.x < nearest.x) g.keyDown(37);
              else g.keyDown(39);
              if (p.y < nearest.y) g.keyDown(38);
              else g.keyDown(40);
            } else {
              if (p.x < 380) g.keyDown(39);
              else if (p.x > 420) g.keyDown(37);
              if (p.y < 220) g.keyDown(40);
              else if (p.y > 260) g.keyDown(38);
            }
          }
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(maxDestroyed).toBeGreaterThan(0);
      expect(lives).toBeGreaterThanOrEqual(1);
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "kryzta");
    });
  });

  // =========================================================================
  // 3. PRECISION (8 rooms: room10, level1..level7; reads music spectrum)
  // =========================================================================
  describe("precision", () => {
    test("launched from arcade, enters name, clears level1..level7 continuously to ladder, climb_down, GameOver, saves ptimes, returns to level1, and quits", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "precision");
      const g = child.game;

      expect(roomName(g)).toBe("room10");
      typeText(g, "CAT");
      tapKey(g, 13, 2, 6);
      expect(roomName(g)).toBe("level1");
      expect(child.music.loaded).toEqual(["base3.xm"]);
      expect(child.music.failedLoads).toEqual([]);

      // Scripted spectrum verification: compare silent vs loud music signal on background_check's
      // sun rays (draw_line_color length 12 + band*320), smoothed real_length, and halo circles.
      const bg = instancesOf(g, "background_check")[0]!;
      expect(bg).toBeDefined();
      child.music.spectrumProvider = () => 0;
      g.step();
      expect(child.music.spectrumCalls).toBeGreaterThan(0);
      expect(Number(bg.vars.length_all)).toBe(0);
      expect(Number(bg.vars.real_length)).toBe(0);
      const silentRayMax = child.gfx.maxLineLength;
      const silentHaloMax = child.gfx.maxTriEdge;
      expect(silentRayMax).toBeCloseTo(12, 0);

      // Drive loud signal (0.5 across bands 0..31): rays extend to 12 + 0.5*320 = 172,
      // length_all becomes 0.5, real_length eases toward 0.5, and sun halo circles expand.
      child.music.spectrumProvider = (band) => (band >= 0 && band < 32 ? 0.5 : 0);
      stepN(g, 20);
      expect(Number(bg.vars.length_all)).toBeCloseTo(0.5, 4);
      expect(Number(bg.vars.real_length)).toBeGreaterThan(0.4);
      expect(child.gfx.maxLineLength).toBeGreaterThanOrEqual(170);
      expect(child.gfx.maxTriEdge).toBeGreaterThan(silentHaloMax + 40);

      // Drop spectrum back to silence: length_all returns to 0 and real_length decays back down.
      child.music.spectrumProvider = () => 0;
      stepN(g, 35);
      expect(Number(bg.vars.length_all)).toBe(0);
      expect(Number(bg.vars.real_length)).toBeLessThan(0.05);
      expect(child.gfx.maxLineLength).toBeCloseTo(12, 0);

      // Enter dismisses title (floats upward until y < -100 and destroys itself).
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 120 && instancesOf(g, "title").length > 0; i++) g.step();
      expect(instancesOf(g, "title").length).toBe(0);

      // Wait for player to land on first house (x=32, house at 16..144).
      for (let i = 0; i < 80; i++) {
        const p = instancesOf(g, "player")[0]!;
        if (Number(p.vars.myland) === 1 && p.vspeed === 0) break;
        g.step();
      }
      const p = instancesOf(g, "player")[0]!;
      expect(Number(p.vars.myland)).toBe(1);

      // First test losing a life (falling into gap): walk right without jumping until y > room_height resets x to start_x.
      g.keyDown(39);
      let fellAndReset = false;
      let maxXBeforeFall = p.x;
      for (let i = 0; i < 200; i++) {
        g.step();
        maxXBeforeFall = Math.max(maxXBeforeFall, p.x);
        if (maxXBeforeFall > 120 && p.y < 0) {
          fellAndReset = true;
          break;
        }
      }
      g.keyUp(39);
      expect(fellAndReset).toBe(true);

      // Wait for player to land again after respawn.
      for (let i = 0; i < 100; i++) {
        if (Number(p.vars.myland) === 1 && p.vspeed === 0) break;
        g.step();
      }

      // Play by arrow keys with projectile jump timing through level1 -> level2 -> level3 -> level4 -> level5 -> level6 -> level7.
      const getHouses = () => {
        const raw = [
          ...instancesOf(g, "normal_house").map((h) => ({ x: h.x, y: h.y, w: 96 })),
          ...instancesOf(g, "smaller_house").map((h) => ({ x: h.x, y: h.y, w: 64 })),
          ...instancesOf(g, "smallest_house").map((h) => ({ x: h.x, y: h.y, w: 48 })),
        ].sort((a, b) => a.x - b.x);
        const beers = instancesOf(g, "beer_bottle");
        return raw.filter((h, i) => {
          const prev = raw[i - 1];
          const next = raw[i + 1];
          if (prev && next && h.y > prev.y + 36 && h.y > next.y + 36) {
            if (!beers.some((b) => b.x >= h.x - 8 && b.x <= h.x + h.w + 8)) return false;
          }
          return true;
        });
      };

      const simJump = (
        x0: number,
        y0: number,
        vx0: number,
        grav: number,
        nextX: number,
        targetY: number,
        jump = true,
      ): { landX: number; landVx: number } | null => {
        if (vx0 <= 0.05) return null;
        let x = x0;
        let y = y0;
        let vx = vx0;
        let vy = jump ? -(1 + vx0 * 0.75) : 0;
        for (let t = 0; t < 200; t++) {
          const prevY = y;
          vx = vx > 0.01 ? vx - 0.01 : 0;
          vy += grav;
          x += vx;
          y += vy;
          if (vy > 0 && prevY <= targetY + 1 && y >= targetY) return { landX: x, landVx: vx };
          if (x >= nextX - 6 && y > targetY + 4) return null;
          if (y > 220) return null;
        }
        return null;
      };

      let backingUp = false;
      let lastRoom = roomName(g);
      const levelsReached = new Set<string>([lastRoom]);
      for (let s = 0; s < 4500 && !g.ended; s++) {
        const r = roomName(g);
        if (r !== lastRoom) {
          lastRoom = r;
          backingUp = false;
          levelsReached.add(r);
          if (r === "level7") break;
        }
        const pl = instancesOf(g, "player")[0];
        if (!pl) {
          releaseAllKeys(g);
          g.step();
          continue;
        }
        const onGround = pl.vspeed === 0 && pl.gravity === 0 && Number(pl.vars.myland) === 1;
        if (!onGround) {
          releaseAllKeys(g);
          g.step();
          continue;
        }

        const houses = getHouses();
        const curIdx = houses.findIndex((h) => pl.x >= h.x - 10 && pl.x <= h.x + h.w + 10);
        if (curIdx < 0) {
          g.keyDown(39);
          g.step();
          continue;
        }
        const cur = houses[curIdx]!;
        const next = houses[curIdx + 1];
        const grav = Number(pl.vars.my_gravity ?? 0.15);

        if (!next) {
          releaseAllKeys(g);
          const leftBeer = instancesOf(g, "beer_bottle").find((b) => b.x < pl.x && b.x >= cur.x - 10);
          if (leftBeer) g.keyDown(37);
          else if (pl.hspeed < 3.0) g.keyDown(39);
          g.step();
          continue;
        }

        if (next.x <= cur.x + cur.w + 24 && next.y >= cur.y) {
          releaseAllKeys(g);
          g.keyDown(39);
          g.step();
          continue;
        }

        const edgeX = cur.x + cur.w + 2;
        const targetY = pl.y + (next.y - cur.y);
        if (next.y > cur.y + 24) {
          const maxVxEdge = Math.sqrt(Math.max(0, pl.hspeed) ** 2 + 2 * 0.088 * Math.max(0, edgeX - pl.x));
          const dropAtEdge = simJump(edgeX, pl.y, maxVxEdge, grav, next.x, targetY, false);
          if (dropAtEdge && dropAtEdge.landX >= next.x && dropAtEdge.landX <= next.x + next.w - 4) {
            releaseAllKeys(g);
            g.keyDown(39);
            g.step();
            continue;
          }
        }

        const beers = instancesOf(g, "beer_bottle");
        const gravAt = new Array<number>(houses.length).fill(grav);
        for (let i = curIdx + 1; i < houses.length; i++) {
          const h = houses[i]!;
          const onH = beers.filter((b) => b.x >= h.x - 8 && b.x <= h.x + h.w + 8).length;
          gravAt[i] = gravAt[i - 1]! + onH * 0.04;
        }

        const reqVx = new Array<number>(houses.length).fill(1.0);
        for (let i = houses.length - 2; i >= curIdx; i--) {
          const h = houses[i]!;
          const nh = houses[i + 1]!;
          let minV = 1.0;
          for (let v = 0.2; v <= 9.0; v += 0.05) {
            const res = simJump(h.x + h.w + 1, h.y - 24, v, gravAt[i]!, nh.x, nh.y - 24);
            if (res && res.landX >= nh.x + 2) {
              minV = v;
              break;
            }
          }
          const needNext = reqVx[i + 1]!;
          const maxAccelDist = Math.max(0, nh.w - 24);
          const minLandVx = Math.sqrt(Math.max(0, needNext * needNext - 2 * 0.085 * maxAccelDist));
          reqVx[i] = Math.max(minV, minLandVx + 0.35);
        }

        const targetVx = reqVx[curIdx]!;
        const resNow = simJump(pl.x, pl.y, pl.hspeed, grav, next.x, targetY);
        const resNext = simJump(pl.x + Math.max(0.5, pl.hspeed), pl.y, pl.hspeed + 0.09, grav, next.x, targetY);
        const aimOffset = Math.min(24, next.w * 0.25);

        let shouldJump = false;
        if (resNow && resNow.landX >= next.x - 6 && resNow.landX <= next.x + next.w + 2) {
          const aboutToFall = pl.x + pl.hspeed >= edgeX;
          const fastEnough = pl.hspeed >= targetVx - 0.1;
          if (aboutToFall || (fastEnough && (pl.x >= edgeX - 6 || !resNext || resNext.landX > next.x + aimOffset))) {
            shouldJump = true;
          }
        }

        if (shouldJump || (pl.x + pl.hspeed >= edgeX && pl.hspeed > 0.5)) {
          backingUp = false;
          releaseAllKeys(g);
          g.keyDown(38);
          g.step();
          g.keyUp(38);
          continue;
        }

        const distLeft = Math.max(0, edgeX - pl.x);
        const maxVxAtEdge = Math.sqrt(Math.max(0, pl.hspeed) ** 2 + 2 * 0.088 * distLeft);

        releaseAllKeys(g);
        if (backingUp) {
          const stopDist = pl.hspeed < 0 ? (pl.hspeed * pl.hspeed) / (2 * 0.09) : 0;
          if (pl.x - stopDist <= cur.x) {
            backingUp = false;
            g.keyDown(39);
          } else {
            g.keyDown(37);
          }
        } else if (resNow && resNow.landX > next.x + next.w + 2 && pl.hspeed > 0.5) {
          g.keyDown(37);
        } else if (maxVxAtEdge < targetVx && pl.hspeed < 2.0 && pl.x > cur.x + 8) {
          backingUp = true;
          g.keyDown(37);
        } else if (pl.hspeed < targetVx + 0.8) {
          g.keyDown(39);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect([...levelsReached]).toEqual(["level1", "level2", "level3", "level4", "level5", "level6", "level7"]);
      expect(roomName(g)).toBe("level7");

      // Level 7: hold Right continuously to carry momentum across roofs 0..6, tapping Up at
      // thresholds [78, 203, 364, 418, 618, 706, 960], collecting all 3 beers on roof 6,
      // clearing the final gap onto roof 7 (x=1168), and reaching the ladder -> climb_down -> GameOver!
      const l7Roofs = [
        [32, 64, 156],
        [160, 64, 156],
        [336, 64, 136],
        [432, 96, 180],
        [560, 64, 136],
        [720, 48, 176],
        [896, 96, 144],
        [1168, 96, 144],
      ].map(([x, w, top]) => ({ l: x! + 1, r: x! + w! - 2, top: top! }));
      const l7Thresholds = [78, 203, 364, 418, 618, 706, 960];
      const jumpedRoofs = new Set<number>();
      let sawClimbDown = false;
      let upHeld = false;
      g.keyDown(39);
      for (let s = 0; s < 1200 && !g.ended; s++) {
        if (upHeld) {
          g.keyUp(38);
          upHeld = false;
        }
        if (instancesOf(g, "climb_down").length > 0) sawClimbDown = true;
        if (instancesOf(g, "GameOver").length > 0) break;
        const pl = instancesOf(g, "player")[0];
        if (pl) {
          const grounded = pl.gravity === 0 && pl.vspeed === 0 && s > 5;
          if (grounded) {
            const k = l7Roofs.findIndex(
              (r) => pl.x + 15 >= r.l && pl.x <= r.r && Math.abs(pl.y + 24 - r.top) <= 1,
            );
            if (k >= 0 && k < l7Thresholds.length && !jumpedRoofs.has(k) && pl.x >= l7Thresholds[k]!) {
              g.keyDown(38);
              upHeld = true;
              jumpedRoofs.add(k);
            }
          }
        }
        g.step();
      }
      releaseAllKeys(g);

      expect(sawClimbDown).toBe(true);
      expect(instancesOf(g, "beer_bottle").length).toBe(0);
      expect(instancesOf(g, "GameOver").length).toBe(1);
      const clearTime = Number(g.globals.time);
      expect(clearTime).toBeGreaterThan(0);

      // Press Enter on GameOver: saves besttime to "ptimes" and floats GameOver upward until y < -100 -> room = level1.
      tapKey(g, 13, 2, 4);
      expect(Number(g.globals.besttime)).toBe(clearTime);
      expect(readStoredFile(child.storage, "ptimes")).toBe(String(clearTime));
      for (let i = 0; i < 150 && roomName(g) === "level7"; i++) g.step();
      expect(roomName(g)).toBe("level1");
      expect(instancesOf(g, "title").length).toBe(1);

      // Escape on title quits the game cleanly back to the launcher.
      tapKey(g, 27, 2, 10);
      assertReturnedToLauncher(launcher, host, "precision");
    });

    test("precision room sweep (seeded globals & room transitions): all 8 rooms played 600 steps", () => {
      const { game, pack, music } = makeDirectChild("precision", 1);
      const visited = new Set<string>();
      for (const roomId of pack.roomOrder) {
        game.globals.name = "CAT";
        game.globals.besttime = 99999999;
        game.globals.time = 0;
        game.globals.type = 0;
        game.globals.mixcolor = 0xffffff;
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        if (instancesOf(game, "title").length > 0) {
          tapKey(game, 13, 2, 4);
        }
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s % 60 < 40) game.keyDown(39);
          else game.keyUp(39);
          if (s % 45 === 0) game.keyDown(38);
          if (s % 45 === 3) game.keyUp(38);
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(8);
      expect(music.spectrumCalls).toBeGreaterThan(1000);
    });

    test("precision long session with level1 clear and level2 play", () => {
      const { launcher, host } = startLauncher(2);
      const child = launchChild(launcher, host, "precision");
      const g = child.game;
      typeText(g, "PRC");
      tapKey(g, 13, 2, 6);
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 120 && instancesOf(g, "title").length > 0; i++) g.step();

      let reachedLevel2 = false;
      for (let s = 0; s < 2000 && !g.ended; s++) {
        if (roomName(g) === "level2") reachedLevel2 = true;
        const pl = instancesOf(g, "player")[0];
        if (pl) {
          g.keyDown(39);
          const onGround = pl.vspeed === 0 && pl.gravity === 0;
          const nearL1Edge =
            roomName(g) === "level1" &&
            ((pl.x >= 95 && pl.x <= 125) || (pl.x >= 270 && pl.x <= 300) || (pl.x >= 445 && pl.x <= 475));
          const shouldJump =
            onGround &&
            pl.hspeed >= 1.8 &&
            (nearL1Edge || (roomName(g) !== "level1" && (s % 25 === 0 || (pl.x % 176 > 85 && pl.x % 176 < 125))));
          if (shouldJump) {
            g.keyDown(38);
            g.step();
            g.keyUp(38);
            continue;
          }
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(reachedLevel2).toBe(true);
      expect(Number(g.globals.time)).toBeGreaterThan(1500);
      expect(child.music.spectrumCalls).toBeGreaterThan(10000);
      if (instancesOf(g, "title").length === 0) tapKey(g, 27, 2, 10);
      tapKey(g, 27, 2, 10);
      assertReturnedToLauncher(launcher, host, "precision");
    });
  });

  // =========================================================================
  // 4. RETRO4 (2 rooms: room1 name entry, room0 endless snake arena)
  //    GML verified: no final wave, boss, or win state (bug & flyer are unused
  //    in the dump). Only snake spawns; segment length = 1 + random(level * 2)
  //    caps at 15 once level >= 7 (140 kills). Plays past that cap, dies back
  //    to title letters, saves highscore to r4data on Enter, and quits cleanly.
  // =========================================================================
  describe("retro4", () => {
    test("launched from arcade, plays to max snake-length cap (level >= 7, 140+ kills), dies to title letters, saves r4data on restart, and quits cleanly", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "retro4");
      const g = child.game;

      expect(roomName(g)).toBe("room1");
      typeText(g, "CAT");
      tapKey(g, 13, 2, 4);
      // entername fades alpha from 0 -> 1 at 0.02/step (50 steps) then room_goto_next().
      for (let i = 0; i < 80 && roomName(g) === "room1"; i++) g.step();
      expect(roomName(g)).toBe("room0");
      expect(child.music.loaded).toEqual(["0some.it"]);
      expect(child.music.failedLoads).toEqual([]);

      // Enter spawns player at (320, 240).
      tapKey(g, 13, 2, 4);
      const p0 = instancesOf(g, "player")[0]!;
      expect(p0).toBeDefined();
      const startX = p0.x;

      // WASD moves player.
      g.keyDown(68); // D
      stepN(g, 15);
      g.keyUp(68);
      expect(p0.x).toBeGreaterThan(startX + 5);

      // Play by WASD + aimed left-click shots + right-click radial bombs until gameplay.level >= 7
      // (140+ kills, reaching the game's hard snake-length cap of 15 segments).
      const gp = instancesOf(g, "gameplay")[0]!;
      let maxScore = 0;
      let maxLevel = 0;
      let bombsFired = 0;
      let shotsFired = 0;
      for (let s = 0; s < 12000 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          tapKey(g, 13, 2, 4);
          continue;
        }
        const sc = Number(gp.vars.my_score ?? 0);
        const lv = Number(gp.vars.level ?? 0);
        maxScore = Math.max(maxScore, sc);
        maxLevel = Math.max(maxLevel, lv);
        if (lv >= 7 && sc >= 140 && bombsFired > 0 && shotsFired > 0) break;

        releaseAllKeys(g);
        const snakes = instancesOf(g, "snake");
        let dx = 0;
        let dy = 0;
        let nearest: (typeof snakes)[number] | undefined;
        let nearestDist = 1e9;
        for (const sn of snakes) {
          const d = Math.hypot(sn.x - p.x, sn.y - p.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = sn;
          }
          if (d < 130) {
            const w = 1 / Math.max(12, d);
            dx += (p.x - sn.x) * w;
            dy += (p.y - sn.y) * w;
          }
        }
        dx += (320 - p.x) * 0.0002;
        dy += (240 - p.y) * 0.0002;
        if (dx > 0.002) g.keyDown(68);
        else if (dx < -0.002) g.keyDown(65);
        if (dy > 0.002) g.keyDown(83);
        else if (dy < -0.002) g.keyDown(87);

        if (Number(p.vars.reload ?? 0) === 0 && snakes.length >= 2) {
          g.mouseDown(2);
          g.step();
          g.mouseUp(2);
          bombsFired++;
          continue;
        }
        if (nearest && s % 4 === 0) {
          g.mouseMove(nearest.x, nearest.y);
          g.mouseDown(1);
          g.step();
          g.mouseUp(1);
          shotsFired++;
          continue;
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(maxLevel).toBeGreaterThanOrEqual(7);
      expect(maxScore).toBeGreaterThanOrEqual(140);
      expect(bombsFired).toBeGreaterThan(0);
      expect(shotsFired).toBeGreaterThan(0);
      expect(instancesOf(g, "player").length).toBe(1);
      const scoreBeforeDeath = Number(gp.vars.my_score);

      // Game over: collide naturally with a snake -> player destroyed, title letters return.
      let died = false;
      for (let s = 0; s < 1500 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          died = true;
          break;
        }
        releaseAllKeys(g);
        const enemy = instancesOf(g, "snake")[0];
        if (enemy) {
          if (p.x < enemy.x) g.keyDown(68);
          else g.keyDown(65);
          if (p.y < enemy.y) g.keyDown(83);
          else g.keyDown(87);
        }
        g.step();
      }
      releaseAllKeys(g);
      stepN(g, 10);
      expect(died).toBe(true);
      expect(instancesOf(g, "player").length).toBe(0);
      expect(instancesOf(g, "letter").length).toBe(5);

      // Pressing Enter saves score to "r4data", updates global.highscore, resets level/score, and restarts.
      const finalScore = Number(gp.vars.my_score);
      expect(finalScore).toBeGreaterThanOrEqual(scoreBeforeDeath);
      tapKey(g, 13, 2, 4);
      expect(Number(g.globals.highscore)).toBe(finalScore);
      expect(readStoredFile(child.storage, "r4data")?.trim().replace(/\r\n/g, "\n")).toBe(`CAT\n${finalScore}`);
      expect(Number(gp.vars.my_score)).toBe(0);
      expect(Number(gp.vars.level)).toBe(0);
      expect(instancesOf(g, "player").length).toBe(1);

      // Escape once destroys player -> title; Escape again fades and calls game_end().
      tapKey(g, 27, 2, 4);
      expect(instancesOf(g, "player").length).toBe(0);
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "retro4");
    });

    test("retro4 room sweep (seeded globals & room transitions): both rooms played 600 steps", () => {
      const { game, pack } = makeDirectChild("retro4", 1);
      const visited = new Set<string>();
      for (const roomId of pack.roomOrder) {
        game.globals.name = "CAT";
        game.globals.highscore = 0;
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        if (roomName(game) === "room0") tapKey(game, 13, 2, 4);
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s % 40 < 20) game.keyDown(68);
          else {
            game.keyUp(68);
            game.keyDown(65);
          }
          if (s % 25 === 0) {
            game.mouseMove(320 + (s % 100), 240);
            game.mouseDown(1);
          }
          if (s % 25 === 2) game.mouseUp(1);
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(2);
    });

    test("retro4 long session with multiple rounds and scoring", () => {
      const { launcher, host } = startLauncher(4);
      const child = launchChild(launcher, host, "retro4");
      const g = child.game;
      typeText(g, "RET");
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 80 && roomName(g) === "room1"; i++) g.step();
      tapKey(g, 13, 2, 4);

      let maxScore = 0;
      let rounds = 1;
      for (let s = 0; s < 2000 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          rounds++;
          tapKey(g, 13, 2, 4);
          continue;
        }
        const gp = instancesOf(g, "gameplay")[0]!;
        maxScore = Math.max(maxScore, Number(gp.vars.my_score ?? 0));
        const target = instancesOf(g, "bug")[0] ?? instancesOf(g, "flyer")[0] ?? instancesOf(g, "snake")[0];
        if (target && s % 15 === 0) {
          g.mouseMove(target.x, target.y);
          g.mouseDown(1);
          g.step();
          g.mouseUp(1);
          continue;
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(maxScore).toBeGreaterThan(0);
      expect(rounds).toBeGreaterThanOrEqual(1);
      // Escape once destroys player if alive; second Escape quits.
      if (instancesOf(g, "player").length > 0) tapKey(g, 27, 2, 4);
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "retro4");
    });
  });

  // =========================================================================
  // 5. SILENTCHAIN (2 rooms: room1 profile, room0 endless swarm arena; reads spectrum)
  //    GML verified: no final wave, boss, or win state (only 1 enemy type; level
  //    rises +0.02/kill unbounded). Verifies scripted spectrum reaction on bass,
  //    background_color brightness, and bubble outline radii; grows player_piece
  //    swarm, gathers with X, fires shots with Z, chains kills, dies back to
  //    title (alpha -> 1), saves highscore file on Enter, and quits cleanly.
  // =========================================================================
  describe("silentchain", () => {
    test("launched from arcade, reacts to scripted spectrum, grows player_piece swarm & shoots/scores, dies to title saving highscore, and quits cleanly", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "silentchain");
      const g = child.game;

      expect(roomName(g)).toBe("room1");
      typeText(g, "CAT");
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 60 && roomName(g) === "room1"; i++) g.step();
      expect(roomName(g)).toBe("room0");
      expect(child.music.loaded).toEqual(["SUICIDE_loop.XM"]);
      expect(child.music.failedLoads).toEqual([]);

      const gp = instancesOf(g, "gameplay")[0]!;
      expect(gp).toBeDefined();

      // Scripted spectrum verification: compare silent vs loud bands 0..63 on gameplay.bass
      // (sum * 0.4), background_color HSV value (55 + bass * 20), and bubble outline circle radius
      // (size + bass * 2, drawn as 24 chord lines of length 2 * R * sin(pi / 24)).
      const maxChannel = (bgr: number) => Math.max(bgr & 0xff, (bgr >> 8) & 0xff, (bgr >> 16) & 0xff);
      const expectedChord = (r: number) => 2 * r * Math.sin(Math.PI / 24);
      const countChordsNear = (lens: number[], target: number) =>
        lens.filter((l) => Math.abs(l - target) < 0.05).length;

      child.music.spectrumProvider = () => 0;
      for (let i = 0; i < 120 && instancesOf(g, "bubble").length === 0; i++) g.step();
      stepN(g, 2);
      expect(child.music.spectrumCalls).toBeGreaterThan(0);
      const bubble = instancesOf(g, "bubble")[0]!;
      expect(bubble).toBeDefined();
      const bubbleSize = Number(bubble.vars.size);
      expect(Number(gp.vars.bass)).toBe(0);
      expect(maxChannel(child.gfx.lastClearColor)).toBe(55);
      expect(countChordsNear(child.gfx.lineLengths, expectedChord(bubbleSize))).toBeGreaterThanOrEqual(24);

      // Drive loud spectrum: 0.15 across bands 0..63 -> bass = 64 * 0.15 * 0.4 = 3.84 -> V = 55 + 76.8 = 132.
      child.music.spectrumProvider = (band) => (band >= 0 && band < 64 ? 0.15 : 0);
      stepN(g, 2);
      const loudBass = Number(gp.vars.bass);
      expect(loudBass).toBeCloseTo(3.84, 3);
      expect(maxChannel(child.gfx.lastClearColor)).toBeGreaterThanOrEqual(130);
      expect(countChordsNear(child.gfx.lineLengths, expectedChord(bubbleSize + loudBass * 2))).toBeGreaterThanOrEqual(
        24,
      );
      expect(countChordsNear(child.gfx.lineLengths, expectedChord(bubbleSize))).toBe(0);

      // Return spectrum to silence: bass and background brightness drop back to baseline.
      child.music.spectrumProvider = () => 0;
      stepN(g, 2);
      expect(Number(gp.vars.bass)).toBe(0);
      expect(maxChannel(child.gfx.lastClearColor)).toBe(55);

      // Enter spawns player at (320, 380).
      tapKey(g, 13, 2, 4);
      const p0 = instancesOf(g, "player")[0]!;
      expect(p0).toBeDefined();
      const startX = p0.x;

      // Arrow keys move player.
      g.keyDown(39);
      stepN(g, 15);
      g.keyUp(39);
      expect(p0.x).toBeGreaterThan(startX + 5);

      // Play through all swarm mechanics: convert enemy into player_piece swarm (>= 3 pieces),
      // gather with X, fire shots with Z, and chain kills to raise gameplay.kills and gameplay.level.
      let maxPieces = 0;
      let maxKills = 0;
      let maxLevel = 0;
      let firedShots = 0;
      let usedGather = false;
      for (let s = 0; s < 3500 && !g.ended; s++) {
        const pieces = instancesOf(g, "player_piece");
        const p = instancesOf(g, "player")[0];
        maxPieces = Math.max(maxPieces, pieces.length);
        const curKills = Number(gp.vars.kills ?? 0);
        maxKills = Math.max(maxKills, curKills);
        maxLevel = Math.max(maxLevel, Number(gp.vars.level ?? 0));
        if (!p && pieces.length === 0) {
          if (maxKills >= 10 && maxPieces >= 3 && firedShots > 0 && usedGather) break;
          tapKey(g, 13, 2, 4);
          continue;
        }
        if (curKills >= 10 && maxPieces >= 3 && firedShots > 0 && usedGather) break;

        releaseAllKeys(g);
        const enemies = instancesOf(g, "enemy").filter((e) => e.y > 0 && e.y < 460);
        const spikes = instancesOf(g, "enemy_spike").filter((sp) => sp.speed > 0);
        const lead = p ?? pieces[0]!;
        if (!p) {
          if (s % 20 < 8) {
            g.keyDown(88); // X gathers player_pieces toward centroid
            usedGather = true;
          }
          if (maxPieces >= 3) g.keyDown(90); // Z fires shots once swarm >= 3
        }
        const nearSpike = spikes.find((sp) => Math.hypot(sp.x - lead.x, sp.y - lead.y) < 40);
        if (nearSpike && !p) {
          if (lead.x < nearSpike.x) g.keyDown(37);
          else g.keyDown(39);
          if (lead.y < nearSpike.y) g.keyDown(38);
          else g.keyDown(40);
        } else if (enemies[0]) {
          const e = enemies.sort((a, b) => Math.hypot(a.x - lead.x, a.y - lead.y) - Math.hypot(b.x - lead.x, b.y - lead.y))[0]!;
          if (lead.x < e.x - 2) g.keyDown(39);
          else if (lead.x > e.x + 2) g.keyDown(37);
          if (lead.y < e.y - 2) g.keyDown(40);
          else if (lead.y > e.y + 2) g.keyDown(38);
        }
        g.step();
        if (instancesOf(g, "shot").length > 0) firedShots++;
      }
      releaseAllKeys(g);
      expect(maxPieces).toBeGreaterThanOrEqual(3);
      expect(maxKills).toBeGreaterThanOrEqual(10);
      expect(maxLevel).toBeGreaterThan(0);
      expect(firedShots).toBeGreaterThan(0);
      expect(usedGather).toBe(true);

      // Game over: drain/collide all remaining player & player_piece instances until none remain.
      for (
        let s = 0;
        s < 3000 && (instancesOf(g, "player").length > 0 || instancesOf(g, "player_piece").length > 0);
        s++
      ) {
        releaseAllKeys(g);
        g.keyDown(90); // Z shrinks player_piece size each shot until destroyed
        g.keyDown(88); // X gathers pieces
        const lead = instancesOf(g, "player")[0] ?? instancesOf(g, "player_piece")[0]!;
        const target = instancesOf(g, "enemy_spike")[0] ?? instancesOf(g, "enemy")[0];
        if (target) {
          if (lead.x < target.x) g.keyDown(39);
          else g.keyDown(37);
          if (lead.y < target.y) g.keyDown(40);
          else g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(instancesOf(g, "player").length).toBe(0);
      expect(instancesOf(g, "player_piece").length).toBe(0);

      // Wait for title ("SILENT CHAIN") alpha to fade back up -> Enter saves highscore file and restarts.
      stepN(g, 80);
      expect(Number(gp.vars.alpha)).toBeGreaterThan(0.5);
      const killsAtGameOver = Number(gp.vars.kills);
      tapKey(g, 13, 2, 4);
      expect(Number(g.globals.highscore)).toBeGreaterThanOrEqual(Math.max(maxKills, killsAtGameOver));
      expect(readStoredFile(child.storage, "highscore")).toBe(String(g.globals.highscore));
      expect(Number(gp.vars.kills)).toBe(0);
      expect(Number(gp.vars.level)).toBe(0);
      expect(instancesOf(g, "player").length).toBe(1);

      // Escape closes spectrum/music and calls game_end().
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "silentchain");
    });

    test("silentchain room sweep (seeded globals & room transitions): both rooms played 600 steps", () => {
      const { game, pack, music } = makeDirectChild("silentchain", 1);
      const visited = new Set<string>();
      for (const roomId of pack.roomOrder) {
        game.globals.name = "CAT";
        game.globals.highscore = 0;
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        if (roomName(game) === "room0") tapKey(game, 13, 2, 4);
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s % 40 < 20) game.keyDown(39);
          else {
            game.keyUp(39);
            game.keyDown(37);
          }
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(2);
      expect(music.spectrumCalls).toBeGreaterThan(1000);
    });

    test("silentchain long session with chained kills and spectrum calls", () => {
      const { launcher, host } = startLauncher(5);
      const child = launchChild(launcher, host, "silentchain");
      const g = child.game;
      typeText(g, "SIL");
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 60 && roomName(g) === "room1"; i++) g.step();
      tapKey(g, 13, 2, 4);

      let totalKills = 0;
      for (let s = 0; s < 2000 && !g.ended; s++) {
        const gp = instancesOf(g, "gameplay")[0]!;
        totalKills = Math.max(totalKills, Number(gp.vars.kills ?? 0));
        const p = instancesOf(g, "player")[0];
        if (!p) {
          if (instancesOf(g, "player_piece").length === 0) tapKey(g, 13, 2, 4);
          else g.step();
          continue;
        }
        releaseAllKeys(g);
        const enemy = instancesOf(g, "enemy").find((e) => e.y > 0 && e.y < 460) ?? instancesOf(g, "enemy")[0];
        if (enemy) {
          if (p.x < enemy.x) g.keyDown(39);
          else g.keyDown(37);
          if (p.y < enemy.y) g.keyDown(40);
          else g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(totalKills).toBeGreaterThan(0);
      expect(child.music.spectrumCalls).toBeGreaterThan(50000);
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "silentchain");
    });
  });

  // =========================================================================
  // 6. SPACEFUCK (8 rooms: Title, 10yrs, after, asteroids, planetx, game1, Story, note)
  // =========================================================================
  describe("spacefuck", () => {
    test("launched from arcade, plays full story arc through asteroids death+clear to ending, quits cleanly", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "spacefuck");
      const g = child.game;

      expect(roomName(g)).toBe("Title");
      expect(child.music.loaded).toEqual(["mega_heli.xm"]);
      expect(child.music.failedLoads).toEqual([]);

      // Title -> 10yrs -> after.
      tapKey(g, 13, 2, 4);
      expect(roomName(g)).toBe("10yrs");
      tapKey(g, 13, 2, 4);
      expect(roomName(g)).toBe("after");

      // In after: objPlayer @ (1440,1920) walks left to objSuit @ (1280,1920) -> spawns objSpaceMan & enters note.
      g.keyDown(37);
      for (let i = 0; i < 60 && roomName(g) === "after"; i++) g.step();
      g.keyUp(37);
      expect(roomName(g)).toBe("note");

      // In note: 6 Enter presses step through sprInstructions (image_index 0..5) and return to persistent after.
      for (let k = 0; k < 6; k++) tapKey(g, 13, 1, 2);
      expect(roomName(g)).toBe("after");
      expect(instancesOf(g, "objSpaceMan").length).toBe(1);

      // Fly objSpaceMan out of the cave via waypoints centered in each 64px shaft (x=1408 -> x=1216 -> y=608 -> x=1088 -> surface)
      // then left to objVehicle @ (128, 320) and press X to board.
      const exitWaypoints: [number, number][] = [
        [1408, 1856],
        [1408, 1216],
        [1632, 1216],
        [1792, 1120],
        [1792, 832],
        [1664, 832],
        [1664, 608],
        [1088, 608],
        [1088, 384],
      ];
      let wpIdx = 0;
      for (let s = 0; s < 2000 && instancesOf(g, "objSpaceMan").length > 0; s++) {
        const sm = instancesOf(g, "objSpaceMan")[0]!;
        const veh = instancesOf(g, "objVehicle")[0]!;
        releaseAllKeys(g);
        if (wpIdx < exitWaypoints.length) {
          const [wx, wy] = exitWaypoints[wpIdx]!;
          if (Math.hypot(sm.x - wx, sm.y - wy) < 48) {
            wpIdx++;
          } else {
            if (sm.x < wx - 8) g.keyDown(39);
            else if (sm.x > wx + 8) g.keyDown(37);
            if (sm.y > wy + 8 && sm.vspeed > -4) g.keyDown(38);
          }
        } else {
          // On surface: move left to objVehicle, drop onto it, press X.
          const dx = veh.x - sm.x;
          if (Math.abs(dx) < 36) {
            g.keyDown(88);
            g.step();
            g.keyUp(88);
            continue;
          }
          if (sm.x > veh.x + 12) g.keyDown(37);
          else if (sm.x < veh.x - 12) g.keyDown(39);
          if (sm.y > veh.y - 40 && sm.vspeed > -4) g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(instancesOf(g, "objSpaceMan").length).toBe(0);
      expect(instancesOf(g, "objVehicle")[0]?.vars.active).toBe(1);

      // Press C to transform spider -> ship (takes ~15 steps for animation_end transitions), then fly up out of room -> asteroids.
      tapKey(g, 67, 2, 30);
      g.keyDown(38);
      for (let i = 0; i < 120 && roomName(g) === "after"; i++) g.step();
      g.keyUp(38);
      expect(roomName(g)).toBe("asteroids");

      // First test losing a life in asteroids: steer into an asteroid -> objVehicle.dead > 0 -> room_restart().
      let hitAsteroid = false;
      let restarted = false;
      for (let s = 0; s < 500 && roomName(g) === "asteroids"; s++) {
        const veh = instancesOf(g, "objVehicle")[0]!;
        if (Number(veh.vars.dead) > 0) {
          hitAsteroid = true;
          if (Number(veh.vars.dead) <= 3) restarted = true;
          g.step();
          continue;
        }
        if (hitAsteroid && Number(veh.vars.dead) === 0) {
          restarted = true;
          break;
        }
        releaseAllKeys(g);
        const ast = instancesOf(g, "objAsteroid")[0];
        if (ast) {
          if (veh.y < ast.y - 8) g.keyDown(40);
          else if (veh.y > ast.y + 8) g.keyDown(38);
          if (veh.x < ast.x) g.keyDown(39);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(hitAsteroid).toBe(true);
      expect(restarted).toBe(true);

      // Now clear asteroids by dodging & shooting all 20 asteroids -> advances to planetx!
      for (let s = 0; s < 1500 && roomName(g) === "asteroids"; s++) {
        const veh = instancesOf(g, "objVehicle")[0]!;
        releaseAllKeys(g);
        // Shoot continuously with Z when active, and dodge incoming asteroids on our Y lane.
        if (s % 4 === 0) g.keyDown(90);
        const threat = instancesOf(g, "objAsteroid")
          .filter((a) => a.x > veh.x - 40 && a.x < veh.x + 260 && Math.abs(a.y - veh.y) < 70)
          .sort((a, b) => a.x - b.x)[0];
        if (threat) {
          if (veh.y < 240) g.keyDown(40);
          else g.keyDown(38);
        } else {
          // Stay near left edge for maximum reaction time.
          if (veh.x > 64) g.keyDown(37);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(roomName(g)).toBe("planetx");

      // planetx -> Enter -> game1!
      tapKey(g, 13, 2, 4);
      expect(roomName(g)).toBe("game1");

      // In game1: wait for objVehicle to become active, fly to the shaft at x=1072, eject with X, navigate down to objWoman @ (1472, 1920) -> Title!
      stepN(g, 25);
      const downWaypoints: [number, number][] = [
        [1088, 608],
        [1664, 608],
        [1664, 832],
        [1792, 832],
        [1792, 1120],
        [1632, 1216],
        [1408, 1216],
        [1408, 1888],
        [1472, 1920],
      ];
      let dwp = 0;
      for (let s = 0; s < 1200 && roomName(g) === "game1"; s++) {
        const veh = instancesOf(g, "objVehicle")[0];
        const sm = instancesOf(g, "objSpaceMan")[0];
        releaseAllKeys(g);
        if (veh && Number(veh.vars.active) === 1 && !sm) {
          // Eject slightly left of the shaft so objVehicle (solid=1) doesn't block the drop at x=1088.
          if (veh.x < 960) g.keyDown(39);
          else if (veh.x > 1000) g.keyDown(37);
          else g.keyDown(88);
          g.step();
          continue;
        }
        if (sm) {
          if (s % 25 === 0) g.keyDown(90);
          const [wx, wy] = downWaypoints[Math.min(dwp, downWaypoints.length - 1)]!;
          if (Math.hypot(sm.x - wx, sm.y - wy) < 48 && dwp < downWaypoints.length - 1) {
            dwp++;
          } else {
            if (sm.x < wx - 8) g.keyDown(39);
            else if (sm.x > wx + 8) g.keyDown(37);
            if (sm.y > wy + 8 && sm.vspeed > -4) g.keyDown(38);
          }
          g.step();
          continue;
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(roomName(g)).toBe("Title");
      expect(g.globals.start).toBe(2);

      // Quit via Escape -> drawer fades out and calls game_end().
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "spacefuck");
    });

    test("spacefuck room sweep (seeded globals & room transitions): all 8 rooms played 600 steps", () => {
      const { game, pack } = makeDirectChild("spacefuck", 1);
      const visited = new Set<string>();
      for (const roomId of pack.roomOrder) {
        game.globals.start = 1;
        game.globals.colors = 1;
        game.globals.surfon = 1;
        game.globals.my_background = 2;
        game.requestRoom(roomId);
        game.step();
        visited.add(roomName(game));
        for (let s = 0; s < 600 && !game.ended; s++) {
          if (s % 50 < 20) game.keyDown(39);
          else {
            game.keyUp(39);
            game.keyDown(37);
          }
          if (s % 60 === 0) game.keyDown(90);
          if (s % 60 === 2) game.keyUp(90);
          game.step();
        }
        releaseAllKeys(game);
        expect(game.ended).toBe(false);
      }
      expect(visited.size).toBe(8);
    });

    test("spacefuck long session exercising F1/F2/F3 visual modes and cave jetpack/shooting", () => {
      const { launcher, host } = startLauncher(2);
      const child = launchChild(launcher, host, "spacefuck");
      const g = child.game;
      tapKey(g, 13, 2, 4);
      tapKey(g, 13, 2, 4);
      expect(roomName(g)).toBe("after");

      // Toggle F1 (background), F2 (colors), F3 (surface mode) and verify state flips.
      const initSurf = g.globals.surfon;
      const initColors = g.globals.colors;
      tapKey(g, 114, 1, 2); // F3
      expect(g.globals.surfon).not.toBe(initSurf);
      tapKey(g, 113, 1, 2); // F2
      expect(g.globals.colors).not.toBe(initColors);
      tapKey(g, 112, 1, 2); // F1
      tapKey(g, 114, 1, 2); // F3 back on
      tapKey(g, 113, 1, 2); // F2 back on

      // Walk left to objSuit -> note -> after, and explore with jetpack + shooting.
      g.keyDown(37);
      for (let i = 0; i < 60 && roomName(g) === "after"; i++) g.step();
      g.keyUp(37);
      expect(roomName(g)).toBe("note");
      for (let k = 0; k < 6; k++) tapKey(g, 13, 1, 2);
      expect(roomName(g)).toBe("after");

      let shots = 0;
      for (let s = 0; s < 1500 && !g.ended; s++) {
        if (s % 30 < 15) g.keyDown(38);
        else g.keyUp(38);
        if (s % 80 < 40) g.keyDown(37);
        else {
          g.keyUp(37);
          g.keyDown(39);
        }
        if (s % 45 === 0) {
          g.keyDown(90);
          shots++;
        }
        if (s % 45 === 2) g.keyUp(90);
        g.step();
      }
      releaseAllKeys(g);
      expect(shots).toBeGreaterThan(20);
      expect(child.gfx.frames).toBeGreaterThan(1500);
      tapKey(g, 27, 2, 6);
      assertReturnedToLauncher(launcher, host, "spacefuck");
    });
  });
});
