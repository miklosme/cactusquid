import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { RecordingAudioPort, shapesCollide, toNumber, type MmfRuntime } from "@cactusquid/mmf";
import { createDungeonRuntime } from "./headless.ts";

// Windows virtual-key codes read by Dungeon's Keyboard conditions
// (decompiled/dungeon/frames/02_Frame_1_events.txt).
const VK_RETURN = 13;
const VK_SHIFT = 16;
const VK_LEFT = 37;
const VK_RIGHT = 39;
const VK_A = 65;
const VK_E = 69;
const VK_Q = 81;
const VK_R = 82;
const VK_T = 84;
const VK_Z = 90;

// Frame 2 object info handles (decompiled/dungeon/objects/index.json).
const OI_PLAYER_HITBOX = 9; // Active 2
const OI_CHECKPOINT = 11; // Active 3 (active respawn marker)
const OI_LAVA = 13; // Active 4 (scrolling lava at y=208)
const OI_ENEMY = 18; // Active 5 (57 patrolling bats/fires)
const OI_TITLE_BLITTER = 19; // Text Blitter (room title bar)
const OI_FLASH_CTRL = 20; // Active 8 (death flash controller)
const OI_START_MARKER = 31; // Active 10 (initial spawn marker at (62, 47))
const OI_SPIKE = 33; // Active 7 (13 spikes)
const OI_COUNTER = 24; // Counter (hidden prank mode selector)
const OI_DAGGER = 64; // Active 20 (bloody dagger goal trigger)

const ROOM_WIDTH = 320;

interface PlaythroughScript {
  seed: number;
  runs: [number, number[]][];
}

let cachedPlaythrough: { seed: number; keys: number[][] } | null = null;

function loadPlaythrough(): { seed: number; keys: number[][] } {
  if (!cachedPlaythrough) {
    const raw = JSON.parse(
      readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8"),
    ) as PlaythroughScript;
    const keys: number[][] = [];
    for (const [count, pressed] of raw.runs) {
      for (let i = 0; i < count; i++) keys.push(pressed);
    }
    cachedPlaythrough = { seed: raw.seed, keys };
  }
  return cachedPlaythrough;
}

/** Enters Frame 2 and waits until the player hitbox settles at rest on Room 1 floor. */
function enterRoom1AtRest(options?: { seed?: number; audio?: RecordingAudioPort }): MmfRuntime {
  const rt = createDungeonRuntime({ seed: options?.seed ?? 1, audio: options?.audio });
  rt.step([]);
  rt.step([VK_RETURN]); // Frame 0 queues NextFrame, presents departing Frame 0
  expect(rt.frame).toBe(0);
  rt.step([]); // Enters Frame 1 and runs its first pass
  expect(rt.frame).toBe(1);
  rt.step([VK_RETURN]); // Frame 1 queues NextFrame, presents departing Frame 1
  expect(rt.frame).toBe(1);
  rt.step([]); // Enters Frame 2 and runs its first pass
  expect(rt.frame).toBe(2);
  waitUntilAtRest(rt);
  return rt;
}

/** Steps with no keys held until Active 2 is grounded and motionless for 5 steps. */
function waitUntilAtRest(rt: MmfRuntime, maxSteps = 120): void {
  let still = 0;
  let last = rt.objects(OI_PLAYER_HITBOX)[0];
  for (let i = 0; i < maxSteps && still < 5; i++) {
    rt.step([]);
    const p = rt.getInstances(OI_PLAYER_HITBOX)[0];
    if (p && last && p.x === last.x && p.y === last.y && p.getFlag(0)) {
      still++;
    } else {
      still = 0;
    }
    last = p ? { x: p.x, y: p.y } : undefined;
  }
  expect(still).toBeGreaterThanOrEqual(5);
}

/**
 * Reveals Counter (#24) by holding Shift+A+R+T (Event #99) and steps Q/E
 * (Events #75, #76) until Counter reaches `target`. Drives the game by keys only.
 */
function selectModeByKeys(rt: MmfRuntime, target: number): void {
  const counter = rt.getInstances(OI_COUNTER)[0]!;
  if (!counter.visible) {
    rt.step([VK_SHIFT, VK_A, VK_R, VK_T]);
    rt.step([]);
    expect(rt.getInstances(OI_COUNTER)[0]!.visible).toBe(true);
  }
  let guard = 0;
  while (toNumber(counter.counter!.value) !== target && guard < 100) {
    const key = toNumber(counter.counter!.value) < target ? VK_E : VK_Q;
    rt.step([key]);
    rt.step([]);
    guard++;
  }
  expect(toNumber(counter.counter!.value)).toBe(target);
}

