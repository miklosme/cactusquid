import { describe, expect, test } from "bun:test";
import {
  expectLauncherResumed,
  MB_LEFT,
  MB_RIGHT,
  readStoredFile,
  selectAndLaunch,
  startLauncher,
  VK_DOWN,
  VK_ENTER,
  VK_ESCAPE,
  VK_LEFT,
  VK_RIGHT,
  VK_UP,
  VK_X,
  VK_Z,
  type LaunchedChild,
} from "./harness.ts";

function setupProfileAndStartKeyboard(c: LaunchedChild): void {
  expect(c.room()).toBe("gameplay");
  expect(c.one("setup_profile")).toBeDefined();
  // Enter profile name (> 1 char) and press Enter -> creates gameplay.
  for (const ch of "CACTUS") c.tap(ch.charCodeAt(0), ch);
  c.tap(VK_ENTER);
  expect(c.one("setup_profile")).toBeUndefined();
  const gp = c.one("gameplay")!;
  expect(gp).toBeDefined();
  expect(c.game.globals.playername).toBe("CACTUS");

  // Switch controls from MOUSE (0) to KEYBOARD (1): Down -> Enter -> Up -> Enter.
  c.tap(VK_DOWN);
  expect(gp.vars.select).toBe(1);
  c.tap(VK_ENTER);
  expect(gp.vars.controls).toBe(1);
  c.tap(VK_UP);
  expect(gp.vars.select).toBe(0);
  c.tap(VK_ENTER);
  expect(c.one("player_keyboard")).toBeDefined();
}

