import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  MmfRuntime,
  RecordingAudioPort,
  computeClosestDirections,
  mmfInt,
  type AudioCall,
  type ChannelState,
  type MmfAction,
  type MmfAudioPort,
  type MmfCondition,
  type MmfFrameData,
  type MmfGameData,
  type MmfImage,
  type MmfObjectDef,
  type MmfRuntimeSnapshot,
} from "./index.ts";
import { loadMmfDumpFromDir } from "./node.ts";

const DUNGEON_DUMP = resolve(import.meta.dir, "../../../decompiled/dungeon");
const PLAYTHROUGH_PATH = resolve(import.meta.dir, "../../../apps/dungeon/playthrough.json");

function solidImage(
  handle: number,
  width: number,
  height: number,
  rgba: [number, number, number, number],
): MmfImage {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = rgba[0];
    data[i * 4 + 1] = rgba[1];
    data[i * 4 + 2] = rgba[2];
    data[i * 4 + 3] = rgba[3];
  }
  return {
    handle,
    width,
    height,
    xHotspot: 0,
    yHotspot: 0,
    actionX: 0,
    actionY: 0,
    hasAlpha: rgba[3] < 255,
    transparentColor: [0, 0, 0],
    rgba: data,
  };
}

function makeActiveDef(handle: number, name: string, imageHandle: number): MmfObjectDef {
  const dirs = new Map([
    [0, { direction: 0, minSpeed: 50, maxSpeed: 50, repeat: 0, backTo: 0, frames: [imageHandle] }],
  ]);
  const animations = new Map([
    [0, { index: 0, name: "Stopped", directions: dirs, closestDirections: computeClosestDirections(dirs) }],
  ]);
  return {
    handle,
    name,
    objectType: 2,
    objectTypeName: "Active",
    isExtension: false,
    extensionName: null,
    transparent: true,
    inkEffect: 0,
    inkEffectParam: 0,
    visibleAtStart: true,
    scrollingIndependent: false,
    collisionBox: true,
    qualifiers: [],
    alterableValues: [0, 0, 0],
    alterableFlags: 0,
    movements: [{ type: 0, typeName: "Static", movingAtStart: false, directionAtStart: 1 }],
    animations,
  };
}

function makeFrame(
  index: number,
  bg: [number, number, number],
  instances: { objectInfo: number; x: number; y: number }[],
  eventGroups: { identifier: number; conditions: MmfCondition[]; actions: MmfAction[] }[],
): MmfFrameData {
  return {
    index,
    handle: index,
    name: `Frame ${index}`,
    width: 64,
    height: 64,
    virtualWidth: 64,
    virtualHeight: 64,
    backgroundColor: bg,
    movementTimerBase: 50,
    timedMovements: false,
    layers: [
      {
        index: 0,
        name: "Layer 1",
        visible: true,
        toHide: false,
        xCoefficient: 1,
        yCoefficient: 1,
        wrapHorizontally: false,
        wrapVertically: false,
      },
    ],
    instances: instances.map((inst, i) => ({
      handle: i + 1,
      objectInfo: inst.objectInfo,
      x: inst.x,
      y: inst.y,
      layer: 0,
      parentType: 0,
    })),
    qualifiers: [],
    eventGroups,
  };
}

function loadPlaythroughSteps(): { seed: number; steps: number[][] } {
  const script = JSON.parse(readFileSync(PLAYTHROUGH_PATH, "utf8")) as {
    seed: number;
    runs: [number, number[]][];
  };
  const steps: number[][] = [];
  for (const [count, keys] of script.runs) {
    for (let i = 0; i < count; i++) steps.push(keys);
  }
  return { seed: script.seed, steps };
}

