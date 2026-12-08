import { describe, expect, test } from "bun:test";
import {
  assertReturnedToLauncher,
  instancesOf,
  launchChild,
  readStoredFile,
  roomName,
  startLauncher,
  stepN,
  tapKey,
  typeText,
} from "./bundle-helper.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;

describe("Cactus Arcade II — shared working-directory files across children", () => {
  test("Ad Nauseam 2 name -> Silent Chain skips create_profile prompt and uses shared handle", () => {
    const { launcher, host, storage } = startLauncher(1);

    // 1. Launch Ad Nauseam 2: enters room2 (objGameStart) with empty name, type "ARCADE2" + Enter.
    const adn = launchChild(launcher, host, "adnauseam2");
    expect(roomName(adn.game)).toBe("room2");
    expect(adn.game.globals.name).toBe("");
    typeText(adn.game, "ARCADE2");
    tapKey(adn.game, VK_ENTER, 1, 2);
    expect(adn.game.globals.name).toBe("ARCADE2");
    expect(roomName(adn.game)).toBe("room0");
    expect(readStoredFile(storage, "profile")).toBe("ARCADE2");
    expect(readStoredFile(storage, "times")).toBe("99999999");

    // Quit Ad Nauseam 2 via Escape -> returns to launcher.
    tapKey(adn.game, VK_ESCAPE, 1, 2);
    stepN(adn.game, 20);
    assertReturnedToLauncher(launcher, host, "adnauseam2");

    // 2. Launch Silent Chain from the same launcher:
    //    `init_profile.gml` finds `profile`, sets `global.name = "ARCADE2"`, and calls `room_goto_next()`,
    //    skipping `room1` (create_profile) straight into `room0` (arena gameplay).
    const sc = launchChild(launcher, host, "silentchain");
    expect(roomName(sc.game)).toBe("room0");
    expect(instancesOf(sc.game, "create_profile")).toHaveLength(0);
    expect(sc.game.globals.name).toBe("ARCADE2");
    expect(sc.game.files.fileExists("profile")).toBe(true);
    expect(sc.game.files.fileExists("highscore")).toBe(true);
    expect(readStoredFile(storage, "highscore")).toBe("0");
    // Ad Nauseam 2's `times` file remains intact alongside Silent Chain's `highscore`.
    expect(readStoredFile(storage, "times")).toBe("99999999");

    // Verify directory variables match the launcher's working folder.
    expect(sc.game.files.workingDirectory).toBe(launcher.files.workingDirectory);
    expect(sc.game.files.tempDirectory).toBe(launcher.files.tempDirectory);

    // Quit Silent Chain via Escape -> returns to launcher.
    tapKey(sc.game, VK_ESCAPE, 1, 2);
    stepN(sc.game, 20);
    assertReturnedToLauncher(launcher, host, "silentchain");
  }, 30_000);

  test("Silent Chain name -> Ad Nauseam 2 skips room2 name prompt straight to room0", () => {
    const { launcher, host, storage } = startLauncher(1);

    // 1. Launch Silent Chain on fresh storage: starts in room1 (create_profile), enter "CHAINER".
    const sc = launchChild(launcher, host, "silentchain");
    expect(roomName(sc.game)).toBe("room1");
    expect(instancesOf(sc.game, "create_profile")).toHaveLength(1);
    expect(sc.game.globals.name).toBe("");
    stepN(sc.game, 5);
    typeText(sc.game, "CHAINER");
    tapKey(sc.game, VK_ENTER, 1, 2);
    for (let i = 0; i < 120 && roomName(sc.game) === "room1"; i++) sc.game.step();
    expect(roomName(sc.game)).toBe("room0");
    expect(sc.game.globals.name).toBe("CHAINER");
    expect(readStoredFile(storage, "profile")).toBe("CHAINER");

    tapKey(sc.game, VK_ESCAPE, 1, 2);
    stepN(sc.game, 20);
    assertReturnedToLauncher(launcher, host, "silentchain");

    // 2. Launch Ad Nauseam 2: objGameStart reads `profile`, skips room2 straight into room0.
    const adn = launchChild(launcher, host, "adnauseam2");
    expect(adn.game.globals.name).toBe("CHAINER");
    expect(roomName(adn.game)).toBe("room0");

    tapKey(adn.game, VK_ESCAPE, 1, 2);
    stepN(adn.game, 20);
    assertReturnedToLauncher(launcher, host, "adnauseam2");
  }, 30_000);
});
