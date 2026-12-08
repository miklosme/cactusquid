import { describe, expect, test } from "bun:test";
import {
  MmfRuntime,
  NotImplemented,
  RecordingAudioPort,
  absValue,
  ceilValue,
  computeClosestDirections,
  divValues,
  evaluateExpression,
  mmfFloat,
  mmfInt,
  mmfString,
  packColorRef,
  supportsFeature,
  unpackColorRef,
  type ExpressionContext,
  type MmfAction,
  type MmfCondition,
  type MmfEventGroup,
  type MmfExpressionToken,
  type MmfFrameData,
  type MmfFrameInstanceDef,
  type MmfGameData,
  type MmfImage,
  type MmfLayerDef,
  type MmfObjectDef,
  type MmfParameter,
  type MmfQualifierDef,
} from "./index.ts";

// --- Small builders for synthetic MMF2 games ---

function solidImage(
  handle: number,
  width: number,
  height: number,
  rgba: [number, number, number, number],
  hotspot: [number, number] = [0, 0],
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
    xHotspot: hotspot[0],
    yHotspot: hotspot[1],
    actionX: hotspot[0],
    actionY: hotspot[1],
    hasAlpha: rgba[3] < 255,
    transparentColor: [0, 0, 0],
    rgba: data,
  };
}

