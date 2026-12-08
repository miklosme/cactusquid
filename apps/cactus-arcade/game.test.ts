import { describe, expect, test } from "bun:test";
import {
  childPacks,
  expectLauncherResumed,
  launcherPack,
  MB_LEFT,
  MB_RIGHT,
  selectAndLaunch,
  startLauncher,
  VK_A,
  VK_ALT,
  VK_C,
  VK_D,
  VK_DOWN,
  VK_ENTER,
  VK_ESCAPE,
  VK_F1,
  VK_F4,
  VK_LEFT,
  VK_RIGHT,
  VK_S,
  VK_SPACE,
  VK_UP,
  VK_W,
  VK_X,
  VK_Z,
} from "./harness.ts";

describe("cactus-arcade launcher and packs", () => {
  test("launcher and all 17 child packs build cleanly", () => {
    expect(launcherPack.unsupported).toEqual([]);
    expect(childPacks.size).toBe(17);
    for (const { pack } of childPacks.values()) {
      expect(pack.unsupported).toEqual([]);
    }
  });

  test("launcher selection, fade hand-over, return cooldown, and Alt+F4 exit", () => {
    const { launcher, gfx, host, ended } = startLauncher(2);
    // Launch two different shelf entries (first and last) to exercise scrolling both ways.
    const c1 = selectAndLaunch(launcher, gfx, host, "trash", 1);
    // Wait for introtext to spawn its first letter, then Enter skips to room0.
    for (let i = 0; i < 150 && !c1.one("letter"); i++) c1.game.step();
    c1.tap(VK_ENTER);
    for (let i = 0; i < 200 && c1.room() === "room2"; i++) c1.game.step();
    expect(c1.room()).toBe("room0");
    c1.tap(VK_ESCAPE); // name="" -> game_end()
    expectLauncherResumed(launcher, gfx, host, c1);

    const c2 = selectAndLaunch(launcher, gfx, host, "xwung", 1);
    c2.tap(VK_ESCAPE); // name="" -> game_end()
    expectLauncherResumed(launcher, gfx, host, c2);

    expect(host.history).toEqual(["trash", "xwung"]);

    // Alt+F4 exits the launcher itself.
    launcher.keyDown(VK_ALT);
    launcher.keyDown(VK_F4);
    launcher.step();
    launcher.keyUp(VK_F4);
    launcher.keyUp(VK_ALT);
    expect(ended()).toBe(true);
    expect(launcher.ended).toBe(true);
  });
});

