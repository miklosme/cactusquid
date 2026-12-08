import { describe, expect, test } from "bun:test";
import {
  MmfRuntime,
  RecordingAudioPort,
  computeClosestDirections,
  type MmfAction,
  type MmfCondition,
  type MmfExpressionToken,
  type MmfFrameData,
  type MmfGameData,
  type MmfImage,
  type MmfLayerDef,
  type MmfObjectDef,
  type MmfParameter,
} from "./index.ts";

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

function makeActiveDef(
  handle: number,
  name: string,
  anims: Map<number, { dirs: { dir: number; frames: number[]; speed?: number; repeat?: number; backTo?: number }[] }>,
): MmfObjectDef {
  const animations = new Map();
  for (const [animIdx, cfg] of anims) {
    const dirs = new Map();
    for (const d of cfg.dirs) {
      dirs.set(d.dir, {
        direction: d.dir,
        minSpeed: d.speed ?? 50,
        maxSpeed: d.speed ?? 50,
        repeat: d.repeat ?? 0,
        backTo: d.backTo ?? 0,
        frames: d.frames,
      });
    }
    animations.set(animIdx, {
      index: animIdx,
      name: `Anim${animIdx}`,
      directions: dirs,
      closestDirections: computeClosestDirections(dirs),
    });
  }
  return {
    handle,
    name,
    objectType: 2,
    objectTypeName: "Active",
    isExtension: false,
    extensionName: null,
    inkEffect: 0,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: true,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [{ type: 0, typeName: "Static", movingAtStart: true, directionAtStart: 0 }],
    alterableValues: [],
    alterableFlags: 0,
    animations,
  };
}

function makeBackdropDef(handle: number, image: number, width: number, height: number): MmfObjectDef {
  return {
    handle,
    name: `Backdrop${handle}`,
    objectType: 1,
    objectTypeName: "Backdrop",
    isExtension: false,
    extensionName: null,
    inkEffect: 0,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: true,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [],
    alterableValues: [],
    alterableFlags: 0,
    animations: new Map(),
    backdrop: { obstacleType: 0, collisionMode: 0, width, height, image },
  };
}

function makeLayerExtDef(handle: number): MmfObjectDef {
  return {
    handle,
    name: "Layer",
    objectType: 35,
    objectTypeName: "Layer",
    isExtension: true,
    extensionName: "Layer",
    inkEffect: 0,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: false,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [],
    alterableValues: [],
    alterableFlags: 0,
    animations: new Map(),
  };
}

function tok(objectType: number, num: number, name: string, extra: Partial<MmfExpressionToken> = {}): MmfExpressionToken {
  return { objectType, num, name, ...extra };
}

function intTok(value: number): MmfExpressionToken {
  return tok(-1, 0, "Long", { value });
}

function exprParam(tokens: MmfExpressionToken[], comparison = 0): MmfParameter {
  return { code: 22, codeName: "EXPRESSION", comparison, tokens: [...tokens, tok(0, 0, "End")] };
}

function cmpParam(tokens: MmfExpressionToken[], comparison: number): MmfParameter {
  return { code: 23, codeName: "COMPARISON", comparison, tokens: [...tokens, tok(0, 0, "End")] };
}

function makeCond(
  objectType: number,
  num: number,
  name: string,
  opts: { objectInfo?: number; negated?: boolean; always?: boolean; parameters?: MmfParameter[] } = {},
): MmfCondition {
  return {
    objectType,
    objectTypeName:
      objectType === -1 ? "System" : objectType === -3 ? "Game" : objectType === -6 ? "Keyboard" : "Active",
    num,
    name,
    objectInfo: opts.objectInfo ?? 0,
    isQualifier: false,
    always: opts.always ?? true,
    negated: opts.negated ?? false,
    parameters: opts.parameters ?? [],
  };
}

function makeAct(
  objectType: number,
  num: number,
  name: string,
  opts: { objectInfo?: number; parameters?: MmfParameter[] } = {},
): MmfAction {
  return {
    objectType,
    objectTypeName:
      objectType === -1
        ? "System"
        : objectType === -2
          ? "Speaker"
          : objectType === -3
            ? "Game"
            : objectType === 35
              ? "Layer"
              : "Active",
    num,
    name,
    objectInfo: opts.objectInfo ?? 0,
    isQualifier: false,
    parameters: opts.parameters ?? [],
  };
}

function defaultLayer(index: number): MmfLayerDef {
  return {
    index,
    name: `Layer ${index + 1}`,
    visible: true,
    toHide: false,
    xCoefficient: 1,
    yCoefficient: 1,
    wrapHorizontally: false,
    wrapVertically: false,
  };
}

