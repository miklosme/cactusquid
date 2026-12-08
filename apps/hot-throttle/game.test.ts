import { describe, expect, test } from "bun:test";
import * as flixel from "@cactusquid/flixel";
import { as3Global, FlxHost, getTimer, MemoryStorage, type AudioChannelHandle, type AudioPort } from "@cactusquid/flixel";
import { encodePng } from "@cactusquid/flixel/node";
import { loadHotThrottleAssets } from "./src/assets.ts";
import { BurningEnthusiasm, FlxG, GameData, MenuState, Preloader, registerAllClasses } from "./src/generated/index.ts";
import { FlxSprite } from "./src/generated/org/flixel/FlxSprite.ts";
import { FlxKong } from "./src/generated/org/flixel/data/FlxKong.ts";

// Test-only runtime backstop (never shipped in game code): interposes a Proxy at the root of
// every Flash class prototype chain and static constructor chain so any read of a missing
// member on a Flash object or Flash class (including AS3 subclasses of Sprite/MovieClip) is
// recorded with its class name, property name, and call site.
const FLASH_GUARD_CLASS_NAMES = [
  "BlendMode", "StageScaleMode", "StageAlign", "StageQuality",
  "BitmapData", "Graphics", "LoaderInfo", "DisplayObject", "Bitmap",
  "DisplayObjectContainer", "Sprite", "MovieClip", "Stage", "Loader",
  "Event", "KeyboardEvent", "MouseEvent", "IOErrorEvent", "EventDispatcher",
  "ExternalInterface", "Security",
  "Point", "Rectangle", "Matrix", "ColorTransform",
  "SoundTransform", "SoundChannel", "Sound",
  "SharedObjectFlushStatus", "URLRequestMethod", "URLVariables", "URLRequest", "URLLoader", "SharedObject",
  "AntiAliasType", "GridFitType", "TextFieldAutoSize", "TextFormat", "TextLineMetrics", "TextField",
  "Mouse", "ByteArray",
  "BitmapAsset", "SoundAsset", "ByteArrayAsset", "FontAsset", "SpriteAsset",
] as const;

interface MissingFlashRead {
  kind: "instance" | "static";
  className: string;
  prop: string;
  caller: string;
}

function withFlashMissingMemberGuard<T>(fn: (missing: MissingFlashRead[]) => T): T {
  const missing: MissingFlashRead[] = [];
  const seen = new Set<string>();
  const record = (kind: "instance" | "static", className: string, prop: string) => {
    const stackLines = (new Error().stack ?? "").split("\n");
    const caller = stackLines[3]?.trim() ?? stackLines[2]?.trim() ?? "";
    const key = `${kind}:${className}.${prop}@${caller}`;
    if (!seen.has(key)) {
      seen.add(key);
      missing.push({ kind, className, prop, caller });
    }
  };

  const instanceTrap = new Proxy(Object.prototype, {
    get(target, prop, receiver) {
      if (typeof prop === "symbol" || prop in target) {
        return Reflect.get(target, prop, receiver);
      }
      // AS3 marks URLVariables `dynamic` (arbitrary string keys are valid).
      if (receiver instanceof flixel.URLVariables) return undefined;
      const clsName = receiver?.constructor?.name ?? "Unknown";
      record("instance", clsName, String(prop));
      return undefined;
    },
  });

  const staticTrap = new Proxy(Function.prototype, {
    get(target, prop, receiver) {
      if (typeof prop === "symbol" || prop in target) {
        return Reflect.get(target, prop, receiver);
      }
      const clsName = typeof receiver === "function" ? receiver.name : "Unknown";
      record("static", clsName, String(prop));
      return undefined;
    },
  });

  const patchedProtos: object[] = [];
  const patchedCtors: object[] = [];
  for (const name of FLASH_GUARD_CLASS_NAMES) {
    const C = (flixel as Record<string, any>)[name];
    if (typeof C !== "function") continue;
    if (C.prototype && Object.getPrototypeOf(C.prototype) === Object.prototype) {
      Object.setPrototypeOf(C.prototype, instanceTrap);
      patchedProtos.push(C.prototype);
    }
    if (Object.getPrototypeOf(C) === Function.prototype) {
      Object.setPrototypeOf(C, staticTrap);
      patchedCtors.push(C);
    }
  }

  try {
    return fn(missing);
  } finally {
    for (const p of patchedProtos) Object.setPrototypeOf(p, Object.prototype);
    for (const c of patchedCtors) Object.setPrototypeOf(c, Function.prototype);
  }
}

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

