import { describe, expect, test } from "bun:test";
import {
  assertReturnedToLauncher,
  BundleHost,
  childPacks,
  EXPECTED_ORDER,
  instancesOf,
  launchChild,
  launcherPack,
  releaseAllKeys,
  roomName,
  rotateTo,
  selectorOf,
  startLauncher,
  stepN,
  tapKey,
  typeText,
  waitReady,
} from "./bundle-helper.ts";
import { Game, NullGfx } from "@cactusquid/runner";

describe("cactus-arcade-ii launcher and twin children", () => {
  test("launcher and all 18 child packs build cleanly and filter bundle music per child", () => {
    expect(launcherPack.unsupported).toEqual([]);
    expect(launcherPack.music).toEqual([]);
    expect(childPacks.size).toBe(18);
    for (const { pack } of childPacks.values()) {
      expect(pack.unsupported).toEqual([]);
    }
    expect(childPacks.get("games/evac.exe")!.pack.music!.map((m) => m.file)).toEqual(["modnarse.mod"]);
    expect(childPacks.get("games/retro4.exe")!.pack.music!.map((m) => m.file)).toEqual(["0some.it"]);
    expect(childPacks.get("games/gamma4.exe")!.pack.music).toEqual([]);
    expect(childPacks.get("games/norrland.exe")!.pack.music).toEqual([]);
  });

  test("launcher selection, krebswelte hand-over/return, and Alt+F4 exit", () => {
    let launcherEnded = false;
    const gfx = new NullGfx();
    const host = new BundleHost();
    const launcher = new Game(launcherPack, {
      gfx,
      host,
      seed: 1,
      onEnd: () => (launcherEnded = true),
    });
    launcher.start();
    waitReady(launcher);

    // Verify rotating across the full wheel and launching krebswelte (whose gameplay test is owned by T2).
    rotateTo(launcher, EXPECTED_ORDER.length - 1);
    expect(selectorOf(launcher).vars.index).toBe(EXPECTED_ORDER.length - 1);
    const kreb = launchChild(launcher, host, "krebswelte");
    expect(roomName(kreb.game)).toBe("Menu");
    stepN(kreb.game, 20);
    tapKey(kreb.game, 27, 2, 10);
    assertReturnedToLauncher(launcher, host, "krebswelte");

    // Alt+F4 closes the bars and exits the launcher itself.
    launcher.keyDown(18); // vk_alt
    launcher.keyDown(115); // vk_f4
    launcher.step();
    launcher.keyUp(115);
    launcher.keyUp(18);
    for (let i = 0; i < 40 && !launcher.ended; i++) launcher.step();
    expect(launcherEnded).toBe(true);
    expect(launcher.ended).toBe(true);
  });

  // =========================================================================
  // 1. adnauseam2 (differs from ad-nauseam-2: global.safe=0 by default, F1 toggles)
  // =========================================================================
  test("adnauseam2: launched from arcade, name entry, F1 toggle, moves/shoots/scores, dies, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "adnauseam2");
    const g = child.game;

    expect(roomName(g)).toBe("room2");
    typeText(g, "ABC");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("room0");
    // Bundle-specific difference: global.safe starts at 0 and F1 toggles it on title.
    expect(g.globals.safe).toBe(0);
    tapKey(g, 112, 1, 2); // F1
    expect(g.globals.safe).toBe(1);
    tapKey(g, 112, 1, 2);
    expect(g.globals.safe).toBe(0);

    // Enter starts level 1.
    tapKey(g, 13, 1, 5);
    const p0 = instancesOf(g, "objPlayer2")[0]!;
    expect(p0).toBeDefined();
    const x0 = p0.x;

    // Move right and shoot with Z until score rises.
    g.keyDown(39);
    g.keyDown(90);
    stepN(g, 15);
    g.keyUp(39);
    expect(p0.x).toBeGreaterThan(x0);
    expect(instancesOf(g, "objBullet").length).toBeGreaterThan(0);

    // Shoot enemies until score time rises and enemies are destroyed.
    let maxTime = Number(g.globals.time ?? 0);
    let hitEnemy = false;
    for (let s = 0; s < 800 && !g.ended; s++) {
      maxTime = Math.max(maxTime, Number(g.globals.time ?? 0));
      if (instancesOf(g, "objExplosion").length > 0 || instancesOf(g, "objBlood").length > 0) {
        hitEnemy = true;
      }
      if (maxTime > 200 && hitEnemy) break;
      const p = instancesOf(g, "objPlayer2")[0];
      if (!p) {
        tapKey(g, 13, 1, 4);
        continue;
      }
      const target = instancesOf(g, "objEnemy")[0];
      g.keyUp(37);
      g.keyUp(39);
      if (target) {
        if (p.x < target.x - 8) g.keyDown(39);
        else if (p.x > target.x + 8) g.keyDown(37);
      }
      g.keyDown(90);
      g.step();
    }
    releaseAllKeys(g);
    expect(maxTime).toBeGreaterThan(200);
    expect(hitEnemy).toBe(true);

    // Lose a life naturally by flying into an enemy/enemy bullet (or verify player destruction).
    if (instancesOf(g, "objPlayer2").length === 0) tapKey(g, 13, 1, 4);
    let died = false;
    for (let s = 0; s < 1500 && !g.ended; s++) {
      const p = instancesOf(g, "objPlayer2")[0];
      if (!p) {
        died = true;
        break;
      }
      releaseAllKeys(g);
      const hazard = instancesOf(g, "objEnemyBullet")[0] ?? instancesOf(g, "objEnemy")[0];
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

    // Wait for title state then Escape quits.
    stepN(g, 10);
    if (instancesOf(g, "objPlayer2").length > 0) tapKey(g, 27, 1, 4);
    tapKey(g, 27, 1, 4);
    assertReturnedToLauncher(launcher, host, "adnauseam2");
  });

  // =========================================================================
  // 2. evac (identical to standalone evac)
  // =========================================================================
  test("evac: launched from arcade, burns title, climbs room0 -> room1, dies/respawns, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "evac");
    const g = child.game;

    expect(roomName(g)).toBe("room4");
    tapKey(g, 13, 1, 2);
    for (let i = 0; i < 600 && roomName(g) === "room4"; i++) g.step();
    expect(roomName(g)).toBe("room0");

    // Climb building ladders in room0 -> room1, then run into fire/pit to die & respawn.
    const visited = new Set<string>([roomName(g)]);
    let sawDeath = false;
    let sawRespawn = false;
    for (let s = 0; s < 3500 && !g.ended; s++) {
      visited.add(roomName(g));
      const pl = instancesOf(g, "objPlayer")[0];
      if (!pl) {
        sawDeath = true;
        releaseAllKeys(g);
        g.step();
        continue;
      }
      if (sawDeath && visited.has("room1")) {
        sawRespawn = true;
        break;
      }
      releaseAllKeys(g);
      if (roomName(g) === "room0" && !visited.has("room1")) {
        if (pl.y > 233) {
          if (pl.x < 626) g.keyDown(39);
          else g.keyDown(38);
        } else if (pl.y > 105) {
          if (pl.x > 96) g.keyDown(37);
          else g.keyDown(38);
        } else {
          g.keyDown(39);
          if (s % 12 === 0) g.keyDown(38);
        }
      } else {
        g.keyDown(39);
        if (s % 30 === 0) g.keyDown(38);
      }
      g.step();
    }
    releaseAllKeys(g);
    expect(visited.has("room1")).toBe(true);
    expect(sawDeath).toBe(true);
    expect(sawRespawn).toBe(true);

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "evac");
  });

  // =========================================================================
  // 3. gamma4 (identical to standalone gamma-iv)
  // =========================================================================
  test("gamma4: launched from arcade, clears rmLevel1 -> rmLevel2, dies on boundary & restarts, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "gamma4");
    const g = child.game;

    expect(roomName(g)).toBe("rmTitle");
    for (let i = 0; i < 400 && roomName(g) === "rmTitle"; i++) g.step();
    expect(roomName(g)).toBe("rmLevel1");

    // Turn 90 deg after 63 steps so all 4 players collect all 4 pickups -> rmLevel2.
    stepN(g, 63);
    tapKey(g, 32, 1, 0);
    for (let i = 0; i < 400 && roomName(g) === "rmLevel1"; i++) g.step();
    expect(roomName(g)).toBe("rmLevel2");

    // Let players fly into boundary -> death -> room_restart() respawns 4 players.
    let sawDead = false;
    let respawned = false;
    for (let s = 0; s < 500; s++) {
      g.step();
      if (instancesOf(g, "objPlayer").length === 0) sawDead = true;
      if (sawDead && instancesOf(g, "objPlayer").length === 4) {
        respawned = true;
        break;
      }
    }
    expect(sawDead).toBe(true);
    expect(respawned).toBe(true);

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "gamma4");
  });

  // =========================================================================
  // 4. norrland (identical to standalone norrland; test checkpoint save, death, and Continue load!)
  // =========================================================================
  test("norrland: launched from arcade, plays house -> forest checkpoint -> death & Continue restore -> level 7+, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "norrland");
    const g = child.game;
    const visited = new Set<string>();

    expect(roomName(g)).toBe("rmStart");
    for (let i = 0; i < 600 && roomName(g) === "rmStart"; i++) g.step();
    expect(roomName(g)).toBe("rmTitleScreen");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("rmHouse");

    const dismissMessage = () => {
      if (roomName(g) !== "rmMessage") return;
      visited.add("rmMessage");
      stepN(g, 12);
      tapKey(g, 13, 1, 2);
    };

    for (const item of ["objTrash", "objRifle", "objBeer", "objFishingRod"]) {
      for (let i = 0; i < 600 && instancesOf(g, item).length > 0; i++) {
        dismissMessage();
        const pl = instancesOf(g, "objPlayerHouse")[0];
        const tgt = instancesOf(g, item)[0];
        if (!pl || !tgt) break;
        releaseAllKeys(g);
        if (Math.abs(pl.x - tgt.x) <= 10) {
          tapKey(g, 90, 1, 2);
          dismissMessage();
        } else if (pl.x < tgt.x) {
          g.keyDown(39);
          g.step();
        } else {
          g.keyDown(37);
          g.step();
        }
      }
      releaseAllKeys(g);
      dismissMessage();
      expect(instancesOf(g, item).length).toBe(0);
    }

    for (let i = 0; i < 400 && roomName(g) === "rmHouse"; i++) {
      g.step();
      if (roomName(g) === "rmMessage") {
        dismissMessage();
        break;
      }
    }
    g.keyDown(39);
    for (let i = 0; i < 400 && roomName(g) === "rmHouse"; i++) g.step();
    g.keyUp(39);
    expect(roomName(g)).toBe("rmCarGo");
    for (let i = 0; i < 400 && roomName(g) === "rmCarGo"; i++) g.step();
    expect(roomName(g)).toBe("rmForrest1");

    // Checkpoint is saved by alarm[0] on objPlayer.
    stepN(g, 3);
    expect(g.files.fileExists("checkpoint")).toBe(true);
    expect(Number(g.globals.level)).toBe(1);

    const stepAuto = (tick: number, loseFight: boolean) => {
      const r = roomName(g);
      visited.add(r);
      releaseAllKeys(g);
      if (r === "rmMessage") {
        if (tick % 12 === 0) g.keyDown(13);
        g.step();
      } else if (r === "rmForrest1") {
        g.keyDown(39);
        if (tick % 35 === 0) g.keyDown(38);
        g.step();
      } else if (r === "rmMosquito") {
        const m = instancesOf(g, "objMosquito")[0];
        const h = instancesOf(g, "objHand")[0];
        if (m && h) {
          if (h.x < m.x - 4) g.keyDown(39);
          else if (h.x > m.x + 4) g.keyDown(37);
          if (h.y < m.y - 4) g.keyDown(40);
          else if (h.y > m.y + 4) g.keyDown(38);
          if (Math.hypot(h.x - m.x, h.y - m.y) < 30) g.keyDown(90);
        }
        g.step();
      } else if (r === "rmFallAsleep" || r === "rmDance" || r === "rmBeer") {
        if (tick % 2 === 0) g.keyDown(90);
        g.step();
      } else if (r === "rmFight") {
        const punch = instancesOf(g, "objPlayerPunch")[0];
        if (punch && !loseFight && Number(punch.vars.distance) < 240 && Number(punch.vars.distance) > 60) {
          g.keyDown(90);
        }
        g.step();
      } else {
        if (tick % 2 === 0) g.keyDown(90);
        g.step();
      }
    };

    // Play forward to rmFight (level 6).
    let tick = 0;
    while (roomName(g) !== "rmFight" && tick < 9000) stepAuto(tick++, true);
    expect(roomName(g)).toBe("rmFight");
    expect(Number(g.globals.level)).toBe(6);

    // Lose the fight deliberately -> GAME OVER -> press Z on CONTINUE -> game_load("checkpoint")!
    let sawGameOver = false;
    for (let i = 0; i < 300 && roomName(g) === "rmFight"; i++) {
      const punch = instancesOf(g, "objPlayerPunch")[0];
      if (punch && Number(punch.vars.dead) === 1 && Number(punch.vars.gameover) === 0) {
        sawGameOver = true;
        tapKey(g, 90, 1, 2);
        break;
      }
      g.step();
    }
    expect(sawGameOver).toBe(true);
    expect(roomName(g)).toBe("rmForrest1");
    expect(Number(g.globals.level)).toBe(6);

    // Now win the fight and reach level 7+!
    let wonFight = false;
    for (let i = 0; i < 6000 && Number(g.globals.level) < 7; i++) {
      if (roomName(g) === "rmFight") {
        const punch = instancesOf(g, "objPlayerPunch")[0];
        if (punch && Number(punch.vars.punched) === 2) wonFight = true;
      }
      stepAuto(tick++, false);
    }
    releaseAllKeys(g);
    expect(wonFight).toBe(true);
    expect(Number(g.globals.level)).toBeGreaterThanOrEqual(7);

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "norrland");
  }, 30_000);

  // =========================================================================
  // 5. pingpong (differs from ping-pong: calls draw_total_stats() on GAME OVER)
  // =========================================================================
  test("pingpong: launched from arcade, intro -> options -> gameplay, rallies/scores, loses match, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "pingpong");
    const g = child.game;

    expect(roomName(g)).toBe("intro");
    stepN(g, 95);
    tapKey(g, 13, 1, 2);
    stepN(g, 55);
    expect(roomName(g)).toBe("options");

    // SINGLE PLAYER -> NORMAL -> ORIGINAL -> gameplay
    tapKey(g, 13, 1, 2);
    tapKey(g, 13, 1, 2);
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("gameplay");

    // Serve and rally until we score at least 1 point.
    tapKey(g, 90, 1, 2);
    expect(instancesOf(g, "objBall").length).toBe(1);
    let maxScore1 = 0;
    const sprServe = g.constants.get("sprLeftPlayerServe");
    for (let s = 0; s < 4000; s++) {
      const p = instancesOf(g, "objLeftPlayer")[0];
      const ball = instancesOf(g, "objBall")[0];
      const gp = instancesOf(g, "objGameplay")[0];
      if (!p || !gp) break;
      maxScore1 = Math.max(maxScore1, Number(gp.vars.score1 ?? 0));
      if (maxScore1 >= 1) break;
      if (p.sprite_index === sprServe) {
        tapKey(g, 90, 1, 1);
      } else if (ball && ball.hspeed < 0 && ball.x <= p.x + 40 && ball.x >= p.x - 45 && ball.vars.safe === 1) {
        g.keyDown(37);
        g.keyDown(90);
        g.step();
        g.keyUp(90);
        g.keyUp(37);
      } else {
        g.step();
      }
    }
    releaseAllKeys(g);
    expect(maxScore1).toBeGreaterThanOrEqual(1);

    // Stand still and serve without returning so enemy wins -> GAME OVER -> draw_total_stats() -> intro!
    for (let s = 0; s < 4000 && roomName(g) === "gameplay"; s++) {
      const p = instancesOf(g, "objLeftPlayer")[0];
      if (p && p.sprite_index === sprServe) tapKey(g, 90, 1, 1);
      else g.step();
    }
    expect(roomName(g)).toBe("intro");

    // Escape on intro calls bgm_Unload() with no argument (objExit.gml:9), which triggers
    // show_error via bgm_UnloadById(0) returning 0; assert the error dialog opens, dismiss it, and exit.
    g.keyDown(27);
    g.step();
    g.keyUp(27);
    expect(g.dialogs.isOpen).toBe(true);
    g.dialogs.dismiss();
    stepN(g, 4);
    assertReturnedToLauncher(launcher, host, "pingpong");
  });

  // =========================================================================
  // 6. protogandaii (differs from protoganda-2: rockets, big_bullet, draw_lighting)
  // =========================================================================
  test("protogandaii: launched from arcade, splash -> title -> play, damages boss & advances level, dies, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "protogandaii");
    const g = child.game;

    expect(roomName(g)).toBe("room2");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("room0");
    tapKey(g, 13, 1, 2);
    const p0 = instancesOf(g, "player")[0]!;
    expect(p0).toBeDefined();
    const x0 = p0.x;

    g.keyDown(39);
    g.keyDown(90);
    stepN(g, 10);
    g.keyUp(39);
    g.keyUp(90);
    expect(p0.x).toBeGreaterThan(x0);
    expect(instancesOf(g, "bullet").length).toBeGreaterThan(0);

    // Protoganda II has no score variable; progress is boss damage (enemy.energie) and level advancement (global.level).
    // Fight the first boss until it is destroyed and global.level advances past 2.
    const boss0 = instancesOf(g, "enemy")[0]!;
    const initBossHp = Number(boss0.vars.energie ?? 72);
    let minBossHp = initBossHp;
    let maxLevel = Number(g.globals.level ?? 0);
    let sawDeath = false;
    for (let s = 0; s < 8000 && !g.ended; s++) {
      maxLevel = Math.max(maxLevel, Number(g.globals.level ?? 0));
      const boss = instancesOf(g, "enemy")[0];
      if (boss) minBossHp = Math.min(minBossHp, Number(boss.vars.energie ?? initBossHp));
      const p = instancesOf(g, "player")[0];
      if (!p) {
        sawDeath = true;
        if (minBossHp < initBossHp - 10 && maxLevel >= 3) break;
        if (instancesOf(g, "part").length === 0 && s % 10 === 0) tapKey(g, 13, 1, 2);
        else g.step();
        continue;
      }
      if (minBossHp < initBossHp - 10 && maxLevel >= 3) break;
      releaseAllKeys(g);
      const threats = [
        ...instancesOf(g, "ebullet"),
        ...instancesOf(g, "part").filter((b) => b.gravity > 0),
      ].filter((b) => Math.hypot(b.x - p.x, b.y - p.y) < 85 && b.y < p.y + 20);
      const threat = threats.sort(
        (a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
      )[0];
      const target = instancesOf(g, "part").find((pt) => Number(pt.vars.energie ?? 0) > 0) ?? boss;
      if (threat) {
        if (threat.x >= p.x && p.x > 60) g.keyDown(37);
        else if (p.x < 580) g.keyDown(39);
        else g.keyDown(37);
        if (threat.y < p.y && p.y < 420) g.keyDown(40);
        else if (p.y > 300) g.keyDown(38);
      } else if (target) {
        if (p.x < target.x - 4) g.keyDown(39);
        else if (p.x > target.x + 4) g.keyDown(37);
        if (p.y < 360) g.keyDown(40);
        else if (p.y > 390) g.keyDown(38);
      }
      g.keyDown(90);
      g.step();
    }
    releaseAllKeys(g);
    expect(minBossHp).toBeLessThan(initBossHp - 10);
    expect(maxLevel).toBeGreaterThan(2);

    // If player didn't die yet, fly into enemy bullets until destroyed.
    if (!sawDeath) {
      for (let s = 0; s < 1500 && !g.ended; s++) {
        const p = instancesOf(g, "player")[0];
        if (!p) {
          sawDeath = true;
          break;
        }
        releaseAllKeys(g);
        const threat = instancesOf(g, "ebullet")[0] ?? instancesOf(g, "enemy")[0];
        if (threat) {
          if (p.x < threat.x) g.keyDown(39);
          else g.keyDown(37);
          if (p.y < threat.y) g.keyDown(40);
          else g.keyDown(38);
        }
        g.step();
      }
      releaseAllKeys(g);
    }
    expect(sawDeath).toBe(true);

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "protogandaii");
  });

  // =========================================================================
  // 7. stallionsinamerica (identical to standalone stallions-in-america)
  // =========================================================================
  test("stallionsinamerica: launched from arcade, menu -> intro -> gameplay, shoots/kills, dies, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "stallionsinamerica");
    const g = child.game;

    expect(roomName(g)).toBe("menu");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("intro");
    tapKey(g, 13, 1, 2);
    for (let i = 0; i < 120 && roomName(g) === "intro"; i++) g.step();
    expect(roomName(g)).toBe("gameplay");
    for (let i = 0; i < 300 && instancesOf(g, "objCody").length === 0; i++) g.step();
    const cody = instancesOf(g, "objCody")[0]!;
    expect(cody).toBeDefined();

    // Move with D and shoot with mouse.
    const x0 = cody.x;
    g.keyDown(68);
    stepN(g, 10);
    g.keyUp(68);
    expect(cody.x).toBeGreaterThan(x0);

    const ammo0 = Number(g.globals.ammo);
    // Aim at the nearest zombie (in screen coordinates relative to view 0) and fire until at least one zombie is killed.
    const initialZombieIds = new Set(instancesOf(g, "objZombie").map((z) => z.id));
    expect(initialZombieIds.size).toBeGreaterThan(0);
    let killedZombie = false;
    let sawExplosionOrChunk = false;
    for (let s = 0; s < 400 && !killedZombie; s++) {
      const p = instancesOf(g, "objCody")[0];
      if (!p) break;
      const zombies = instancesOf(g, "objZombie");
      const target = zombies.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      if (target) {
        const vx = g.room.views[0]?.x ?? 0;
        const vy = g.room.views[0]?.y ?? 0;
        g.mouseMove(target.x - vx, target.y - vy);
        g.mouseDown(1);
      }
      g.step();
      if (instancesOf(g, "objChunk").length > 0 || instancesOf(g, "objExplosion").length > 0) {
        sawExplosionOrChunk = true;
      }
      const aliveIds = new Set(instancesOf(g, "objZombie").map((z) => z.id));
      for (const id of initialZombieIds) {
        if (!aliveIds.has(id)) {
          killedZombie = true;
          break;
        }
      }
    }
    g.mouseUp(1);
    expect(Number(g.globals.ammo)).toBeLessThan(ammo0);
    expect(killedZombie).toBe(true);
    expect(sawExplosionOrChunk).toBe(true);
    expect(instancesOf(g, "objCody").length).toBe(1);

    // Walk back left to x=1920 and stand still until zombies drain energie and destroy objCody.
    g.keyDown(65);
    stepN(g, 10);
    g.keyUp(65);
    for (let i = 0; i < 4000 && instancesOf(g, "objCody").length > 0; i++) {
      g.step();
    }
    expect(instancesOf(g, "objCody").length).toBe(0);

    // Escape returns to menu, second Escape quits.
    if (roomName(g) !== "menu") tapKey(g, 27, 1, 4);
    expect(roomName(g)).toBe("menu");
    tapKey(g, 27, 1, 4);
    assertReturnedToLauncher(launcher, host, "stallionsinamerica");
  });

  // =========================================================================
  // 8. stenchmechanics (identical to standalone stench-mechanics; exploration game, no lives/score)
  // =========================================================================
  test("stenchmechanics: launched from arcade, wakes up, dismisses intro, explores into next room, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "stenchmechanics");
    const g = child.game;

    expect(roomName(g)).toBe("TitleScreen");
    tapKey(g, 13, 1, 2);
    for (let i = 0; i < 300 && instancesOf(g, "objPlayer").length === 0; i++) g.step();
    expect(roomName(g)).toBe("x4y8");

    stepN(g, 12);
    for (let i = 0; i < 6 && instancesOf(g, "objMessage").length > 0; i++) tapKey(g, 38, 1, 2);
    expect(instancesOf(g, "objMessage").length).toBe(0);

    const p = instancesOf(g, "objPlayer")[0]!;
    const x0 = p.x;
    g.keyDown(39);
    stepN(g, 20);
    g.keyUp(39);
    expect(p.x).toBeGreaterThan(x0);

    // Explore until leaving x4y8 into an adjacent room.
    for (let s = 0; s < 4000 && roomName(g) === "x4y8"; s++) {
      if (instancesOf(g, "objMessage").length > 0 && s % 15 === 0) tapKey(g, 38, 1, 1);
      if (s % 200 === 0) {
        g.keyUp(39);
        g.keyDown(37);
      }
      if (s % 200 === 100) {
        g.keyUp(37);
        g.keyDown(39);
      }
      if (s % 70 === 0) g.keyDown(38);
      if (s % 70 === 25) g.keyUp(38);
      if (s % 110 === 0) g.keyDown(40);
      if (s % 110 === 30) g.keyUp(40);
      g.step();
    }
    releaseAllKeys(g);
    expect(roomName(g)).not.toBe("x4y8");

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "stenchmechanics");
  });

  // =========================================================================
  // 9. thisisinfinity (differs from this-is-infinity: recreates surf, climbs any solid)
  // =========================================================================
  test("thisisinfinity: launched from arcade, 3D forest WASD+mouse, completes rmLevel1 & rmLevel4, quits", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "thisisinfinity");
    const g = child.game;

    expect(roomName(g)).toBe("rmForest");
    expect(Number(g.globals.level)).toBe(0);

    const steerTo = (tx: number, ty: number, expectedRoom: string, maxSteps = 900) => {
      for (let i = 0; i < maxSteps && roomName(g) === expectedRoom; i++) {
        const c = instancesOf(g, "objCamera")[0];
        if (!c || Math.hypot(tx - c.x, ty - c.y) < 2) break;
        const px = c.x;
        const py = c.y;
        const desired = ((Math.atan2(c.y - ty, tx - c.x) * 180) / Math.PI + 360) % 360;
        const cur = ((Number(c.vars.dir) % 360) + 360) % 360;
        let diff = desired - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        g.mouseMoveDelta(Math.max(-100, Math.min(100, -diff * 20)), 0);
        g.keyDown(87);
        g.step();
        g.keyUp(87);
        if (Math.abs(diff) < 10 && Math.hypot(c.x - px, c.y - py) < 0.2) {
          g.keyDown(68);
          for (let k = 0; k < 12 && roomName(g) === expectedRoom; k++) g.step();
          g.keyUp(68);
        }
      }
    };

    // Steer camera east into objPortal1 (720, 192) -> rmLevel1.
    steerTo(720, 192, "rmForest", 600);
    for (let i = 0; i < 100 && roomName(g) === "rmForest"; i++) g.step();
    expect(roomName(g)).toBe("rmLevel1");

    // Verify mouse look works in 3D.
    const c1 = instancesOf(g, "objCamera")[0]!;
    const dir1 = Number(c1.vars.dir);
    g.mouseMoveDelta(40, -20);
    g.step();
    expect(Number(c1.vars.dir)).not.toBe(dir1);

    // Collect every objPickUp in rmLevel1 -> wait=150 countdown + fade back to rmForest with global.level=1.
    const pickups = instancesOf(g, "objPickUp");
    expect(pickups.length).toBeGreaterThan(0);
    for (const p of pickups) {
      steerTo(p.x, p.y, "rmLevel1", 1200);
    }
    for (let i = 0; i < 300 && roomName(g) === "rmLevel1"; i++) g.step();
    expect(roomName(g)).toBe("rmForest");
    expect(Number(g.globals.level)).toBe(1);

    // Also clear rmLevel4 via objPortal4 (336, 392) -> collect all objCones -> returns to rmForest with global.level=2.
    steerTo(336, 392, "rmForest", 1200);
    for (let i = 0; i < 100 && roomName(g) === "rmForest"; i++) g.step();
    expect(roomName(g)).toBe("rmLevel4");
    for (const cone of [...instancesOf(g, "objCone")]) {
      steerTo(cone.x, cone.y, "rmLevel4", 1200);
    }
    for (let i = 0; i < 100 && roomName(g) === "rmLevel4"; i++) g.step();
    expect(roomName(g)).toBe("rmForest");
    expect(Number(g.globals.level)).toBe(2);

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "thisisinfinity");
  });

  // =========================================================================
  // 10. ultramission (identical to standalone ultra-mission)
  // =========================================================================
  test("ultramission: launched from arcade, menu -> room1, WASD+mouse shoots & kills, quits via Escape", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "ultramission");
    const g = child.game;

    expect(roomName(g)).toBe("room8");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("room1");

    const p = instancesOf(g, "player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    g.keyDown(68);
    g.keyDown(83);
    stepN(g, 15);
    g.keyUp(68);
    g.keyUp(83);
    expect(p.x !== x0 || p.y !== y0).toBe(true);

    // Fire a shot with left mouse to verify shooting works.
    const civ = instancesOf(g, "civilian")[0]!;
    g.mouseMove(civ.x, civ.y);
    g.mouseDown(1);
    stepN(g, 8);
    g.mouseUp(1);
    expect(instancesOf(g, "bullet").length).toBeGreaterThan(0);

    // Walk toward civilian to rescue it (collision with player destroys civilian and advances to room2!).
    for (let s = 0; s < 400 && roomName(g) === "room1"; s++) {
      const pl = instancesOf(g, "player")[0];
      const target = instancesOf(g, "civilian")[0];
      releaseAllKeys(g);
      if (pl && target) {
        if (pl.x < target.x - 4) g.keyDown(68);
        else if (pl.x > target.x + 4) g.keyDown(65);
        if (pl.y < target.y - 4) g.keyDown(83);
        else if (pl.y > target.y + 4) g.keyDown(87);
      }
      g.step();
    }
    releaseAllKeys(g);
    expect(roomName(g)).not.toBe("room1");

    tapKey(g, 27, 2, 4);
    assertReturnedToLauncher(launcher, host, "ultramission");
  });

  // =========================================================================
  // 11. xoldiers (identical to standalone xoldiers)
  // =========================================================================
  test("xoldiers: launched from arcade, name -> menu -> briefing -> rmLevel1, destroys castle & scores, quits via QUIT menu", () => {
    const { launcher, host } = startLauncher(1);
    const child = launchChild(launcher, host, "xoldiers");
    const g = child.game;

    expect(roomName(g)).toBe("rmInit");
    typeText(g, "XOL");
    tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("rmMenu");
    expect(g.dialogs.isOpen).toBe(false);

    // Start Game -> rmBriefing1 -> rmLevel1.
    tapKey(g, 13, 1, 2);
    for (let i = 0; i < 20 && roomName(g) === "rmBriefing1"; i++) tapKey(g, 13, 1, 2);
    expect(roomName(g)).toBe("rmLevel1");

    const p0 = instancesOf(g, "player")[0]!;
    const x0 = p0.x;
    g.keyDown(39);
    g.keyDown(90);
    stepN(g, 15);
    g.keyUp(39);
    g.keyUp(90);
    expect(p0.x).toBeGreaterThan(x0);
    expect(instancesOf(g, "bullet").length).toBeGreaterThan(0);

    // Fight enemies and destroy at least one castle in rmLevel1.
    const initialCastles = instancesOf(g, "castle").length;
    expect(initialCastles).toBeGreaterThan(0);
    let maxScore = 0;
    let minCastles = initialCastles;
    for (let s = 0; s < 4000 && roomName(g) === "rmLevel1"; s++) {
      const castles = instancesOf(g, "castle");
      minCastles = Math.min(minCastles, castles.length);
      const players = instancesOf(g, "player");
      const ctrl = instancesOf(g, "controller")[0];
      maxScore = Math.max(maxScore, Number(g.globals.gamescore ?? 0) + Number(ctrl?.vars.levelscore ?? 0));
      if (minCastles < initialCastles && maxScore > 0) break;
      if (players.length === 0) {
        tapKey(g, 13, 1, 2);
        continue;
      }
      const pl = players[0]!;
      const target = instancesOf(g, "enemy")[0] ?? castles[0];
      releaseAllKeys(g);
      if (target) {
        const dist = Math.hypot(pl.x - target.x, pl.y - target.y);
        if (dist > 110) {
          if (pl.x < target.x - 20) g.keyDown(39);
          else if (pl.x > target.x + 20) g.keyDown(37);
        } else if (dist < 60) {
          if (pl.x < target.x) g.keyDown(37);
          else g.keyDown(39);
        }
        if (pl.y < target.y - 6) g.keyDown(40);
        else if (pl.y > target.y + 6) g.keyDown(38);
      }
      if (s % 6 < 3) g.keyDown(90);
      g.step();
    }
    releaseAllKeys(g);
    expect(minCastles).toBeLessThan(initialCastles);
    expect(maxScore).toBeGreaterThan(0);

    // Quit xoldiers: Escape returns to rmMenu (or selects QUIT=3 on rmMenu), then Enter quits!
    if (roomName(g) !== "rmMenu") tapKey(g, 27, 2, 10);
    expect(roomName(g)).toBe("rmMenu");
    tapKey(g, 27, 2, 4); // Escape on rmMenu selects QUIT (select=3)
    tapKey(g, 13, 2, 4); // Enter confirms QUIT -> game_end()
    assertReturnedToLauncher(launcher, host, "xoldiers");
  });
});