function makeActiveDef(
  handle: number,
  name: string,
  opts: {
    frames?: number[];
    speed?: number;
    repeat?: number;
    backTo?: number;
    anims?: Map<number, { dirs: { dir: number; frames: number[]; speed?: number; repeat?: number; backTo?: number }[] }>;
    vals?: number[];
    flags?: number;
    visibleAtStart?: boolean;
    collisionBox?: boolean;
    inkEffect?: number;
    qualifiers?: number[];
    directionAtStart?: number;
  } = {},
): MmfObjectDef {
  const animations = new Map();
  if (opts.anims) {
    for (const [animIdx, cfg] of opts.anims) {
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
  } else {
    const dirs = new Map();
    dirs.set(0, {
      direction: 0,
      minSpeed: opts.speed ?? 50,
      maxSpeed: opts.speed ?? 50,
      repeat: opts.repeat ?? 1,
      backTo: opts.backTo ?? 0,
      frames: opts.frames ?? [0],
    });
    animations.set(0, {
      index: 0,
      name: "Stopped",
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
    inkEffect: opts.inkEffect ?? 0,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: opts.visibleAtStart ?? true,
    scrollingIndependent: false,
    collisionBox: opts.collisionBox ?? false,
    qualifiers: opts.qualifiers ?? [],
    movements: [
      {
        type: 0,
        typeName: "Static",
        movingAtStart: true,
        directionAtStart: opts.directionAtStart ?? 0,
      },
    ],
    alterableValues: opts.vals ?? [],
    alterableFlags: opts.flags ?? 0,
    animations,
  };
}

function makeBackdropDef(
  handle: number,
  image: number,
  width: number,
  height: number,
  obstacleType: number,
  collisionMode: number,
  inkEffect = 0,
): MmfObjectDef {
  return {
    handle,
    name: `Backdrop${handle}`,
    objectType: 1,
    objectTypeName: "Backdrop",
    isExtension: false,
    extensionName: null,
    inkEffect,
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
    backdrop: { obstacleType, collisionMode, width, height, image },
  };
}

function tok(objectType: number, num: number, name: string, extra: Partial<MmfExpressionToken> = {}): MmfExpressionToken {
  return { objectType, num, name, ...extra };
}

function exprParam(tokens: MmfExpressionToken[], comparison = 0): MmfParameter {
  return { code: 22, codeName: "EXPRESSION", comparison, tokens: [...tokens, tok(0, 0, "End")] };
}

function cmpParam(tokens: MmfExpressionToken[], comparison: number): MmfParameter {
  return { code: 23, codeName: "COMPARISON", comparison, tokens: [...tokens, tok(0, 0, "End")] };
}

function strParam(value: string): MmfParameter {
  return {
    code: 45,
    codeName: "EXPSTRING",
    comparison: 0,
    tokens: [tok(-1, 3, "String", { value }), tok(0, 0, "End")],
  };
}

function intTok(value: number): MmfExpressionToken {
  return tok(-1, 0, "Long", { value });
}

function makeCond(
  objectType: number,
  num: number,
  name: string,
  opts: { objectInfo?: number; negated?: boolean; always?: boolean; isQualifier?: boolean; parameters?: MmfParameter[] } = {},
): MmfCondition {
  return {
    objectType,
    objectTypeName: objectType === -1 ? "System" : objectType === -3 ? "Game" : objectType === -6 ? "Keyboard" : "Active",
    num,
    name,
    objectInfo: opts.objectInfo ?? 0,
    isQualifier: opts.isQualifier ?? false,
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
    objectTypeName: objectType === -1 ? "System" : objectType === -2 ? "Speaker" : objectType === -3 ? "Game" : "Active",
    num,
    name,
    objectInfo: opts.objectInfo ?? 0,
    isQualifier: false,
    parameters: opts.parameters ?? [],
  };
}

function makeGame(opts: {
  width?: number;
  height?: number;
  frameRate?: number;
  samplesOverFrames?: boolean;
  objects?: MmfObjectDef[];
  images?: MmfImage[];
  frames?: Partial<MmfFrameData>[];
}): MmfGameData {
  const w = opts.width ?? 64;
  const h = opts.height ?? 64;
  const objMap = new Map<number, MmfObjectDef>();
  for (const o of opts.objects ?? []) objMap.set(o.handle, o);
  const imgMap = new Map<number, MmfImage>();
  for (const im of opts.images ?? []) imgMap.set(im.handle, im);

  const defaultLayer: MmfLayerDef = {
    index: 0,
    name: "Layer 1",
    visible: true,
    toHide: false,
    xCoefficient: 1,
    yCoefficient: 1,
    wrapHorizontally: false,
    wrapVertically: false,
  };

  const frames: MmfFrameData[] = (opts.frames ?? [{}]).map((f, idx) => ({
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
    layers: f.layers ?? [defaultLayer],
    instances: f.instances ?? [],
    qualifiers: f.qualifiers ?? [],
    eventGroups: f.eventGroups ?? [],
  }));

  return {
    name: "Test",
    windowWidth: w,
    windowHeight: h,
    frameRate: opts.frameRate ?? 60,
    samplesOverFrames: opts.samplesOverFrames ?? true,
    extensions: new Map([
      [35, { handle: 0, objectType: 35, name: "Layer", filename: "Layer.mfx" }],
      [36, { handle: 1, objectType: 36, name: "txtblt", filename: "txtblt.mfx" }],
      [37, { handle: 2, objectType: 37, name: "kclist", filename: "kclist.mfx" }],
      [38, { handle: 3, objectType: 38, name: "parser", filename: "parser.mfx" }],
      [39, { handle: 4, objectType: 39, name: "kcwctrl", filename: "kcwctrl.mfx" }],
    ]),
    objects: objMap,
    images: imgMap,
    sounds: new Map(),
    frames,
  };
}

function getPx(buf: { width: number; data: Uint8Array }, x: number, y: number): [number, number, number, number] {
  const o = (y * buf.width + x) * 4;
  return [buf.data[o]!, buf.data[o + 1]!, buf.data[o + 2]!, buf.data[o + 3]!];
}

// --- Tests ---

describe("MMF2 expressions and value semantics", () => {
  const dummyCtx: ExpressionContext = {
    getInstance: () => null,
    getAllInstances: () => [],
    getLoopIndex: () => 0,
    getXLeftFrame: () => 320,
    getWindowWidth: () => 640,
    getWindowHeight: () => 480,
    getClientWidth: () => 320,
    getClientHeight: () => 240,
    randomInt: (max: number) => (max > 0 ? max - 1 : 0),
    getExtensionName: () => undefined,
  };

  test("operator precedence: *, /, mod bind tighter than +, -; unary minus and parens", () => {
    // 2 + 3 * 4 = 14
    const r1 = evaluateExpression(
      [intTok(2), tok(0, 2, "Plus"), intTok(3), tok(0, 6, "Multiply"), intTok(4), tok(0, 0, "End")],
      dummyCtx,
    );
    expect(r1).toEqual(mmfInt(14));

    // (2 + 3) * 4 = 20
    const r2 = evaluateExpression(
      [
        tok(-1, -1, "Parenthesis"),
        intTok(2),
        tok(0, 2, "Plus"),
        intTok(3),
        tok(-1, -2, "EndParenthesis"),
        tok(0, 6, "Multiply"),
        intTok(4),
        tok(0, 0, "End"),
      ],
      dummyCtx,
    );
    expect(r2).toEqual(mmfInt(20));

    // XLeftFrame - 35 mod 32 = 320 - (35 mod 32) = 317 (Dungeon Event #45 lava scroll!)
    const r3 = evaluateExpression(
      [
        tok(-3, 2, "XLeftFrame"),
        tok(0, 4, "Minus"),
        intTok(35),
        tok(0, 10, "Modulus"),
        intTok(32),
        tok(0, 0, "End"),
      ],
      dummyCtx,
    );
    expect(r3).toEqual(mmfInt(317));

    // Unary minus: -5 + 3 = -2
    const r4 = evaluateExpression(
      [tok(0, 4, "Minus"), intTok(5), tok(0, 2, "Plus"), intTok(3), tok(0, 0, "End")],
      dummyCtx,
    );
    expect(r4).toEqual(mmfInt(-2));
  });

  test("integer vs float division, div-by-zero, mod, Abs preserving int, Ceil, StringLength", () => {
    // 7 / 2 = 3 (int), -7 / 2 = -3 (trunc toward zero)
    expect(
      evaluateExpression([intTok(7), tok(0, 8, "Divide"), intTok(2), tok(0, 0, "End")], dummyCtx),
    ).toEqual(mmfInt(3));
    expect(
      evaluateExpression([intTok(-7), tok(0, 8, "Divide"), intTok(2), tok(0, 0, "End")], dummyCtx),
    ).toEqual(mmfInt(-3));
    // 7 / 2.0 = 3.5 (float)
    expect(divValues(mmfInt(7), mmfFloat(2.0))).toEqual(mmfFloat(3.5));
    // div by zero -> 0
    expect(
      evaluateExpression([intTok(7), tok(0, 8, "Divide"), intTok(0), tok(0, 0, "End")], dummyCtx),
    ).toEqual(mmfInt(0));
    expect(
      evaluateExpression([intTok(7), tok(0, 10, "Modulus"), intTok(0), tok(0, 0, "End")], dummyCtx),
    ).toEqual(mmfInt(0));
    // Abs(-5) preserves int so Abs(-5) / 2 = 2 (int)
    expect(
      evaluateExpression(
        [
          tok(-1, 29, "Abs"),
          intTok(-5),
          tok(-1, -2, "EndParenthesis"),
          tok(0, 8, "Divide"),
          intTok(2),
          tok(0, 0, "End"),
        ],
        dummyCtx,
      ),
    ).toEqual(mmfInt(2));
    // Abs(-5.5) preserves float; Ceil(2.1) = 3, Ceil(-2.1) = -2
    expect(absValue(mmfFloat(-5.5))).toEqual(mmfFloat(5.5));
    expect(ceilValue(mmfFloat(2.1))).toEqual(mmfInt(3));
    expect(ceilValue(mmfFloat(-2.1))).toEqual(mmfInt(-2));
    expect(
      evaluateExpression([tok(-1, 30, "Ceil"), intTok(4), tok(-1, -2, "EndParenthesis"), tok(0, 0, "End")], dummyCtx),
    ).toEqual(mmfInt(4));
    // StringLength("hello") = 5
    expect(
      evaluateExpression(
        [tok(-1, 22, "StringLength"), tok(-1, 3, "String", { value: "hello" }), tok(-1, -2, "EndParenthesis"), tok(0, 0, "End")],
        dummyCtx,
      ),
    ).toEqual(mmfInt(5));
  });

  test("COLORREF pack/unpack round-trips RGB in Win32 BGR byte order", () => {
    const packed = packColorRef(0x12, 0x34, 0x56);
    expect(packed).toBe(0x563412);
    expect(unpackColorRef(packed)).toEqual([0x12, 0x34, 0x56]);
  });
});

describe("MMF2 events, scoping, loops, groups, and NotAlways", () => {
  test("StartOfFrame runs once; SpreadValue assigns in reverse creation order; per-instance self-expressions scope cleanly", () => {
    const game = makeGame({
      images: [solidImage(0, 8, 8, [255, 255, 255, 255])],
      objects: [makeActiveDef(1, "Ball", { vals: [0, 0] })],
      frames: [
        {
          instances: [
            { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }, // oldest
            { handle: 1, objectInfo: 1, x: 20, y: 20, parentType: 0, layer: 0 }, // middle
            { handle: 2, objectInfo: 1, x: 30, y: 30, parentType: 0, layer: 0 }, // newest
          ],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [
                makeAct(2, 34, "SpreadValue", {
                  objectInfo: 1,
                  parameters: [{ code: 50, codeName: "ALTERABLEVALUE", value: 0 }, exprParam([intTok(1)])],
                }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-1, -1, "Always")],
              actions: [
                // Each Ball moves down by its own Alterable Value A (newest +1, middle +2, oldest +3)
                makeAct(2, 3, "SetY", {
                  objectInfo: 1,
                  parameters: [
                    exprParam([
                      tok(2, 1, "YPosition", { objectInfo: 1 }),
                      tok(0, 2, "Plus"),
                      tok(2, 16, "AlterableValue", { objectInfo: 1, index: 0 }),
                    ]),
                  ],
                }),
              ],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    // objects(1) returns in recorded creation order: oldest (0), middle (1), newest (2)
    // SpreadValue gave newest=1, middle=2, oldest=3 -> Y becomes [13, 22, 31]
    expect(rt.objects(1).map((o) => o.y)).toEqual([13, 22, 31]);
    // Step 2: StartOfFrame does NOT re-run; Always adds [3, 2, 1] again -> [16, 24, 32]
    rt.step([]);
    expect(rt.objects(1).map((o) => o.y)).toEqual([16, 24, 32]);
  });

  test("Fast loops run synchronously, are case-insensitive, honor StopLoop, and preserve outer selection", () => {
    const game = makeGame({
      images: [solidImage(0, 8, 8, [255, 255, 255, 255])],
      objects: [makeActiveDef(1, "Box", { vals: [0] })],
      frames: [
        {
          instances: [
            { handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 1, x: 50, y: 0, parentType: 0, layer: 0 },
          ],
          eventGroups: [
            {
              identifier: 1,
              // Scope only the Box with X = 0
              conditions: [makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(0)], 0)] })],
              actions: [
                makeAct(-1, 14, "StartLoop", { parameters: [strParam("CountUp"), exprParam([intTok(10)])] }),
                // After StartLoop returns, only the Box with X=0 should still be selected -> set its Y to 99!
                makeAct(2, 3, "SetY", { objectInfo: 1, parameters: [exprParam([intTok(99)])] }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-1, -16, "OnLoop", { always: false, parameters: [strParam("countup")] })],
              actions: [
                makeAct(2, 32, "AddToAlterable", {
                  objectInfo: 1,
                  parameters: [{ code: 50, codeName: "ALTERABLEVALUE", value: 0 }, exprParam([intTok(1)])],
                }),
              ],
            },
            {
              identifier: 3,
              conditions: [
                makeCond(-1, -16, "OnLoop", { always: false, parameters: [strParam("COUNTUP")] }),
                makeCond(-1, -3, "Compare", {
                  parameters: [
                    exprParam([tok(-1, 46, "LoopIndex"), tok(-1, 3, "String", { value: "countup" }), tok(-1, -2, "EndParenthesis")]),
                    cmpParam([intTok(2)], 0), // stop on iteration index 2 -> total 3 iterations (0,1,2)
                  ],
                }),
              ],
              actions: [makeAct(-1, 15, "StopLoop", { parameters: [strParam("CountUp")] })],
            },
            {
              identifier: 4,
              conditions: [makeCond(-1, -1, "Always")],
              actions: [
                // Copy Alterable Value A into X so we can observe loop count cleanly
                makeAct(2, 2, "SetX", {
                  objectInfo: 1,
                  parameters: [exprParam([tok(2, 16, "AlterableValue", { objectInfo: 1, index: 0 })])],
                }),
              ],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    // Both Boxes got 3 iterations (0,1,2) of AddToAlterable(+1) => X=3; ONLY Box #0 got Y=99!
    expect(rt.objects(1)).toEqual([
      { x: 3, y: 99 },
      { x: 3, y: 0 },
    ]);
  });

  test("NotAlways fires once while true and re-arms both on false condition and on group deactivation gap", () => {
    const audio = new RecordingAudioPort();
    const game = makeGame({
      images: [solidImage(0, 8, 8, [255, 255, 255, 255])],
      objects: [makeActiveDef(1, "Hero")],
      frames: [
        {
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            // Deactivate group 0 while key 65 ('A') is held
            {
              identifier: 1,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 65 }] })],
              actions: [makeAct(-1, 7, "DeactivateGroup", { parameters: [{ code: 39, codeName: "GROUPPOINTER", pointer: 0, id: 0 }] })],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -2, "KeyDown", { negated: true, parameters: [{ code: 14, codeName: "KEY", key: 65 }] })],
              actions: [makeAct(-1, 6, "ActivateGroup", { parameters: [{ code: 39, codeName: "GROUPPOINTER", pointer: 0, id: 0 }] })],
            },
            {
              identifier: 3,
              conditions: [
                makeCond(-1, -10, "NewGroup", {
                  always: false,
                  parameters: [{ code: 38, codeName: "GROUP", id: 0, name: "G", inactive: false }],
                }),
              ],
              actions: [],
            },
            {
              identifier: 4,
              conditions: [
                makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 90 }] }),
                makeCond(-1, -7, "NotAlways"),
              ],
              actions: [
                makeAct(-2, 11, "PlayChannelSample", {
                  parameters: [{ code: 6, codeName: "SAMPLE", handle: 1, name: "ding" }, exprParam([intTok(1)])],
                }),
              ],
            },
            {
              identifier: 5,
              conditions: [makeCond(-1, -11, "GroupEnd", { always: false })],
              actions: [],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1, audio });
    rt.step([90]); // fires (count=1)
    rt.step([90]); // suppressed
    rt.step([90]); // suppressed
    expect(audio.calls.length).toBe(1);

    rt.step([]); // false -> re-arms
    rt.step([90]); // fires (count=2)
    rt.step([90]); // suppressed
    expect(audio.calls.length).toBe(2);

    rt.step([65, 90]); // group deactivated -> loopCount gap -> re-arms even though key 90 never released!
    rt.step([90]); // group reactivated -> fires (count=3)
    expect(audio.calls.length).toBe(3);
  });

  test("OrFiltered unions true branches and zeroes false-branch objects; qualifiers match members", () => {
    const game = makeGame({
      images: [solidImage(0, 10, 10, [255, 255, 255, 255])],
      objects: [
        makeActiveDef(1, "Player"),
        makeActiveDef(2, "Spike", { qualifiers: [3] }),
      ],
      frames: [
        {
          qualifiers: [{ objectInfo: 0x8003, objectType: 2, qualifierId: 3, name: "Group.Bad", members: [2] }],
          instances: [
            { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 15, y: 15, parentType: 0, layer: 0 }, // overlaps Player!
          ],
          eventGroups: [
            {
              identifier: 1,
              conditions: [
                makeCond(2, -16, "CompareY", { objectInfo: 1, parameters: [cmpParam([intTok(500)], 5)] }), // false
                makeCond(-1, -24, "OrFiltered"),
                makeCond(2, -4, "IsOverlapping", {
                  objectInfo: 1,
                  parameters: [{ code: 1, codeName: "OBJECT", objectInfo: 0x8003, objectType: 2 }],
                }), // true via Group.Bad!
              ],
              actions: [makeAct(2, 2, "SetX", { objectInfo: 1, parameters: [exprParam([intTok(99)])] })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    expect(rt.objects(1)[0]!.x).toBe(99);
  });

  test("KeyPressed fires only on rising edge; frame transitions defer to end of step", () => {
    const game = makeGame({
      frames: [
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
          ],
        },
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-6, -1, "KeyPressed", { parameters: [{ code: 14, codeName: "KEY", key: 13 }] })],
              actions: [makeAct(-3, 0, "NextFrame")],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    expect(rt.frame).toBe(0);
    rt.step([13]); // rising edge -> queues NextFrame, presents departing Frame 0
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);
    rt.step([13]); // transitions to Frame 1 while 13 is still held (NOT a rising edge -> stays in Frame 1!)
    expect(rt.frame).toBe(1);
    expect(rt.ended).toBe(false);
    rt.step([13]); // still held -> stays in Frame 1
    expect(rt.frame).toBe(1);
    rt.step([]); // release
    rt.step([13]); // rising edge -> queues NextFrame past last frame, presents Frame 1's final step
    expect(rt.ended).toBe(false);
    rt.step([]); // applies NextFrame past last frame -> ended!
    expect(rt.ended).toBe(true);
  });
});

describe("MMF2 collisions, animations, rendering, and audio", () => {
  test("Fine vs Box backdrop collision modes and non-obstacle exclusion", () => {
    // Image 0: 10x10 completely transparent EXCEPT pixel (9,9) opaque
    const sparse = solidImage(0, 10, 10, [0, 0, 0, 0]);
    sparse.rgba[(9 * 10 + 9) * 4 + 3] = 255;
    // Image 1: 4x4 opaque player
    const playerImg = solidImage(1, 4, 4, [255, 255, 255, 255]);

    const game = makeGame({
      images: [sparse, playerImg],
      objects: [
        makeActiveDef(1, "Player", { frames: [1], visibleAtStart: false }), // invisible still collides!
        makeBackdropDef(2, 0, 10, 10, 1, 0), // Fine obstacle at (0, 0)
        makeBackdropDef(3, 0, 10, 10, 1, 1), // Box obstacle at (20, 0)
        makeBackdropDef(4, 0, 10, 10, 0, 1), // Non-obstacle at (40, 0)
      ],
      frames: [
        {
          instances: [
            { handle: 0, objectInfo: 2, x: 0, y: 0, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 3, x: 20, y: 0, parentType: 0, layer: 0 },
            { handle: 2, objectInfo: 4, x: 40, y: 0, parentType: 0, layer: 0 },
            { handle: 3, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }, // inside Fine's transparent area -> NO hit
            { handle: 4, objectInfo: 1, x: 7, y: 7, parentType: 0, layer: 0 }, // touches (9,9) of Fine -> HIT
            { handle: 5, objectInfo: 1, x: 20, y: 0, parentType: 0, layer: 0 }, // inside Box's transparent area -> HIT
            { handle: 6, objectInfo: 1, x: 40, y: 0, parentType: 0, layer: 0 }, // inside Non-obstacle -> NO hit
          ],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(2, -23, "IsOverlappingBackground", { objectInfo: 1 })],
              actions: [makeAct(2, 3, "SetY", { objectInfo: 1, parameters: [exprParam([intTok(50)])] })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    expect(rt.objects(1).map((o) => o.y)).toEqual([0, 50, 50, 0]);
  });

  test("Active animations: speed, StopAnimation/StartAnimation, ForceAnimation, and nearest-direction fallback", () => {
    const game = makeGame({
      images: [
        solidImage(0, 4, 4, [255, 0, 0, 255]),
        solidImage(1, 4, 4, [0, 255, 0, 255]),
        solidImage(2, 4, 4, [0, 0, 255, 255]),
      ],
      objects: [
        makeActiveDef(1, "Walker", {
          anims: new Map([
            [0, { dirs: [{ dir: 0, frames: [0], speed: 50, repeat: 1 }] }],
            [
              1,
              {
                dirs: [
                  { dir: 0, frames: [0, 1, 2], speed: 50, repeat: 0 },
                  { dir: 16, frames: [2, 1, 0], speed: 50, repeat: 0 },
                ],
              },
            ],
          ]),
        }),
      ],
      frames: [
        {
          timedMovements: false,
          instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [
                makeAct(2, 17, "ForceAnimation", { objectInfo: 1, parameters: [{ code: 10, codeName: "SHORT", value: 1 }] }),
                // SetDirection to Dir 14 (closest to 16!)
                makeAct(2, 23, "SetDirection", { objectInfo: 1, parameters: [{ code: 29, codeName: "NEWDIRECTION", value: 1 << 14 }] }),
              ],
            },
            {
              identifier: 2,
              conditions: [makeCond(-6, -2, "KeyDown", { parameters: [{ code: 14, codeName: "KEY", key: 83 }] })],
              actions: [makeAct(2, 15, "StopAnimation", { objectInfo: 1 })],
            },
            {
              identifier: 3,
              conditions: [makeCond(-6, -2, "KeyDown", { negated: true, parameters: [{ code: 14, codeName: "KEY", key: 83 }] })],
              actions: [makeAct(2, 16, "StartAnimation", { objectInfo: 1 })],
            },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    // Step 1: animation updates before events (Stopped counter 0->50), then StartOfFrame forces
    // anim 1, dir 14 -> closest dir 16 -> frame 0 = img 2 (blue), preserving counter=50.
    rt.step([]);
    expect(getPx(rt.screenshot(), 0, 0)).toEqual([0, 0, 255, 255]);
    // Speed 50 with timedMovements=false -> MMF2 strict `counter > 100`:
    // step 2: counter=100 (still blue), step 3: counter=150->50 (frame 1 = green)
    rt.step([]);
    expect(getPx(rt.screenshot(), 0, 0)).toEqual([0, 0, 255, 255]);
    rt.step([]);
    expect(getPx(rt.screenshot(), 0, 0)).toEqual([0, 255, 0, 255]);
    // Hold 'S' (83) to StopAnimation -> stays green for 5 steps!
    for (let i = 0; i < 5; i++) rt.step([83]);
    expect(getPx(rt.screenshot(), 0, 0)).toEqual([0, 255, 0, 255]);
    // Release 'S' -> StartAnimation -> counter 50 -> 100 -> 150 -> advances to frame 2 (red) in 2 steps
    rt.step([]);
    rt.step([]);
    expect(getPx(rt.screenshot(), 0, 0)).toEqual([255, 0, 0, 255]);
  });

  test("Renderer ink effects: alpha None, XOR, and MMF2 software Subtract (max(0, dst - src))", () => {
    const game = makeGame({
      width: 16,
      height: 16,
      images: [
        solidImage(0, 4, 4, [255, 255, 255, 255]), // white for XOR
        solidImage(1, 4, 4, [30, 30, 30, 255]), // scanline grey for Subtract
        solidImage(2, 4, 4, [255, 0, 0, 128]), // ~50% alpha red for None
      ],
      objects: [
        makeBackdropDef(1, 0, 4, 4, 0, 0, 3), // XOR at (0, 0)
        makeBackdropDef(2, 1, 4, 4, 0, 0, 11), // Subtract at (4, 0)
        makeBackdropDef(3, 2, 4, 4, 0, 0, 0), // Semi-transparent None at (8, 0)
      ],
      frames: [
        {
          backgroundColor: [0, 147, 0],
          instances: [
            { handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 4, y: 0, parentType: 0, layer: 0 },
            { handle: 2, objectInfo: 3, x: 8, y: 0, parentType: 0, layer: 0 },
          ],
        },
      ],
    });

    const rt = new MmfRuntime(game, { seed: 1 });
    rt.step([]);
    const shot = rt.screenshot();
    // Background untouched at (12, 0)
    expect(getPx(shot, 12, 0)).toEqual([0, 147, 0, 255]);
    // XOR: (0,147,0) ^ (255,255,255) = (255, 108, 255)
    expect(getPx(shot, 0, 0)).toEqual([255, 108, 255, 255]);
    // Subtract: max(0, (0,147,0) - (30,30,30)) = (0, 117, 0)
    expect(getPx(shot, 4, 0)).toEqual([0, 117, 0, 255]);
    // Alpha blend (~50% red over (0,147,0)) -> R ~ 128, G ~ 73, B = 0
    const [r, g, b, a] = getPx(shot, 8, 0);
    expect(r).toBeGreaterThan(120);
    expect(r).toBeLessThan(135);
    expect(g).toBeGreaterThan(68);
    expect(g).toBeLessThan(80);
    expect(b).toBe(0);
    expect(a).toBe(255);
  });

  test("Audio respects SamplesOverFrames across frame transitions and throws NotImplemented on unknown features", () => {
    const audioPersist = new RecordingAudioPort();
    const mkAudioGame = (samplesOverFrames: boolean) =>
      makeGame({
        samplesOverFrames,
        frames: [
          {
            eventGroups: [
              {
                identifier: 1,
                conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
                actions: [
                  makeAct(-2, 12, "PlayLoopingChannelSample", {
                    parameters: [{ code: 6, codeName: "SAMPLE", handle: 7, name: "bgm" }, exprParam([intTok(32)]), exprParam([intTok(0)])],
                  }),
                  makeAct(-3, 0, "NextFrame"),
                ],
              },
            ],
          },
          { eventGroups: [] },
        ],
      });

    const rtPersist = new MmfRuntime(mkAudioGame(true), { seed: 1, audio: audioPersist });
    rtPersist.step([]); // Frame 0 StartOfFrame plays bgm and queues NextFrame
    expect(rtPersist.frame).toBe(0);
    rtPersist.step([]); // Transitions to Frame 1
    expect(rtPersist.frame).toBe(1);
    expect(audioPersist.calls.some((c) => c.kind === "stopAll")).toBe(false);

    const audioStop = new RecordingAudioPort();
    const rtStop = new MmfRuntime(mkAudioGame(false), { seed: 1, audio: audioStop });
    rtStop.step([]);
    expect(rtStop.frame).toBe(0);
    rtStop.step([]);
    expect(rtStop.frame).toBe(1);
    expect(audioStop.calls.some((c) => c.kind === "stopAll")).toBe(true);

    // Unimplemented action throws NotImplemented, and supportsFeature reports false
    expect(
      supportsFeature({ kind: "action", objectType: 2, objectTypeName: "Active", num: 999, name: "FakeAction" }),
    ).toBe(false);
    expect(
      supportsFeature({ kind: "action", objectType: 2, objectTypeName: "Active", num: 2, name: "SetX" }),
    ).toBe(true);

    const badGame = makeGame({
      frames: [
        {
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-1, -1, "Always")],
              actions: [makeAct(2, 999, "FakeAction")],
            },
          ],
        },
      ],
    });
    expect(() => new MmfRuntime(badGame, { seed: 1 })).toThrow(NotImplemented);
  });
});
