import { describe, expect, test } from "bun:test";
import {
  expectLauncherResumed,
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

describe("cactus-arcade: retro (bundle-only)", () => {
  test("natural progression: profile creation, keyboard controls, shooting/missiles, scoring, death saving highscore, and quitting to launcher", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 1);

    setupProfileAndStartKeyboard(c);
    const gp = c.one("gameplay")!;
    const p = c.one("player_keyboard")!;

    // Verify movement left/right.
    const x0 = p.x;
    c.game.keyDown(VK_RIGHT);
    c.steps(15);
    c.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Verify bullets (Z) and missiles (X) fire.
    c.game.keyDown(VK_Z);
    c.steps(8);
    c.game.keyUp(VK_Z);
    expect(c.all("bullet").length).toBeGreaterThan(0);

    c.tap(VK_X);
    expect(c.all("missile").length).toBeGreaterThan(0);

    // Aim at enemies high on screen and dodge low ones until score rises while alive.
    let maxScore = 0;
    for (let s = 0; s < 3000; s++) {
      const pl = c.one("player_keyboard");
      if (!pl) break;
      const enemies = c.all("enemy1").concat(c.all("enemy2"), c.all("enemy3"));
      const danger = enemies.find((e) => e.y > 380 && Math.abs(e.x - pl.x) < 60);
      const target = enemies.find((e) => e.y <= 380);
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (danger) {
        if (pl.x <= danger.x) c.game.keyDown(VK_LEFT);
        else c.game.keyDown(VK_RIGHT);
      } else if (target) {
        if (pl.x < target.x - 10) c.game.keyDown(VK_RIGHT);
        else if (pl.x > target.x + 10) c.game.keyDown(VK_LEFT);
      }
      if (s % 4 < 2) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      if (s % 55 === 0) c.tap(VK_X);
      c.game.step();
      const sc = Number(gp.vars.gamescore ?? 0);
      if (sc > maxScore) maxScore = sc;
      if (maxScore >= 100) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(c.one("player_keyboard")).toBeDefined();
    expect(maxScore).toBeGreaterThanOrEqual(100);
    const scoreBeforeDeath = Number(gp.vars.gamescore);

    // Steer into an enemy to lose a life (player_keyboard destroyed -> highscore saved -> back to menu).
    let died = false;
    for (let s = 0; s < 3000 && !died; s++) {
      const pl = c.one("player_keyboard");
      if (!pl) {
        died = true;
        break;
      }
      const enemy = c.all("enemy1").concat(c.all("enemy2"), c.all("enemy3"))
        .sort((a, b) => b.y - a.y)[0];
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (enemy) {
        if (pl.x < enemy.x - 4) c.game.keyDown(VK_RIGHT);
        else if (pl.x > enemy.x + 4) c.game.keyDown(VK_LEFT);
      }
      c.game.step();
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    expect(died).toBe(true);
    expect(c.one("player_keyboard")).toBeUndefined();
    expect(Number(gp.vars.highscore)).toBeGreaterThanOrEqual(scoreBeforeDeath);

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

  test("long session: 10000 steps of scripted play with milestones (scoring, upgrades/powerups, deaths, restart)", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "retro", 3);
    setupProfileAndStartKeyboard(c);

    const gp = c.one("gameplay")!;
    let maxScore = 0;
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
        const target = c.one("upgrade") ?? c.one("pu") ?? enemies[0];
        c.game.keyUp(VK_LEFT);
        c.game.keyUp(VK_RIGHT);
        if (target) {
          if (pl.x < target.x - 10) c.game.keyDown(VK_RIGHT);
          else if (pl.x > target.x + 10) c.game.keyDown(VK_LEFT);
        }
        if (s % 5 < 3) c.game.keyDown(VK_Z);
        else c.game.keyUp(VK_Z);
        if (s % 90 === 0) c.tap(VK_X);
      }
      c.game.step();
      const sc = Number(gp.vars.gamescore ?? 0);
      if (sc > maxScore) maxScore = sc;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);

    expect(c.game.ended).toBe(false);
    expect(sawEnemy).toBe(true);
    expect(maxScore).toBeGreaterThan(0);
    expect(deaths).toBeGreaterThan(0);
    expect(restarts).toBeGreaterThan(0);

    // Quit via Escape and verify launcher resumes.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 60_000);
});