/**
 * Replays `apps/dungeon/playthrough.json` from a fresh runtime until `predicate`
 * holds in Frame 2 (found by player/world state, never by a hardcoded step index).
 */
function replayPlaythroughUntil(
  predicate: (rt: MmfRuntime) => boolean,
  audio?: RecordingAudioPort,
): MmfRuntime {
  const { seed, keys } = loadPlaythrough();
  const rt = createDungeonRuntime({ seed, audio });
  for (const stepKeys of keys) {
    rt.step(stepKeys);
    if (rt.frame === 2 && predicate(rt)) {
      return rt;
    }
  }
  throw new Error("playthrough ended before reaching target state");
}

function measureStandingJumpRise(rt: MmfRuntime, steps: number): number[] {
  const baseY = rt.objects(OI_PLAYER_HITBOX)[0]!.y;
  const rise: number[] = [0];
  for (let t = 1; t <= steps; t++) {
    rt.step(t === 1 ? [VK_Z] : []);
    rise.push(baseY - rt.objects(OI_PLAYER_HITBOX)[0]!.y);
  }
  return rise;
}

function titleBarSignature(rt: MmfRuntime): Uint8Array {
  const shot = rt.screenshot();
  // Top 16 rows (y = 0..15) across full 320px width.
  return shot.data.slice(0, shot.width * 16 * 4);
}

