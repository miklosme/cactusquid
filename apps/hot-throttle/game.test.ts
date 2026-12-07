import { describe, expect, test } from "bun:test";
import { FlxHost, MemoryStorage } from "@cactusquid/flixel";
import { encodePng } from "@cactusquid/flixel/node";
import { loadHotThrottleAssets } from "./src/assets.ts";
import { BurningEnthusiasm, FlxG, GameData, MenuState, Preloader, registerAllClasses } from "./src/generated/index.ts";
import { FlxSprite } from "./src/generated/org/flixel/FlxSprite.ts";

// Deterministic seeded Math.random for reproducible tests.
function withSeed<T>(seed: number, fn: () => T): T {
  const orig = Math.random;
  let s = seed >>> 0;
  Math.random = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
  try {
    return fn();
  } finally {
    Math.random = orig;
  }
}

function countNonBgPixels(rgba: Uint8ClampedArray, bgR: number, bgG: number, bgB: number): number {
  let n = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i] !== bgR || rgba[i + 1] !== bgG || rgba[i + 2] !== bgB) n++;
  }
  return n;
}

function tap(host: FlxHost, keyCode: number): void {
  host.keyDown(keyCode);
  host.step();
  host.keyUp(keyCode);
}

function stateName(): string {
  return FlxG.state?.constructor?.name ?? "";
}

function bootGame(opts: { storage?: MemoryStorage; usePreloader?: boolean } = {}): FlxHost {
  registerAllClasses();
  GameData.fromPreloader = true;
  GameData.skipCutscenes = false;
  GameData.Tracks = null;
  GameData.currentLevel = 1;
  GameData.upgradePoints = 0;
  GameData.legState = 0;
  GameData.shouldersState = 0;
  GameData.headState = 0;
  const { assets, fonts } = loadHotThrottleAssets();
  return new FlxHost(opts.usePreloader ? Preloader : BurningEnthusiasm, {
    width: 400,
    height: 300,
    zoom: 2,
    assets,
    fonts,
    storage: opts.storage ?? new MemoryStorage(),
  });
}

/** Advances through a cutscene by tapping X (advancing dialog, never skipping) until the state changes. */
function playThroughCutscene(host: FlxHost, expectedState: string, maxFrames = 3000): string {
  expect(stateName()).toBe(expectedState);
  host.stepFrames(35);
  expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(20000);
  let frames = 35;
  while (stateName() === expectedState && frames < maxFrames) {
    tap(host, 88); // X advances dialog
    host.stepFrames(15);
    frames += 16;
  }
  expect(stateName()).not.toBe(expectedState);
  return stateName();
}

/** Skips MenuState intro splash and opens the mode select menu (`menuState == 1`). */
function openModeSelect(host: FlxHost): MenuState {
  host.stepFrames(30);
  expect(FlxG.state).toBeInstanceOf(MenuState);
  tap(host, 88); // skip intro -> title
  host.stepFrames(45);
  tap(host, 88); // title -> mode select (TOURNAMENT highlighted)
  host.stepFrames(35);
  return FlxG.state as MenuState;
}

