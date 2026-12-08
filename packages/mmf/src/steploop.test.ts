import { describe, expect, test } from "bun:test";
import {
  MmfRuntime,
  NotImplemented,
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
import { computeSleepPolicy } from "./runtime.ts";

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
  opts: Partial<Pick<MmfObjectDef, "neverSleep" | "manualSleep" | "neverKill" | "canSleep" | "canKill" | "scrollingIndependent">> = {},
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
    scrollingIndependent: opts.scrollingIndependent ?? false,
    collisionBox: false,
    neverSleep: opts.neverSleep ?? false,
    manualSleep: opts.manualSleep ?? false,
    neverKill: opts.neverKill ?? false,
    canSleep: opts.canSleep ?? true,
    canKill: opts.canKill ?? true,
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
    totalCollisionMask: f.totalCollisionMask ?? true,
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
  test("frame change presents departing frame's last step, then loads and runs StartOfFrame + first pass on next step", () => {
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
            // Events after NextFrame in the departing frame still execute and are drawn on this step.
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 1, name: "depart" }, exprParam([intTok(1)])],
                }),
                makeAct(-3, 23, "SetFrameBackgroundColor", { parameters: [exprParam([intTok(0x443322)])] }),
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
    expect(px(rt.screenshot(), 0, 0)).toEqual([10, 20, 30, 255]);

    // Step asking for NextFrame: remaining Frame 0 events run and Frame 0's final picture is presented.
    rt.step([13]);
    expect(rt.frame).toBe(0);
    expect(px(rt.screenshot(), 0, 0)).toEqual([0x22, 0x33, 0x44, 255]);
    expect(audio.calls.map((c) => (c.kind === "play" ? c.handle : c.kind))).toEqual([1]);

    // Next step: loads Frame 1, runs StartOfFrame + first event pass, and presents the finished Frame 1.
    rt.step([]);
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
            // Must NOT fire when entering Frame 1 while Return is still held!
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
    rt.step([13, 39]); // Return requests 0 -> 1; departing Frame 0 is presented
    expect(rt.frame).toBe(0);
    rt.step([13, 39]); // Enters Frame 1 with Return & Right still held: KeyPressed(13) false, KeyDown(39) true
    expect(rt.frame).toBe(1);
    expect(rt.objects(1)[0]!.x).toBe(9);
    rt.step([13, 39]); // Still in Frame 1 (no transition queued)
    expect(rt.frame).toBe(1);

    // Escape in Frame 1 requests RestartApplication, presents Frame 1's last step, then enters Frame 0
    // on the next step without triggering Frame 0's KeyPressed(Escape) -> EndApplication.
    rt.step([27]);
    expect(rt.frame).toBe(1);
    rt.step([27]);
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);

    // Releasing and pressing Escape fresh in Frame 0 triggers EndApplication immediately on that step.
    rt.step([]);
    rt.step([27]);
    expect(rt.ended).toBe(true);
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
    rt.step([13]); // Frame 0 requests NextFrame -> presents Frame 0
    expect(rt.frame).toBe(0);
    rt.step([]); // Enters Frame 1
    expect(rt.frame).toBe(1);
    expect(rt.frameRate).toBe(10);
    expect(audio.channels.get(1)?.volume).toBe(75);
    expect(audio.channels.get(2)?.volume).toBe(20);
    expect(audio.channels.get(3)?.volume).toBe(75);

    audio.calls.length = 0;
    rt.step([27]); // Frame 1 requests RestartApplication -> presents Frame 1
    expect(rt.frame).toBe(1);
    rt.step([]); // Restarts to Frame 0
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

  test("R3-A: off-screen sleeping follows ManualSleep/NeverSleep/collision rules, 64x16 margin, wake resume, and event reach", () => {
    const mkLoop = () =>
      new Map([[0, { dirs: [{ dir: 0, frames: [0, 1, 2, 3], speed: 50, repeat: 0, backTo: 0 }] }]]);
    const game = makeGame({
      width: 320,
      height: 240,
      images: [0, 1, 2, 3].map((h) => solidImage(h, 32, 32, [h * 60, 0, 0, 255])),
      objects: [
        // #1 Automatic sleep, no collision events -> sleeps outside window +-64x16
        makeActiveDef(1, "AutoSleeper", mkLoop(), { manualSleep: false, neverSleep: false, neverKill: false }),
        // #2 ManualSleep=true, NeverSleep=true -> never sleeps
        makeActiveDef(2, "NeverSleeper", mkLoop(), { manualSleep: true, neverSleep: true, neverKill: true }),
        // #3 Automatic sleep, referenced by IsOverlapping (via qualifier 32768) -> kept awake!
        makeActiveDef(3, "ColAutoAwake", mkLoop(), { manualSleep: false, neverSleep: false, neverKill: false }),
        // #4 ManualSleep=true, NeverSleep=false, ALSO referenced by IsOverlapping -> still sleeps!
        makeActiveDef(4, "ManualForcedSleep", mkLoop(), { manualSleep: true, neverSleep: false, neverKill: true }),
        // #5 Target of IsOverlapping
        makeActiveDef(5, "Probe", mkLoop(), { manualSleep: true, neverSleep: true, neverKill: true }),
      ],
      frames: [
        {
          width: 3200,
          height: 240,
          virtualWidth: 3200,
          virtualHeight: 240,
          instances: [
            // All placed at x=600 (outside room 1 window [0..320] + 64 = 384, inside room 2 [320..640])
            { handle: 0, objectInfo: 1, x: 600, y: 100, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 600, y: 100, parentType: 0, layer: 0 },
            { handle: 2, objectInfo: 3, x: 600, y: 100, parentType: 0, layer: 0 },
            { handle: 3, objectInfo: 4, x: 600, y: 100, parentType: 0, layer: 0 },
            { handle: 4, objectInfo: 5, x: 10, y: 100, parentType: 0, layer: 0 },
          ],
          qualifiers: [{ objectInfo: 32768, objectType: 2, qualifierId: 0, name: "Group.Q", members: [3] }],
          eventGroups: [
            // Reference #3 through qualifier and #4 directly in IsOverlapping
            {
              identifier: 1,
              conditions: [
                makeCond(2, -4, "IsOverlapping", {
                  objectInfo: 5,
                  parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 32768, objectType: 2 }],
                }),
              ],
              actions: [],
            },
            {
              identifier: 2,
              conditions: [
                makeCond(2, -4, "IsOverlapping", {
                  objectInfo: 5,
                  parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 4, objectType: 2 }],
                }),
              ],
              actions: [],
            },
            // Event actions still reach sleeping objects (#1 Alt A increments every step)
            {
              identifier: 3,
              conditions: [makeCond(-1, -1, "Always")],
              actions: [
                makeAct(2, 32, "AddToAlterable", {
                  objectInfo: 1,
                  parameters: [{ code: 50, codeName: "ALTERABLEVALUE", value: 0 }, exprParam([intTok(1)])],
                }),
              ],
            },
            // KeyDown(39) scrolls camera to x=320 (window [320..640]); releasing returns to x=0
            {
              identifier: 4,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 39 }] })],
              actions: [makeAct(-3, 8, "CenterDisplayX", { parameters: [exprParam([intTok(480)])] })],
            },
            {
              identifier: 5,
              conditions: [
                makeCond(-6, -2, "KeyDown", {
                  negated: true,
                  parameters: [{ code: 14, codeName: "KEY", key: 39 }],
                }),
              ],
              actions: [makeAct(-3, 8, "CenterDisplayX", { parameters: [exprParam([intTok(160)])] })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    for (let i = 0; i < 6; i++) rt.step([]);

    const autoSleeper = rt.getInstances(1)[0]!;
    const neverSleeper = rt.getInstances(2)[0]!;
    const colAutoAwake = rt.getInstances(3)[0]!;
    const manualForced = rt.getInstances(4)[0]!;

    // Per stdrt.exe 0x401de0..0x401fb6: awake objects run movement/animation (0x401e66) BEFORE
    // checking the inactive box (0x401ef1). So #1 and #4 advance counter 0 -> 50 on step 1, then
    // go to sleep (DelSprite, rcSprite = NULL) and hold frame 0 / counter 50 through steps 2..6,
    // while #2 and #3 stay awake and animate every step.
    expect(autoSleeper.inactive).toBe(true);
    expect(autoSleeper.active!.frameIndex).toBe(0);
    expect(autoSleeper.active!.counter).toBe(50);
    // Event action still reached sleeping #1 on every step!
    expect(autoSleeper.getAlterableValue(0).value).toBe(6);

    expect(neverSleeper.inactive).toBe(false);
    expect(neverSleeper.active!.frameIndex).toBe(2); // 6 steps at speed 50 -> frames 0,0,1,1,2,2

    expect(colAutoAwake.inactive).toBe(false);
    expect(colAutoAwake.active!.frameIndex).toBe(2);

    expect(manualForced.inactive).toBe(true);
    expect(manualForced.active!.frameIndex).toBe(0);
    expect(manualForced.active!.counter).toBe(50);

    // Scroll camera onto x=600 (Right held): sleep handler ran before CenterDisplayX, so #1 is
    // still asleep (sprite absent from screenshot) on the camera-snap step.
    rt.step([39]);
    expect(rt.scrollX).toBe(320);
    expect(autoSleeper.inactive).toBe(true);
    expect(autoSleeper.active!.frameIndex).toBe(0);
    expect(autoSleeper.active!.counter).toBe(50);

    // Next step: #1 wakes (0x401f9c..0x401fa7, AddSprite) and returns WITHOUT updating animation,
    // so it now draws at frame 0 with counter still 50.
    rt.step([39]);
    expect(autoSleeper.inactive).toBe(false);
    expect(autoSleeper.active!.frameIndex).toBe(0);
    expect(autoSleeper.active!.counter).toBe(50);

    rt.step([39]); // awake step: counter 50 -> 100 (frame 0)
    expect(autoSleeper.active!.counter).toBe(100);
    expect(autoSleeper.active!.frameIndex).toBe(0);
    rt.step([39]); // awake step: counter 150 -> 50 (frame 1)
    expect(autoSleeper.active!.frameIndex).toBe(1);
    expect(autoSleeper.active!.counter).toBe(50);

    // Scroll away again: on step 11 camera snaps back to 0 during events (top-of-step was still
    // inside inactive box -> counter 50 -> 100, frame 1). On step 12 top-of-step is still awake:
    // animates FIRST (100 -> 150 -> 50, frame 2) and THEN goes back to sleep (holding frame 2,
    // counter 50 for subsequent sleeping steps).
    rt.step([]);
    expect(rt.scrollX).toBe(0);
    expect(autoSleeper.inactive).toBe(false);
    expect(autoSleeper.active!.frameIndex).toBe(1);
    expect(autoSleeper.active!.counter).toBe(100);
    for (let i = 0; i < 5; i++) rt.step([]);
    expect(autoSleeper.inactive).toBe(true);
    expect(autoSleeper.active!.frameIndex).toBe(2);
    expect(autoSleeper.active!.counter).toBe(50);
  });

  test("R3-A: auto-kill destroys NeverKill=false objects outside playfield +-480x300, while NeverKill=true stays awake outside kill box and sleeps inside it (stdrt.exe 0x401ed1..0x401f59)", () => {
    const mkAnim = () => new Map([[0, { dirs: [{ dir: 0, frames: [0, 1], speed: 50, repeat: 0 }] }]]);
    const game = makeGame({
      width: 320,
      height: 240,
      images: [solidImage(0, 16, 16, [255, 0, 0, 255]), solidImage(1, 16, 16, [0, 255, 0, 255])],
      objects: [
        makeActiveDef(1, "Killable", mkAnim(), { manualSleep: false, neverSleep: false, neverKill: false }),
        makeActiveDef(2, "NoKill", mkAnim(), { manualSleep: false, neverSleep: false, neverKill: true }),
      ],
      frames: [
        {
          width: 1000,
          height: 240,
          virtualWidth: 1000,
          virtualHeight: 240,
          instances: [
            // Far outside kill box (1000 + 480 = 1480)
            { handle: 0, objectInfo: 1, x: 1600, y: 100, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 1600, y: 100, parentType: 0, layer: 0 },
            // Outside inactive box (320 + 64 = 384) but inside kill box (<= 1480)
            { handle: 2, objectInfo: 2, x: 600, y: 100, parentType: 0, layer: 0 },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    expect(rt.getInstances(1).length).toBe(0);
    const noKills = rt.getInstances(2);
    expect(noKills.length).toBe(2);
    // Outside kill box with NeverKill=true: 0x401f41..0x401f44 returns without sleeping or killing.
    expect(noKills[0]!.x).toBe(1600);
    expect(noKills[0]!.inactive).toBe(false);
    // Inside kill box, outside inactive box: 0x401ef1 puts it to sleep.
    expect(noKills[1]!.x).toBe(600);
    expect(noKills[1]!.inactive).toBe(true);
  });

  test("R3-C: loadFrame throws NotImplemented on non-zero parentType or missing objectInfo", () => {
    const gameBadParent = makeGame({
      images: [solidImage(0, 4, 4, [255, 255, 255, 255])],
      objects: [makeActiveDef(1, "A", new Map([[0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }]]))],
      frames: [
        {
          instances: [{ handle: 7, objectInfo: 1, x: 0, y: 0, parentType: 2, layer: 0 }],
        },
      ],
    });
    expect(() => new MmfRuntime(gameBadParent)).toThrow(NotImplemented);
    expect(() => new MmfRuntime(gameBadParent)).toThrow(/handle=7.*parentType 2/);

    const gameMissingObj = makeGame({
      frames: [
        {
          instances: [{ handle: 12, objectInfo: 99, x: 0, y: 0, parentType: 0, layer: 0 }],
        },
      ],
    });
    expect(() => new MmfRuntime(gameMissingObj)).toThrow(NotImplemented);
    expect(() => new MmfRuntime(gameMissingObj)).toThrow(/handle=12.*objectInfo 99/);
  });

  test("R3-D: forced finite animation holds its last frame for 1 step before reverting to oldAnimation on the next step", () => {
    const game = makeGame({
      images: [0, 1, 2].map((h) => solidImage(h, 4, 4, [h * 80, 0, 0, 255])),
      objects: [
        makeActiveDef(
          1,
          "Actor",
          new Map([
            [0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }],
            // Forced finite animation 2: 2 frames, speed 100, repeat 1 (plays once)
            [2, { dirs: [{ dir: 0, frames: [1, 2], speed: 100, repeat: 1 }] }],
          ]),
          { manualSleep: true, neverSleep: true, neverKill: true },
        ),
      ],
      frames: [
        {
          timedMovements: false,
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 90 }] })],
              actions: [
                makeAct(2, 17, "ForceAnimation", {
                  objectInfo: 1,
                  parameters: [{ code: 10, codeName: "SHORT", value: 2 }],
                }),
              ],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    const inst = rt.getInstances(1)[0]!;
    // Step 1: Stopped runs (counter 0 -> 50, frame 0); KeyPressed(Z) forces anim 2 frame 0.
    rt.step([90]);
    expect(inst.active!.currentAnimIndex).toBe(2);
    expect(inst.active!.frameIndex).toBe(0);
    expect(inst.active!.forcedAnimation).toBe(2);
    expect(inst.active!.counter).toBe(50);

    // Step 2: counter 50 + 100 = 150 > 100 -> counter=50, advances to anim 2 frame 1 (last frame).
    rt.step([]);
    expect(inst.active!.currentAnimIndex).toBe(2);
    expect(inst.active!.frameIndex).toBe(1);
    expect(inst.active!.forcedAnimation).toBe(2);
    expect(inst.active!.counter).toBe(50);

    // Step 3: counter 50 + 100 = 150 > 100 -> finishes loop (loopsLeft -> 0).
    // Per Chowdren active.cpp:260-268, holds anim 2's last frame (frame 1) for this step
    // and clears forcedAnimation to -1 without overwriting counter (stays 50).
    rt.step([]);
    expect(inst.active!.currentAnimIndex).toBe(2);
    expect(inst.active!.frameIndex).toBe(1);
    expect(inst.active!.forcedAnimation).toBe(-1);
    expect(inst.active!.counter).toBe(50);

    // Step 4: top of updateAnimation sees forcedAnimation===-1 && currentAnimIndex!==oldAnimation,
    // reverts to Stopped (anim 0) frame 0 (Chowdren active.cpp:227-231).
    rt.step([]);
    expect(inst.active!.currentAnimIndex).toBe(0);
    expect(inst.active!.frameIndex).toBe(0);
  });

  test("R4-A & R4-C: sleep handler updates before sleeping (0x401e66 -> 0x401ef1), hides sleeping sprite, and wakes without updating (0x401fa7)", () => {
    const mkAnim = () =>
      new Map([[0, { dirs: [{ dir: 0, frames: [0, 1, 2], speed: 50, repeat: 0, backTo: 0 }] }]]);
    const game = makeGame({
      width: 320,
      height: 240,
      images: [
        solidImage(0, 16, 16, [255, 40, 40, 255]), // frame 0: red
        solidImage(1, 16, 16, [40, 255, 40, 255]), // frame 1: green
        solidImage(2, 16, 16, [40, 40, 255, 255]), // frame 2: blue
      ],
      objects: [makeActiveDef(1, "Sleeper", mkAnim(), { manualSleep: false, neverSleep: false, neverKill: false })],
      frames: [
        {
          width: 1600,
          height: 240,
          virtualWidth: 1600,
          virtualHeight: 240,
          backgroundColor: [10, 20, 30],
          instances: [{ handle: 0, objectInfo: 1, x: 700, y: 100, parentType: 0, layer: 0 }],
          eventGroups: [
            // KeyDown(39) snaps camera to x=640 (object at screen x=60, y=100); KeyDown(37) returns to x=0
            {
              identifier: 1,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 39 }] })],
              actions: [makeAct(-3, 8, "CenterDisplayX", { parameters: [exprParam([intTok(800)])] })],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 37 }] })],
              actions: [makeAct(-3, 8, "CenterDisplayX", { parameters: [exprParam([intTok(160)])] })],
            },
            // KeyPressed(83 'S') calls Show on sleeping object: must NOT draw while still asleep.
            {
              identifier: 3,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 83 }] })],
              actions: [makeAct(2, 27, "Show", { objectInfo: 1 })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    const sleeper = rt.getInstances(1)[0]!;

    // Step 1 (off-screen, starts awake): animates FIRST (counter 0 -> 50), THEN sleeps (DelSprite).
    rt.step([]);
    expect(sleeper.inactive).toBe(true);
    expect(sleeper.active!.frameIndex).toBe(0);
    expect(sleeper.active!.counter).toBe(50);

    // Step 2 (still off-screen, asleep): skips animation (counter stays 50).
    rt.step([]);
    expect(sleeper.inactive).toBe(true);
    expect(sleeper.active!.counter).toBe(50);

    // Step 3 (camera snaps to x=640 + Show called during events): sleep handler ran before events,
    // so sleeper is STILL asleep and its sprite is ABSENT from the screenshot (background only).
    rt.step([39, 83]);
    expect(rt.scrollX).toBe(640);
    expect(sleeper.inactive).toBe(true);
    expect(sleeper.active!.frameIndex).toBe(0);
    expect(sleeper.active!.counter).toBe(50);
    expect(px(rt.screenshot(), 64, 104)).toEqual([10, 20, 30, 255]);

    // Step 4 (wake step): clears RSFLAG_SLEEPING and calls AddSprite (0x401fa7), returning WITHOUT
    // calling updateAnimation. Now drawn at frame 0 (red), counter still 50.
    rt.step([39]);
    expect(sleeper.inactive).toBe(false);
    expect(sleeper.active!.frameIndex).toBe(0);
    expect(sleeper.active!.counter).toBe(50);
    expect(px(rt.screenshot(), 64, 104)).toEqual([255, 40, 40, 255]);

    // Step 5: awake -> counter 50 -> 100 (still frame 0 red).
    rt.step([39]);
    expect(sleeper.active!.frameIndex).toBe(0);
    expect(sleeper.active!.counter).toBe(100);
    expect(px(rt.screenshot(), 64, 104)).toEqual([255, 40, 40, 255]);

    // Step 6: awake -> counter 100 -> 150 -> 50, frame 1 (green).
    rt.step([39]);
    expect(sleeper.active!.frameIndex).toBe(1);
    expect(sleeper.active!.counter).toBe(50);
    expect(px(rt.screenshot(), 64, 104)).toEqual([40, 255, 40, 255]);

    // Step 7 (camera snaps back to x=0 during events): top-of-step was awake and on-screen -> counter 100.
    rt.step([37]);
    expect(rt.scrollX).toBe(0);
    expect(sleeper.inactive).toBe(false);
    expect(sleeper.active!.frameIndex).toBe(1);
    expect(sleeper.active!.counter).toBe(100);

    // Step 8 (off-screen, starts awake): animates FIRST (100 -> 150 -> 50, frame 2), THEN sleeps.
    rt.step([]);
    expect(sleeper.inactive).toBe(true);
    expect(sleeper.active!.frameIndex).toBe(2);
    expect(sleeper.active!.counter).toBe(50);

    // Step 9 (asleep): stays at frame 2, counter 50.
    rt.step([]);
    expect(sleeper.inactive).toBe(true);
    expect(sleeper.active!.frameIndex).toBe(2);
    expect(sleeper.active!.counter).toBe(50);
  });

  describe("R4-B: automatic sleep keep-awake table by numeric condition code (stdrt.exe 0x4300a8..0x430165, 0x430e3e..0x430e85)", () => {
    const mkAnim = () => new Map([[0, { dirs: [{ dir: 0, frames: [0, 1], speed: 50, repeat: 0 }] }]]);

    function policyFor(opts: {
      totalCollisionMask: boolean;
      objects?: MmfObjectDef[];
      qualifiers?: MmfFrameData["qualifiers"];
      conditions: MmfCondition[];
    }) {
      const objects = new Map<number, MmfObjectDef>();
      for (const o of opts.objects ?? [
        makeActiveDef(1, "Subj", mkAnim(), { manualSleep: false, neverSleep: false }),
        makeActiveDef(2, "Other", mkAnim(), { manualSleep: false, neverSleep: false }),
        makeActiveDef(3, "Unrelated", mkAnim(), { manualSleep: false, neverSleep: false }),
      ]) {
        objects.set(o.handle, o);
      }
      const frame: MmfFrameData = {
        index: 0,
        handle: 0,
        name: "F0",
        width: 1600,
        height: 240,
        virtualWidth: 1600,
        virtualHeight: 240,
        backgroundColor: [0, 0, 0],
        timedMovements: false,
        movementTimerBase: 50,
        totalCollisionMask: opts.totalCollisionMask,
        layers: [defaultLayer(0)],
        instances: [],
        qualifiers: opts.qualifiers ?? [],
        eventGroups: [{ identifier: 1, conditions: opts.conditions, actions: [] }],
      };
      return computeSleepPolicy(objects, frame);
    }

    test("row -4 (IsOverlapping, 0xfffc0000): keeps subject, OBJECT param, and qualifier members awake regardless of TotalCollisionMask", () => {
      for (const totalCollisionMask of [true, false]) {
        const { sleepingOis } = policyFor({
          totalCollisionMask,
          qualifiers: [{ objectInfo: 32768, objectType: 2, qualifierId: 0, name: "Group.Q", members: [2] }],
          conditions: [
            makeCond(2, -4, "RenamedOverlap", {
              objectInfo: 1,
              parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 32768, objectType: 2 }],
            }),
          ],
        });
        expect(sleepingOis.has(1)).toBe(false);
        expect(sleepingOis.has(2)).toBe(false);
        expect(sleepingOis.has(3)).toBe(true);
      }
    });

    test("row -14 (OnCollision, 0xfff20000): keeps subject, OBJECT param, and qualifier members awake unconditionally (even when TotalCollisionMask is false)", () => {
      for (const totalCollisionMask of [true, false]) {
        const { sleepingOis } = policyFor({
          totalCollisionMask,
          qualifiers: [{ objectInfo: 32768, objectType: 2, qualifierId: 0, name: "Group.Q", members: [2] }],
          conditions: [
            makeCond(2, -14, "RenamedOnCol", {
              objectInfo: 1,
              parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 32768, objectType: 2 }],
            }),
          ],
        });
        expect(sleepingOis.has(1)).toBe(false);
        expect(sleepingOis.has(2)).toBe(false);
        expect(sleepingOis.has(3)).toBe(true);
      }
    });

    test("row -13 (OnBackgroundCollision, 0xfff30000): keeps awake ONLY when TotalCollisionMask (header flag 0x20) is true", () => {
      const withMask = policyFor({
        totalCollisionMask: true,
        qualifiers: [{ objectInfo: 32768, objectType: 2, qualifierId: 0, name: "Group.Q", members: [1] }],
        conditions: [makeCond(2, -13, "RenamedBgCol", { objectInfo: 32768 })],
      });
      expect(withMask.sleepingOis.has(1)).toBe(false);
      expect(withMask.sleepingOis.has(2)).toBe(true);

      const withoutMask = policyFor({
        totalCollisionMask: false,
        qualifiers: [{ objectInfo: 32768, objectType: 2, qualifierId: 0, name: "Group.Q", members: [1] }],
        conditions: [makeCond(2, -13, "RenamedBgCol", { objectInfo: 32768 })],
      });
      expect(withoutMask.sleepingOis.has(1)).toBe(true);
      expect(withoutMask.sleepingOis.has(2)).toBe(true);
    });

    test("rows -11 (EnteringPlayfield, 0xfff50000) and -12 (LeavingPlayfield, 0xfff40000): match by number unconditionally, not by name", () => {
      for (const num of [-11, -12]) {
        for (const totalCollisionMask of [true, false]) {
          const { sleepingOis } = policyFor({
            totalCollisionMask,
            conditions: [makeCond(2, num, "ArbitraryName", { objectInfo: 1 })],
          });
          expect(sleepingOis.has(1)).toBe(false);
          expect(sleepingOis.has(2)).toBe(true);
        }
      }
      // Name alone with a non-matching condition number must NOT keep awake.
      const byNameOnly = policyFor({
        totalCollisionMask: true,
        conditions: [
          makeCond(2, -23, "LeavingPlayfield", { objectInfo: 1 }),
          makeCond(2, -23, "EnteringPlayfield", { objectInfo: 2 }),
        ],
      });
      expect(byNameOnly.sleepingOis.has(1)).toBe(true);
      expect(byNameOnly.sleepingOis.has(2)).toBe(true);
    });

    test("row -23 (IsOverlappingBackground, 0xffe90000): does NOT keep an automatic-sleep object awake even with TotalCollisionMask=true (policy + runtime)", () => {
      const { sleepingOis } = policyFor({
        totalCollisionMask: true,
        conditions: [makeCond(2, -23, "IsOverlappingBackground", { objectInfo: 1 })],
      });
      expect(sleepingOis.has(1)).toBe(true);

      // End-to-end runtime verification: an off-screen automatic-sleep Active tested by -23 sleeps.
      const game = makeGame({
        width: 320,
        height: 240,
        images: [solidImage(0, 16, 16, [255, 0, 0, 255]), solidImage(1, 16, 16, [0, 255, 0, 255])],
        objects: [makeActiveDef(1, "BgTester", mkAnim(), { manualSleep: false, neverSleep: false, neverKill: true })],
        frames: [
          {
            width: 1600,
            height: 240,
            virtualWidth: 1600,
            virtualHeight: 240,
            totalCollisionMask: true,
            instances: [{ handle: 0, objectInfo: 1, x: 700, y: 100, parentType: 0, layer: 0 }],
            eventGroups: [
              {
                identifier: 1,
                conditions: [makeCond(2, -23, "IsOverlappingBackground", { objectInfo: 1 })],
                actions: [],
              },
            ],
          },
        ],
      });
      const rt = new MmfRuntime(game, { seed: 1 });
      for (let i = 0; i < 6; i++) rt.step([]);
      const inst = rt.getInstances(1)[0]!;
      expect(inst.inactive).toBe(true);
      expect(inst.active!.frameIndex).toBe(0);
      expect(inst.active!.counter).toBe(50);
    });

    test("rows (-6, -4) MouseOnObject & (-6, -7) ObjectClicked (0x43025c, 0x4302ab): keep OBJECT parameter awake", () => {
      const { sleepingOis } = policyFor({
        totalCollisionMask: false,
        conditions: [
          makeCond(-6, -4, "MouseOnObject", {
            parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 1, objectType: 2 }],
          }),
          makeCond(-6, -7, "ObjectClicked", {
            parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 2, objectType: 2 }],
          }),
        ],
      });
      expect(sleepingOis.has(1)).toBe(false);
      expect(sleepingOis.has(2)).toBe(false);
      expect(sleepingOis.has(3)).toBe(true);
    });

    test("ManualSleep (0x8000, 0x430e41..0x430e43): honors authored NeverSleep and ignores automatic keep-awake conditions", () => {
      const { sleepingOis } = policyFor({
        totalCollisionMask: true,
        objects: [
          makeActiveDef(1, "ManualSleepYes", mkAnim(), { manualSleep: true, neverSleep: false }),
          makeActiveDef(2, "ManualSleepNo", mkAnim(), { manualSleep: true, neverSleep: true }),
        ],
        conditions: [
          makeCond(2, -4, "IsOverlapping", {
            objectInfo: 1,
            parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 1, objectType: 2 }],
          }),
          makeCond(2, -14, "OnCollision", {
            objectInfo: 1,
            parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 1, objectType: 2 }],
          }),
          makeCond(2, -13, "OnBackgroundCollision", { objectInfo: 1 }),
          makeCond(2, -11, "EnteringPlayfield", { objectInfo: 1 }),
          makeCond(2, -12, "LeavingPlayfield", { objectInfo: 1 }),
        ],
      });
      expect(sleepingOis.has(1)).toBe(true);
      expect(sleepingOis.has(2)).toBe(false);
    });
  });

  test("R4-D: EndApplication completes the ending step and leaves screenshot() showing that step's picture (stdrt.exe 0x41a93b -> 0x41b800)", () => {
    const audio = new RecordingAudioPort();
    const game = makeGame({
      width: 16,
      height: 16,
      images: [solidImage(0, 4, 4, [240, 220, 20, 255])],
      objects: [
        makeActiveDef(1, "Marker", new Map([[0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }]])),
      ],
      frames: [
        {
          backgroundColor: [10, 20, 30],
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 27 }] })],
              actions: [makeAct(-3, 4, "EndApplication")],
            },
            // Subsequent events in the ending step still run and appear in the departing picture.
            {
              identifier: 2,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 27 }] })],
              actions: [
                makeAct(-3, 23, "SetFrameBackgroundColor", { parameters: [exprParam([intTok(0x664422)])] }),
                makeAct(2, 2, "SetX", { objectInfo: 1, parameters: [exprParam([intTok(8)])] }),
                makeAct(2, 3, "SetY", { objectInfo: 1, parameters: [exprParam([intTok(8)])] }),
              ],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1, audio });
    rt.step([]);
    expect(rt.ended).toBe(false);
    expect(px(rt.screenshot(), 0, 0)).toEqual([240, 220, 20, 255]);
    expect(px(rt.screenshot(), 8, 8)).toEqual([10, 20, 30, 255]);

    // Escape ends the application on this step while leaving screenshot() at the ending step's picture.
    rt.step([27]);
    expect(rt.ended).toBe(true);
    expect(audio.calls.at(-1)?.kind).toBe("stopAll");
    const endShot = rt.screenshot();
    expect(px(endShot, 0, 0)).toEqual([0x22, 0x44, 0x66, 255]);
    expect(px(endShot, 8, 8)).toEqual([240, 220, 20, 255]);

    // Further step() calls are no-ops and preserve the ending picture.
    rt.step([]);
    expect(rt.ended).toBe(true);
    expect(rt.screenshot().data).toEqual(endShot.data);
  });
});