describe("Dungeon v2.00 prank modes (Counter 1..14 via Shift+A+R+T, Q/E)", () => {
  test("mode 1: weakened jump (H=-6, D=2 -> 9 px rise) on Active 22 in Room 3", () => {
    // Frame 2 Events #80 (default H=-8, D=2) and #81:
    //   Counter = 1, Active 2 FlagOn(0), IsOverlapping(Active 22), X(Active 2)/320 = 2
    //   -> Active 2: H = -6, D = 2.
    // With H=-6, D=2, Events #31-#33 yield rise [0,3,5,7,8,9,9,9,9,8,7,5,3,0].

    // First confirm Mode 1 does not weaken jumps outside Room 3 (e.g. Room 1).
    const r1 = enterRoom1AtRest();
    selectModeByKeys(r1, 1);
    const pR1 = r1.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(toNumber(pR1.getAlterableValue(7))).toBe(-8); // H
    expect(Math.max(...measureStandingJumpRise(r1, 18))).toBe(16);

    // Replay playthrough into Room 3 (X/320 = 2), switch Mode 1 on, then walk onto
    // Active 22 (#70, placed at (736, 80), 32x32) before the Room 3 pit.
    const rt = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      return Boolean(p && Math.floor(p.x / ROOM_WIDTH) + 1 === 3 && p.getFlag(0));
    });
    waitUntilAtRest(rt);
    selectModeByKeys(rt, 1);

    // Walk right onto Active 22 (x = 736..768; hitbox half-width 14 overlaps from x >= 723).
    // Stop at x >= 728 so +6 px deceleration lands around x=740, grounded on the ledge over Active 22.
    for (let i = 0; i < 60 && rt.objects(OI_PLAYER_HITBOX)[0]!.x < 728; i++) {
      rt.step([VK_RIGHT]);
    }
    waitUntilAtRest(rt);

    const player = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(Math.floor(player.x / ROOM_WIDTH)).toBe(2);
    expect(toNumber(player.getAlterableValue(7))).toBe(-6); // H
    expect(toNumber(player.getAlterableValue(3))).toBe(2); // D

    const weakened = measureStandingJumpRise(rt, 14);
    expect(weakened).toEqual([0, 3, 5, 7, 8, 9, 9, 9, 9, 8, 7, 5, 3, 0, 0]);

    // Leaving Mode 1 on the exact same spot restores normal H=-8 (16 px jump).
    selectModeByKeys(rt, 0);
    expect(toNumber(player.getAlterableValue(7))).toBe(-8);
    expect(measureStandingJumpRise(rt, 18)).toEqual([
      0, 4, 7, 10, 12, 14, 15, 16, 16, 16, 16, 15, 14, 12, 10, 7, 4, 0, 0,
    ]);
  });

  test("mode 2: enemies move 4x as fast (4 DoEnemyMove iterations per step)", () => {
    // Frame 2 Events #48 (Counter <> 2 -> StartLoop("DoEnemyMove", 1)),
    // #49 (Counter = 2 -> StartLoop("DoEnemyMove", 4)), #50-#53 (Active 5 Y += Alt A per iteration).
    const rt = enterRoom1AtRest();

    // Baseline in Mode 0: every patrolling Active 5 steps by |dy| <= 1 px/step (mostly 1).
    let prev = rt.objects(OI_ENEMY).map((o) => o.y);
    const normalDeltas = new Set<number>();
    for (let s = 0; s < 15; s++) {
      rt.step([]);
      const now = rt.objects(OI_ENEMY).map((o) => o.y);
      for (let i = 0; i < now.length; i++) normalDeltas.add(Math.abs(now[i]! - prev[i]!));
      prev = now;
    }
    expect(normalDeltas.has(1)).toBe(true);
    expect([...normalDeltas].every((d) => d <= 1)).toBe(true);

    // Switch to Mode 2: DoEnemyMove runs 4 times per step -> |dy| = 4 px/step on non-reversing steps.
    selectModeByKeys(rt, 2);
    prev = rt.objects(OI_ENEMY).map((o) => o.y);
    let count4 = 0;
    let maxDelta = 0;
    for (let s = 0; s < 15; s++) {
      rt.step([]);
      const now = rt.objects(OI_ENEMY).map((o) => o.y);
      for (let i = 0; i < now.length; i++) {
        const d = Math.abs(now[i]! - prev[i]!);
        if (d === 4) count4++;
        if (d > maxDelta) maxDelta = d;
      }
      prev = now;
    }
    expect(maxDelta).toBe(4);
    expect(count4).toBeGreaterThan(prev.length * 10);
  });

  test("mode 3: friction delay sets K=10 (each velocity step holds 10 frames on release)", () => {
    // Frame 2 Events #15 (Counter = 3 -> Active 2: K = 10), #16 (Counter <> 3 -> K = 0),
    // #25 (X += A/C), #29 (J > 0 -> J -= 1), #30 (no L/R, A != 0, J = 0 -> A -= sign(A), J = K).
    // From full run (A = 4): release step moves +4 and sets A=3, J=10; then J counts 9..0 over
    // 10 steps while moving +3 each step (on step 10, #29 sets J=0 and #30 immediately sets A=2, J=10),
    // yielding 4, then ten 3s, ten 2s, ten 1s, then 0 (64 px stopping distance vs normal 10 px).
    const rt = enterRoom1AtRest();
    selectModeByKeys(rt, 3);

    const player = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(toNumber(player.getAlterableValue(10))).toBe(10); // K

    // Accelerate to full speed (A = 4) in Room 1's corridor.
    for (let i = 0; i < 6; i++) rt.step([VK_RIGHT]);
    expect(toNumber(player.getAlterableValue(0))).toBe(4); // A

    // Release Right and record dx per step.
    const dxs: number[] = [];
    let prevX = player.x;
    for (let i = 0; i < 33; i++) {
      rt.step([]);
      dxs.push(player.x - prevX);
      prevX = player.x;
    }

    const expected = [
      4,
      ...Array<number>(10).fill(3),
      ...Array<number>(10).fill(2),
      ...Array<number>(10).fill(1),
      0,
      0,
    ];
    expect(dxs).toEqual(expected);
  });

  test("mode 4: checkpoints forced back to Active 10 (62, 47) and death respawns at start", () => {
    // Frame 2 Events #14 (Counter = 4 -> Active 3: SetPosition relative to Active 10 (62, 47))
    // and #79 (Active 9 overlapping Active 2 -> Active 3: SetPosition relative to Active 9).
    // Note: #14 runs inside GameLogic before #79, so Active 3 snaps to Active 10 once the player
    // is not overlapping Active 9, and death (#74) respawns the player at (62, 47).
    const rt = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      const cp = r.objects(OI_CHECKPOINT)[0];
      return Boolean(p && cp && Math.floor(p.x / ROOM_WIDTH) + 1 === 4 && cp.x === 974);
    });
    waitUntilAtRest(rt);

    const startMarker = rt.objects(OI_START_MARKER)[0]!;
    expect(startMarker).toEqual({ x: 62, y: 47 });
    // Before Mode 4, Room 4's Active 9 checkpoint moved Active 3 to (974, 111).
    expect(rt.objects(OI_CHECKPOINT)[0]).toEqual({ x: 974, y: 111 });

    selectModeByKeys(rt, 4);

    // Walk left off Room 4's Active 9 marker; Active 3 must immediately snap back to Active 10 (62, 47).
    let snappedBack = false;
    let died = false;
    let respawnedAt: { x: number; y: number } | null = null;
    for (let s = 0; s < 400; s++) {
      rt.step([VK_LEFT]);
      const p = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
      const cp = rt.objects(OI_CHECKPOINT)[0]!;
      if (cp.x === startMarker.x && cp.y === startMarker.y) snappedBack = true;
      if (!died && p.getFlag(2)) {
        died = true;
      } else if (died && !p.getFlag(2)) {
        respawnedAt = { x: p.x, y: p.y };
        break;
      }
    }
    expect(snappedBack).toBe(true);
    expect(died).toBe(true);
    // Event #74 respawns Active 2 at Active 3 = (62, 47) in Room 1, not Room 4 (974, 111).
    expect(respawnedAt).toEqual({ x: 62, y: 47 });
  });

  test("mode 5: all 13 Active 7 spikes switch from direction 0 (img 52) to direction 8 (img 63)", () => {
    // Frame 2 Events #12 (Counter <> 5 -> Active 7: SetDirection(Dir[0]))
    // and #13 (Counter = 5 -> Active 7: SetDirection(Dir[8])).
    const rt = enterRoom1AtRest();
    const spikes = rt.getInstances(OI_SPIKE);
    expect(spikes.length).toBe(13);

    // Normal mode: every spike is in direction 0 (img 52).
    for (const s of spikes) {
      expect(s.active!.direction).toBe(0);
      expect(s.getCurrentImage()!.handle).toBe(52);
    }

    // Mode 5: every spike switches to direction 8 (img 63, taller spikes).
    selectModeByKeys(rt, 5);
    for (const s of spikes) {
      expect(s.active!.direction).toBe(8);
      expect(s.getCurrentImage()!.handle).toBe(63);
    }

    // Leaving Mode 5 restores every spike to direction 0 (img 52).
    selectModeByKeys(rt, 4);
    for (const s of spikes) {
      expect(s.active!.direction).toBe(0);
      expect(s.getCurrentImage()!.handle).toBe(52);
    }
  });

  test("mode 6: weakened jump (H=-6, D=2 -> 9 px rise) on Active 22 in Room 19", () => {
    // Frame 2 Events #80 (default H=-8, D=2) and #82:
    //   Counter = 6, X(Active 2)/320 = 18, Active 2 FlagOn(0), IsOverlapping(Active 22)
    //   -> Active 2: H = -6, D = 2.
    // Room 19's Active 22 (#70) sits at (5904, 112), 32x32, over the y=143 ledge.

    // Mode 6 does not weaken jumps in Room 1.
    const r1 = enterRoom1AtRest();
    selectModeByKeys(r1, 6);
    expect(toNumber(r1.getInstances(OI_PLAYER_HITBOX)[0]!.getAlterableValue(7))).toBe(-8);
    expect(Math.max(...measureStandingJumpRise(r1, 18))).toBe(16);

    // Replay playthrough until grounded on the Room 19 ledge overlapping Active 22 (5904..5936).
    const rt = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      return Boolean(
        p &&
          Math.floor(p.x / ROOM_WIDTH) + 1 === 19 &&
          p.getFlag(0) &&
          p.x >= 5900 &&
          p.x <= 5920 &&
          p.y <= 145,
      );
    });
    waitUntilAtRest(rt);
    selectModeByKeys(rt, 6);

    const player = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(Math.floor(player.x / ROOM_WIDTH)).toBe(18);
    expect(toNumber(player.getAlterableValue(7))).toBe(-6); // H
    expect(toNumber(player.getAlterableValue(3))).toBe(2); // D

    const weakened = measureStandingJumpRise(rt, 14);
    expect(weakened).toEqual([0, 3, 5, 7, 8, 9, 9, 9, 9, 8, 7, 5, 3, 0, 0]);

    // Switching back to Mode 0 on the same marker restores H=-8 (16 px jump).
    selectModeByKeys(rt, 0);
    expect(toNumber(player.getAlterableValue(7))).toBe(-8);
    expect(measureStandingJumpRise(rt, 18)).toEqual([
      0, 4, 7, 10, 12, 14, 15, 16, 16, 16, 16, 15, 14, 12, 10, 7, 4, 0, 0,
    ]);
  });

  test("mode 7: corrupted/alternate room titles from List 2 (#71)", () => {
    // Frame 2 Events #78 (Counter <> 7 && <> 9 -> List #22)
    // and #90 (Counter = 7 -> Text Blitter: SetText(GetLine(List 2, X(Active 2)/320 + 1))).
    const rt = enterRoom1AtRest();
    const blitter = rt.getInstances(OI_TITLE_BLITTER)[0]!;
    expect(blitter.txtblt!.text).toBe("DUNGEON");
    const normalBar = titleBarSignature(rt);

    selectModeByKeys(rt, 7);
    expect(blitter.txtblt!.text).toBe("THE FALL OF MAN");
    expect(titleBarSignature(rt)).not.toEqual(normalBar);

    // Walk into Room 2 -> List 2 line 2.
    for (let i = 0; i < 120 && rt.scrollX < 320; i++) rt.step([VK_RIGHT]);
    expect(rt.scrollX).toBe(320);
    expect(blitter.txtblt!.text).toBe("A CONSTRUCT OF SAFETY");

    // Walk into Room 3 -> List 2 line 3.
    for (let i = 0; i < 120 && rt.scrollX < 640; i++) rt.step([VK_RIGHT]);
    expect(rt.scrollX).toBe(640);
    expect(blitter.txtblt!.text).toBe("BROKEN DOWN; YET I PRESS ON");
  });

  test("mode 8: loud samples (100/100/100, music 50) and doubled footsteps on Walking frames 2 & 5", () => {
    // Frame 2 Events:
    //   #94 (Counter <> 8, FlagOff(2)): ch 1=75, ch 2=20, ch 3=75, ch 32=100
    //   #95 (Counter = 8, FlagOff(2)):  ch 1=100, ch 2=100, ch 3=100, ch 32=50
    //   #54/#56 (all modes): Walking frame 1 -> step1 (handle 1), frame 4 -> step2 (handle 2) on ch 2
    //   #55/#57 (Counter = 8): Walking frame 2 -> step1 (handle 1), frame 5 -> step2 (handle 2) on ch 2
    const audio = new RecordingAudioPort();
    const rt = enterRoom1AtRest({ audio });

    // Normal volumes in Mode 0.
    expect(audio.channels.get(1)?.volume).toBe(75);
    expect(audio.channels.get(2)?.volume).toBe(20);
    expect(audio.channels.get(3)?.volume).toBe(75);
    expect(audio.channels.get(32)?.volume).toBe(100);

    // Steady-state walking in Mode 0: 2 footsteps per 12-step walk cycle (step1, step2).
    for (let i = 0; i < 6; i++) rt.step([VK_RIGHT]);
    audio.calls.length = 0;
    for (let i = 0; i < 24; i++) rt.step([VK_RIGHT]);
    const normalSteps = audio.calls
      .filter((c): c is { kind: "play"; handle: number; channel: number; loops: number } =>
        c.kind === "play" && c.channel === 2,
      )
      .map((c) => c.handle);
    expect(normalSteps.length).toBe(4);
    expect(normalSteps.every((h, idx) => h === (idx % 2 === 0 ? normalSteps[0] : 3 - normalSteps[0]!))).toBe(true);

    // Fresh Room 1 run in Mode 8.
    const audio8 = new RecordingAudioPort();
    const rt8 = enterRoom1AtRest({ audio: audio8 });
    selectModeByKeys(rt8, 8);

    expect(audio8.channels.get(1)?.volume).toBe(100);
    expect(audio8.channels.get(2)?.volume).toBe(100);
    expect(audio8.channels.get(3)?.volume).toBe(100);
    expect(audio8.channels.get(32)?.volume).toBe(50);

    // Steady-state walking in Mode 8: 4 footsteps per 12-step cycle (pairs of step1 then pairs of step2).
    for (let i = 0; i < 6; i++) rt8.step([VK_RIGHT]);
    audio8.calls.length = 0;
    for (let i = 0; i < 24; i++) rt8.step([VK_RIGHT]);
    const doubledSteps = audio8.calls
      .filter((c): c is { kind: "play"; handle: number; channel: number; loops: number } =>
        c.kind === "play" && c.channel === 2,
      )
      .map((c) => c.handle);
    // Exactly double the footsteps over 2 full 12-step cycles: pairs of step1 (frames 1,2)
    // alternating with pairs of step2 (frames 4,5) -> cyclic rotation of [1,1,2,2,1,1,2,2].
    expect(doubledSteps.length).toBe(8);
    expect("1,1,2,2,1,1,2,2,1,1,2,2").toContain(doubledSteps.join(","));
  });

  test("mode 9: swapped Room 7 and Room 22 titles from List 3 (#72)", () => {
    // Frame 2 Events #78 (List #22) and #91 (Counter = 9 -> List 3 #72).
    // List 3 swaps line 7 ("HOT ON HIS TRAIL...") and line 22 ("A LEAP OF FAITH"), keeping others unchanged.
    const r1 = enterRoom1AtRest();
    selectModeByKeys(r1, 9);
    expect(r1.getInstances(OI_TITLE_BLITTER)[0]!.txtblt!.text).toBe("DUNGEON");

    // Room 7 (X/320 = 6): normal "HOT ON HIS TRAIL...", Mode 9 "A LEAP OF FAITH".
    const r7 = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      return Boolean(p && Math.floor(p.x / ROOM_WIDTH) + 1 === 7 && p.getFlag(0));
    });
    waitUntilAtRest(r7);
    const blitter7 = r7.getInstances(OI_TITLE_BLITTER)[0]!;
    expect(blitter7.txtblt!.text).toBe("HOT ON HIS TRAIL...");
    selectModeByKeys(r7, 9);
    expect(blitter7.txtblt!.text).toBe("A LEAP OF FAITH");

    // Room 22 (X/320 = 21): normal "A LEAP OF FAITH", Mode 9 "HOT ON HIS TRAIL...".
    const r22 = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      return Boolean(p && Math.floor(p.x / ROOM_WIDTH) + 1 === 22 && p.getFlag(0));
    });
    waitUntilAtRest(r22);
    const blitter22 = r22.getInstances(OI_TITLE_BLITTER)[0]!;
    expect(blitter22.txtblt!.text).toBe("A LEAP OF FAITH");
    selectModeByKeys(r22, 9);
    expect(blitter22.txtblt!.text).toBe("HOT ON HIS TRAIL...");
  });

  test("mode 10: lethal lava kills at Y >= Y(Active 4) + 8 (y >= 216) instead of y > 304", () => {
    // Frame 2 Event #47:
    //   Branch 1: Y(Active 2) > 240 + 64 (304) && FlagOff(2)
    //   Branch 3: Counter = 10 && FlagOff(2) && Y(Active 2) >= Y(Active 4) + 8 (208 + 8 = 216)
    //   -> Active 2: EnableFlag(2)
    // First confirm normal Mode 0 survives past y = 216 and only dies at y > 304.
    const rt0 = enterRoom1AtRest();
    const lavaY = rt0.objects(OI_LAVA)[0]!.y;
    expect(lavaY).toBe(208);

    let passedLavaAlive = false;
    let normalDeathY = -1;
    for (let s = 0; s < 300; s++) {
      rt0.step([VK_RIGHT]);
      const p = rt0.getInstances(OI_PLAYER_HITBOX)[0]!;
      if (p.y >= lavaY + 8 && p.y <= 304 && !p.getFlag(2)) passedLavaAlive = true;
      if (p.getFlag(2)) {
        normalDeathY = p.y;
        break;
      }
    }
    expect(passedLavaAlive).toBe(true);
    expect(normalDeathY).toBeGreaterThan(304);

    // Now in Mode 10: player dies as soon as y >= 216 (well above 304), playing `die` (handle 3, ch 3).
    const audio10 = new RecordingAudioPort();
    const rt10 = enterRoom1AtRest({ audio: audio10 });
    selectModeByKeys(rt10, 10);
    audio10.calls.length = 0;

    let lavaDeathY = -1;
    for (let s = 0; s < 300; s++) {
      rt10.step([VK_RIGHT]);
      const p = rt10.getInstances(OI_PLAYER_HITBOX)[0]!;
      if (p.getFlag(2)) {
        lavaDeathY = p.y;
        break;
      }
    }
    expect(lavaDeathY).toBeGreaterThanOrEqual(lavaY + 8);
    expect(lavaDeathY).toBeLessThan(230);
    expect(audio10.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3)).toBe(true);
  });

  test("mode 11: random frame rate in [5, 14] each step, restored to 60 on leaving", () => {
    // Frame 2 Events #92 (Counter = 11 -> Game: SetFrameRate(5 + Random(10)))
    // and #93 (NotAlways + Counter <> 11 -> Game: SetFrameRate(60)).
    const rt = enterRoom1AtRest();
    expect(rt.frameRate).toBe(60);

    selectModeByKeys(rt, 11);
    const seen = new Set<number>();
    for (let i = 0; i < 60; i++) {
      rt.step([]);
      expect(Number.isInteger(rt.frameRate)).toBe(true);
      expect(rt.frameRate).toBeGreaterThanOrEqual(5);
      expect(rt.frameRate).toBeLessThanOrEqual(14);
      seen.add(rt.frameRate);
    }
    expect(seen.size).toBeGreaterThanOrEqual(5);

    // Leaving Mode 11 via E (to 12) restores 60 fps via Event #93.
    rt.step([VK_E]);
    expect(rt.frameRate).toBe(60);
    rt.step([]);
    expect(rt.frameRate).toBe(60);

    // Re-entering Mode 11 via Q resumes 5..14 fps, and leaving via Q (to 10) restores 60 fps again
    // (confirming NotAlways in #93 re-arms).
    rt.step([VK_Q]);
    expect(rt.frameRate).toBeGreaterThanOrEqual(5);
    expect(rt.frameRate).toBeLessThanOrEqual(14);
    rt.step([]);
    rt.step([VK_Q]);
    expect(rt.frameRate).toBe(60);
  });

  test("mode 12: 400-step death freeze (40 flashing + 360 black) then respawn", () => {
    // Frame 2 Events #96 (Alt B = 100), #97 (Counter = 12 -> Active 8: Alt B = 400),
    // #73 (Alt A = Alt B), #67 (Alt A -= 1), #71 (Alt A > B - C = 360 -> flash every 4th step),
    // #72 (0 < Alt A <= 360 -> black [0,0,0]), #74 (Alt A = 0 -> respawn & green [0,147,0]).
    const rt = enterRoom1AtRest();
    selectModeByKeys(rt, 12);

    const flashCtrl = rt.getInstances(OI_FLASH_CTRL)[0]!;
    expect(toNumber(flashCtrl.getAlterableValue(1))).toBe(400); // Alt B

    // Walk into Room 3 pit to trigger death.
    let deathStep = -1;
    let respawnStep = -1;
    let blackSteps = 0;
    let flashPhaseSteps = 0;
    for (let s = 0; s < 700; s++) {
      rt.step([VK_RIGHT]);
      const p = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
      if (deathStep === -1 && p.getFlag(2)) {
        deathStep = s;
        expect(toNumber(flashCtrl.getAlterableValue(0))).toBe(400); // Alt A loaded from Alt B
      } else if (deathStep !== -1) {
        const dt = s - deathStep;
        if (!p.getFlag(2)) {
          respawnStep = s;
          expect(p.x).toBe(62);
          expect(p.y).toBe(111);
          expect(rt.currentBackgroundColor).toEqual([0, 147, 0]);
          break;
        }
        const bg = rt.currentBackgroundColor;
        if (dt < 40) {
          flashPhaseSteps++;
        } else {
          expect(bg).toEqual([0, 0, 0]);
          blackSteps++;
        }
      }
    }

    expect(deathStep).toBeGreaterThan(0);
    expect(respawnStep - deathStep).toBe(400);
    expect(flashPhaseSteps).toBe(39); // dt=0 (death step) + dt=1..39 = 40 flash-phase steps
    expect(blackSteps).toBe(360); // dt=40..399 = 360 black steps
  });

  test("mode 13: touching the dagger restarts the application (Frame 0) instead of ending", () => {
    // Frame 2 Events #86 (Counter = 13, Active 20 IsOverlapping(Active 2) -> RestartApplication)
    // and #87 (Counter <> 13, Active 20 IsOverlapping(Active 2) -> NextFrame -> Frame 3).
    // Replay playthrough into Room 29's lower corridor (y >= 200), switch Mode 13 on,
    // and walk left back into Room 28 onto the dagger (Active 20 #64 at (8672, 192)).
    const rt = replayPlaythroughUntil((r) => {
      const p = r.getInstances(OI_PLAYER_HITBOX)[0];
      return Boolean(
        p && Math.floor(p.x / ROOM_WIDTH) + 1 === 29 && p.getFlag(0) && p.y >= 200,
      );
    });
    waitUntilAtRest(rt);
    selectModeByKeys(rt, 13);

    let steps = 0;
    let sawOverlapBeforeRestart = false;
    while (rt.frame === 2 && steps < 300) {
      rt.step([VK_LEFT]);
      steps++;
      if (rt.frame === 2) {
        const p = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
        const d = rt.getInstances(OI_DAGGER)[0]!;
        const ps = p.getCollisionShape();
        const ds = d.getCollisionShape();
        if (ps && ds && shapesCollide(ps, ds)) {
          sawOverlapBeforeRestart = true;
          // Departing Frame 2 step was presented; the next step restarts into Frame 0.
          rt.step([]);
          break;
        }
      }
    }
    expect(sawOverlapBeforeRestart).toBe(true);
    expect(steps).toBeLessThan(300);
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);
  });

  test("mode 14: floaty jump (H=-13, D=4 -> 18 px peak rise, 27-step arc)", () => {
    // Frame 2 Events #80 (H=-8, D=2) and #83 (Counter = 14 -> Active 2: H = -13, D = 4).
    // With Events #31-#33 (B += 1, Y += trunc(B / 4)), standing jump rise at t=0..27 is:
    //   0,3,6,8,10,12,14,15,16,17,18,18,18,18,18,18,18,18,17,16,15,14,12,10,8,6,3,0.
    const rt = enterRoom1AtRest();
    selectModeByKeys(rt, 14);

    const player = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(toNumber(player.getAlterableValue(7))).toBe(-13); // H
    expect(toNumber(player.getAlterableValue(3))).toBe(4); // D

    const rise = measureStandingJumpRise(rt, 28);
    expect(rise).toEqual([
      0, 3, 6, 8, 10, 12, 14, 15, 16, 17, 18, 18, 18, 18, 18, 18, 18, 18, 17, 16, 15, 14, 12, 10, 8,
      6, 3, 0, 0,
    ]);
  });

  test("mode 0 after cycling through modes 1..14 behaves as a fresh game", () => {
    const audio = new RecordingAudioPort();
    const rt = enterRoom1AtRest({ audio });

    // Cycle up 0 -> 14 and back down 14 -> 0, stepping in every mode so all mode events fire.
    for (let m = 1; m <= 14; m++) {
      selectModeByKeys(rt, m);
      rt.step([]);
    }
    for (let m = 13; m >= 0; m--) {
      selectModeByKeys(rt, m);
      rt.step([]);
    }

    // Frame rate restored to 60 (Event #93).
    expect(rt.frameRate).toBe(60);

    // Room title back to List #22 (Event #78).
    expect(rt.getInstances(OI_TITLE_BLITTER)[0]!.txtblt!.text).toBe("DUNGEON");

    // Physics parameters restored: H=-8, D=2 (#80), K=0 (#16), death Alt B=100 (#96).
    const player = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
    expect(toNumber(player.getAlterableValue(7))).toBe(-8);
    expect(toNumber(player.getAlterableValue(3))).toBe(2);
    expect(toNumber(player.getAlterableValue(10))).toBe(0);
    expect(toNumber(rt.getInstances(OI_FLASH_CTRL)[0]!.getAlterableValue(1))).toBe(100);

    // All 13 spikes back to direction 0 (#12).
    for (const s of rt.getInstances(OI_SPIKE)) {
      expect(s.active!.direction).toBe(0);
    }

    // Audio volumes restored to normal 75/20/75/100 (#94).
    expect(audio.channels.get(1)?.volume).toBe(75);
    expect(audio.channels.get(2)?.volume).toBe(20);
    expect(audio.channels.get(3)?.volume).toBe(75);
    expect(audio.channels.get(32)?.volume).toBe(100);

    // Normal 16 px jump trajectory.
    expect(measureStandingJumpRise(rt, 18)).toEqual([
      0, 4, 7, 10, 12, 14, 15, 16, 16, 16, 16, 15, 14, 12, 10, 7, 4, 0, 0,
    ]);

    // Enemy speed back to 1 px/step (#48).
    let prevEnemies = rt.objects(OI_ENEMY).map((o) => o.y);
    const enemySpeeds = new Set<number>();
    for (let i = 0; i < 10; i++) {
      rt.step([]);
      const now = rt.objects(OI_ENEMY).map((o) => o.y);
      for (let j = 0; j < now.length; j++) enemySpeeds.add(Math.abs(now[j]! - prevEnemies[j]!));
      prevEnemies = now;
    }
    expect(enemySpeeds.has(1)).toBe(true);
    expect([...enemySpeeds].every((d) => d <= 1)).toBe(true);

    // Normal run deceleration (4, 3, 2, 1, 0) and normal 2 footsteps per 12-step walk cycle (#54, #56).
    for (let i = 0; i < 6; i++) rt.step([VK_RIGHT]);
    audio.calls.length = 0;
    for (let i = 0; i < 24; i++) rt.step([VK_RIGHT]);
    const footsteps = audio.calls.filter((c) => c.kind === "play" && c.channel === 2);
    expect(footsteps.length).toBe(4);

    const stopDxs: number[] = [];
    let prevX = player.x;
    for (let i = 0; i < 5; i++) {
      rt.step([]);
      stopDxs.push(player.x - prevX);
      prevX = player.x;
    }
    expect(stopDxs).toEqual([4, 3, 2, 1, 0]);
  });
});