describe("Hot Throttle", () => {
  test("boots from Preloader, renders loading screen, enters MenuState and navigates options", () => {
    withSeed(1, () => {
      const host = bootGame({ usePreloader: true });
      host.stepFrames(15);
      expect((host.game as any).doneLoading).toBe(true);
      const preFrame = host.getFrame();
      expect(preFrame.width).toBe(400);
      expect(preFrame.height).toBe(300);
      expect(countNonBgPixels(preFrame.rgba, 255, 255, 255)).toBeGreaterThan(80000);

      // Press Enter on the preloader's click-to-play screen -> jumps to BurningEnthusiasm -> MenuState.
      tap(host, 13);
      host.stepFrames(5);
      expect(FlxG.state).toBeInstanceOf(MenuState);
      const state = FlxG.state as MenuState;
      expect(state.menuState).toBe(-1);

      host.stepFrames(25);
      expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(100000);

      // Press X to skip intro splash -> title screen (`menuState == 0`).
      tap(host, 88);
      expect(state.menuState).toBe(0);
      host.stepFrames(45);
      const titleFrame = host.getFrame();
      expect(state.logo.y).toBeCloseTo(300 - 180 - 2, 1);
      expect(encodePng(titleFrame.width, titleFrame.height, titleFrame.rgba).length).toBeGreaterThan(1000);

      // Press X -> mode select (`menuState == 1`), then DOWN -> SINGLE RACE (`menuState == 2`).
      tap(host, 88);
      expect(state.menuState).toBe(1);
      host.stepFrames(35);
      expect(state.tournament.y).toBeCloseTo(259, 1);
      expect(state.singleRace.y).toBeCloseTo(271, 1);
      expect(state.moreGames.y).toBeCloseTo(283, 1);

      tap(host, 40);
      expect(state.menuState).toBe(2);
    });
  });

  test("Single Race via MapSelect: racer coordinates stay finite numbers, respond to controls, facing flips, and pause overlay draws", () => {
    withSeed(1, () => {
      const host = bootGame();
      openModeSelect(host);

      // Select SINGLE RACE -> MapSelect
      tap(host, 40);
      tap(host, 88);
      host.stepFrames(30);
      expect(stateName()).toBe("MapSelect");

      // Start Track 1 (Justice City) through its real intro cutscenes -> PlayState.
      tap(host, 88);
      host.stepFrames(5);
      playThroughCutscene(host, "CityIntroCutscene");
      playThroughCutscene(host, "CityIntroCutsceneTwo");
      expect(stateName()).toBe("PlayState");

      // Wait out traffic-light countdown so the race is active.
      host.stepFrames(220);
      const runner = (FlxG.state as any).runner;
      expect(typeof runner.x).toBe("number");
      expect(typeof runner.y).toBe("number");
      expect(Number.isFinite(runner.x)).toBe(true);
      expect(Number.isFinite(runner.y)).toBe(true);

      // Drive RIGHT + X: position moves right and facing is FlxSprite.RIGHT (1).
      const xBeforeRight = runner.x;
      host.keyDown(39);
      host.keyDown(88);
      host.stepFrames(60);
      host.keyUp(39);
      host.keyUp(88);
      expect(typeof runner.x).toBe("number");
      expect(Number.isFinite(runner.x)).toBe(true);
      expect(runner.x).toBeGreaterThan(xBeforeRight + 50);
      expect(runner.facing).toBe(FlxSprite.RIGHT);

      // Drive LEFT + X: facing flips to FlxSprite.LEFT (0) and position stays finite.
      const xBeforeLeft = runner.x;
      host.keyDown(37);
      host.keyDown(88);
      host.stepFrames(45);
      host.keyUp(37);
      host.keyUp(88);
      expect(typeof runner.x).toBe("number");
      expect(Number.isFinite(runner.x)).toBe(true);
      expect(runner.facing).toBe(FlxSprite.LEFT);
      expect(runner.x).toBeLessThan(xBeforeLeft);

      // Drive DOWN + X: y increases and stays finite.
      const yBeforeDown = runner.y;
      host.keyDown(40);
      host.keyDown(88);
      host.stepFrames(30);
      host.keyUp(40);
      host.keyUp(88);
      expect(typeof runner.y).toBe("number");
      expect(Number.isFinite(runner.y)).toBe(true);
      expect(runner.y).toBeGreaterThan(yBeforeDown);

      // Press P (keyCode 80) to toggle Flixel's pause overlay (drawn with Graphics).
      const unpausedFrame = new Uint8Array(host.getFrame().rgba);
      tap(host, 80);
      host.stepFrames(2);
      const pausedFrame = host.getFrame().rgba;
      let diff = 0;
      for (let i = 0; i < unpausedFrame.length; i += 4) {
        if (unpausedFrame[i] !== pausedFrame[i] || unpausedFrame[i + 1] !== pausedFrame[i + 1] || unpausedFrame[i + 2] !== pausedFrame[i + 2]) {
          diff++;
        }
      }
      expect(diff).toBeGreaterThan(500);
      tap(host, 80); // unpause
    });
  }, { timeout: 30_000 });

  test("full Tournament playthrough: all 5 tracks, all 14 win-path cutscenes, Podium, Ranking, Upgrade, and save survives restart", () => {
    withSeed(7, () => {
      const storage = new MemoryStorage();
      const host = bootGame({ storage });
      openModeSelect(host);

      // Start TOURNAMENT (`menuState == 1`).
      tap(host, 88);
      host.stepFrames(5);

      const tracks: { intro: string[]; outro: string; bestLap: number; totalTime: number }[] = [
        { intro: ["CityIntroCutscene", "CityIntroCutsceneTwo"], outro: "CityOutroCutscene", bestLap: 14.25, totalTime: 44.5 },
        { intro: ["JunkyardIntroCutscene"], outro: "JunkyardCutscene", bestLap: 15.1, totalTime: 46.8 },
        { intro: ["BeachCutscene"], outro: "BeachOutroCutscene", bestLap: 16.0, totalTime: 49.2 },
        { intro: ["FacilityCutscene"], outro: "FacilityOutroCutscene", bestLap: 17.4, totalTime: 53.0 },
        { intro: ["ForestIntroCutscene"], outro: "ForestOutroCutscene", bestLap: 18.2, totalTime: 55.6 },
      ];

      for (let i = 0; i < tracks.length; i++) {
        const t = tracks[i]!;
        for (const introState of t.intro) {
          playThroughCutscene(host, introState);
        }
        expect(stateName()).toBe("PlayState");

        // Wait out countdown and race actively with real controls.
        host.stepFrames(220);
        const ps = FlxG.state as any;
        const runner = ps.runner;
        const startX = runner.x;
        const startY = runner.y;
        expect(typeof startX).toBe("number");
        expect(Number.isFinite(startX)).toBe(true);

        host.keyDown(39);
        host.keyDown(88);
        host.stepFrames(50);
        host.keyUp(39);
        host.keyUp(88);
        expect(Number.isFinite(runner.x)).toBe(true);
        expect(Number.isFinite(runner.y)).toBe(true);
        expect(Math.hypot(runner.x - startX, runner.y - startY)).toBeGreaterThan(20);
        expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(80000);

        // Cross the final waypoint on the final lap so Runner.update() itself triggers didLap -> PlayState race finish.
        runner.currentLap = runner.raceLaps;
        runner.target_waypoint_id = runner.waypoints.length - 1;
        runner.target_waypoint = runner.waypoints[runner.target_waypoint_id];
        runner.target_x = runner.target_waypoint.x;
        runner.target_y = runner.target_waypoint.y;
        runner.x = runner.target_x;
        runner.y = runner.target_y;
        runner.currentLapTime = t.bestLap;
        runner.bestLapTime = t.bestLap;
        runner.totalTime = t.totalTime;
        runner.position = 1;
        let finishFrames = 0;
        while (stateName() === "PlayState" && finishFrames < 400) {
          host.stepFrames(10);
          finishFrames += 10;
        }
        expect(stateName()).toBe(t.outro);

        // Outro cutscene -> PodiumState
        playThroughCutscene(host, t.outro);
        expect(stateName()).toBe("PodiumState");
        host.stepFrames(40);
        expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(40000);

        // PodiumState -> RankingState
        let pFrames = 0;
        while (stateName() === "PodiumState" && pFrames < 600) {
          tap(host, 88);
          host.stepFrames(20);
          pFrames += 21;
        }
        expect(stateName()).toBe("RankingState");
        host.stepFrames(60);
        expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(40000);

        // RankingState -> UpgradeState (tracks 1-4) or WinCutscene1 (after track 5)
        let rFrames = 0;
        while (stateName() === "RankingState" && rFrames < 600) {
          tap(host, 88);
          host.stepFrames(20);
          rFrames += 21;
        }

        if (i < tracks.length - 1) {
          expect(stateName()).toBe("UpgradeState");
          host.stepFrames(30);
          expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(40000);
          // Buy an upgrade on slot 0, then move down to DONE (menuSelection == 3) and confirm.
          tap(host, 88);
          host.stepFrames(10);
          while ((FlxG.state as any).menuSelection !== 3) {
            tap(host, 40);
            host.stepFrames(5);
          }
          tap(host, 88);
          host.stepFrames(10);
        }
      }

      // After Track 5 RankingState, winning the tournament plays WinCutscene1 -> WinCutscene2 -> WinCutscene3 -> MenuState.
      playThroughCutscene(host, "WinCutscene1");
      playThroughCutscene(host, "WinCutscene2");
      playThroughCutscene(host, "WinCutscene3");
      expect(stateName()).toBe("MenuState");

      // Restart with a fresh FlxHost sharing only the persisted StoragePort: saved track records must reload!
      const host2 = bootGame({ storage });
      host2.stepFrames(10);
      expect(GameData.Tracks).not.toBeNull();
      expect(GameData.Tracks[0].bestPlace).toBe(1);
      expect(GameData.Tracks[0].bestLap).toBeCloseTo(14.25, 2);
      expect(GameData.Tracks[0].bestTime).toBeCloseTo(44.5, 1);
      expect(GameData.Tracks[0].unlocked).toBe(true);
      expect(GameData.Tracks[4].bestPlace).toBe(1);
      expect(GameData.Tracks[4].unlocked).toBe(true);
    });
  }, { timeout: 60_000 });

  test("Tournament lose path runs LoseCutscene -> LoseCutscene2 -> MenuState from real game flow", () => {
    withSeed(9, () => {
      const host = bootGame();
      openModeSelect(host);
      // Start TOURNAMENT; skip track cutscenes so we reach Track 3 RankingState cleanly.
      GameData.skipCutscenes = true;
      tap(host, 88);
      host.stepFrames(10);

      // Finish tracks 1, 2, 3 in last place (position 9) so playerRank > 3 when currentLevel reaches 4.
      for (let lvl = 1; lvl <= 3; lvl++) {
        expect(stateName()).toBe("PlayState");
        host.stepFrames(20);
        const ps = FlxG.state as any;
        const r = ps.runner;
        r.currentLap = r.raceLaps;
        r.target_waypoint_id = r.waypoints.length - 1;
        r.target_waypoint = r.waypoints[r.target_waypoint_id];
        r.target_x = r.target_waypoint.x;
        r.target_y = r.target_waypoint.y;
        r.x = r.target_x;
        r.y = r.target_y;
        r.currentLapTime = 99;
        r.bestLapTime = 99;
        r.totalTime = 297;
        // Put all opponents ahead in laps and raceCompletion so RaceManager ranks the player last (9th).
        let pos = 1;
        for (const m of ps.racers.members) {
          if (m !== r) {
            m.currentLap = r.raceLaps + 2;
            m.raceCompletion = 1e9 - pos * 1000;
            m.position = pos++;
          }
        }
        r.raceCompletion = 0;
        r.position = 9;
        let frames = 0;
        while (stateName() === "PlayState" && frames < 400) {
          host.stepFrames(10);
          frames += 10;
        }
        expect(stateName()).toBe("PodiumState");
        while (stateName() === "PodiumState") {
          tap(host, 88);
          host.stepFrames(20);
        }
        expect(stateName()).toBe("RankingState");
        // Wait for animateStandings() to reveal all 9 rows and compute playerRank.
        let rWait = 0;
        while (stateName() === "RankingState" && !(FlxG.state as any).displayedStandings && rWait < 300) {
          host.stepFrames(10);
          rWait += 10;
        }
        if (lvl === 3) expect((FlxG.state as any).playerRank).toBeGreaterThan(3);
        while (stateName() === "RankingState") {
          tap(host, 88);
          host.stepFrames(20);
        }
        if (lvl < 3) {
          expect(stateName()).toBe("UpgradeState");
          host.stepFrames(15);
          while ((FlxG.state as any).menuSelection !== 3) {
            tap(host, 40);
            host.stepFrames(5);
          }
          tap(host, 88);
          host.stepFrames(10);
        }
      }

      // Track 3 RankingState with playerRank > 3 transitions to LoseCutscene -> LoseCutscene2 -> MenuState.
      playThroughCutscene(host, "LoseCutscene");
      playThroughCutscene(host, "LoseCutscene2");
      expect(stateName()).toBe("MenuState");
    });
  }, { timeout: 30_000 });

  test("same seed produces identical rendered frames", () => {
    const run = () =>
      withSeed(42, () => {
        const host = bootGame();
        host.stepFrames(20);
        tap(host, 88);
        host.stepFrames(45);
        return new Uint8Array(host.getFrame().rgba);
      });
    expect(run()).toEqual(run());
  }, { timeout: 30_000 });
});