// GML verified: retro is a single-room endless arena (no final wave, boss, or win state).
// Difficulty scales via gameplay.level from 60 down to a hard floor of 10 (-0.25/kill, 200 kills),
// and weapon upgrades top out at powerup=2 (triple spread shot, 4 missiles, max 5000 bullets).
describe("cactus-arcade: retro (bundle-only)", () => {
  test("natural progression: profile creation, all 3 music tracks, plays to difficulty floor (level=10) & max weapon tier (powerup=2), dies saving retro2.bh to title, and quits to launcher", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 1);

    expect(c.room()).toBe("gameplay");
    expect(c.one("setup_profile")).toBeDefined();
    for (const ch of "CACTUS") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    expect(c.one("setup_profile")).toBeUndefined();
    const gp = c.one("gameplay")!;
    expect(gp).toBeDefined();
    expect(c.game.globals.playername).toBe("CACTUS");

    // Cycle MUSIC option (select=2) twice so all 3 module tracks load cleanly.
    c.tap(VK_DOWN);
    c.tap(VK_DOWN);
    expect(gp.vars.select).toBe(2);
    c.tap(VK_ENTER);
    c.tap(VK_ENTER);
    expect([...new Set(c.music.loaded)].sort()).toEqual(["c64_v2.mod", "death.xm", "digitalb.mod"]);
    expect(c.music.failedLoads).toEqual([]);

    // Return to START GAME (select=0) with default MOUSE controls -> spawns player_mouse.
    c.tap(VK_UP);
    c.tap(VK_UP);
    expect(gp.vars.select).toBe(0);
    expect(gp.vars.controls).toBe(0);
    c.tap(VK_ENTER);
    expect(c.one("player_mouse")).toBeDefined();

    // Play continuously by input alone to both hard caps:
    // - gameplay.level === 10 (max enemy spawn rate, speed, and HP after 200 kills)
    // - player_mouse.powerup === 2 (max weapon tier: triple spread shot + 4 missiles per shot)
    const midX = c.game.window.displayWidth / 2;
    const seenEnemies = new Set<string>();
    let minLevel = Number(gp.vars.level);
    let maxPowerup = 0;
    let maxUlevel = 0;
    let maxScore = 0;
    let firedTier2Spread = false;
    let firedTier2Missiles = false;

    for (let s = 0; s < 40000 && !c.game.ended; s++) {
      const pl = c.one("player_mouse");
      if (!pl) break;
      const lv = Number(gp.vars.level);
      minLevel = Math.min(minLevel, lv);
      const pw = Number(pl.vars.powerup ?? 0);
      maxPowerup = Math.max(maxPowerup, pw);
      maxUlevel = Math.max(maxUlevel, Number(gp.vars.ulevel ?? 0));
      maxScore = Math.max(maxScore, Number(gp.vars.gamescore ?? 0));
      for (const name of ["enemy1", "enemy2", "enemy3"]) {
        if (c.all(name).length > 0) seenEnemies.add(name);
      }
      if (lv <= 10 && pw >= 2 && firedTier2Spread && firedTier2Missiles && seenEnemies.size === 3) break;

      const enemies = [...c.all("enemy1"), ...c.all("enemy2"), ...c.all("enemy3")];
      const pickup = c.one("upgrade") ?? c.one("pu");

      const colSafe = (x: number, horizon = 35) => {
        let safe = horizon;
        for (const e of enemies) {
          if (Math.abs(e.x - x) >= 54) continue;
          if (e.y > pl.y + 48) continue;
          if (e.y >= pl.y - 48) return 0;
          const tHit = (pl.y - 48 - e.y) / Math.max(0.1, e.vspeed);
          if (tHit < safe) safe = tHit;
        }
        return safe;
      };

      const shootable = enemies.filter((e) => e.y > 0 && e.y <= pl.y - 160).sort((a, b) => b.y - a.y);
      const wantX = pickup
        ? Math.max(48, Math.min(752, pickup.x))
        : shootable[0]
          ? Math.max(100, Math.min(700, shootable[0].x))
          : 400;

      let targetX = wantX;
      const reqSafe = pickup ? 12 : 32;
      if (colSafe(targetX, reqSafe) < reqSafe) {
        let bestCol = pl.x;
        let bestScore = -1e9;
        for (let cx = 48; cx <= 752; cx += 16) {
          const sCol = colSafe(cx, 35);
          const score = sCol * 100 - Math.abs(cx - wantX) * 0.5 - Math.abs(cx - pl.x) * 0.8;
          if (score > bestScore) {
            bestScore = score;
            bestCol = cx;
          }
        }
        targetX = bestCol;
      }

      let bestVx = 0;
      let bestSafe = -1;
      let bestDist = 1e9;
      for (let candVx = -10; candVx <= 10; candVx += 2) {
        const x = pl.x + candVx;
        if (x < 32 || x > 768) continue;
        const sStep = Math.min(12, colSafe(x, 12));
        const dist = Math.abs(x - targetX);
        if (sStep > bestSafe || (sStep === bestSafe && dist < bestDist)) {
          bestSafe = sStep;
          bestDist = dist;
          bestVx = candVx;
        }
      }

      const deltaVx = bestVx - pl.hspeed;
      c.game.mouseMove(midX + deltaVx * 30, 300);

      const mag = Number(pl.vars.mag ?? 0);
      const missileCost = pw === 0 ? 50 : pw === 1 ? 100 : 250;
      const missileCap = pw === 0 ? 4 : pw === 1 ? 9 : 21;

      if (pw === 2 && !firedTier2Spread && Number(pl.vars.reload ?? 0) === 0 && mag > 10) {
        const before = c.all("bullet").length;
        c.game.mouseDown(MB_LEFT);
        c.game.step();
        c.game.mouseUp(MB_LEFT);
        if (c.all("bullet").length >= before + 3) firedTier2Spread = true;
        continue;
      }
      if (enemies.length > 0 && mag > missileCost + 10 && c.all("missile").length < missileCap) {
        const mBefore = c.all("missile").length;
        c.game.mouseUp(MB_LEFT);
        c.game.mouseDown(MB_RIGHT);
        c.game.step();
        c.game.mouseUp(MB_RIGHT);
        if (pw === 2 && c.all("missile").length >= mBefore + 4) firedTier2Missiles = true;
        continue;
      }
      const alignedEnemy = enemies.some((e) => e.y > 0 && e.y < pl.y - 30 && Math.abs(e.x - pl.x) < 26);
      if (alignedEnemy && mag > missileCost + 30) c.game.mouseDown(MB_LEFT);
      else c.game.mouseUp(MB_LEFT);
      c.game.step();
    }
    c.game.mouseUp(MB_LEFT);
    c.game.mouseUp(MB_RIGHT);

    expect(c.one("player_mouse")).toBeDefined();
    expect([...seenEnemies].sort()).toEqual(["enemy1", "enemy2", "enemy3"]);
    expect(minLevel).toBe(10);
    expect(Number(gp.vars.level)).toBe(10);
    expect(maxPowerup).toBe(2);
    expect(maxUlevel).toBeGreaterThanOrEqual(11);
    expect(firedTier2Spread).toBe(true);
    expect(firedTier2Missiles).toBe(true);
    expect(maxScore).toBeGreaterThanOrEqual(10000);
    const scoreBeforeDeath = Number(gp.vars.gamescore);

    // Game over: steer into an enemy -> player_mouse destroyed -> saves gamescore*768 into retro2.bh -> returns to menu.
    let died = false;
    for (let s = 0; s < 3000 && !died; s++) {
      const pl = c.one("player_mouse");
      if (!pl) {
        died = true;
        break;
      }
      const enemy = c
        .all("enemy1")
        .concat(c.all("enemy2"), c.all("enemy3"))
        .sort((a, b) => b.y - a.y)[0];
      if (enemy) {
        const wantVx = Math.max(-10, Math.min(10, enemy.x - pl.x));
        c.game.mouseMove(midX + (wantVx - pl.hspeed) * 30, 300);
      }
      c.game.step();
    }
    expect(died).toBe(true);
    expect(c.one("player_mouse")).toBeUndefined();
    expect(Number(gp.vars.highscore)).toBeGreaterThanOrEqual(scoreBeforeDeath);
    expect(Number(gp.vars.homing)).toBe(0);
    expect(Number(gp.vars.time_slow)).toBe(0);
    expect(Number(gp.vars.bounce)).toBe(0);
    const savedRaw = readStoredFile(c.storage, "retro2.bh");
    expect(savedRaw).not.toBeNull();
    expect(savedRaw!.split(/\r?\n/)[0]).toBe(String(Number(gp.vars.highscore) * 768));

    // Quit via menu QUIT option (select=5) and verify launcher resumes.
    for (let k = 0; k < 6 && Number(gp.vars.select) !== 5; k++) c.tap(VK_DOWN);
    expect(gp.vars.select).toBe(5);
    c.tap(VK_ENTER);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("room sweep: every room entered and played 600 steps", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 2);
    expect(c.pack.roomOrder.length).toBe(1);
    expect(c.room()).toBe("gameplay");
    setupProfileAndStartKeyboard(c);

    for (let s = 0; s < 600; s++) {
      if (!c.one("player_keyboard")) c.tap(VK_ENTER);
      if (s % 40 === 0) { c.game.keyUp(VK_RIGHT); c.game.keyDown(VK_LEFT); }
      if (s % 40 === 20) { c.game.keyUp(VK_LEFT); c.game.keyDown(VK_RIGHT); }
      if (s % 6 < 3) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      if (s % 70 === 0) c.tap(VK_X);
      c.game.step();
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(c.game.ended).toBe(false);

    // Quit via Escape and verify launcher resumes.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  });

  test("alternate controls (mouse) and Escape ending the game before gameplay's Escape handler", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 4);

    expect(c.pack.settings.escCloseGame).toBe(true);
    for (const ch of "CACTUS") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    const gp = c.one("gameplay")!;
    expect(gp).toBeDefined();
    // Default controls=0 (MOUSE); pressing Enter on START GAME spawns player_mouse.
    expect(gp.vars.controls).toBe(0);
    c.tap(VK_ENTER);
    const pm = c.one("player_mouse")!;
    expect(pm).toBeDefined();
    expect(c.one("player_keyboard")).toBeUndefined();

    // Move mouse right of display center -> player_mouse accelerates right.
    const x0 = pm.x;
    for (let i = 0; i < 10; i++) {
      c.game.mouseMove(c.game.window.displayWidth / 2 + 120, 300);
      c.game.step();
    }
    expect(pm.x).toBeGreaterThan(x0 + 5);

    // Left mouse button fires bullets; right mouse button fires missiles.
    c.game.mouseDown(MB_LEFT);
    c.steps(6);
    c.game.mouseUp(MB_LEFT);
    expect(c.all("bullet").length).toBeGreaterThan(0);

    c.game.mouseDown(MB_RIGHT);
    c.steps(2);
    c.game.mouseUp(MB_RIGHT);
    expect(c.all("missile").length).toBeGreaterThan(0);

    // Pressing Escape while player_mouse is alive triggers GM's escCloseGame at the top of frame(),
    // ending retro immediately before gameplay's keypress escape handler can destroy the player.
    expect(c.one("player_mouse")).toBeDefined();
    c.tap(VK_ESCAPE);
    expect(c.game.ended).toBe(true);
    expect(c.one("player_mouse")).toBeDefined();
    expectLauncherResumed(launcher, gfx, host, c);
  });

  test("long session: 10000 steps of scripted play with milestones (scoring, upgrades/powerups, deaths, restart)", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 3);
    setupProfileAndStartKeyboard(c);

    const gp = c.one("gameplay")!;
    let maxScore = 0;
    let maxUlevel = 0;
    let maxBullets = 200;
    let sawPuEffect = false;
    let deaths = 0;
    let restarts = 0;
    let sawEnemy = false;
    let wasAlive = true;

    for (let s = 0; s < 10000; s++) {
      const pl = c.one("player_keyboard");
      if (!pl) {
        if (wasAlive) deaths++;
        wasAlive = false;
        if (s % 30 === 0) {
          c.tap(VK_ENTER);
          if (c.one("player_keyboard")) {
            wasAlive = true;
            restarts++;
          }
        }
      } else {
        const enemies = c.all("enemy1").concat(c.all("enemy2"), c.all("enemy3"));
        if (enemies.length > 0) sawEnemy = true;
        const pickup = c.one("upgrade") ?? c.one("pu");
        const danger = enemies.find((e) => e.y > 430 && Math.abs(e.x - pl.x) < 48);
        const target = pickup ?? enemies.find((e) => e.y <= 430) ?? enemies[0];
        c.game.keyUp(VK_LEFT);
        c.game.keyUp(VK_RIGHT);
        if (danger) {
          if (pl.x <= danger.x) c.game.keyDown(VK_LEFT);
          else c.game.keyDown(VK_RIGHT);
        } else if (target) {
          // Damp horizontal momentum so player_keyboard (friction=0.05) settles under falling pickups.
          const predX = pl.x + pl.hspeed * 8;
          if (predX < target.x - 4) c.game.keyDown(VK_RIGHT);
          else if (predX > target.x + 4) c.game.keyDown(VK_LEFT);
        }
        if (s % 5 < 3) c.game.keyDown(VK_Z);
        else c.game.keyUp(VK_Z);
        if (s % 90 === 0) c.tap(VK_X);

        const bullets = Number(pl.vars.bullets ?? 200);
        if (bullets > maxBullets) maxBullets = bullets;
        if (
          Number(gp.vars.bounce ?? 0) > 0 ||
          Number(gp.vars.homing ?? 0) > 0 ||
          Number(gp.vars.time_slow ?? 0) > 0 ||
          Number(pl.vars.target ?? 0) > 0
        ) {
          sawPuEffect = true;
        }
      }
      c.game.step();
      const sc = Number(gp.vars.gamescore ?? 0);
      if (sc > maxScore) maxScore = sc;
      const ul = Number(gp.vars.ulevel ?? 0);
      if (ul > maxUlevel) maxUlevel = ul;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);

    expect(c.game.ended).toBe(false);
    expect(sawEnemy).toBe(true);
    expect(maxScore).toBeGreaterThan(0);
    expect(maxUlevel).toBeGreaterThanOrEqual(1);
    expect(maxBullets).toBeGreaterThan(200);
    expect(sawPuEffect).toBe(true);
    expect(deaths).toBeGreaterThan(0);
    expect(restarts).toBeGreaterThan(0);

    // Quit via Escape and verify launcher resumes.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 60_000);
});
