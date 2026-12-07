import { describe, expect, test } from "bun:test";
import { encodePng, FlxHost } from "@cactusquid/flixel";
import { loadHotThrottleAssets } from "./src/assets.ts";
import { BurningEnthusiasm, FlxG, GameData, MenuState, registerAllClasses } from "./src/generated/index.ts";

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

function bootGame() {
  registerAllClasses();
  GameData.fromPreloader = true;
  GameData.skipCutscenes = false;
  GameData.Tracks = null;
  const { assets, fonts } = loadHotThrottleAssets();
  return new FlxHost(BurningEnthusiasm, {
    width: 400,
    height: 300,
    zoom: 2,
    assets,
    fonts,
  });
}

describe("Hot Throttle", () => {
  test("boots headlessly into MenuState, plays intro, skips to title, and opens menu options", () => {
    withSeed(1, () => {
      const host = bootGame();

      // Frame 1 initializes FlxGame (`_created = true`); Frame 2 creates MenuState (`_logoComplete = true`);
      // Frame 3+ updates and renders MenuState.
      host.stepFrames(5);
      expect(FlxG.state).toBeInstanceOf(MenuState);
      const state = FlxG.state as MenuState;
      expect(state.menuState).toBe(-1);

      // Step 25 frames into the intro splash sequence (after initial black flash fades).
      host.stepFrames(25);
      const introFrame = host.getFrame();
      expect(introFrame.width).toBe(400);
      expect(introFrame.height).toBe(300);
      expect(countNonBgPixels(introFrame.rgba, 0, 0, 0)).toBeGreaterThan(100000);

      // Press X (keyCode 88) to skip the intro splash directly to the main title screen (`menuState == 0`).
      host.keyDown(88);
      host.step();
      host.keyUp(88);
      expect(state.menuState).toBe(0);

      // Let the title tweens (logo, fire, heads, flash) settle.
      host.stepFrames(45);
      const titleFrame = host.getFrame();
      expect(state.logo.y).toBeCloseTo(300 - 180 - 2, 1);
      expect(encodePng(titleFrame.width, titleFrame.height, titleFrame.rgba).length).toBeGreaterThan(1000);

      // Press X again to enter the mode select menu (`menuState == 1`: TOURNAMENT / SINGLE RACE / MORE GAMES).
      host.keyDown(88);
      host.step();
      host.keyUp(88);
      expect(state.menuState).toBe(1);

      // Let menu option tweens settle.
      host.stepFrames(35);
      expect(state.tournament.y).toBeCloseTo(259, 1);
      expect(state.singleRace.y).toBeCloseTo(271, 1);
      expect(state.moreGames.y).toBeCloseTo(283, 1);

      // Press DOWN (keyCode 40) to highlight SINGLE RACE (`menuState == 2`).
      host.keyDown(40);
      host.step();
      host.keyUp(40);
      expect(state.menuState).toBe(2);
    });
  });

  test("navigates from MenuState to MapSelect and runs PlayState (Justice City)", () => {
    withSeed(1, () => {
      const host = bootGame();
      host.stepFrames(30);
      // Skip intro -> title -> menu -> SINGLE RACE -> MapSelect
      host.keyDown(88); host.step(); host.keyUp(88);
      host.stepFrames(45);
      host.keyDown(88); host.step(); host.keyUp(88);
      host.stepFrames(35);
      host.keyDown(40); host.step(); host.keyUp(40);
      host.keyDown(88); host.step(); host.keyUp(88);
      host.stepFrames(30);
      expect(FlxG.state?.constructor?.name).toBe("MapSelect");

      // Start track 1 (Justice City), skipping cutscene directly into PlayState.
      GameData.skipCutscenes = true;
      host.keyDown(88); host.step(); host.keyUp(88);
      host.stepFrames(60);
      expect(FlxG.state?.constructor?.name).toBe("PlayState");

      // Step through countdown and run right with X + RIGHT.
      host.stepFrames(180);
      host.keyDown(39);
      host.keyDown(88);
      host.stepFrames(90);
      host.keyUp(39);
      host.keyUp(88);
      const frame = host.getFrame();
      expect(countNonBgPixels(frame.rgba, 0, 0, 0)).toBeGreaterThan(80000);
    });
  });

  test("same seed produces identical rendered frames", () => {
    const run = () => withSeed(42, () => {
      const host = bootGame();
      host.stepFrames(20);
      host.keyDown(88); host.step(); host.keyUp(88);
      host.stepFrames(45);
      return new Uint8Array(host.getFrame().rgba);
    });
    expect(run()).toEqual(run());
  });
});