function bootGame(opts: { storage?: MemoryStorage; usePreloader?: boolean; audio?: AudioPort } = {}): FlxHost {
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
    audio: opts.audio,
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

/**
 * Plays a full 4-lap race in `PlayState` using keyboard input alone (arrow keys + X for items).
 * Never mutates runner position, lap, waypoint, or timing; laps and finish are detected by the game.
 */
function driveRaceByInput(
  host: FlxHost,
  opts: { startDelayFrames?: number; maxFrames?: number; minReach?: number } = {},
): { frames: number; lapsSeen: number[]; position: number; bestLap: number; nextState: string } {
  const held = new Set<number>();
  const setKeys = (want: number[]) => {
    const s = new Set(want);
    for (const k of held) {
      if (!s.has(k)) {
        host.keyUp(k);
        held.delete(k);
      }
    }
    for (const k of want) {
      if (!held.has(k)) {
        host.keyDown(k);
        held.add(k);
      }
    }
  };

  let frames = 0;
  // Wait out the traffic-light countdown.
  while (stateName() === "PlayState" && !(FlxG.state as any).runner?.start && frames < 300) {
    host.step();
    frames++;
  }
  const startDelay = opts.startDelayFrames ?? 0;
  for (let i = 0; i < startDelay && stateName() === "PlayState"; i++) {
    host.step();
    frames++;
  }

  const maxFrames = opts.maxFrames ?? 12000;
  let aimIdx: number = (FlxG.state as any).runner?.target_waypoint_id ?? 0;
  let checkFrame = frames;
  let checkX: number = (FlxG.state as any).runner?.x ?? 0;
  let checkY: number = (FlxG.state as any).runner?.y ?? 0;
  let evadeFrames = 0;
  let evadeSign = 1;
  let evadePhase = 0;
  const lapsSeen = new Set<number>();

  while (stateName() === "PlayState" && frames < maxFrames) {
    const ps = FlxG.state as any;
    const r = ps.runner;
    if (r) {
      lapsSeen.add(r.currentLap);
      if (r.currentLap > r.raceLaps) {
        setKeys([]);
        host.step();
        frames++;
        continue;
      }
      const wps = r.waypoints;
      const prevWp = wps[(aimIdx - 1 + wps.length) % wps.length];
      const segLen = Math.hypot(wps[aimIdx].x - prevWp.x, wps[aimIdx].y - prevWp.y);
      const reachDist = Math.max(opts.minReach ?? 55, Math.min(110, segLen * 0.4));
      if (Math.hypot(wps[aimIdx].x - r.x, wps[aimIdx].y - r.y) < reachDist) {
        aimIdx = (aimIdx + 1) % wps.length;
      }
      const tgt = wps[aimIdx];
      const tdx = tgt.x - r.x;
      const tdy = tgt.y - r.y;
      const tdist = Math.hypot(tdx, tdy) || 1;

      if (evadeFrames === 0 && frames - checkFrame >= 18) {
        if (Math.hypot(r.x - checkX, r.y - checkY) < 18) {
          evadeFrames = 20;
          evadePhase = (evadePhase + 1) % 3;
          if (evadePhase === 1) evadeSign = -evadeSign;
        } else {
          evadePhase = 0;
        }
        checkFrame = frames;
        checkX = r.x;
        checkY = r.y;
      }

      let steerX: number;
      let steerY: number;
      if (evadeFrames > 0) {
        evadeFrames--;
        const px = (-tdy / tdist) * evadeSign;
        const py = (tdx / tdist) * evadeSign;
        const back = evadePhase === 2 ? -0.6 : -0.25;
        steerX = px + (tdx / tdist) * back;
        steerY = py + (tdy / tdist) * back;
      } else {
        const speed = Math.max(180, (4 + r.run_level) * 40);
        steerX = (tdx / tdist) * speed - r.velocity.x * 0.3;
        steerY = (tdy / tdist) * speed - r.velocity.y * 0.3;
        // Steer around nearby obstacles (skipping beneficial pickups) just as a player avoids hazards.
        const obsList = ps.obstacles?.members;
        if (obsList) {
          for (let oi = 0; oi < obsList.length; oi++) {
            const o = obsList[oi];
            if (!o || !o.exists || o.obstacleType === 2) continue;
            const ox = r.x - o.x;
            const oy = r.y - o.y;
            const od2 = ox * ox + oy * oy;
            if (od2 > 1 && od2 < 52 * 52) {
              const od = Math.sqrt(od2);
              const push = ((52 - od) / 52) * 260;
              steerX += (ox / od) * push;
              steerY += (oy / od) * push;
            }
          }
        }
      }

      const mag = Math.hypot(steerX, steerY) || 1;
      const want: number[] = [];
      if (steerX / mag > 0.28) want.push(39);
      else if (steerX / mag < -0.28) want.push(37);
      if (steerY / mag > 0.28) want.push(40);
      else if (steerY / mag < -0.28) want.push(38);
      // Throw forward projectiles (beer=2, knife=4) with X when an opponent is ahead.
      const itemFrame = r.inventory?.itemDisplay?.[0]?.frame ?? 0;
      if ((itemFrame === 2 || itemFrame === 4) && frames % 15 === 0) {
        const racers = ps.racers?.members;
        if (racers) {
          for (let ri = 0; ri < racers.length; ri++) {
            const o = racers[ri];
            if (!o || o === r) continue;
            const rx = o.x - r.x;
            const ry = o.y - r.y;
            const d = Math.hypot(rx, ry);
            if (d > 10 && d < 260 && rx * Math.cos(r.move_angle) + ry * Math.sin(r.move_angle) > d * 0.7) {
              want.push(88);
              break;
            }
          }
        }
      }
      setKeys(want);
    }
    host.step();
    frames++;
  }
  setKeys([]);

  return {
    frames,
    lapsSeen: [...lapsSeen].sort((a, b) => a - b),
    position: GameData.lastPosition,
    bestLap: GameData.lastBestLap,
    nextState: stateName(),
  };
}

describe("Hot Throttle", () => {
  test("Flash missing-member runtime guard records missing instance, inherited, and static reads", () => {
    withFlashMissingMemberGuard((missing) => {
      const bd = new flixel.BitmapData(2, 2);
      expect(bd.width).toBe(2);
      void (bd as any).nonExistentBitmapMethod;

      const stage = new flixel.Stage(10, 10);
      expect(stage.stageWidth).toBe(10);
      void (stage as any).nonExistentDisplayProp;

      const ev = new flixel.MouseEvent(flixel.MouseEvent.CLICK);
      expect(typeof ev.updateAfterEvent).toBe("function");
      void (ev as any).nonExistentEventField;

      void (flixel.StageScaleMode as any).NO_SUCH_SCALE_MODE;
      void (flixel.MouseEvent as any).NO_SUCH_MOUSE_EVENT;

      // Dynamic Flash class URLVariables allows arbitrary string properties without tripping the guard.
      const uv = new flixel.URLVariables();
      expect(uv.arbitraryDynamicKey).toBeUndefined();

      expect(missing.map((m) => `${m.kind}:${m.className}.${m.prop}`)).toEqual([
        "instance:BitmapData.nonExistentBitmapMethod",
        "instance:Stage.nonExistentDisplayProp",
        "instance:MouseEvent.nonExistentEventField",
        "static:StageScaleMode.NO_SUCH_SCALE_MODE",
        "static:MouseEvent.NO_SUCH_MOUSE_EVENT",
      ]);
    });
  });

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

  test("Single Race via MapSelect: controls, facing, mute (M), and pause/resume (P) sound lifecycle", () => {
    withSeed(1, () => {
      // Spy audio port that simulates real playback position, transforms, and completion.
      const played: {
        assetId: string;
        volume: number;
        pan: number;
        loops: number;
        startTimeMs: number;
        stopped: boolean;
        handle: AudioChannelHandle;
      }[] = [];
      let simNowMs = 0;
      const { assets } = loadHotThrottleAssets();
      const spyAudio: AudioPort = {
        play(assetId, volume, pan, loops, startTimeMs) {
          if (!assetId) return null;
          const startedAt = simNowMs;
          const entry = {
            assetId,
            volume,
            pan,
            loops,
            startTimeMs,
            stopped: false,
            handle: null as unknown as AudioChannelHandle,
          };
          const handle: AudioChannelHandle = {
            stop() {
              entry.stopped = true;
            },
            setTransform(v, p) {
              entry.volume = v;
              entry.pan = p;
            },
            get positionMs() {
              return startTimeMs + (simNowMs - startedAt);
            },
          };
          entry.handle = handle;
          played.push(entry);
          return handle;
        },
        getLengthMs(assetId) {
          return assets.getSoundDurationMs(assetId);
        },
        stopAll() {
          for (const p of played) p.handle.stop();
        },
      };

      const host = bootGame({ audio: spyAudio });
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

      // Wait out traffic-light countdown so the race and looped level music are active.
      host.stepFrames(220);
      const runner = (FlxG.state as any).runner;
      expect(Number.isFinite(runner.x)).toBe(true);
      expect(Number.isFinite(runner.y)).toBe(true);

      // Level music should be playing with a finite loop count (> 1) and positive MP3 length.
      const musicEntry = [...played].reverse().find((p) => p.assetId.includes("LevelOneMusic") && !p.stopped);
      expect(musicEntry).toBeDefined();
      expect(musicEntry!.loops).toBe(9999);
      const musicLen = spyAudio.getLengthMs(musicEntry!.assetId);
      expect(musicLen).toBeGreaterThan(5000);

      // Press M (keyCode 77) to mute: FlxG.mute becomes true and active music volume drops to 0.
      tap(host, 77);
      expect(FlxG.mute).toBe(true);
      expect(musicEntry!.volume).toBe(0);
      // Press M again to unmute: volume restores.
      tap(host, 77);
      expect(FlxG.mute).toBe(false);
      expect(musicEntry!.volume).toBeGreaterThan(0);

      // Advance simulated audio clock past one full loop so pause() exercises Sound.length wrapping!
      simNowMs += musicLen + 1234;
      const unpausedFrame = new Uint8Array(host.getFrame().rgba);
      tap(host, 80); // P -> pause
      host.stepFrames(2);
      expect(FlxG.pause).toBe(true);
      expect(musicEntry!.stopped).toBe(true);

      const pausedFrame = host.getFrame().rgba;
      let diff = 0;
      for (let i = 0; i < unpausedFrame.length; i += 4) {
        if (unpausedFrame[i] !== pausedFrame[i] || unpausedFrame[i + 1] !== pausedFrame[i + 1] || unpausedFrame[i + 2] !== pausedFrame[i + 2]) {
          diff++;
        }
      }
      expect(diff).toBeGreaterThan(500);

      // Unpause (P): FlxSound resumes looped music from wrapped position (< musicLen) with loops=0,
      // then on SOUND_COMPLETE restarts the full loop via FlxSound.looped().
      const countBeforeResume = played.length;
      tap(host, 80);
      expect(FlxG.pause).toBe(false);
      const resumed = played.slice(countBeforeResume).find((p) => p.assetId === musicEntry!.assetId);
      expect(resumed).toBeDefined();
      expect(resumed!.startTimeMs).toBeGreaterThan(1000);
      expect(resumed!.startTimeMs).toBeLessThan(musicLen);
      expect(resumed!.loops).toBe(0);

      // Firing SOUND_COMPLETE on the resumed remainder triggers FlxSound.looped() -> fresh loop!
      const countBeforeLoop = played.length;
      resumed!.handle.onComplete?.();
      const relooped = played.slice(countBeforeLoop).find((p) => p.assetId === musicEntry!.assetId);
      expect(relooped).toBeDefined();
      expect(relooped!.loops).toBe(9999);

      // Drive RIGHT + X: position moves right and facing is FlxSprite.RIGHT (1).
      const xBeforeRight = runner.x;
      host.keyDown(39);
      host.keyDown(88);
      host.stepFrames(60);
      host.keyUp(39);
      host.keyUp(88);
      expect(runner.x).toBeGreaterThan(xBeforeRight + 50);
      expect(runner.facing).toBe(FlxSprite.RIGHT);

      // Drive LEFT + X: facing flips to FlxSprite.LEFT (0) and position decreases.
      const xBeforeLeft = runner.x;
      host.keyDown(37);
      host.keyDown(88);
      host.stepFrames(45);
      host.keyUp(37);
      host.keyUp(88);
      expect(runner.facing).toBe(FlxSprite.LEFT);
      expect(runner.x).toBeLessThan(xBeforeLeft);

      // Drive DOWN + X: y increases.
      const yBeforeDown = runner.y;
      host.keyDown(40);
      host.keyDown(88);
      host.stepFrames(30);
      host.keyUp(40);
      host.keyUp(88);
      expect(runner.y).toBeGreaterThan(yBeforeDown);

      // Slow foreground frame (250 ms): getTimer() sees real 250 ms elapsed, FlxGame clamps FlxG.elapsed to MAX_ELAPSED (0.0333s).
      const timerBeforeSlow = getTimer();
      host.step(0.25);
      expect(getTimer() - timerBeforeSlow).toBe(250);
      expect((host.game as any)._elapsed).toBeCloseTo(0.25, 3);
      expect(FlxG.elapsed).toBeCloseTo(0.0333, 4);

      // Deactivate mid-race (window blur / hidden tab): FlxGame pauses gameplay and music, drops stage.frameRate to 10.
      const activeMusic = [...played].reverse().find((p) => p.assetId.includes("LevelOneMusic") && !p.stopped);
      expect(activeMusic).toBeDefined();
      const xBeforeDeactivate = runner.x;
      const yBeforeDeactivate = runner.y;
      const totalTimeBeforeDeactivate = runner.totalTime;
      expect(totalTimeBeforeDeactivate).toBeGreaterThan(0);
      const frameBeforeDeactivate = new Uint8Array(host.getFrame().rgba);

      host.deactivate();
      expect(FlxG.pause).toBe(true);
      expect(host.stage.frameRate).toBe(10);
      expect(activeMusic!.stopped).toBe(true);

      // Even across several slow hidden-tab steps (500 ms each), nothing in PlayState advances and pause screen renders.
      host.step(0.5);
      host.step(0.5);
      host.step(0.5);
      expect(runner.x).toBe(xBeforeDeactivate);
      expect(runner.y).toBe(yBeforeDeactivate);
      expect(runner.totalTime).toBe(totalTimeBeforeDeactivate);
      const frameWhileDeactivated = host.getFrame().rgba;
      let pauseDiff = 0;
      for (let i = 0; i < frameBeforeDeactivate.length; i += 4) {
        if (
          frameBeforeDeactivate[i] !== frameWhileDeactivated[i] ||
          frameBeforeDeactivate[i + 1] !== frameWhileDeactivated[i + 1] ||
          frameBeforeDeactivate[i + 2] !== frameWhileDeactivated[i + 2]
        ) {
          pauseDiff++;
        }
      }
      expect(pauseDiff).toBeGreaterThan(500);

      // Activate (focus / tab visible): FlxGame unpauses, restores 60 fps, resumes music, clamps recovery elapsed.
      const countBeforeActivate = played.length;
      host.activate();
      expect(FlxG.pause).toBe(false);
      expect(host.stage.frameRate).toBe(60);
      const resumedAfterActivate = played.slice(countBeforeActivate).find((p) => p.assetId === activeMusic!.assetId);
      expect(resumedAfterActivate).toBeDefined();
      host.step(0.5);
      expect(FlxG.elapsed).toBeCloseTo(0.0333, 4);

      // Driving RIGHT after resume advances the runner again.
      const xAfterActivate = runner.x;
      host.keyDown(39);
      host.stepFrames(30);
      host.keyUp(39);
      expect(runner.x).toBeGreaterThan(xAfterActivate + 20);
    });
  }, { timeout: 30_000 });

  // Full 5-track Tournament played purely by keyboard input (~65s wall-clock for ~28,500 frames),
  // wrapped in the Flash missing-member runtime backstop so any read of a nonexistent member on
  // any Flash object or class through the entire championship fails the test.
  test("full Tournament win by input alone: all 5 tracks, all 14 win-path cutscenes, Podium, Ranking, Upgrade, save survives restart, and zero missing Flash member reads", () => {
    withFlashMissingMemberGuard((missingFlashReads) => withSeed(1, () => {
      const storage = new MemoryStorage();
      const host = bootGame({ storage });
      openModeSelect(host);

      // Start TOURNAMENT (`menuState == 1`).
      tap(host, 88);
      host.stepFrames(5);

      const tracks: { intro: string[]; outro: string }[] = [
        { intro: ["CityIntroCutscene", "CityIntroCutsceneTwo"], outro: "CityOutroCutscene" },
        { intro: ["JunkyardIntroCutscene"], outro: "JunkyardCutscene" },
        { intro: ["BeachCutscene"], outro: "BeachOutroCutscene" },
        { intro: ["FacilityCutscene"], outro: "FacilityOutroCutscene" },
        { intro: ["ForestIntroCutscene"], outro: "ForestOutroCutscene" },
      ];

      const recordedBestLaps: number[] = [];
      const recordedPositions: number[] = [];

      for (let i = 0; i < tracks.length; i++) {
        const t = tracks[i]!;
        for (const introState of t.intro) {
          playThroughCutscene(host, introState);
        }
        expect(stateName()).toBe("PlayState");

        // Drive all 4 laps by keyboard input alone until PlayState finishes and transitions to outro.
        const race = driveRaceByInput(host);
        expect(race.lapsSeen).toEqual([1, 2, 3, 4, 5]);
        expect(race.nextState).toBe(t.outro);
        expect(race.bestLap).toBeGreaterThan(5);
        expect(race.bestLap).toBeLessThan(120);
        expect(race.position).toBeGreaterThanOrEqual(1);
        expect(race.position).toBeLessThanOrEqual(9);
        recordedBestLaps.push(race.bestLap);
        recordedPositions.push(race.position);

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
        let rWait = 0;
        while (stateName() === "RankingState" && !(FlxG.state as any).displayedStandings && rWait < 300) {
          host.stepFrames(10);
          rWait += 10;
        }
        expect(countNonBgPixels(host.getFrame().rgba, 0, 0, 0)).toBeGreaterThan(40000);
        if (i === 2) {
          // Must qualify in top 3 after Track 3 by real race results alone to enter Tracks 4 & 5.
          expect((FlxG.state as any).playerRank).toBeLessThanOrEqual(3);
        }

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

      // Track 1 finished on the podium by input alone.
      expect(recordedPositions[0]).toBeLessThanOrEqual(3);

      // After Track 5 RankingState, winning the tournament plays WinCutscene1 -> WinCutscene2 -> WinCutscene3 -> MenuState.
      playThroughCutscene(host, "WinCutscene1");
      playThroughCutscene(host, "WinCutscene2");
      playThroughCutscene(host, "WinCutscene3");
      expect(stateName()).toBe("MenuState");

      // Restart with a fresh FlxHost sharing only the persisted StoragePort: real race stats & unlocks must reload.
      // Per GameData.updateTrackStats(), finishing <= 3rd unlocks a track in Single Race (Track 1 starts unlocked).
      const host2 = bootGame({ storage });
      host2.stepFrames(10);
      expect(GameData.Tracks).not.toBeNull();
      expect(recordedPositions.filter((p) => p <= 3).length).toBeGreaterThanOrEqual(2);
      for (let i = 0; i < 5; i++) {
        expect(GameData.Tracks[i].unlocked).toBe(i === 0 || recordedPositions[i]! <= 3);
        expect(GameData.Tracks[i].bestPlace).toBe(recordedPositions[i]);
        expect(GameData.Tracks[i].bestLap).toBeCloseTo(recordedBestLaps[i]!, 2);
        expect(GameData.Tracks[i].bestTime).toBeGreaterThan(20);
      }

      // Runtime backstop: zero reads of missing members on any Flash object or class across the whole championship.
      expect(missingFlashReads).toEqual([]);
    }));
  }, { timeout: 180_000 });

  // Lose path played purely by keyboard input (~50s wall-clock for 3 delayed races).
  test("Tournament lose path by input alone: finishing last on tracks 1-3 reaches LoseCutscene -> LoseCutscene2 -> MenuState", () => {
    withFlashMissingMemberGuard((missingFlashReads) => withSeed(9, () => {
      const host = bootGame();
      openModeSelect(host);
      // Start TOURNAMENT; skip track cutscenes (covered in the full Tournament test above).
      GameData.skipCutscenes = true;
      tap(host, 88);
      host.stepFrames(10);

      // Wait at the start line on Tracks 1, 2, and 3 so opponents pull ahead, then drive all 4 laps by input alone.
      for (let lvl = 1; lvl <= 3; lvl++) {
        expect(stateName()).toBe("PlayState");
        const race = driveRaceByInput(host, { startDelayFrames: 1200, maxFrames: 14000, minReach: 85 });
        expect(race.lapsSeen).toEqual([1, 2, 3, 4, 5]);
        expect(race.position).toBe(9);
        expect(race.nextState).toBe("PodiumState");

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
      expect(missingFlashReads).toEqual([]);
    }));
  }, { timeout: 150_000 });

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

  test("mouse interaction across Preloader, MenuState, MapSelect, cutscenes, and PlayState without crashing", () => {
    withFlashMissingMemberGuard((missingFlashReads) => withSeed(7, () => {
      const host = bootGame({ usePreloader: true });
      host.stepFrames(50); // let moreGamesButton tween into place (y = 278)

      // Click MORE GAMES on Preloader (moreGamesButton.y = 278 => stage.mouseY >= 556).
      host.mouseMove(200, 285);
      host.mouseDown();
      host.mouseUp();
      expect(host.getOpenedUrls().some((u) => u.includes("splashscreen"))).toBe(true);

      // Click CLICK TO PLAY (y = 245): mouseDown mounts FlxGame, mouseUp triggers FlxMouse.handleMouseUp -> updateAfterEvent().
      host.mouseMove(200, 250);
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.stepFrames(5);
      expect(FlxG.state).toBeInstanceOf(MenuState);

      // Move mouse across MenuState and out of stage (exercises handleMouseOver and handleMouseOut -> updateAfterEvent()).
      host.mouseMove(120, 90);
      host.step();
      expect(FlxG.mouse.screenX).toBe(120);
      expect(FlxG.mouse.screenY).toBe(90);
      host.mouseOut();
      host.step();

      // Advance splash until Cactus logo is visible and click it (MenuState.as:121-126).
      let waited = 0;
      while (!(as3Global.cactus?.alpha > 0) && waited < 480) {
        host.step();
        waited++;
      }
      expect(as3Global.cactus?.alpha).toBeGreaterThan(0);
      host.mouseMove(200, 150);
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.step();
      expect(host.getOpenedUrls()).toContain("http://cactusquid.com");

      // Enter mode select -> Single Race -> MapSelect and click MapSelect's FlxButton (moreGames at 20, 258).
      openModeSelect(host);
      tap(host, 40); // DOWN -> SINGLE RACE (menuState == 2)
      host.stepFrames(10);
      tap(host, 88); // X -> MapSelect
      host.stepFrames(20);
      expect(stateName()).toBe("MapSelect");

      const urlsBeforeMapBtn = host.getOpenedUrls().length;
      host.mouseMove(200, 265);
      host.step();
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.step();
      expect(host.getOpenedUrls().length).toBe(urlsBeforeMapBtn + 1);

      // Start track 1 from MapSelect -> CityIntroCutscene -> CityIntroCutsceneTwo -> PlayState.
      tap(host, 88);
      host.stepFrames(40);
      expect(stateName()).toBe("CityIntroCutscene");

      // Click CityIntroCutscene's moreGames FlxButton (302, 15).
      const urlsBeforeCutsceneBtn = host.getOpenedUrls().length;
      host.mouseMove(330, 22);
      host.step();
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.step();
      expect(host.getOpenedUrls().length).toBe(urlsBeforeCutsceneBtn + 1);

      // Advance CityIntroCutscene and CityIntroCutsceneTwo to PlayState purely by mouse clicks (FlxG.mouse.justPressed()).
      host.mouseMove(100, 100);
      let cutsceneFrames = 0;
      while (stateName() !== "PlayState" && cutsceneFrames < 1500) {
        host.mouseDown();
        host.step();
        host.mouseUp();
        host.stepFrames(15);
        cutsceneFrames += 16;
      }
      expect(stateName()).toBe("PlayState");

      // Exercise mouse movement, button press/release, asBug FlxButton (centered at x=198, y=285), and mouseOut during a race.
      const urlsBeforeRaceBtn = host.getOpenedUrls().length;
      host.mouseMove(200, 150);
      host.step();
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.step();
      host.mouseMove(198, 290);
      host.step();
      host.mouseDown();
      host.step();
      host.mouseUp();
      host.step();
      expect(host.getOpenedUrls().length).toBe(urlsBeforeRaceBtn + 1);
      host.mouseOut();
      host.step();
      expect(missingFlashReads).toEqual([]);
    }));
  }, { timeout: 30_000 });

  test("focus loss with held M/P keys pauses without toggling mute and clears held keys on focus return", () => {
    withSeed(11, () => {
      const host = bootGame();
      openModeSelect(host);
      expect(FlxG.mute).toBe(false);
      expect(FlxG.pause).toBe(false);

      // Hold M (77) and P (80) while window loses focus (Flash dispatches DEACTIVATE without KEY_UP).
      host.keyDown(77);
      host.keyDown(80);
      host.step();
      expect(FlxG.keys.pressed("M")).toBe(true);
      expect(FlxG.keys.pressed("P")).toBe(true);

      host.deactivate();
      host.step();
      expect(FlxG.pause).toBe(true);
      expect(FlxG.mute).toBe(false);

      // Focus returns: FlxGame.onFocus unpauses and calls FlxG.resetInput(), clearing held keys without toggling mute.
      host.activate();
      host.step();
      expect(FlxG.pause).toBe(false);
      expect(FlxG.mute).toBe(false);
      expect(FlxG.keys.pressed("M")).toBe(false);
      expect(FlxG.keys.pressed("P")).toBe(false);

      // Normal M key press/release still toggles mute as expected.
      tap(host, 77);
      expect(FlxG.mute).toBe(true);
      tap(host, 77);
      expect(FlxG.mute).toBe(false);
    });
  }, { timeout: 30_000 });

  test("Preloader runs at SWF 30 fps, FlxGame switches to 60 fps and 10 fps on pause, and FlxKong stays null offline", () => {
    withSeed(19, () => {
      const host = bootGame({ usePreloader: true });
      const pre = host.game as any;
      expect(host.stage.frameRate).toBe(30);
      expect(host.stage.stageWidth).toBe(800);
      expect(host.stage.stageHeight).toBe(600);
      expect(host.stage.color).toBe(0xffffff);
      expect(host.stage.scaleMode).toBe("noBorder");
      expect(host.stage.align).toBe("TL");
      expect(host.steps).toBe(0);

      // Hold preloader in loading state and verify tummy bar + 30 fps timing (30 frames = 1.0 s).
      pre.framesLoaded = 1;
      pre.root.loaderInfo.bytesTotal = 1000;
      pre.root.loaderInfo.bytesLoaded = 250;
      host.stepFrames(15); // 0.5 s at 30 fps
      expect(host.steps).toBe(15);
      expect(host.platform.nowMs).toBeCloseTo(500, 2);
      expect(host.stage.frameRate).toBe(30);
      expect(pre.loadingTummy.visible).toBe(true);
      expect(pre.loadingTummy.scrollRect.height).toBeCloseTo(pre.loadingTummyHeight * 0.25, 3);
      // Scrolling background tween (13 s for 320 px) advances 0.5 s => ~12.31 px at 30 fps.
      expect(pre._bg.y).toBeCloseTo((320 * 0.5) / 13, 2);

      // Finish loading: 30 more frames (1.0 s total) completes the 0.45 s crowd & 0.7 s button tweens at 30 fps.
      pre.root.loaderInfo.bytesLoaded = 1000;
      pre.framesLoaded = pre.totalFrames;
      host.stepFrames(30);
      expect(host.stage.frameRate).toBe(30);
      expect(pre.doneLoading).toBe(true);
      expect(pre.playButton.visible).toBe(true);
      expect(pre.crowdLeft.x).toBe(0);
      expect(pre.crowdRight.x).toBe(0);

      // Clicking CLICK TO PLAY mounts BurningEnthusiasm; FlxGame raises stage.frameRate to 60 and sets SHOW_ALL/LEFT.
      host.mouseMove(200, 250);
      host.mouseDown();
      host.mouseUp();
      host.stepFrames(3);
      expect(host.stage.frameRate).toBe(60);
      expect(host.stage.scaleMode).toBe("showAll");
      expect(host.stage.align).toBe("L");
      expect(FlxG.state).toBeInstanceOf(MenuState);

      // Pausing drops stage.frameRate to 10; resuming restores 60.
      host.deactivate();
      host.step();
      expect(FlxG.pause).toBe(true);
      expect(host.stage.frameRate).toBe(10);
      host.activate();
      host.step();
      expect(FlxG.pause).toBe(false);
      expect(host.stage.frameRate).toBe(60);

      // FlxKong is never constructed by the game; if init() is called offline, API stays null cleanly.
      expect(FlxG.kong).toBeNull();
      const kong = new FlxKong();
      host.stage.addChild(kong);
      kong.init();
      expect(kong.API).toBeNull();
    });
  }, { timeout: 30_000 });
});
