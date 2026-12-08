import { describe, expect, test } from "bun:test";
import {
  expectLauncherResumed,
  MB_LEFT,
  readStoredFile,
  selectAndLaunch,
  startLauncher,
  VK_D,
  VK_ENTER,
  VK_ESCAPE,
  VK_LEFT,
  VK_RIGHT,
  VK_UP,
  VK_DOWN,
  VK_Z,
} from "./harness.ts";

describe("Cactus Arcade I — shared working-directory files across children", () => {
  test("Burn the Trash name -> msoids (skips prompt, saves score) -> xWUNG (reads score) -> Protoganda (reads 1-line highscore)", () => {
    const { launcher, gfx, host, storage } = startLauncher(1);

    // 1. Launch Burn the Trash, skip introtext, enter player handle "BURNER", then quit back to launcher.
    const trash = selectAndLaunch(launcher, gfx, host, "trash", 1);
    expect(trash.room()).toBe("room2");
    for (let i = 0; i < 150 && !trash.one("letter"); i++) trash.game.step();
    trash.tap(VK_ENTER);
    for (let i = 0; i < 200 && trash.room() === "room2"; i++) trash.game.step();
    expect(trash.room()).toBe("room0");

    const trashGp = trash.one("gameplay")!;
    expect(trashGp.vars.name).toBe("");
    for (const ch of "BURNER") trash.tap(ch.charCodeAt(0), ch);
    trash.tap(VK_ENTER);
    expect(trashGp.vars.name).toBe("BURNER");
    expect(readStoredFile(storage, "profile")).toBe("BURNER");
    expect(readStoredFile(storage, "highscore")).toBe("0");

    trash.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, trash);

    // 2. Launch msoids: skips name prompt, shows "BURNER", scores points and saves 1-line `highscore`.
    const msoids = selectAndLaunch(launcher, gfx, host, "msoids", 1);
    expect(msoids.room()).toBe("room1");
    expect(msoids.game.globals.name).toBe("BURNER");
    expect(msoids.game.globals.highscore).toBe(0);

    // Because `global.name` is already populated from `profile`, a single Enter starts gameplay
    // immediately (spawning `tank`) instead of submitting a name prompt.
    msoids.tap(VK_ENTER);
    const tank = msoids.one("tank");
    expect(tank).toBeDefined();

    // Shoot comets until global.my_score > 0.
    msoids.game.keyDown(VK_D);
    msoids.steps(4);
    msoids.game.keyUp(VK_D);
    let scored = 0;
    for (let s = 0; s < 1500; s++) {
      const t = msoids.one("tank");
      if (!t) break;
      const comet = msoids
        .all("comet")
        .sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0];
      if (comet) msoids.game.mouseMove(comet.x, comet.y);
      else msoids.game.mouseMove(500, 240);
      if (s % 4 === 0) msoids.game.mouseDown(MB_LEFT);
      if (s % 4 === 2) msoids.game.mouseUp(MB_LEFT);
      msoids.game.step();
      scored = Math.max(scored, Number(msoids.game.globals.my_score ?? 0));
      if (scored > 0) break;
    }
    msoids.game.mouseUp(MB_LEFT);
    expect(scored).toBeGreaterThan(0);

    // Let a comet destroy the tank, wait for the room_restart title screen, then press Enter so
    // msoids writes the new single-line `highscore` (`gameplay.gml:129-140`).
    for (let i = 0; i < 3000 && msoids.one("tank"); i++) msoids.game.step();
    expect(msoids.one("tank")).toBeUndefined();
    msoids.steps(25);
    expect(Number(msoids.game.globals.my_score)).toBeGreaterThan(0);
    msoids.tap(VK_ENTER);
    const savedScore = Number(msoids.game.globals.highscore);
    expect(savedScore).toBeGreaterThan(0);
    expect(readStoredFile(storage, "highscore")).toBe(String(savedScore));

    // Quit msoids back to launcher.
    msoids.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, msoids);

    // 3. Launch xWUNG: skips name prompt, reads both "BURNER" and msoids's saved high score.
    const xwung = selectAndLaunch(launcher, gfx, host, "xwung", 1);
    expect(xwung.room()).toBe("room0");
    const xwungGp = xwung.one("gameplay")!;
    expect(xwungGp.vars.name).toBe("BURNER");
    expect(xwungGp.vars.highscore).toBe(savedScore);

    // Single Enter immediately starts gameplay (no name prompt).
    xwung.tap(VK_ENTER);
    expect(xwung.one("player")).toBeDefined();

    // Quit xWUNG back to launcher (Escape while playing returns to title or ends; tap until ended).
    for (let i = 0; i < 5 && !xwung.game.ended; i++) xwung.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, xwung);

    // 4. Launch Protoganda: Strings after msoids wrote a single-line `highscore`.
    //    - `init_profile.gml` finds `profile`, sets `global.name = "BURNER"`, and calls `room_goto_next()`,
    //      skipping `room7` (profile_create) straight into `room0` (title).
    //    - `init_highscore.gml` reads line 1 via `file_text_read_real` -> `global.highscore1 === savedScore`,
    //      then `file_text_readln` + `file_text_read_real` at EOF -> `global.highscore2 === 0` (exact GM behaviour).
    const proto = selectAndLaunch(launcher, gfx, host, "proto", 1);
    expect(proto.room()).toBe("room0");
    expect(proto.one("profile_create")).toBeUndefined();
    expect(proto.game.globals.name).toBe("BURNER");
    expect(proto.game.globals.highscore1).toBe(savedScore);
    expect(proto.game.globals.highscore2).toBe(0);

    // Verify child directory variables match the launcher's working folder.
    expect(proto.game.files.workingDirectory).toBe(launcher.files.workingDirectory);
    expect(proto.game.files.tempDirectory).toBe(launcher.files.tempDirectory);

    // Exit Protoganda cleanly via its title Escape -> pauseroom -> Escape quit flow.
    proto.tap(VK_ESCAPE);
    expect(proto.room()).toBe("pauseroom");
    proto.tap(VK_ESCAPE);
    proto.steps(10);
    expectLauncherResumed(launcher, gfx, host, proto);
  }, 60_000);

  test("Protoganda two-line highscore feeds Burn the Trash line 1 and shares profile", () => {
    const { launcher, gfx, host, storage } = startLauncher(1);

    // 1. Launch Protoganda first on fresh storage: creates 2-line `highscore` ("0\r\n0") and `profile`.
    const proto = selectAndLaunch(launcher, gfx, host, "proto", 1);
    expect(proto.room()).toBe("room7");
    for (const ch of "PROTO1") proto.tap(ch.charCodeAt(0), ch);
    proto.tap(VK_ENTER);
    for (let i = 0; i < 200 && proto.room() === "room7"; i++) proto.game.step();
    expect(proto.room()).toBe("room0");
    expect(readStoredFile(storage, "profile")).toBe("PROTO1");
    expect(readStoredFile(storage, "highscore")).toBe("0\r\n0");

    // Advance into stage 1 and score at least 1 point, then die or exit? Wait: let's score in Absorb mode.
    for (let i = 0; i < 300; i++) {
      proto.game.step();
      const boss = proto.one("boss");
      if (boss && Number(boss.vars.size ?? 0) >= 1) break;
    }
    proto.tap(VK_ENTER);
    expect(proto.room()).toBe("pauseroom");
    proto.steps(20);
    proto.tap(VK_ENTER);
    for (let i = 0; i < 200 && proto.room() === "pauseroom"; i++) proto.game.step();
    expect(proto.room()).toBe("room0");
    for (let i = 0; i < 120; i++) {
      proto.game.step();
      const atm = proto.one("atmosphere");
      if (atm && Number(atm.vars.amount1 ?? 0) >= 1 && Number(atm.vars.amount2 ?? 0) >= 1 && atm.vars.timestart === 1) break;
    }
    proto.tap(VK_ENTER);
    for (let i = 0; i < 200 && !proto.one("player"); i++) proto.game.step();
    expect(proto.one("player")).toBeDefined();

    // Shoot enemy to verify Protoganda plays normally with shared storage, then quit.
    let scored = 0;
    for (let s = 0; s < 600; s++) {
      const pl = proto.one("player");
      const en = proto.one("normal_enemy");
      proto.game.keyUp(VK_LEFT);
      proto.game.keyUp(VK_RIGHT);
      proto.game.keyUp(VK_UP);
      proto.game.keyUp(VK_DOWN);
      if (pl && en) {
        if (pl.x < en.x - 3) proto.game.keyDown(VK_RIGHT);
        else if (pl.x > en.x + 3) proto.game.keyDown(VK_LEFT);
        if (pl.y > 160) proto.game.keyDown(VK_UP);
      }
      proto.game.keyDown(VK_Z);
      proto.game.step();
      scored = Math.max(scored, Number(proto.game.globals.my_score ?? 0));
      if (scored > 0) break;
    }
    proto.game.keyUp(VK_LEFT);
    proto.game.keyUp(VK_RIGHT);
    proto.game.keyUp(VK_UP);
    proto.game.keyUp(VK_DOWN);
    proto.game.keyUp(VK_Z);
    expect(scored).toBeGreaterThan(0);

    // Press R to end the run and trigger `submit_score()`, writing the two-line `highscore`
    // (`"<protoScore>\r\n0"`), then Escape back to title and quit via Escape -> pauseroom -> Escape.
    const VK_R = 82;
    proto.tap(VK_R);
    for (let i = 0; i < 400 && Number(proto.game.globals.highscore1 ?? 0) < scored; i++) proto.game.step();
    const protoScore = Number(proto.game.globals.highscore1);
    expect(protoScore).toBeGreaterThanOrEqual(scored);
    expect(readStoredFile(storage, "highscore")).toBe(`${protoScore}\r\n0`);

    // Wait for player respawn after reset, then Escape -> title -> Escape -> pauseroom -> Escape.
    for (let i = 0; i < 200 && !proto.one("player"); i++) proto.game.step();
    proto.tap(VK_ESCAPE);
    for (let i = 0; i < 400 && !proto.one("boss"); i++) proto.game.step();
    expect(proto.one("boss")).toBeDefined();
    proto.tap(VK_ESCAPE);
    expect(proto.room()).toBe("pauseroom");
    proto.tap(VK_ESCAPE);
    proto.steps(10);
    expectLauncherResumed(launcher, gfx, host, proto);

    // 2. Burn the Trash launched after Protoganda reads "PROTO1" (no name prompt) and line 1 (`protoScore`).
    const trash = selectAndLaunch(launcher, gfx, host, "trash", 1);
    for (let i = 0; i < 150 && !trash.one("letter"); i++) trash.game.step();
    trash.tap(VK_ENTER);
    for (let i = 0; i < 200 && trash.room() === "room2"; i++) trash.game.step();
    expect(trash.room()).toBe("room0");
    const trashGp = trash.one("gameplay")!;
    expect(trashGp.vars.name).toBe("PROTO1");
    expect(trashGp.vars.highscore).toBe(protoScore);

    trash.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, trash);
  }, 60_000);
});