describe("R2-I: complete saveState() / loadState() restoration", () => {
  test("restoring truncates alterable values appended after the snapshot", () => {
    const data = loadMmfDumpFromDir(DUNGEON_DUMP);
    const rt = new MmfRuntime(data, { seed: 1 });
    rt.step([]);
    rt.step([13]);
    rt.step([]);
    rt.step([13]);
    expect(rt.frame).toBe(2);

    const player = rt.getInstances(9)[0]!;
    const origLen = player.alterableValues.length;
    expect(origLen).toBe(26);

    const snap = rt.saveState();
    player.setAlterableValue(origLen + 1, mmfInt(42));
    player.setAlterableValue(origLen + 5, mmfInt(99));
    expect(player.alterableValues.length).toBe(origLen + 6);
    expect(player.getAlterableValue(origLen + 1).value).toBe(42);

    rt.loadState(snap);
    expect(player.alterableValues.length).toBe(origLen);
    expect(player.getAlterableValue(origLen + 1).value).toBe(0);
    expect(player.getAlterableValue(origLen + 5).value).toBe(0);
  });

  test("restoring across frames restores RecordingAudioPort channels, volumes, and calls", () => {
    const data = loadMmfDumpFromDir(DUNGEON_DUMP);
    const audio = new RecordingAudioPort();
    const rt = new MmfRuntime(data, { seed: 1, audio });

    // Frame 0 (Title): music_0 (handle 7) looping on channel 32, default volume 100.
    rt.step([]);
    expect(rt.frame).toBe(0);
    expect(audio.channels.get(32)).toEqual({ handle: 7, loops: 0, volume: 100 });
    const titleSnap = rt.saveState();
    const titleChannels: [number, ChannelState][] = [...audio.channels.entries()].map(([ch, s]) => [ch, { ...s }]);
    const titleCalls = audio.calls.map((c) => ({ ...c }));

    // Advance into Frame 2 (Gameplay): music_2 (handle 8) on ch 32, volumes set to 75/20/75.
    rt.step([13]);
    for (let i = 0; i < 30; i++) rt.step([]);
    expect(rt.frame).toBe(2);
    expect(audio.channels.get(32)?.handle).toBe(8);
    expect(audio.channels.get(2)?.volume).toBe(20);

    // Restore back to Frame 0 title snapshot.
    rt.loadState(titleSnap);
    expect(rt.frame).toBe(0);
    expect(audio.channels.get(32)).toEqual({ handle: 7, loops: 0, volume: 100 });
    expect([...audio.channels.entries()]).toEqual(titleChannels);
    expect(audio.calls).toEqual(titleCalls);

    // Stepping after restore keeps title music intact and matches a fresh step from title.
    rt.step([]);
    expect(audio.channels.get(32)).toEqual({ handle: 7, loops: 0, volume: 100 });

    // Restoring the same snapshot a second time produces the exact same state (no snapshot mutation).
    rt.loadState(titleSnap);
    expect([...audio.channels.entries()]).toEqual(titleChannels);
    expect(audio.calls).toEqual(titleCalls);
  });

  test("restoring reconciles a plain MmfAudioPort without saveState/loadState", () => {
    const data = loadMmfDumpFromDir(DUNGEON_DUMP);
    const calls: AudioCall[] = [];
    const plainChannels = new Map<number, { handle: number | null; loops: number; volume: number }>();
    const plainPort: MmfAudioPort = {
      playChannelSample(handle, channel, loops) {
        calls.push({ kind: "play", handle, channel, loops });
        const ch = plainChannels.get(channel) ?? { handle: null, loops: 0, volume: 100 };
        ch.handle = handle;
        ch.loops = loops;
        plainChannels.set(channel, ch);
      },
      setChannelVolume(channel, volume) {
        const clamped = Math.max(0, Math.min(100, Math.trunc(volume)));
        calls.push({ kind: "volume", channel, volume: clamped });
        const ch = plainChannels.get(channel) ?? { handle: null, loops: 0, volume: 100 };
        ch.volume = clamped;
        plainChannels.set(channel, ch);
      },
      stopAll() {
        calls.push({ kind: "stopAll" });
        for (const ch of plainChannels.values()) {
          ch.handle = null;
          ch.loops = 0;
        }
      },
    };

    const rt = new MmfRuntime(data, { seed: 1, audio: plainPort });
    rt.step([]);
    const titleSnap = rt.saveState();

    // Advance into Frame 2 where music_2 plays on ch 32 and volumes change.
    rt.step([13]);
    for (let i = 0; i < 30; i++) rt.step([]);
    expect(plainChannels.get(32)?.handle).toBe(8);
    expect(plainChannels.get(2)?.volume).toBe(20);

    // Restoring back to title stops music_2, resets volumes to 100, and restarts looping music_0.
    calls.length = 0;
    rt.loadState(titleSnap);
    expect(calls.some((c) => c.kind === "stopAll")).toBe(true);
    expect(plainChannels.get(32)).toEqual({ handle: 7, loops: 0, volume: 100 });
    expect(plainChannels.get(1)?.volume).toBe(100);
    expect(plainChannels.get(2)?.volume).toBe(100);
    expect(plainChannels.get(3)?.volume).toBe(100);

    // Restoring when audio did not change emits zero audio calls.
    const midSnap = rt.saveState();
    calls.length = 0;
    rt.loadState(midSnap);
    expect(calls).toEqual([]);
  });

  test("restoring resurrects destroyed instances and preserves creation order and instance IDs", () => {
    const img = solidImage(1, 8, 8, [255, 0, 0, 255]);
    const objA = makeActiveDef(10, "A", 1);
    const frame0 = makeFrame(
      0,
      [0, 0, 0],
      [
        { objectInfo: 10, x: 10, y: 10 },
        { objectInfo: 10, x: 20, y: 10 },
      ],
      [
        {
          identifier: 0,
          conditions: [
            {
              objectType: -6,
              objectTypeName: "Keyboard",
              objectInfo: 0,
              isQualifier: false,
              num: -1,
              name: "KeyPressed",
              negated: false,
              always: false,
              parameters: [{ code: 14, codeName: "KEY", key: 32 }],
            },
            {
              objectType: 2,
              objectTypeName: "Active",
              objectInfo: 10,
              isQualifier: false,
              num: -17,
              name: "CompareX",
              negated: false,
              always: false,
              parameters: [
                {
                  code: 23,
                  codeName: "COMPARISON",
                  comparison: 0,
                  tokens: [
                    { objectType: -1, num: 0, name: "Long", value: 10 },
                    { objectType: 0, num: 0, name: "End" },
                  ],
                },
              ],
            },
          ],
          actions: [
            {
              objectType: 2,
              objectTypeName: "Active",
              objectInfo: 10,
              isQualifier: false,
              num: 24,
              name: "Destroy",
              parameters: [],
            },
          ],
        },
        {
          identifier: 1,
          conditions: [
            {
              objectType: -6,
              objectTypeName: "Keyboard",
              objectInfo: 0,
              isQualifier: false,
              num: -1,
              name: "KeyPressed",
              negated: false,
              always: false,
              parameters: [{ code: 14, codeName: "KEY", key: 13 }],
            },
          ],
          actions: [
            {
              objectType: -3,
              objectTypeName: "Game",
              objectInfo: 0,
              isQualifier: false,
              num: 0,
              name: "NextFrame",
              parameters: [],
            },
          ],
        },
      ],
    );
    const frame1 = makeFrame(1, [0, 0, 128], [{ objectInfo: 10, x: 30, y: 30 }], []);
    const game: MmfGameData = {
      name: "snap-test",
      windowWidth: 64,
      windowHeight: 64,
      frameRate: 60,
      samplesOverFrames: true,
      frames: [frame0, frame1],
      objects: new Map([[10, objA]]),
      images: new Map([[1, img]]),
      sounds: new Map(),
      extensions: new Map(),
    };

    const rt = new MmfRuntime(game, { seed: 7 });
    rt.step([]);
    const beforeDestroySnap = rt.saveState();
    const origIds = rt.getInstances(10).map((i) => i.id);
    expect(rt.objects(10)).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 10 },
    ]);

    // Destroy x=10 instance, take snapshot, then advance to frame 1.
    rt.step([32]);
    expect(rt.objects(10)).toEqual([{ x: 20, y: 10 }]);
    const afterDestroySnap = rt.saveState();

    rt.step([13]);
    expect(rt.frame).toBe(1);

    // Cross-frame restore to afterDestroySnap: x=10 stays destroyed, x=20 keeps its ID.
    rt.loadState(afterDestroySnap);
    expect(rt.frame).toBe(0);
    expect(rt.objects(10)).toEqual([{ x: 20, y: 10 }]);
    expect(rt.getInstances(10).map((i) => i.id)).toEqual([origIds[1]!]);

    // Same-frame restore to beforeDestroySnap: both instances resurrected in original order.
    rt.loadState(beforeDestroySnap);
    expect(rt.objects(10)).toEqual([
      { x: 10, y: 10 },
      { x: 20, y: 10 },
    ]);
    expect(rt.getInstances(10).map((i) => i.id)).toEqual(origIds);
  });

  test("restoring mid-playthrough and replaying remaining inputs matches straight run in full state, audio, and screenshot", () => {
    const data = loadMmfDumpFromDir(DUNGEON_DUMP);
    const { seed, steps } = loadPlaythroughSteps();
    expect(steps.length).toBeGreaterThan(100);

    // Pick several snapshots spanning title, flash, early/mid/late gameplay, and ending.
    const straightAudio = new RecordingAudioPort();
    const straight = new MmfRuntime(data, { seed, audio: straightAudio });

    const capturePoints = new Set<number>([
      10, // Frame 0 (Title, during initial flash)
      37, // Frame 1 (Intro flash)
      80, // Frame 2 (Room 1)
      Math.floor(steps.length * 0.25),
      Math.floor(steps.length * 0.5),
      Math.floor(steps.length * 0.75),
      steps.length - 20, // Frame 3 (Ending, before final Return)
    ]);

    const snapshots = new Map<number, MmfRuntimeSnapshot>();
    let preEndSnapshot!: MmfRuntimeSnapshot;
    let preEndScreenshot!: Uint8Array;
    const preEndStep = steps.length - 1;

    for (let i = 0; i < steps.length; i++) {
      straight.step(steps[i]!);
      const stepNum = i + 1;
      if (capturePoints.has(stepNum)) {
        snapshots.set(stepNum, straight.saveState());
      }
      if (stepNum === preEndStep) {
        preEndSnapshot = straight.saveState();
        preEndScreenshot = straight.screenshot().data.slice();
      }
    }

    const finalState = straight.saveState();
    expect(straight.frame).toBe(3);
    expect(straight.ended).toBe(true);
    const finalScreenshot = straight.screenshot().data.slice();
    const finalChannels = [...straightAudio.channels.entries()];
    const finalCalls = straightAudio.calls.map((c) => ({ ...c }));

    // From a single runtime that starts polluted at the very end (ended=true, audio stopped, Frame 3),
    // restore each snapshot, replay the remaining inputs, and verify full equivalence.
    const replayAudio = new RecordingAudioPort();
    const replay = new MmfRuntime(data, { seed, audio: replayAudio });
    // Advance replay to an unrelated state (Frame 2 mid-run with altered volumes and extra steps) first.
    for (let i = 0; i < Math.min(200, steps.length); i++) replay.step(steps[i]!);

    for (const [stepNum, snap] of snapshots) {
      replay.loadState(snap);

      // Replay remaining steps up to preEndStep and check both pre-end (active Frame 3) and final state.
      for (let i = stepNum; i < steps.length; i++) {
        replay.step(steps[i]!);
        if (i + 1 === preEndStep) {
          expect(replay.saveState()).toEqual(preEndSnapshot);
          expect(replay.screenshot().data).toEqual(preEndScreenshot);
        }
      }

      expect(replay.saveState()).toEqual(finalState);
      expect([...replayAudio.channels.entries()]).toEqual(finalChannels);
      expect(replayAudio.calls).toEqual(finalCalls);
      expect(replay.screenshot().data).toEqual(finalScreenshot);
    }
  });
});