function makeGame(opts: {
  width?: number;
  height?: number;
  frameRate?: number;
  samplesOverFrames?: boolean;
  objects?: MmfObjectDef[];
  images?: MmfImage[];
  frames: Partial<MmfFrameData>[];
}): MmfGameData {
  const w = opts.width ?? 16;
  const h = opts.height ?? 16;
  const objects = new Map<number, MmfObjectDef>();
  for (const o of opts.objects ?? []) objects.set(o.handle, o);
  const images = new Map<number, MmfImage>();
  for (const im of opts.images ?? []) images.set(im.handle, im);

  const frames: MmfFrameData[] = opts.frames.map((f, idx) => ({
    index: idx,
    handle: f.handle ?? idx,
    name: f.name ?? `Frame ${idx}`,
    width: f.width ?? w,
    height: f.height ?? h,
    virtualWidth: f.virtualWidth ?? f.width ?? w,
    virtualHeight: f.virtualHeight ?? f.height ?? h,
    backgroundColor: f.backgroundColor ?? [0, 0, 0],
    timedMovements: f.timedMovements ?? false,
    movementTimerBase: f.movementTimerBase ?? 50,
    layers: f.layers ?? [defaultLayer(0)],
    instances: f.instances ?? [],
    qualifiers: f.qualifiers ?? [],
    eventGroups: f.eventGroups ?? [],
  }));

  return {
    name: "StepLoopTest",
    windowWidth: w,
    windowHeight: h,
    frameRate: opts.frameRate ?? 60,
    samplesOverFrames: opts.samplesOverFrames ?? true,
    extensions: new Map([[35, { handle: 0, objectType: 35, name: "Layer", filename: "Layer.mfx" }]]),
    objects,
    images,
    sounds: new Map(),
    frames,
  };
}

function px(buf: { width: number; data: Uint8Array }, x: number, y: number): [number, number, number, number] {
  const o = (y * buf.width + x) * 4;
  return [buf.data[o]!, buf.data[o + 1]!, buf.data[o + 2]!, buf.data[o + 3]!];
}