describe("cactus-arcade children (differs from standalone)", () => {
  test("trash: introtext, name prompt, ship controls, burning trash for score, overheat death, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "trash", 1);

    // Bundle-specific introtext room2 -> wait for first letter, Enter skips to room0.
    expect(c.room()).toBe("room2");
    expect(c.one("introtext")).toBeDefined();
    for (let i = 0; i < 150 && !c.one("letter"); i++) c.game.step();
    c.tap(VK_ENTER);
    for (let i = 0; i < 200 && c.room() === "room2"; i++) c.game.step();
    expect(c.room()).toBe("room0");

    // Bundle-specific name prompt -> type name + Enter, then Enter to spawn player1.
    for (const ch of "CACTUS") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    const gp = c.one("gameplay")!;
    expect(gp.vars.name).toBe("CACTUS");
    c.tap(VK_ENTER);
    c.steps(2);
    const p = c.one("player1")!;
    expect(p).toBeDefined();

    // Move right and burn with Z.
    const x0 = p.x;
    c.game.keyDown(VK_RIGHT);
    c.game.keyDown(VK_Z);
    c.steps(10);
    c.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);
    expect(c.names()).toContain("shot");

    // Track enemies and burn them to raise score.
    let maxScore = 0;
    for (let s = 0; s < 2500; s++) {
      const pl = c.one("player1");
      if (!pl) break;
      const target = c.all("enemy1").find((e) => e.vars.start === 1) ?? c.one("enemy1") ?? c.one("big_enemy");
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (target) {
        if (pl.x < target.x - 8) c.game.keyDown(VK_RIGHT);
        else if (pl.x > target.x + 8) c.game.keyDown(VK_LEFT);
      }
      if (pl.image_speed < 0.8) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      c.game.step();
      const sc = Number(gp.vars.myscore ?? 0);
      if (sc > maxScore) maxScore = sc;
      if (maxScore > 0) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    expect(maxScore).toBeGreaterThan(0);

    // Overheat player with Z+X -> player destroyed (life lost).
    if (c.one("player1")) {
      c.game.keyDown(VK_Z);
      c.game.keyDown(VK_X);
      for (let i = 0; i < 400 && c.one("player1"); i++) c.game.step();
      c.game.keyUp(VK_Z);
      c.game.keyUp(VK_X);
    }
    expect(c.one("player1")).toBeUndefined();

    // Quit via Escape on title -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("clean: splash, intro, title, ship/map select, shooting for score, life lost, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "clean", 1);

    // 1. room7 sponsor splash -> game room.
    expect(c.room()).toBe("room7");
    for (let i = 0; i < 900 && c.room() === "room7"; i++) c.game.step();
    expect(c.room()).toBe("game");

    // 2. Skip intro -> title -> player_select (ship 1 = player2) -> map -> new_area -> play.
    c.steps(5);
    c.tap(VK_ENTER);
    for (let i = 0; i < 200 && c.one("intro"); i++) c.game.step();
    c.tap(VK_ENTER);
    for (let i = 0; i < 200 && !c.one("player_select"); i++) c.game.step();
    c.steps(35);
    c.tap(VK_RIGHT);
    c.steps(40);
    c.tap(VK_ENTER);
    for (let i = 0; i < 100 && !c.one("map"); i++) c.game.step();
    c.steps(95);
    c.tap(VK_RIGHT); // Korea (metal_ship1 wave)
    c.tap(VK_ENTER);
    for (let i = 0; i < 100 && !c.one("new_area"); i++) c.game.step();
    for (let i = 0; i < 450 && c.one("new_area"); i++) c.game.step();
    expect(c.one("player2")).toBeDefined();

    // Controls: move left and fire Z.
    const p = c.one("player2")!;
    const x0 = p.x;
    c.game.keyDown(VK_LEFT);
    c.steps(15);
    c.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);

    c.game.keyDown(VK_Z);
    c.steps(10);
    expect(c.all("p2_bullet").length).toBeGreaterThan(0);
    c.game.keyUp(VK_Z);

    // Track metal_ship1/metal_ship2/block and fire Z until score rises, then take a hit to lose a life.
    let maxScore = 0;
    let sawDeath = false;
    for (let s = 0; s < 3500; s++) {
      const pl = c.one("player2");
      if (!pl) sawDeath = true;
      const sc = Number(c.game.globals.game_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (pl) {
        const target = c.one("metal_ship1") ?? c.one("metal_ship2") ?? c.one("block");
        if (target) {
          if (pl.x < target.x - 4) c.game.keyDown(VK_RIGHT);
          else if (pl.x > target.x + 4) c.game.keyDown(VK_LEFT);
        }
      }
      if (s % 4 < 2) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      c.game.step();
      if (maxScore > 0 && sawDeath) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(maxScore).toBeGreaterThan(0);
    expect(sawDeath).toBe(true);

    // Quit: Escape during gameplay -> restart_game -> back to room7 -> game -> skip intro -> Escape creates quit_game -> game_end.
    c.tap(VK_ESCAPE);
    for (let i = 0; i < 150 && c.room() === "game"; i++) c.game.step();
    for (let i = 0; i < 900 && c.room() === "room7"; i++) c.game.step();
    c.steps(5);
    c.tap(VK_ENTER);
    for (let i = 0; i < 200 && c.one("intro"); i++) c.game.step();
    c.tap(VK_ESCAPE);
    for (let i = 0; i < 150 && !c.game.ended; i++) c.game.step();
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("agency: launcher to tower_level switch and door into village_level by input, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "agency", 1);

    const faceTarget = (tx: number, ty: number, targetZdir = 0): number => {
      const pl = c.one("player")!;
      const desired = ((Math.atan2(pl.y - ty, tx - pl.x) * 180) / Math.PI + 360) % 360;
      const cur = ((pl.direction % 360) + 360) % 360;
      let diff = desired - cur;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      const zdiff = targetZdir - Number(pl.vars.zdir ?? 0);
      c.game.mouseMoveDelta(
        Math.max(-20, Math.min(20, -diff * 2)),
        Math.max(-20, Math.min(20, zdiff * 5)),
      );
      return Math.max(Math.abs(diff), Math.abs(zdiff));
    };
    const steerTo = (tx: number, ty: number, roomName: string, maxSteps = 500, tol = 4, jump = false) => {
      let jumped = false;
      for (let i = 0; i < maxSteps && c.room() === roomName; i++) {
        const pl = c.one("player");
        if (!pl || Math.hypot(tx - pl.x, ty - pl.y) < tol) break;
        const err = faceTarget(tx, ty);
        if (err < 5) {
          if (jump && !jumped && Number(pl.vars.z) === Number(pl.vars.zground)) {
            c.game.keyDown(VK_SPACE);
            jumped = true;
          }
          c.game.keyDown(VK_W);
        }
        c.game.step();
        c.game.keyUp(VK_W);
        c.game.keyUp(VK_SPACE);
      }
    };
    const enterDoor = (maxSteps = 800) => {
      const r0 = c.room();
      const d = c.one("door");
      if (!d) return;
      for (let i = 0; i < maxSteps && c.room() === r0 && !c.game.ended; i++) {
        const pl = c.one("player");
        if (!pl) break;
        if (Math.hypot(d.x - pl.x, d.y - pl.y) > 1.5) {
          if (faceTarget(d.x, d.y) < 5) c.game.keyDown(VK_W);
          c.game.step();
          c.game.keyUp(VK_W);
        } else {
          c.game.step();
        }
      }
    };
    const visited = new Set<string>([c.room()]);
    const waitForRoom = (target: string, maxSteps = 2500) => {
      for (let i = 0; i < maxSteps && c.room() !== target && !c.game.ended; i++) {
        visited.add(c.room());
        c.game.step();
      }
      visited.add(c.room());
    };

    // menuroom -> startroom
    expect(c.room()).toBe("menuroom");
    c.steps(35);
    c.click(52, 32); // MAIL
    c.steps(5);
    expect(Number(c.game.globals.checkmail)).toBe(1);
    c.click(52, 68); // MISSION
    for (let i = 0; i < 800 && c.room() === "menuroom"; i++) c.game.step();
    expect(c.room()).toBe("startroom");
    visited.add(c.room());

    const p = c.one("player")!;
    const x0 = p.x;
    const y0 = p.y;
    const dir0 = p.direction;
    c.steps(40);
    expect(c.gfx.totalD3dDraws).toBeGreaterThan(0);

    c.game.mouseMoveDelta(20, -10);
    c.game.step();
    expect(p.direction).not.toBe(dir0);
    c.game.keyDown(VK_W);
    c.steps(10);
    c.game.keyUp(VK_W);
    expect(Math.hypot(p.x - x0, p.y - y0)).toBeGreaterThan(5);

    // 1. startroom -> toptobottom_level
    for (const [x, y] of [
      [96, 48], [96, 160], [160, 160], [160, 224], [8, 224], [8, 8], [384, 8], [384, 160],
    ] as const) {
      steerTo(x, y, "startroom");
    }
    waitForRoom("toptobottom_level");
    expect(c.room()).toBe("toptobottom_level");

    // 2. toptobottom_level -> shortdistance_level
    c.steps(20);
    c.tap(VK_F1);
    for (let i = 0; i < 300 && Number(c.one("door")?.vars.on) !== 1; i++) c.game.step();
    steerTo(48, 120, "toptobottom_level");
    waitForRoom("shortdistance_level");
    expect(c.room()).toBe("shortdistance_level");

    // 3. shortdistance_level -> getgun_level
    c.steps(20);
    const walkway: readonly [number, number][] = [
      [368, 260], [368, 232], [368, 152], [256, 152], [256, 104], [512, 104],
      [512, 200], [704, 200], [704, 312], [784, 312], [784, 472], [654, 472],
    ];
    for (const [x, y] of walkway) steerTo(x, y, "shortdistance_level");
    for (let i = 0; i < 15; i++) { faceTarget(632, 472); c.game.step(); }
    c.tap(VK_SPACE);
    for (let i = 0; i < 55; i++) {
      const pl = c.one("player")!;
      faceTarget(632, 472);
      if (Number(pl.vars.z) >= 31 && Math.hypot(632 - pl.x, 472 - pl.y) > 2) c.game.keyDown(VK_W);
      c.game.step();
      c.game.keyUp(VK_W);
    }
    if (Number(c.one("player")?.vars.z) < 33) {
      c.tap(VK_SPACE);
      for (let i = 0; i < 40; i++) {
        const pl = c.one("player")!;
        faceTarget(632, 472);
        if (Math.hypot(632 - pl.x, 472 - pl.y) > 2) c.game.keyDown(VK_W);
        c.game.step();
        c.game.keyUp(VK_W);
      }
    }
    for (let i = 0; i < 120 && Number(c.one("door")?.vars.on) !== 1; i++) c.game.step();
    expect(Number(c.one("door")?.vars.on)).toBe(1);
    for (const [x, y] of [...walkway].reverse()) steerTo(x, y, "shortdistance_level");
    steerTo(432, 304, "shortdistance_level");
    waitForRoom("getgun_level");
    expect(c.room()).toBe("getgun_level");

    // 4. getgun_level -> shields_level
    c.steps(20);
    steerTo(226, 184, "getgun_level");
    for (let i = 0; i < 1200 && Number(c.game.globals.gun) !== 1; i++) c.game.step();
    expect(Number(c.game.globals.gun)).toBe(1);
    steerTo(184, 184, "getgun_level");
    for (let i = 0; i < 600 && Number(c.one("player")?.vars.z) < 382; i++) c.game.step();
    c.game.mouseDown(MB_RIGHT);
    c.steps(15);
    const activatorTargets: readonly [number, number][] = [[16, 184], [184, 16], [352, 184], [184, 352]];
    for (let round = 0; round < 3 && Number(c.one("door")?.vars.on) !== 1; round++) {
      for (const [tx, ty] of activatorTargets) {
        const pl = c.one("player")!;
        const desired = ((Math.atan2(pl.y - ty, tx - pl.x) * 180) / Math.PI + 360) % 360;
        for (let k = 0; k < 25; k++) {
          const cur = ((pl.direction % 360) + 360) % 360;
          let diff = desired - cur;
          if (diff > 180) diff -= 360;
          if (diff < -180) diff += 360;
          const zdiff = 0 - Number(pl.vars.zdir);
          c.game.mouseMoveDelta(Math.max(-20, Math.min(20, -diff * 2)), Math.max(-20, Math.min(20, -zdiff * 2)));
          c.game.step();
          if (Math.abs(diff) < 1 && Math.abs(zdiff) < 1) break;
        }
        c.game.mouseDown(MB_LEFT);
        c.game.step();
        c.game.mouseUp(MB_LEFT);
        c.steps(15);
      }
    }
    c.game.mouseUp(MB_RIGHT);
    expect(Number(c.one("door")?.vars.on)).toBe(1);
    steerTo(212, 184, "getgun_level");
    for (let i = 0; i < 400 && Number(c.one("player")?.vars.z) > 2; i++) c.game.step();
    steerTo(212, 184, "getgun_level");
    waitForRoom("shields_level");
    expect(c.room()).toBe("shields_level");

    // 5. shields_level -> tower_level
    const sprNativeDie = c.game.constants.get("native_die");
    const approachWaypoints: [number, number][] = [[16, 64], [288, 64], [288, 104]];
    let wpIdx = 0;
    let shootCd = 0;
    let aiming = false;
    for (let s = 0; s < 4000 && c.room() === "shields_level"; s++) {
      const door = c.one("door");
      if (door && Number(door.vars.on) === 1 && Number(c.one("atmosphere")?.vars.dead ?? 0) === 0) break;
      const pl = c.one("player");
      const curNi = c.one("nativeinvasion");
      if (!pl || !curNi) { c.game.step(); continue; }
      if (shootCd > 0) shootCd--;
      const natives = c.all("angry_native").filter((n) => n.sprite_index !== sprNativeDie);
      const nearest = natives.length > 0
        ? natives.reduce((a, b) => (Math.hypot(a.x - pl.x, a.y - pl.y) < Math.hypot(b.x - pl.x, b.y - pl.y) ? a : b))
        : null;
      const nearestDist = nearest ? Math.hypot(nearest.x - pl.x, nearest.y - pl.y) : 1e9;
      if (nearest && (nearestDist < 160 || Number(curNi.vars.start) === 1)) {
        if (!aiming) { c.game.mouseDown(MB_RIGHT); aiming = true; }
        const desired = ((Math.atan2(pl.y - nearest.y, nearest.x - pl.x) * 180) / Math.PI + 360) % 360;
        const cur = ((pl.direction % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        const zdiff = 0 - Number(pl.vars.zdir ?? 0);
        c.game.mouseMoveDelta(Math.max(-20, Math.min(20, -diff * 2)), Math.max(-20, Math.min(20, -zdiff * 2)));
        if (Math.abs(diff) < 3 && Math.abs(zdiff) < 3 && nearestDist < 220 && shootCd === 0) {
          c.game.mouseDown(MB_LEFT); c.game.step(); c.game.mouseUp(MB_LEFT); shootCd = 8; continue;
        }
        if (nearestDist < 35 && Math.abs(diff) < 30) {
          c.game.keyDown(VK_S); c.game.step(); c.game.keyUp(VK_S); continue;
        }
        c.game.step();
      } else if (Number(curNi.vars.start) === 0) {
        if (aiming) { c.game.mouseUp(MB_RIGHT); aiming = false; }
        while (wpIdx < approachWaypoints.length && Math.hypot(approachWaypoints[wpIdx]![0] - pl.x, approachWaypoints[wpIdx]![1] - pl.y) < 8) wpIdx++;
        const [tx, ty] = wpIdx < approachWaypoints.length ? approachWaypoints[wpIdx]! : [curNi.x, curNi.y];
        if (faceTarget(tx, ty) < 5) c.game.keyDown(VK_W);
        c.game.step();
        c.game.keyUp(VK_W);
      } else {
        c.game.step();
      }
    }
    if (aiming) { c.game.mouseUp(MB_RIGHT); c.steps(20); }
    expect(Number(c.one("door")?.vars.on)).toBe(1);
    const shieldsDoor = c.one("door")!;
    for (const [tx, ty] of [[288, 64], [16, 64], [16, 120], [shieldsDoor.x, shieldsDoor.y]] as const) {
      steerTo(tx, ty, "shields_level", 1200);
    }
    enterDoor(100);
    waitForRoom("tower_level");
    expect(c.room()).toBe("tower_level");

    // 6. tower_level: climb all four elevators, depress the tower switch, open door, enter village_level.
    c.steps(20);
    steerTo(58, 160, "tower_level", 200, 2);
    steerTo(112, 160, "tower_level", 200, 3, true);
    for (let i = 0; i < 700 && Number(c.one("player")?.vars.z) < 405; i++) c.game.step();
    expect(Number(c.one("player")?.vars.z)).toBeGreaterThanOrEqual(405);

    steerTo(176, 160, "tower_level", 200, 3);
    for (let i = 0; i < 700 && Number(c.one("player")?.vars.z) < 740; i++) c.game.step();
    expect(Number(c.one("player")?.vars.z)).toBeGreaterThanOrEqual(740);

    steerTo(112, 32, "tower_level", 300, 3, true);
    for (let i = 0; i < 700 && Number(c.one("player")?.vars.z) < 940; i++) c.game.step();
    expect(Number(c.one("player")?.vars.z)).toBeGreaterThanOrEqual(940);

    steerTo(208, 32, "tower_level", 300, 3, true);
    for (let i = 0; i < 700 && Number(c.one("player")?.vars.z) < 1150; i++) c.game.step();
    expect(Number(c.one("player")?.vars.z)).toBeGreaterThanOrEqual(1150);

    steerTo(312, 160, "tower_level", 400, 2, true);
    const sw = c.one("switch")!;
    expect(Number(sw.vars.z2)).toBe(1004);
    for (let i = 0; i < 200 && Number(sw.vars.done) !== 1; i++) c.game.step();
    expect(Number(sw.vars.done)).toBe(1);
    expect(Number(sw.vars.z2)).toBeLessThanOrEqual(1002);
    expect(Number(c.one("door")?.vars.on)).toBe(1);
    enterDoor(800);
    waitForRoom("village_level");
    expect(c.room()).toBe("village_level");
    expect(visited.has("village_talk")).toBe(true);
    expect(visited.has("village_title")).toBe(true);

    // Quit via Escape (player calls end_game()).
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 60_000);

  test("seizure: alias+quality settings, arena WASD+mouse shooting for score, border death, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "seizure", 1);

    expect(c.room()).toBe("room2");
    for (const ch of "TEST") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    c.steps(60);
    c.tap(VK_ENTER);
    c.steps(5);
    expect(c.room()).toBe("room0");

    c.tap(VK_ENTER);
    const p = c.one("player")!;
    expect(p).toBeDefined();
    const x0 = p.x;
    c.game.keyDown(VK_D);
    c.steps(5);
    c.game.keyUp(VK_D);
    expect(p.x).toBeGreaterThan(x0);

    // Shoot enemies to raise court.myscore.
    const court = c.one("court")!;
    let maxScore = 0;
    for (let s = 0; s < 1500; s++) {
      const pl = c.one("player");
      if (!pl) break;
      const enemy = c.game.room.all.find((i) => {
        const n = c.pack.objects[i.object]!.name;
        return n === "enemy1" || n === "enemy2" || n === "man" || n === "woman" || n === "skull";
      });
      if (enemy) c.game.mouseMove(enemy.x, enemy.y);
      else c.game.mouseMove(400 + Math.cos(s * 0.15) * 200, 300 + Math.sin(s * 0.15) * 200);
      if (s % 6 === 0) c.game.mouseDown(MB_LEFT);
      if (s % 6 === 3) c.game.mouseUp(MB_LEFT);
      c.game.step();
      const sc = Number(court.vars.myscore ?? 0);
      if (sc > maxScore) maxScore = sc;
      if (maxScore > 0) break;
    }
    c.game.mouseUp(MB_LEFT);
    expect(maxScore).toBeGreaterThan(0);

    // Player must still be alive after scoring, then run upward into the arena border (court) to die.
    const alivePlayer = c.one("player");
    expect(alivePlayer).toBeDefined();
    const yBeforeBorder = alivePlayer!.y;
    const bloodBefore = c.all("blood").length;
    let minY = yBeforeBorder;
    c.game.keyDown(VK_W);
    for (let i = 0; i < 300 && c.one("player"); i++) {
      minY = Math.min(minY, c.one("player")!.y);
      c.game.step();
    }
    c.game.keyUp(VK_W);
    expect(minY).toBeLessThan(yBeforeBorder);
    expect(c.one("player")).toBeUndefined();
    expect(Number(court.vars.rate)).toBeCloseTo(0.1, 5);
    expect(c.all("blood").length).toBeGreaterThan(bloodBefore);

    // Quit via Escape -> court fades out and calls game_end().
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("shotgun: name prompt, menuscreen, level1 movement+shooting, enemy kill, life lost, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "shotgun", 1);

    expect(c.room()).toBe("entername");
    for (const ch of "NIN") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    expect(c.room()).toBe("menuscreen");
    c.tap(VK_ENTER); // -> intro
    c.tap(VK_ESCAPE); // -> level1
    for (let i = 0; i < 250 && !c.one("player"); i++) c.game.step();
    c.steps(60);
    expect(c.room()).toBe("level1");

    const p = c.one("player")!;
    const gp = c.one("gameplay")!;
    const x0 = p.x;
    const ammo0 = Number(gp.vars.ammo);
    const enemiesBefore = c.all("enemy1").length + c.all("enemy").length;

    c.game.keyDown(VK_RIGHT);
    c.steps(15);
    c.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    c.tap(VK_Z);
    c.steps(2);
    expect(Number(gp.vars.ammo)).toBeLessThan(ammo0);

    // Walk right off the starting ledge to drop to y=656, then walk left shooting enemy1s, and collide with one to lose a life.
    let killedEnemy = false;
    let died = false;
    for (let s = 0; s < 1500; s++) {
      const pl = c.one("player");
      if (!pl) {
        died = true;
        if (killedEnemy) break;
        c.game.step();
        continue;
      }
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (pl.y < 640) {
        c.game.keyDown(VK_RIGHT);
        c.game.step();
      } else {
        c.game.keyDown(VK_LEFT);
        if (!killedEnemy && s % 12 === 0) c.tap(VK_Z);
        else c.game.step();
      }
      const enemiesNow = c.all("enemy1").length + c.all("enemy").length;
      if (enemiesNow < enemiesBefore) killedEnemy = true;
      if (killedEnemy && died) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_UP);
    expect(killedEnemy).toBe(true);
    expect(died).toBe(true);

    // Escape in level -> game_restart() -> menuscreen (c64.sgn saved) -> Escape in menuscreen -> game_end().
    c.tap(VK_ESCAPE);
    c.steps(5);
    expect(c.room()).toBe("menuscreen");
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("xwung: name prompt, mouse+sledge play for score, enemy death, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "xwung", 1);

    expect(c.room()).toBe("room0");
    for (const ch of "TEST") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    c.tap(VK_ENTER);
    const gp = c.one("gameplay")!;
    const p = c.one("player")!;
    expect(p).toBeDefined();
    expect(c.one("sledge")).toBeDefined();

    // Mouse movement moves player.
    c.game.mouseMove(450, 200);
    c.steps(3);
    expect(Math.abs(p.x - 450)).toBeLessThan(2);

    // Orbit around an enemy so the trailing sledge whips into it and scores.
    let maxScore = 0;
    for (let s = 0; s < 1500; s++) {
      if (!c.one("player")) break;
      const e = c.one("enemy");
      if (e) {
        const ang = s * 0.25;
        c.game.mouseMove(
          Math.max(40, Math.min(600, e.x + Math.cos(ang) * 90)),
          Math.max(40, Math.min(440, e.y + Math.sin(ang) * 90)),
        );
      } else {
        c.game.mouseMove(320 + Math.cos(s * 0.1) * 100, 240 + Math.sin(s * 0.1) * 100);
      }
      c.game.step();
      const sc = Number(gp.vars.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      if (maxScore > 0) break;
    }
    expect(maxScore).toBeGreaterThan(0);

    // Player must still be alive after scoring, then wait for invincibility to end and collide with an enemy.
    expect(c.one("player")).toBeDefined();
    expect(c.one("sledge")).toBeDefined();
    let hadEnemyAtDeath = false;
    let invincibleAtDeath = -1;
    c.game.mouseMove(320, 240);
    for (let i = 0; i < 3000 && c.one("player"); i++) {
      const pl = c.one("player")!;
      hadEnemyAtDeath = c.all("enemy").length > 0 || c.all("boss").length > 0;
      invincibleAtDeath = Number(pl.vars.invincible ?? 0);
      c.game.step();
    }
    expect(c.one("player")).toBeUndefined();
    expect(hadEnemyAtDeath).toBe(true);
    expect(invincibleAtDeath).toBe(0);
    expect(c.one("sledge")).toBeUndefined();
    expect(c.one("rings")).toBeDefined();
    expect(Number(gp.vars.draw)).toBeCloseTo(5.99, 1);

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);
});

describe("cactus-arcade children (identical to standalone)", () => {
  test("fract: menu, ship controls, shooting enemies for combo/score, losing life, and EXIT GAME quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "fract", 1);

    expect(c.room()).toBe("room0");
    const menu = c.one("menu")!;
    c.tap(VK_ENTER);
    c.tap(VK_ENTER); // 0 extra lives
    const p = c.one("player")!;
    expect(p).toBeDefined();
    c.steps(120);
    expect(c.one("enemy1")).toBeDefined();

    // Controls: move left, bullets (Z), laser (X), target (C).
    const x0 = p.x;
    c.game.keyDown(VK_LEFT);
    c.steps(10);
    c.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);
    c.tap(VK_Z);
    expect(c.all("pbullet").length).toBeGreaterThan(0);
    c.steps(10);
    c.tap(VK_X);
    expect(c.all("laser").length).toBeGreaterThan(0);
    c.tap(VK_C);
    expect(c.all("targetmark").length).toBe(1);

    // Shoot enemy segments until combo rises (destroying segments by play).
    let maxCombo = 0;
    for (let s = 0; s < 1500 && c.one("player"); s++) {
      const pl = c.one("player")!;
      const seg = c.one("segment") ?? c.one("enemy1");
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (seg) {
        if (pl.x < seg.x - 10) c.game.keyDown(VK_RIGHT);
        else if (pl.x > seg.x + 10) c.game.keyDown(VK_LEFT);
      }
      if (s % 6 < 3) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      c.game.step();
      maxCombo = Math.max(maxCombo, Number(menu.vars.combo ?? 0));
      if (maxCombo >= 2) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(maxCombo).toBeGreaterThanOrEqual(2);

    // Move back into the center firing lane (under enemy1) until enemy fire destroys player -> menu returns.
    for (let i = 0; i < 3000 && c.one("player"); i++) {
      const pl = c.one("player")!;
      const eb = c.one("ebullet") ?? c.one("enemy1");
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (eb) {
        if (pl.x < eb.x - 4) c.game.keyDown(VK_RIGHT);
        else if (pl.x > eb.x + 4) c.game.keyDown(VK_LEFT);
      }
      c.game.step();
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    expect(c.one("player")).toBeUndefined();
    c.steps(100);
    expect(menu.vars.my_dir).toBe(0);

    // Navigate menu to EXIT GAME (select=2) and press Enter.
    while (Number(menu.vars.select) !== 2) c.tap(VK_DOWN);
    c.tap(VK_ENTER);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("space: title, movement+shooting for score, losing a life, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "space", 1);

    expect(c.room()).toBe("room0");
    const gp = c.one("game_play")!;
    c.tap(VK_ENTER);
    const p = c.one("player")!;
    expect(p).toBeDefined();

    const x0 = p.x;
    c.game.keyDown(VK_LEFT);
    c.steps(5);
    c.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);
    c.steps(15);
    c.tap(VK_Z);
    expect(c.all("bullet").length).toBeGreaterThan(0);

    // Shoot enemies until my_score rises.
    let maxScore = 0;
    for (let s = 0; s < 2000; s++) {
      const pl = c.one("player");
      if (!pl) break;
      const target = c.game.room.all.find((i) => c.pack.objects[i.object]!.name.startsWith("enemy"));
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (target) {
        if (pl.x < target.x - 8) c.game.keyDown(VK_RIGHT);
        else if (pl.x > target.x + 8) c.game.keyDown(VK_LEFT);
      }
      if (s % 4 < 2) c.game.keyDown(VK_Z);
      else c.game.keyUp(VK_Z);
      c.game.step();
      maxScore = Math.max(maxScore, Number(gp.vars.my_score ?? 0));
      if (maxScore > 0) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(maxScore).toBeGreaterThan(0);

    // Stop dodging until player loses a life.
    for (let i = 0; i < 3000 && c.one("player"); i++) c.game.step();
    expect(c.one("player")).toBeUndefined();

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("gcttc: poppenkast+intro into cave, arrow movement, cursor interaction with crystal, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "gcttc", 1);

    expect(c.room()).toBe("room2");
    for (let i = 0; i < 450 && c.room() === "room2"; i++) c.game.step();
    expect(c.room()).toBe("room1");
    for (let i = 0; i < 2000 && c.room() === "room1"; i++) c.game.step();
    expect(c.room()).toBe("room0");

    c.steps(310);
    const p = c.one("player")!;
    expect(p.vars.active).toBe(1);
    const x0 = p.x;
    const y0 = p.y;
    c.game.keyDown(VK_RIGHT);
    c.steps(20);
    c.game.keyUp(VK_RIGHT);
    expect(p.x !== x0 || p.y !== y0).toBe(true);

    // Navigate toward crystal and hover cursor over it to trigger interface hover text.
    const crystal = c.one("crystal")!;
    const iface = c.one("interface")!;
    let sawHoverText = false;
    for (let s = 0; s < 1500; s++) {
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      c.game.keyUp(VK_UP);
      c.game.keyUp(VK_DOWN);
      if (p.x < crystal.x - 8) c.game.keyDown(VK_RIGHT);
      else if (p.x > crystal.x + 8) c.game.keyDown(VK_LEFT);
      if (p.y < crystal.y - 8) c.game.keyDown(VK_DOWN);
      else if (p.y > crystal.y + 8) c.game.keyDown(VK_UP);
      const vx = c.game.room.views[0]?.x ?? 0;
      const vy = c.game.room.views[0]?.y ?? 0;
      c.game.mouseMove(crystal.x - vx, crystal.y - vy);
      c.game.step();
      if (String(iface.vars.my_text ?? "").length > 0) {
        sawHoverText = true;
        break;
      }
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_UP);
    c.game.keyUp(VK_DOWN);
    expect(sawHoverText).toBe(true);

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("illegal: intro+poppenkast into room0, mouse steering, wall death+respawn, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "illegal", 1);

    expect(c.room()).toBe("room17");
    c.tap(VK_ENTER);
    for (let i = 0; i < 120 && c.room() === "room17"; i++) c.game.step();
    expect(c.room()).toBe("room4");
    for (let i = 0; i < 470 && c.room() === "room4"; i++) c.game.step();
    expect(c.room()).toBe("room0");

    for (let i = 0; i < 200 && !c.one("player"); i++) c.game.step();
    const p = c.one("player")!;
    expect(p).toBeDefined();
    c.steps(40);
    const x0 = p.x;

    // Steer right via mouseMove.
    for (let i = 0; i < 12; i++) {
      c.game.mouseMove(336, 240);
      c.game.step();
    }
    expect(p.x).toBeGreaterThan(x0);

    // Steer into wall -> player dies and respawns at savestation.
    let died = false;
    for (let i = 0; i < 250; i++) {
      c.game.mouseMove(340, 240);
      c.game.step();
      if (!c.one("player")) {
        died = true;
        break;
      }
    }
    expect(died).toBe(true);
    for (let i = 0; i < 250 && !c.one("player"); i++) c.game.step();
    expect(c.one("player")).toBeDefined();

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("minubeat: name prompt, movement+shooting, wave progression, life lost, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "minubeat", 1);

    expect(c.room()).toBe("room0");
    for (const ch of "ABC") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    c.tap(VK_ENTER);
    c.steps(25);
    const p = c.one("player")!;
    const gp = c.one("gameplay")!;
    expect(p).toBeDefined();

    const x0 = p.x;
    c.game.keyDown(VK_RIGHT);
    c.game.keyDown(VK_Z);
    c.steps(20);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(p.x).toBeGreaterThan(x0);
    expect(c.names()).toContain("bullet");

    // Track enemies while dodging incoming ebullets to advance waves (level >= 18), and observe death.
    let maxLevel = 0;
    let sawDeath = false;
    for (let s = 0; s < 3000; s++) {
      const pl = c.one("player");
      if (!pl) {
        sawDeath = true;
        if (maxLevel >= 18) break;
        if (s % 25 === 0) c.tap(VK_ENTER);
        else c.game.step();
        continue;
      }
      const bullet = c.all("ebullet").find((b) => b.y < pl.y && pl.y - b.y < 80 && Math.abs(b.x - pl.x) < 30);
      const target = c.game.room.all.find((i) => c.pack.objects[i.object]!.name.startsWith("enemy"));
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (bullet) {
        if (pl.x <= bullet.x) c.game.keyDown(VK_LEFT);
        else c.game.keyDown(VK_RIGHT);
      } else if (target) {
        if (pl.x < target.x - 10) c.game.keyDown(VK_RIGHT);
        else if (pl.x > target.x + 10) c.game.keyDown(VK_LEFT);
      }
      c.game.keyDown(VK_Z);
      c.game.step();
      maxLevel = Math.max(maxLevel, Number(gp.vars.level ?? 0));
      if (maxLevel >= 18 && sawDeath) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_Z);
    expect(maxLevel).toBeGreaterThanOrEqual(18);

    // If still alive after reaching level >= 18, Escape during play marks player dead -> destroys player on next beat; second Escape quits.
    if (c.one("player")) {
      c.tap(VK_ESCAPE);
      c.steps(25);
    }
    expect(c.one("player")).toBeUndefined();
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("mondo: introduction, 3D level1 controls, solving level1 puzzle into level2, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "mondo", 1);

    expect(c.room()).toBe("introduction");
    c.steps(110);
    for (let line = 0; line < 14; line++) {
      c.steps(85);
      c.tap(VK_ENTER);
    }
    for (let i = 0; i < 200 && c.room() === "introduction"; i++) c.game.step();
    expect(c.room()).toBe("roomtitle");
    for (let i = 0; i < 400 && c.room() === "roomtitle"; i++) c.game.step();
    expect(c.room()).toBe("level1");

    const p = c.one("player_obj")!;
    const dir0 = Number(p.vars.my_dir);
    c.steps(5);
    expect(c.gfx.totalD3dDraws).toBeGreaterThan(0);

    // Rotation control acts.
    c.game.keyDown(VK_LEFT);
    c.steps(10);
    c.game.keyUp(VK_LEFT);
    expect(Number(p.vars.my_dir)).toBe((dir0 + 20) % 360);

    // Solve level1 puzzle to reach preachroom -> roomtitle -> level2.
    const walkTo = (tx: number, ty: number, maxSteps = 600) => {
      for (let i = 0; i < maxSteps && c.room() === "level1"; i++) {
        const pl = c.one("player_obj")!;
        if (Math.hypot(tx - pl.x, ty - pl.y) < 10) break;
        const desired = ((Math.atan2(pl.y - ty, tx - pl.x) * 180) / Math.PI + 360) % 360;
        const cur = ((Number(pl.vars.my_dir) % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        if (Math.abs(diff) > 3) {
          c.game.keyDown(diff > 0 ? VK_LEFT : VK_RIGHT);
          c.game.step();
          c.game.keyUp(VK_LEFT);
          c.game.keyUp(VK_RIGHT);
        } else {
          c.game.keyDown(VK_UP);
          c.game.step();
          c.game.keyUp(VK_UP);
        }
      }
    };
    walkTo(432, 336);
    walkTo(432, 144);
    walkTo(208, 144);
    walkTo(208, 176);
    walkTo(208, 144);
    walkTo(400, 144);
    walkTo(400, 336);

    const visited = new Set<string>([c.room()]);
    for (let s = 0; s < 2500 && c.room() !== "level2"; s++) {
      visited.add(c.room());
      c.game.step();
    }
    visited.add(c.room());
    expect(visited.has("preachroom")).toBe(true);
    expect(visited.has("level2")).toBe(true);

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("msoids: name prompt, WASD+mouse shooting for score, comet death, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "msoids", 1);

    expect(c.room()).toBe("room1");
    for (const ch of "TEST") c.tap(ch.charCodeAt(0), ch);
    c.tap(VK_ENTER);
    c.steps(5);
    c.tap(VK_ENTER);
    const tank = c.one("tank")!;
    const gp = c.one("gameplay")!;
    expect(tank).toBeDefined();

    const x0 = tank.x;
    c.game.keyDown(VK_D);
    c.steps(4);
    c.game.keyUp(VK_D);
    expect(tank.x).toBeGreaterThan(x0);

    // Aim at the nearest comet and shoot until global.my_score rises.
    let maxScore = 0;
    for (let s = 0; s < 1500; s++) {
      const t = c.one("tank");
      if (!t) break;
      const comet = c.all("comet").sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0];
      if (comet) c.game.mouseMove(comet.x, comet.y);
      else c.game.mouseMove(500, 240);
      if (s % 4 === 0) c.game.mouseDown(MB_LEFT);
      if (s % 4 === 2) c.game.mouseUp(MB_LEFT);
      c.game.step();
      maxScore = Math.max(maxScore, Number(c.game.globals.my_score ?? 0));
      if (maxScore > 0) break;
    }
    c.game.mouseUp(MB_LEFT);
    expect(maxScore).toBeGreaterThan(0);

    // Stop dodging until comet destroys tank.
    for (let i = 0; i < 3000 && c.one("tank"); i++) c.game.step();
    expect(c.one("tank")).toBeUndefined();

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("psycho: title splash, movement+jump, advancing across rooms, death/respawn, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "psycho", 1);

    expect(c.room()).toBe("room22");
    c.tap(VK_ENTER);
    c.steps(210);
    expect(c.room()).toBe("room1");
    const p = c.one("P1")!;
    expect(p).toBeDefined();

    const dismiss = (maxSteps = 120) => {
      for (let i = 0; i < maxSteps && c.one("messager"); i++) {
        if (i % 6 === 0) c.tap(VK_Z);
        else c.game.step();
      }
    };
    dismiss(300);

    const y0 = p.y;
    c.game.keyDown(VK_UP);
    c.steps(5);
    c.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    c.steps(30);

    const roomsVisited = new Set<string>([c.room()]);
    let sawDeath = false;
    let sawRespawn = false;
    for (let s = 0; s < 4000; s++) {
      roomsVisited.add(c.room());
      if (c.one("death")) sawDeath = true;
      if (sawDeath && !c.one("death") && c.one("P1")) sawRespawn = true;
      if (c.one("messager")) {
        c.game.keyUp(VK_RIGHT);
        c.game.keyUp(VK_UP);
        dismiss(120);
        continue;
      }
      c.game.keyDown(VK_RIGHT);
      const period = 20 + (Math.floor(s / 300) % 4) * 6;
      if (s % period === 0) c.game.keyDown(VK_UP);
      if (s % period === 12) c.game.keyUp(VK_UP);
      c.game.step();
      if (roomsVisited.size >= 3 && sawDeath && sawRespawn) break;
    }
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_UP);
    expect(roomsVisited.size).toBeGreaterThanOrEqual(3);
    expect(sawDeath).toBe(true);
    expect(sawRespawn).toBe(true);
    expect(c.one("P1")).toBeDefined();

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);

  test("design: F1 help, dual-ship controls, shooting enemies for score, enemy death, and Escape quit", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const c = selectAndLaunch(launcher, gfx, host, "design", 1);

    expect(c.room()).toBe("room0");
    const gp = c.one("gameplay")!;
    c.tap(VK_F1);
    expect(gp.vars.help).toBe(1);
    c.tap(VK_F1);
    expect(gp.vars.help).toBe(0);

    c.tap(VK_ENTER);
    const p1 = c.one("p1")!;
    const p2 = c.one("p2")!;
    expect(p1).toBeDefined();
    expect(p2).toBeDefined();

    const p1x = p1.x;
    const p2x = p2.x;
    c.game.keyDown(VK_RIGHT);
    c.game.keyDown(VK_A);
    c.steps(10);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_A);
    expect(p1.x).toBeGreaterThan(p1x);
    expect(p2.x).toBeLessThan(p2x);

    c.tap(VK_SPACE);
    expect(c.all("bullet").length).toBeGreaterThan(0);

    // Fire at enemies until gameplay.the_score rises.
    let maxScore = 0;
    for (let s = 0; s < 2500; s++) {
      const pl = c.one("p1");
      if (!pl) break;
      const enemy = c.one("enemy1");
      c.game.keyUp(VK_LEFT);
      c.game.keyUp(VK_RIGHT);
      if (enemy) {
        if (pl.x < enemy.x - 10) c.game.keyDown(VK_RIGHT);
        else if (pl.x > enemy.x + 10) c.game.keyDown(VK_LEFT);
      }
      if (s % 8 < 4) c.game.keyDown(VK_SPACE);
      else c.game.keyUp(VK_SPACE);
      c.game.step();
      maxScore = Math.max(maxScore, Number(gp.vars.the_score ?? 0));
      if (maxScore > 0) break;
    }
    c.game.keyUp(VK_LEFT);
    c.game.keyUp(VK_RIGHT);
    c.game.keyUp(VK_SPACE);
    expect(maxScore).toBeGreaterThan(0);

    // Wait for enemy collision to destroy ships.
    for (let i = 0; i < 4000 && c.one("p1"); i++) c.game.step();
    expect(c.one("p1")).toBeUndefined();
    expect(c.one("dead_p1")).toBeDefined();

    // Quit via Escape -> returns to launcher.
    c.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, c);
  }, 30_000);
});
