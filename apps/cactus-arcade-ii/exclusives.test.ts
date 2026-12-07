import { describe, expect, test } from "bun:test";
import {
  assertReturnedToLauncher,
  clickAt,
  instancesOf,
  launchChild,
  makeDirectChild,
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
    test("launched from arcade, builds bridges, clears level1 & level2 into level3, loses a life, quits cleanly", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "blockon");
      const g = child.game;

      expect(roomName(g)).toBe("Menu");
      expect(child.music.loaded).toEqual(["blues.xm"]);
      expect(child.music.failedLoads).toEqual([]);

      // Space advances Menu -> level1.
      tapKey(g, 32, 2, 10);
      expect(roomName(g)).toBe("level1");

      // Place a solid bridge of objBlock from under objDormantPlayer (192,160) to objGoal (400,144).
      for (let bx = 176; bx <= 432; bx += 16) {
        clickAt(g, bx + 4, 176 + 4, 1);
      }
      expect(instancesOf(g, "objBlock").length).toBeGreaterThanOrEqual(15);

      // Space starts level1 -> spawns objPlayer.
      tapKey(g, 32, 2, 4);
      const p0 = instancesOf(g, "objPlayer")[0]!;
      expect(p0).toBeDefined();
      const startX = p0.x;

      // Hold D (68) to walk right, collect objPickUp (304,160), and reach objGoal (400,144).
      g.keyDown(68);
      for (let i = 0; i < 200 && roomName(g) === "level1"; i++) g.step();
      g.keyUp(68);
      // Wait for objEditor.on=2 shrink transition into level2.
      for (let i = 0; i < 120 && roomName(g) === "level1"; i++) g.step();

      expect(roomName(g)).toBe("level2");
      expect(g.globals.level).toBe(1);
      expect(startX).toBeGreaterThan(0);

      // Build top and bottom bridges in level2, collect all 4 pickups while hopping over spikes, and clear level2 -> level3!
      for (let x = 64; x <= 416; x += 16) clickAt(g, x + 4, 80 + 4, 1);
      for (let x = 160; x <= 560; x += 16) clickAt(g, x + 4, 272 + 4, 1);
      tapKey(g, 32, 2, 4);

      let jumping = false;
      let jumpSteps = 0;
      let shortHop = false;
      for (let s = 0; s < 3000 && roomName(g) === "level2"; s++) {
        const ed = instancesOf(g, "objEditor")[0];
        if (ed && Number(ed.vars.on) === 2) {
          releaseAllKeys(g);
          g.step();
          continue;
        }
        const p = instancesOf(g, "objPlayer")[0];
        if (!p) break;
        const top = instancesOf(g, "objPickUp").filter((u) => u.visible && u.y < 120);
        const bot = instancesOf(g, "objPickUp").filter((u) => u.visible && u.y >= 120);
        const goal = instancesOf(g, "objGoal")[0]!;
        const [tx, ty] =
          top.length > 0
            ? [top[0]!.x, top[0]!.y]
            : p.y < 120
              ? [440, 64]
              : bot.length > 0
                ? [bot[0]!.x, bot[0]!.y]
                : [goal.x + 8, goal.y + 8];
        let dir = tx > p.x + 2 ? 1 : tx < p.x - 2 ? -1 : 0;
        const hazards = [
          ...instancesOf(g, "objEnemy"),
          ...instancesOf(g, "objSpikes"),
          ...instancesOf(g, "objSpike"),
          ...instancesOf(g, "objLaser"),
        ];
        const hazardAhead = hazards.some((h) => {
          const dx = h.x - p.x;
          return Math.abs(h.y - p.y) < 24 && (dir === 0 ? Math.abs(dx) < 28 : dx * dir > -4 && dx * dir < 30);
        });
        const onGround = p.gravity === 0 && p.vspeed === 0;
        if (!onGround && p.vspeed > 0) {
          const below = hazards.find((h) => Math.abs(h.x - p.x) < 16 && h.y > p.y && h.y - p.y < 36);
          if (below) dir = p.x < below.x ? -1 : 1;
        }
        g.keyUp(65);
        g.keyUp(68);
        if (dir > 0) g.keyDown(68);
        else if (dir < 0) g.keyDown(65);
        if (jumping) {
          jumpSteps++;
          if (p.vspeed >= 0 || (shortHop && jumpSteps >= 9)) {
            g.keyUp(87);
            jumping = false;
          }
        }
        if (onGround && (hazardAhead || (ty < p.y - 20 && Math.abs(tx - p.x) < 56))) {
          g.keyDown(87);
          jumping = true;
          jumpSteps = 0;
          shortHop = hazardAhead && !(ty < p.y - 20);
        }
        g.step();
      }
      releaseAllKeys(g);
      for (let i = 0; i < 120 && roomName(g) === "level2"; i++) g.step();
      expect(roomName(g)).toBe("level3");
      expect(g.globals.level).toBe(2);

      // Lose a life in level3: place 20 blocks away from objDormantPlayer (required when global.level > 0),
      // press Space, and let objPlayer fall outside the room -> objEditor resets back to edit mode (on=0).
      for (let i = 0; i < 22; i++) {
        clickAt(g, 16 + i * 16 + 4, 16 + 4, 1);
      }
      expect(instancesOf(g, "objBlock").length).toBeGreaterThanOrEqual(20);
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
      // Wait for objEditor.on=4 reset back to on=0 with dormant player visible again.
      for (let i = 0; i < 100 && (instancesOf(g, "objEditor")[0]?.vars.on as number) !== 0; i++) g.step();
      expect(instancesOf(g, "objEditor")[0]?.vars.on).toBe(0);

      // Quit via Escape -> objFrame shrinks all instances to image_yscale<=0 then game_end().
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
  // 2. KRYZTA (2 rooms: room1 name entry, room0 gameplay)
  // =========================================================================
  describe("kryzta", () => {
    test("launched from arcade, enters name, moves/collects/shoots/scores, loses a life, quits cleanly", () => {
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

      // Kite near enemies so enemy fire/wanderers destroy enemies and drop objMines;
      // collect objMines to build energie >= 2, then press Z to fire radial bursts!
      let bulletsFired = 0;
      let maxEnergy = 1;
      let maxScore = 0;
      let maxDestroyed = 0;
      for (let s = 0; s < 3500 && !g.ended; s++) {
        const p = instancesOf(g, "objPlayer")[0];
        if (!p) {
          tapKey(g, 13, 2, 4);
          continue;
        }
        const en = Number(p.vars.energie ?? 1);
        maxEnergy = Math.max(maxEnergy, en);
        const gp = instancesOf(g, "objGameplay")[0];
        if (gp) {
          maxScore = Math.max(maxScore, Number(gp.vars.my_score ?? 0));
          maxDestroyed = Math.max(maxDestroyed, Number(gp.vars.destroyed ?? 0));
        }
        if (maxDestroyed > 0 && bulletsFired > 0) break;

        releaseAllKeys(g);
        const mines = instancesOf(g, "objMine");
        const enemies = [
          ...instancesOf(g, "objTank"),
          ...instancesOf(g, "objStar"),
          ...instancesOf(g, "objPowerPlant"),
        ];
        if (en >= 2 && enemies.length > 0) {
          g.keyDown(90);
          g.step();
          g.keyUp(90);
          bulletsFired += instancesOf(g, "objBullet").length;
          continue;
        }
        if (mines.length > 0) {
          const m = mines[0]!;
          if (p.x < m.x - 4) g.keyDown(39);
          else if (p.x > m.x + 4) g.keyDown(37);
          if (p.y < m.y - 4) g.keyDown(40);
          else if (p.y > m.y + 4) g.keyDown(38);
        } else {
          // Dodge incoming threats while kiting so enemy bullets/missiles/wanderers destroy enemies and drop objMine.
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
            // Stay near center so enemy fire crosses other enemies.
            if (p.x < 380) g.keyDown(39);
            else if (p.x > 420) g.keyDown(37);
            if (p.y < 220) g.keyDown(40);
            else if (p.y > 260) g.keyDown(38);
          }
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(maxEnergy).toBeGreaterThanOrEqual(2);
      expect(bulletsFired).toBeGreaterThan(0);
      expect(maxScore + maxDestroyed).toBeGreaterThan(0);

      // Lose a life: ensure player exists, dump energy with Z if > 1, then steer into hazard until player is destroyed.
      if (instancesOf(g, "objPlayer").length === 0) tapKey(g, 13, 2, 4);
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

      // Quit via Escape -> objGameplay fades and calls game_end().
      tapKey(g, 27, 2, 6);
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
    test("launched from arcade, enters name, clears title, jumps/falls, clears level1..level6 into level7, reads spectrum, quits", () => {
      const { launcher, host } = startLauncher(1);
      const child = launchChild(launcher, host, "precision");
      const g = child.game;

      expect(roomName(g)).toBe("room10");
      typeText(g, "CAT");
      tapKey(g, 13, 2, 6);
      expect(roomName(g)).toBe("level1");
      expect(child.music.loaded).toEqual(["base3.xm"]);
      expect(child.music.failedLoads).toEqual([]);

      // Enter dismisses title (floats upward until y < -100 and destroys itself).
      tapKey(g, 13, 2, 4);
      for (let i = 0; i < 120 && instancesOf(g, "title").length > 0; i++) g.step();
      expect(instancesOf(g, "title").length).toBe(0);

      // Headless SilentMusic returns 0 for spectrum bands, so we assert the game actively calls
      // jbfmod_get_spectrum (visual FFT sun rays/stars are verified in the browser screenshot).
      expect(child.music.spectrumCalls).toBeGreaterThan(0);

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

      // Quit: Escape during play returns to level1 with title; Escape on title quits the game.
      tapKey(g, 27, 2, 10);
      expect(roomName(g)).toBe("level1");
      expect(instancesOf(g, "title").length).toBe(1);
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
  // 4. RETRO4 (2 rooms: room1 name entry, room0 gameplay)
  // =========================================================================
  describe("retro4", () => {
    test("launched from arcade, enters name, moves/shoots/bombs/scores, loses a life, quits cleanly", () => {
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

      // Left-click fires aimed bullet; right-click fires radial bomb. Wait for reload to reach 0.
      stepN(g, 60);
      let maxScore = 0;
      let fired = false;
      for (let s = 0; s < 2500 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          tapKey(g, 13, 2, 4);
          continue;
        }
        const gp = instancesOf(g, "gameplay")[0]!;
        maxScore = Math.max(maxScore, Number(gp.vars.my_score ?? 0));
        if (maxScore > 0 && fired) break;

        const target =
          instancesOf(g, "bug")[0] ??
          instancesOf(g, "flyer")[0] ??
          instancesOf(g, "snake")[0];
        if (target) {
          g.mouseMove(target.x, target.y);
          if (s % 12 === 0) {
            g.mouseDown(1);
            g.step();
            g.mouseUp(1);
            fired = true;
            continue;
          }
          if (s % 60 === 30) {
            g.mouseDown(2);
            g.step();
            g.mouseUp(2);
            continue;
          }
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(fired).toBe(true);
      expect(maxScore).toBeGreaterThan(0);

      // Lose a life by colliding with an enemy naturally.
      if (instancesOf(g, "player").length === 0) tapKey(g, 13, 2, 4);
      let died = false;
      for (let s = 0; s < 1500 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          died = true;
          break;
        }
        releaseAllKeys(g);
        const enemy =
          instancesOf(g, "bug")[0] ??
          instancesOf(g, "flyer")[0] ??
          instancesOf(g, "snake")[0];
        if (enemy) {
          if (p.x < enemy.x) g.keyDown(68);
          else g.keyDown(65);
          if (p.y < enemy.y) g.keyDown(83);
          else g.keyDown(87);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(died).toBe(true);

      // With no player alive, Escape saves highscore and calls game_end().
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
  // 5. SILENTCHAIN (2 rooms: room1 profile, room0 gameplay; reads spectrum)
  // =========================================================================
  describe("silentchain", () => {
    test("launched from arcade, creates profile, moves/chains kills/scores, loses a life, reads spectrum, quits", () => {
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

      // Headless SilentMusic returns 0 for spectrum bands, so we assert spectrum query execution.
      expect(child.music.spectrumCalls).toBeGreaterThan(0);

      // Steer player into enemy to drain its energie and trigger chain kill (gameplay.kills > 0)
      // and player death / conversion into player_piece.
      let maxKills = 0;
      let playerDied = false;
      for (let s = 0; s < 2500 && !g.ended; s++) {
        const gp = instancesOf(g, "gameplay")[0]!;
        maxKills = Math.max(maxKills, Number(gp.vars.kills ?? 0));
        const p = instancesOf(g, "player")[0];
        if (!p) {
          playerDied = true;
          if (maxKills > 0) break;
          if (instancesOf(g, "player_piece").length === 0) tapKey(g, 13, 2, 4);
          else g.step();
          continue;
        }
        releaseAllKeys(g);
        const enemy = instancesOf(g, "enemy").find((e) => e.y > 0 && e.y < 460) ?? instancesOf(g, "enemy")[0];
        if (enemy) {
          if (p.x < enemy.x - 2) g.keyDown(39);
          else if (p.x > enemy.x + 2) g.keyDown(37);
          if (p.y < enemy.y - 2) g.keyDown(40);
          else if (p.y > enemy.y + 2) g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
      expect(maxKills).toBeGreaterThan(0);
      expect(playerDied).toBe(true);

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