describe("MMF2 step loop: frame transitions, input isolation, animation timing, and restart reset", () => {
  test("frame change runs StartOfFrame and first event pass before screenshot() is presented", () => {
    const audio = new RecordingAudioPort();
    const game = makeGame({
      width: 16,
      height: 16,
      images: [
        solidImage(0, 16, 16, [150, 150, 150, 255]), // grey layer-0 backdrop
        solidImage(1, 4, 4, [255, 255, 255, 255]), // white actor
      ],
      objects: [
        makeBackdropDef(1, 0, 16, 16),
        makeActiveDef(2, "Hero", new Map([[0, { dirs: [{ dir: 0, frames: [1], speed: 50, repeat: 1 }] }]])),
        makeLayerExtDef(3),
      ],
      frames: [
        {
          backgroundColor: [10, 20, 30],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
            // Events after NextFrame in the departing frame still execute before the switch.
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 1, name: "depart" }, exprParam([intTok(1)])],
                }),
              ],
            },
          ],
        },
        {
          backgroundColor: [0, 147, 0],
          layers: [defaultLayer(0), defaultLayer(1)],
          instances: [
            { handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }, // grey cover on Layer 0
            { handle: 1, objectInfo: 2, x: -10, y: 0, parentType: 0, layer: 1 }, // off-screen before StartOfFrame
            { handle: 2, objectInfo: 3, x: 0, y: 0, parentType: 0, layer: 1 },
          ],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [
                makeAct(35, 112, "HideLayerByIndex", { objectInfo: 3, parameters: [exprParam([intTok(1)])] }),
                makeAct(2, 2, "SetX", { objectInfo: 2, parameters: [exprParam([intTok(4)])] }),
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 2, name: "arrive" }, exprParam([intTok(2)])],
                }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-1, -1, "Always")],
              actions: [makeAct(2, 3, "SetY", { objectInfo: 2, parameters: [exprParam([intTok(6)])] })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1, audio });
    rt.step([]);
    expect(rt.frame).toBe(0);

    // Pressing Return transitions 0 -> 1, runs remaining Frame 0 events, then initializes Frame 1.
    rt.step([13]);
    expect(rt.frame).toBe(1);
    expect(rt.getLayers()[0]!.visible).toBe(false);
    expect(rt.objects(2)).toEqual([{ x: 4, y: 6 }]);
    // Departing Frame 0 sound fired before arriving Frame 1 StartOfFrame sound.
    expect(audio.calls.map((c) => (c.kind === "play" ? c.handle : c.kind))).toEqual([1, 2]);
    // First picture of Frame 1 shows green background (not grey Layer 0) and Hero at (4, 6).
    const first = rt.screenshot();
    expect(px(first, 0, 0)).toEqual([0, 147, 0, 255]);
    expect(px(first, 4, 6)).toEqual([255, 255, 255, 255]);
  });

  test("keys held across a frame change keep KeyDown true without re-firing KeyPressed in the new frame", () => {
    const game = makeGame({
      images: [solidImage(0, 4, 4, [255, 255, 255, 255])],
      objects: [makeActiveDef(1, "Flag", new Map([[0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }]]))],
      frames: [
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 27 }] })],
              actions: [makeAct(-3, 4, "EndApplication")],
            },
          ],
        },
        {
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            // Must NOT fire when entering Frame 1 via Return!
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
            // KeyDown for a held key (Right = 39) SHOULD be visible on Frame 1's first pass.
            {
              identifier: 2,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 39 }] })],
              actions: [makeAct(2, 2, "SetX", { objectInfo: 1, parameters: [exprParam([intTok(9)])] })],
            },
            // Escape restarts to Frame 0 (whose own KeyPressed(Escape) -> EndApplication must NOT fire!).
            {
              identifier: 3,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 27 }] })],
              actions: [makeAct(-3, 5, "RestartApplication")],
            },
          ],
        },
        { eventGroups: [] },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    rt.step([13, 39]); // Return transitions 0 -> 1 while Right is held
    expect(rt.frame).toBe(1);
    expect(rt.objects(1)[0]!.x).toBe(9);

    // Escape in Frame 1 restarts to Frame 0 without immediately triggering Frame 0's EndApplication.
    rt.step([27]);
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);
  });

  test("animations advance before events on step 1 too, giving exact per-frame durations (10, 4, 2, 1)", () => {
    const mkAnim = (speed: number) =>
      new Map([[0, { dirs: [{ dir: 0, frames: [0, 1], speed, repeat: 0, backTo: 0 }] }]]);
    const game = makeGame({
      images: [solidImage(0, 4, 4, [255, 0, 0, 255]), solidImage(1, 4, 4, [0, 255, 0, 255])],
      objects: [
        makeActiveDef(1, "S10", mkAnim(10)),
        makeActiveDef(2, "S25", mkAnim(25)),
        makeActiveDef(3, "S50", mkAnim(50)),
        makeActiveDef(4, "S100", mkAnim(100)),
      ],
      frames: [
        {
          timedMovements: false,
          instances: [
            { handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 4, y: 0, parentType: 0, layer: 0 },
            { handle: 2, objectInfo: 3, x: 8, y: 0, parentType: 0, layer: 0 },
            { handle: 3, objectInfo: 4, x: 12, y: 0, parentType: 0, layer: 0 },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    const history: Record<number, number[]> = { 1: [], 2: [], 3: [], 4: [] };
    for (let s = 0; s < 35; s++) {
      rt.step([]);
      for (const oi of [1, 2, 3, 4]) {
        history[oi]!.push(rt.getInstances(oi)[0]!.active!.frameIndex);
      }
    }
    const runLengths = (seq: number[]) => {
      const out: number[] = [];
      for (let i = 0, n = 1; i < seq.length; i++, n++) {
        if (i + 1 === seq.length || seq[i + 1] !== seq[i]) {
          out.push(n);
          n = 0;
        }
      }
      return out;
    };
    expect(runLengths(history[1]!).slice(0, 3)).toEqual([10, 10, 10]);
    expect(runLengths(history[2]!).slice(0, 5)).toEqual([4, 4, 4, 4, 4]);
    expect(runLengths(history[3]!).slice(0, 6)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(runLengths(history[4]!).slice(0, 6)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  test("Stopped -> ForceAnimation(Walking) preserves finished counter=100, giving 1,2,2,2,2,2 poses and footsteps at t=2,8,14", () => {
    const audio = new RecordingAudioPort();
    const game = makeGame({
      images: [0, 1, 2, 3, 4, 5, 6].map((h) => solidImage(h, 4, 4, [h * 30, 0, 0, 255])),
      objects: [
        makeActiveDef(
          1,
          "Player",
          new Map([
            [0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }],
            [1, { dirs: [{ dir: 0, frames: [1, 2, 3, 4, 5, 6], speed: 50, repeat: 0, backTo: 0 }] }],
          ]),
        ),
      ],
      frames: [
        {
          timedMovements: false,
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            {
              identifier: 1,
              conditions: [
                makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 39 }] }),
                makeCond(2, -3, "AnimationPlaying", {
                  objectInfo: 1,
                  negated: true,
                  parameters: [{ code: 10, codeName: "SHORT", value: 1 }],
                }),
              ],
              actions: [
                makeAct(2, 17, "ForceAnimation", {
                  objectInfo: 1,
                  parameters: [{ code: 10, codeName: "SHORT", value: 1 }],
                }),
              ],
            },
            {
              identifier: 2,
              conditions: [
                makeCond(2, -3, "AnimationPlaying", {
                  objectInfo: 1,
                  parameters: [{ code: 10, codeName: "SHORT", value: 1 }],
                }),
                makeCond(-1, -7, "NotAlways"),
                makeCond(2, -1, "AnimationFrame", { objectInfo: 1, parameters: [cmpParam([intTok(1)], 0)] }),
              ],
              actions: [
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 1, name: "step1" }, exprParam([intTok(2)])],
                }),
              ],
            },
            {
              identifier: 3,
              conditions: [
                makeCond(2, -3, "AnimationPlaying", {
                  objectInfo: 1,
                  parameters: [{ code: 10, codeName: "SHORT", value: 1 }],
                }),
                makeCond(-1, -7, "NotAlways"),
                makeCond(2, -1, "AnimationFrame", { objectInfo: 1, parameters: [cmpParam([intTok(4)], 0)] }),
              ],
              actions: [
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 2, name: "step2" }, exprParam([intTok(2)])],
                }),
              ],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1, audio });
    // Stand still long enough for 1-frame Stopped (repeat=1, speed=50) to finish.
    for (let i = 0; i < 10; i++) rt.step([]);
    expect(rt.getInstances(1)[0]!.active!.counter).toBe(100);

    const frames: number[] = [];
    const footsteps: [number, number][] = [];
    for (let t = 1; t <= 16; t++) {
      audio.calls.length = 0;
      rt.step([39]);
      frames.push(rt.getInstances(1)[0]!.active!.frameIndex);
      for (const c of audio.calls) {
        if (c.kind === "play") footsteps.push([t, c.handle]);
      }
    }
    expect(frames.slice(0, 14)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 0, 0, 1]);
    expect(footsteps).toEqual([
      [2, 1],
      [8, 2],
      [14, 1],
    ]);
  });

  test("RestartApplication unconditionally stops audio, resets channel volumes to 100, and resets frameRate", () => {
    const audio = new RecordingAudioPort();
    const game = makeGame({
      frameRate: 60,
      samplesOverFrames: true,
      frames: [
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [
                makeAct(-2, 12, "PlayLoopingChannelSample", {
                  parameters: [
                    { code: 6, codeName: "SAMPLE", handle: 7, name: "title_bgm" },
                    exprParam([intTok(32)]),
                    exprParam([intTok(0)]),
                  ],
                }),
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 4, name: "flash" }, exprParam([intTok(1)])],
                }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
          ],
        },
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [
                makeAct(-2, 17, "SetChannelVolume", { parameters: [exprParam([intTok(1)]), exprParam([intTok(75)])] }),
                makeAct(-2, 17, "SetChannelVolume", { parameters: [exprParam([intTok(2)]), exprParam([intTok(20)])] }),
                makeAct(-2, 17, "SetChannelVolume", { parameters: [exprParam([intTok(3)]), exprParam([intTok(75)])] }),
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 3, name: "sfx" }, exprParam([intTok(3)])],
                }),
                makeAct(-3, 16, "SetFrameRate", { parameters: [exprParam([intTok(10)])] }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 27 }] })],
              actions: [makeAct(-3, 5, "RestartApplication")],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1, audio });
    rt.step([]); // Frame 0
    rt.step([13]); // Frame 0 -> Frame 1
    expect(rt.frame).toBe(1);
    expect(rt.frameRate).toBe(10);
    expect(audio.channels.get(1)?.volume).toBe(75);
    expect(audio.channels.get(2)?.volume).toBe(20);
    expect(audio.channels.get(3)?.volume).toBe(75);

    audio.calls.length = 0;
    rt.step([27]); // RestartApplication -> Frame 0
    expect(rt.frame).toBe(0);
    expect(rt.frameRate).toBe(60);
    // stopAll ran unconditionally despite samplesOverFrames=true, BEFORE Frame 0 StartOfFrame played handle 7 & 4.
    const stopIdx = audio.calls.findIndex((c) => c.kind === "stopAll");
    const firstPlayIdx = audio.calls.findIndex((c) => c.kind === "play");
    expect(stopIdx).toBeGreaterThanOrEqual(0);
    expect(firstPlayIdx).toBeGreaterThan(stopIdx);
    // All modified channel volumes were reset to 100 before Frame 0 started playing.
    expect(audio.channels.get(1)?.volume).toBe(100);
    expect(audio.channels.get(2)?.volume).toBe(100);
    expect(audio.channels.get(3)?.volume).toBe(100);
    expect(audio.channels.get(3)?.handle).toBeNull();
    expect(audio.channels.get(1)?.handle).toBe(4);
    expect(audio.channels.get(32)?.handle).toBe(7);
  });
});
