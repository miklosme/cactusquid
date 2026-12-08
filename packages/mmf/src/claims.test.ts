import { describe, expect, test } from "bun:test";
import {
  COLLISION_MODE,
  COUNTER_DISPLAY,
  INK_EFFECT,
  MmfRuntime,
  NotImplemented,
  OBJ_TYPE,
  OBSTACLE,
  compareValues,
  computeClosestDirections,
  evaluateExpression,
  mmfInt,
  parseMmfDump,
  supportsFeature,
  type ExpressionContext,
  type MmfAction,
  type MmfCondition,
  type MmfEventGroup,
  type MmfExpressionToken,
  type MmfFrameData,
  type MmfGameData,
  type MmfImage,
  type MmfLayerDef,
  type MmfObjectDef,
  type MmfParameter,
  type MmfPositionParam,
} from "./index.ts";

function solidImage(
  handle: number,
  width: number,
  height: number,
  rgba: [number, number, number, number],
  hotspot: [number, number] = [0, 0],
  actionPoint: [number, number] = hotspot,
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
    actionX: actionPoint[0],
    actionY: actionPoint[1],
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
    visibleAtStart?: boolean;
    inkEffect?: number;
    inkEffectParam?: number;
    directionAtStart?: number;
    flags?: number;
  } = {},
): MmfObjectDef {
  const dirs = new Map();
  dirs.set(0, {
    direction: 0,
    minSpeed: 50,
    maxSpeed: 50,
    repeat: 1,
    backTo: 0,
    frames: opts.frames ?? [0],
  });
  const animations = new Map([
    [
      0,
      {
        index: 0,
        name: "Stopped",
        directions: dirs,
        closestDirections: computeClosestDirections(dirs),
      },
    ],
  ]);
  return {
    handle,
    name,
    objectType: OBJ_TYPE.ACTIVE,
    objectTypeName: "Active",
    isExtension: false,
    extensionName: null,
    inkEffect: opts.inkEffect ?? INK_EFFECT.NONE,
    inkEffectParam: opts.inkEffectParam ?? 0,
    transparent: true,
    visibleAtStart: opts.visibleAtStart ?? true,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [
      {
        type: 0,
        typeName: "Static",
        movingAtStart: true,
        directionAtStart: opts.directionAtStart ?? 0,
      },
    ],
    alterableValues: [],
    alterableFlags: opts.flags ?? 0,
    animations,
  };
}

function makeTextDef(handle: number, width: number, height: number, visibleAtStart = true): MmfObjectDef {
  return {
    handle,
    name: "String",
    objectType: OBJ_TYPE.TEXT,
    objectTypeName: "Text",
    isExtension: false,
    extensionName: null,
    inkEffect: INK_EFFECT.NONE,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart,
    scrollingIndependent: true,
    collisionBox: false,
    qualifiers: [],
    movements: [],
    alterableValues: [],
    alterableFlags: 0,
    animations: new Map(),
    text: {
      width,
      height,
      paragraphs: [{ value: "Hello", color: [255, 255, 255] }],
    },
  };
}

function makeListDef(
  handle: number,
  width: number,
  height: number,
  opts: { visibleAtStart?: boolean; hideOnStart?: boolean; lines?: string[] } = {},
): MmfObjectDef {
  return {
    handle,
    name: "List",
    objectType: 37,
    objectTypeName: "kclist",
    isExtension: true,
    extensionName: "kclist",
    inkEffect: INK_EFFECT.NONE,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: opts.visibleAtStart ?? true,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [],
    alterableValues: [],
    alterableFlags: 0,
    animations: new Map(),
    kclist: {
      width,
      height,
      hideOnStart: opts.hideOnStart ?? false,
      oneBasedIndex: true,
      lines: opts.lines ?? ["One", "Two"],
    },
  };
}

function makeCounterDef(
  handle: number,
  displayType: number,
  opts: { visibleAtStart?: boolean; width?: number; height?: number; initial?: number; frames?: number[] } = {},
): MmfObjectDef {
  return {
    handle,
    name: "Counter",
    objectType: OBJ_TYPE.COUNTER,
    objectTypeName: "Counter",
    isExtension: false,
    extensionName: null,
    inkEffect: INK_EFFECT.NONE,
    inkEffectParam: 0,
    transparent: true,
    visibleAtStart: opts.visibleAtStart ?? true,
    scrollingIndependent: false,
    collisionBox: false,
    qualifiers: [],
    movements: [],
    alterableValues: [],
    alterableFlags: 0,
    animations: new Map(),
    counter: {
      initial: opts.initial ?? 5,
      minimum: 0,
      maximum: 10,
      width: opts.width ?? 32,
      height: opts.height ?? 16,
      displayType,
      integerDigits: 0,
      formatFloat: false,
      floatDigits: 1,
      useDecimals: false,
      decimals: 0,
      addNulls: false,
      inverse: false,
      frames: opts.frames ?? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  };
}

function makeQuickBackdropDef(
  handle: number,
  opts: {
    width?: number;
    height?: number;
    shape?: number;
    fillType?: number;
    borderSize?: number;
    obstacleType?: number;
    collisionMode?: number;
    color1?: [number, number, number];
    image?: number;
  } = {},
): MmfObjectDef {
  return {
    handle,
    name: "QB",
    objectType: OBJ_TYPE.QUICK_BACKDROP,
    objectTypeName: "QuickBackdrop",
    isExtension: false,
    extensionName: null,
    inkEffect: INK_EFFECT.NONE,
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
    quickBackdrop: {
      obstacleType: opts.obstacleType ?? OBSTACLE.NONE,
      collisionMode: opts.collisionMode ?? COLLISION_MODE.BOX,
      width: opts.width ?? 32,
      height: opts.height ?? 16,
      shape: {
        borderSize: opts.borderSize ?? 0,
        borderColor: [0, 0, 0],
        shape: opts.shape ?? 2,
        fillType: opts.fillType ?? 1,
        color1: opts.color1 ?? [255, 0, 0],
        image: opts.image,
      },
    },
  };
}

function makeBackdropDef(
  handle: number,
  image: number,
  obstacleType: number,
  collisionMode = COLLISION_MODE.BOX,
): MmfObjectDef {
  return {
    handle,
    name: "Backdrop",
    objectType: OBJ_TYPE.BACKDROP,
    objectTypeName: "Backdrop",
    isExtension: false,
    extensionName: null,
    inkEffect: INK_EFFECT.NONE,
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
    backdrop: { obstacleType, collisionMode, width: 16, height: 16, image },
  };
}

function tok(objectType: number, num: number, name: string, extra: Partial<MmfExpressionToken> = {}): MmfExpressionToken {
  return { objectType, num, name, ...extra };
}

function intTok(value: number): MmfExpressionToken {
  return tok(-1, 0, "Long", { value });
}

function exprParam(tokens: MmfExpressionToken[]): MmfParameter {
  return { code: 22, codeName: "EXPRESSION", comparison: 0, tokens: [...tokens, tok(0, 0, "End")] };
}

function cmpParam(tokens: MmfExpressionToken[], comparison: number): MmfParameter {
  return { code: 23, codeName: "COMPARISON", comparison, tokens: [...tokens, tok(0, 0, "End")] };
}

function makeCond(
  objectType: number,
  num: number,
  name: string,
  opts: {
    objectTypeName?: string;
    objectInfo?: number;
    negated?: boolean;
    always?: boolean;
    parameters?: MmfParameter[];
  } = {},
): MmfCondition {
  return {
    objectType,
    objectTypeName:
      opts.objectTypeName ??
      (objectType === -1
        ? "System"
        : objectType === -3
          ? "Game"
          : objectType === -6
            ? "Keyboard"
            : objectType === 37
              ? "kclist"
              : "Active"),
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
  opts: { objectTypeName?: string; objectInfo?: number; parameters?: MmfParameter[] } = {},
): MmfAction {
  return {
    objectType,
    objectTypeName:
      opts.objectTypeName ??
      (objectType === -1
        ? "System"
        : objectType === -2
          ? "Speaker"
          : objectType === -3
            ? "Game"
            : objectType === 37
              ? "kclist"
              : "Active"),
    num,
    name,
    objectInfo: opts.objectInfo ?? 0,
    isQualifier: false,
    parameters: opts.parameters ?? [],
  };
}

function makePosition(overrides: Partial<MmfPositionParam> = {}): MmfParameter {
  const directionFlag = overrides.directionFlag ?? false;
  const actionPoint = overrides.actionPoint ?? false;
  const initialDirection = overrides.initialDirection ?? false;
  const defaultDirection = overrides.defaultDirection ?? false;
  const computedRaw =
    (directionFlag ? 1 : 0) |
    (actionPoint ? 2 : 0) |
    (initialDirection ? 4 : 0) |
    (defaultDirection ? 8 : 0);
  return {
    code: 16,
    codeName: "POSITION",
    position: {
      objectInfoParent: overrides.objectInfoParent ?? 0xffff,
      typeParent: overrides.typeParent ?? 2,
      flagsRaw: overrides.flagsRaw ?? computedRaw,
      directionFlag,
      actionPoint,
      initialDirection,
      defaultDirection,
      x: overrides.x ?? 0,
      y: overrides.y ?? 0,
      direction: overrides.direction ?? 0,
      layer: overrides.layer ?? 0,
    },
  };
}

function makeGame(opts: {
  width?: number;
  height?: number;
  objects?: MmfObjectDef[];
  images?: MmfImage[];
  layers?: MmfLayerDef[];
  instances?: MmfFrameData["instances"];
  eventGroups?: MmfEventGroup[];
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

  return {
    name: "ClaimsTest",
    windowWidth: w,
    windowHeight: h,
    frameRate: 60,
    samplesOverFrames: true,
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
    frames: [
      {
        index: 0,
        handle: 0,
        name: "Frame 0",
        width: w,
        height: h,
        virtualWidth: w,
        virtualHeight: h,
        backgroundColor: [0, 0, 0],
        timedMovements: false,
        movementTimerBase: 50,
        layers: opts.layers ?? [defaultLayer],
        instances: opts.instances ?? [],
        qualifiers: [],
        eventGroups: opts.eventGroups ?? [],
      },
    ],
  };
}

describe("R2-G: no silent stubs in rendering, objects, and kclist focus", () => {
  test("Text object throws NotImplemented when visible on screen, not when off-screen or hidden", () => {
    const onScreen = new MmfRuntime(
      makeGame({
        objects: [makeTextDef(1, 40, 16, true)],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => onScreen.screenshot()).toThrow(NotImplemented);

    const offScreen = new MmfRuntime(
      makeGame({
        objects: [makeTextDef(1, 40, 16, true)],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: -20, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => offScreen.screenshot()).not.toThrow();

    const hidden = new MmfRuntime(
      makeGame({
        objects: [makeTextDef(1, 40, 16, false)],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => hidden.screenshot()).not.toThrow();
  });

  test("kclist object throws NotImplemented when visible on screen, not when off-screen or hidden", () => {
    const onScreen = new MmfRuntime(
      makeGame({
        objects: [makeListDef(1, 40, 32, { visibleAtStart: true, hideOnStart: false })],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => onScreen.screenshot()).toThrow(NotImplemented);

    const offScreen = new MmfRuntime(
      makeGame({
        objects: [makeListDef(1, 40, 32, { visibleAtStart: true, hideOnStart: false })],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: -40, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => offScreen.screenshot()).not.toThrow();

    const hidden = new MmfRuntime(
      makeGame({
        objects: [makeListDef(1, 40, 32, { visibleAtStart: true, hideOnStart: true })],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => hidden.screenshot()).not.toThrow();
  });

  test("kclist:HasFocus is always false (accepted difference) and NOT HasFocus passes", () => {
    const rt = new MmfRuntime(
      makeGame({
        images: [solidImage(0, 4, 4, [255, 255, 255, 255])],
        objects: [makeListDef(1, 40, 32, { hideOnStart: true }), makeActiveDef(2, "FlagObj")],
        instances: [
          { handle: 0, objectInfo: 1, x: 0, y: -100, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 2, x: 0, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [makeCond(37, -85, "HasFocus", { objectInfo: 1 })],
            actions: [
              makeAct(37, 101, "LoseFocus", { objectInfo: 1 }),
              makeAct(2, 35, "EnableFlag", { objectInfo: 2, parameters: [exprParam([intTok(0)])] }),
            ],
          },
          {
            identifier: 2,
            conditions: [makeCond(37, -85, "HasFocus", { objectInfo: 1, negated: true })],
            actions: [
              makeAct(37, 101, "LoseFocus", { objectInfo: 1 }),
              makeAct(2, 35, "EnableFlag", { objectInfo: 2, parameters: [exprParam([intTok(1)])] }),
            ],
          },
        ],
      }),
    );
    rt.step([]);
    const flagObj = rt.getInstances(2)[0]!;
    expect(flagObj.getFlag(0)).toBe(false);
    expect(flagObj.getFlag(1)).toBe(true);
  });

  test("Counter: Numbers draws, Hidden draws nothing, and every other display type throws when drawn on screen", () => {
    const digitImg = solidImage(0, 8, 8, [255, 255, 255, 255]);

    // Numbers renders cleanly
    const numbersRt = new MmfRuntime(
      makeGame({
        images: [digitImg],
        objects: [makeCounterDef(1, COUNTER_DISPLAY.NUMBERS, { visibleAtStart: true })],
        instances: [{ handle: 0, objectInfo: 1, x: 20, y: 20, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => numbersRt.screenshot()).not.toThrow();

    // Hidden (0) draws nothing by MMF2 specification
    const hiddenTypeRt = new MmfRuntime(
      makeGame({
        images: [digitImg],
        objects: [makeCounterDef(1, COUNTER_DISPLAY.HIDDEN, { visibleAtStart: true })],
        instances: [{ handle: 0, objectInfo: 1, x: 20, y: 20, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => hiddenTypeRt.screenshot()).not.toThrow();

    // Every unimplemented visual display type throws when visible and on screen,
    // and does not throw when hidden or off screen.
    for (const displayType of [
      COUNTER_DISPLAY.VERTICAL_BAR,
      COUNTER_DISPLAY.HORIZONTAL_BAR,
      COUNTER_DISPLAY.ANIMATION,
      COUNTER_DISPLAY.TEXT,
      99,
    ]) {
      const visibleOnScreen = new MmfRuntime(
        makeGame({
          images: [digitImg],
          objects: [makeCounterDef(1, displayType, { visibleAtStart: true, width: 20, height: 12 })],
          instances: [{ handle: 0, objectInfo: 1, x: 24, y: 24, parentType: 0, layer: 0 }],
        }),
      );
      expect(() => visibleOnScreen.screenshot()).toThrow(NotImplemented);

      const hiddenInst = new MmfRuntime(
        makeGame({
          images: [digitImg],
          objects: [makeCounterDef(1, displayType, { visibleAtStart: false, width: 20, height: 12 })],
          instances: [{ handle: 0, objectInfo: 1, x: 24, y: 24, parentType: 0, layer: 0 }],
        }),
      );
      expect(() => hiddenInst.screenshot()).not.toThrow();

      if (displayType !== 99) {
        const offScreen = new MmfRuntime(
          makeGame({
            images: [digitImg],
            objects: [makeCounterDef(1, displayType, { visibleAtStart: true, width: 20, height: 12 })],
            instances: [{ handle: 0, objectInfo: 1, x: -100, y: -100, parentType: 0, layer: 0 }],
          }),
        );
        expect(() => offScreen.screenshot()).not.toThrow();
      }
    }
  });

  test("QuickBackdrop, Backdrop obstacles, layer wrapping, inkEffectParam, and unknown parameters/ops fail loud", () => {
    const img = solidImage(0, 8, 8, [255, 255, 255, 255]);

    // QuickBackdrop Gradient fill throws when drawn on screen, not off-screen
    const gradOn = new MmfRuntime(
      makeGame({
        objects: [makeQuickBackdropDef(1, { fillType: 2 })],
        instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => gradOn.screenshot()).toThrow(NotImplemented);

    const gradOff = new MmfRuntime(
      makeGame({
        objects: [makeQuickBackdropDef(1, { fillType: 2 })],
        instances: [{ handle: 0, objectInfo: 1, x: -100, y: -100, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => gradOff.screenshot()).not.toThrow();

    // QuickBackdrop Ellipse and border > 0 throw on screen
    const ellipse = new MmfRuntime(
      makeGame({
        objects: [makeQuickBackdropDef(1, { shape: 3, fillType: 1 })],
        instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => ellipse.screenshot()).toThrow(NotImplemented);

    const bordered = new MmfRuntime(
      makeGame({
        objects: [makeQuickBackdropDef(1, { borderSize: 2, fillType: 1 })],
        instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => bordered.screenshot()).toThrow(NotImplemented);

    // QuickBackdrop None fill draws nothing without throwing
    const noneFill = new MmfRuntime(
      makeGame({
        objects: [makeQuickBackdropDef(1, { fillType: 0 })],
        instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
      }),
    );
    expect(() => noneFill.screenshot()).not.toThrow();

    // Platform and Ladder backdrop obstacle types throw NotImplemented
    expect(
      () =>
        new MmfRuntime(
          makeGame({
            images: [img],
            objects: [makeBackdropDef(1, 0, OBSTACLE.PLATFORM)],
            instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          }),
        ),
    ).toThrow(NotImplemented);

    expect(
      () =>
        new MmfRuntime(
          makeGame({
            images: [img],
            objects: [makeBackdropDef(1, 0, OBSTACLE.LADDER)],
            instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          }),
        ),
    ).toThrow(NotImplemented);

    // Layer wrapping throws NotImplemented
    expect(
      () =>
        new MmfRuntime(
          makeGame({
            layers: [
              {
                index: 0,
                name: "Wrap",
                visible: true,
                toHide: false,
                xCoefficient: 1,
                yCoefficient: 1,
                wrapHorizontally: true,
                wrapVertically: false,
              },
            ],
          }),
        ),
    ).toThrow(NotImplemented);

    // Non-zero inkEffectParam throws NotImplemented
    expect(
      () =>
        new MmfRuntime(
          makeGame({
            images: [img],
            objects: [makeActiveDef(1, "SemiTrans", { inkEffectParam: 64 })],
            instances: [{ handle: 0, objectInfo: 1, x: 0, y: 0, parentType: 0, layer: 0 }],
          }),
        ),
    ).toThrow(NotImplemented);

    // Unknown comparison operator throws NotImplemented
    expect(() => compareValues(9, mmfInt(1), mmfInt(1))).toThrow(NotImplemented);

    // Truncated expression token stream throws NotImplemented
    const dummyCtx: ExpressionContext = {
      getInstance: () => null,
      getAllInstances: () => [],
      randomInt: () => 0,
      getLoopIndex: () => 0,
      getXLeftFrame: () => 0,
      getWindowWidth: () => 64,
      getWindowHeight: () => 64,
      getClientWidth: () => 64,
      getClientHeight: () => 64,
      getExtensionName: () => undefined,
    };
    expect(() => evaluateExpression([intTok(1), tok(0, 2, "Plus")], dummyCtx)).toThrow(NotImplemented);

    // Unknown parameter code in loader throws NotImplemented
    expect(() =>
      parseMmfDump({
        game: { application: { header: { window_width: 64, window_height: 64, frame_rate: 60 } } },
        objects: [],
        imagesIndex: [],
        imagePixels: new Map(),
        soundsIndex: [],
        frames: [
          {
            frame: { index: 0, handle: 0, name: "F", header: { width: 64, height: 64 }, layers: [], instances: [] },
            events: {
              qualifiers: [],
              event_groups: [
                {
                  identifier: 1,
                  conditions: [
                    {
                      object_type: -1,
                      object_type_name: "System",
                      num: -1,
                      name: "Always",
                      parameters: [{ code: 999, code_name: "FAKE_PARAM" }],
                    },
                  ],
                  actions: [],
                },
              ],
            },
          },
        ],
      }),
    ).toThrow(NotImplemented);
  });
});

describe("R2-H: OR (filtered) and OR (logical) branch selection semantics", () => {
  test("OR (filtered) discards partial selection from a failing branch (Chowdren/MMF2) and unions passing branches", () => {
    const img = solidImage(0, 8, 8, [255, 255, 255, 255]);

    // Sol's fixture:
    //   Branch 1: Obj1.X == 40 (matches inst@40) AND Obj2.X == 120 (fails: no Obj2 instances) -> branch FAILS
    //   OR (filtered)
    //   Branch 2: Obj1.X == 160 (matches inst@160) -> branch PASSES
    //   Action: Obj1 EnableFlag(2)
    // Per Chowdren (converter.py:2810) and MMF2, failing Branch 1 must NOT leak inst@40 into selection.
    const failedBranchRt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "Obj1"), makeActiveDef(2, "Obj2")],
        instances: [
          { handle: 0, objectInfo: 1, x: 40, y: 0, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 160, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(40)], 0)] }),
              makeCond(2, -17, "CompareX", { objectInfo: 2, parameters: [cmpParam([intTok(120)], 0)] }),
              makeCond(-1, -24, "OrFiltered"),
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(160)], 0)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(2)])] })],
          },
        ],
      }),
    );
    failedBranchRt.step([]);
    expect(failedBranchRt.getInstances(1).map((i) => [i.x, i.getFlag(2)])).toEqual([
      [40, false],
      [160, true],
    ]);

    // Two passing OR (filtered) branches union both selections.
    const bothPassRt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "Obj1")],
        instances: [
          { handle: 0, objectInfo: 1, x: 40, y: 0, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 100, y: 0, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 1, x: 160, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(40)], 0)] }),
              makeCond(-1, -24, "OrFiltered"),
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(160)], 0)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(2)])] })],
          },
        ],
      }),
    );
    bothPassRt.step([]);
    expect(bothPassRt.getInstances(1).map((i) => [i.x, i.getFlag(2)])).toEqual([
      [40, true],
      [100, false],
      [160, true],
    ]);
  });

  test("OR (filtered) empties objects referenced in a failing branch even after short-circuit", () => {
    const img = solidImage(0, 8, 8, [255, 255, 255, 255]);
    // Branch 1: Obj2.X == 120 (fails immediately!) AND Obj1.X == 40 (skipped by short-circuit)
    // OR (filtered)
    // Branch 2: Always (passes without mentioning Obj1)
    // Action: Obj1 EnableFlag(2) -> Obj1 was only referenced in a failing branch, so 0 instances selected.
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "Obj1"), makeActiveDef(2, "Obj2")],
        instances: [
          { handle: 0, objectInfo: 1, x: 40, y: 0, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 160, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 2, parameters: [cmpParam([intTok(120)], 0)] }),
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(40)], 0)] }),
              makeCond(-1, -24, "OrFiltered"),
              makeCond(-1, -1, "Always"),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(2)])] })],
          },
        ],
      }),
    );
    rt.step([]);
    expect(rt.getInstances(1).map((i) => [i.x, i.getFlag(2)])).toEqual([
      [40, false],
      [160, false],
    ]);
  });

  test("OR (logical) keeps passing-branch selections and leaves failing-branch-only objects unfiltered (all instances)", () => {
    expect(
      supportsFeature({ kind: "condition", objectType: -1, objectTypeName: "System", num: -25, name: "OrLogical" }),
    ).toBe(true);

    const img = solidImage(0, 8, 8, [255, 255, 255, 255]);
    // Branch 1: Obj1.X == 40 (passes, selects inst@40)
    // OR (logical)
    // Branch 2: Obj2.X == 999 (fails)
    // Actions: Obj1 EnableFlag(1), Obj2 EnableFlag(1)
    // Under OR (logical): Obj1 keeps [inst@40], while Obj2 is unfiltered -> ALL Obj2 instances get Flag 1!
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "Obj1"), makeActiveDef(2, "Obj2")],
        instances: [
          { handle: 0, objectInfo: 1, x: 40, y: 0, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 160, y: 0, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 2, x: 10, y: 0, parentType: 0, layer: 0 },
          { handle: 3, objectInfo: 2, x: 20, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(40)], 0)] }),
              makeCond(-1, -25, "OrLogical"),
              makeCond(2, -17, "CompareX", { objectInfo: 2, parameters: [cmpParam([intTok(999)], 0)] }),
            ],
            actions: [
              makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] }),
              makeAct(2, 35, "EnableFlag", { objectInfo: 2, parameters: [exprParam([intTok(1)])] }),
            ],
          },
        ],
      }),
    );
    rt.step([]);
    expect(rt.getInstances(1).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [40, true],
      [160, false],
    ]);
    expect(rt.getInstances(2).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [10, true],
      [20, true],
    ]);
  });
});

describe("R2-R: SetPosition flags and layer semantics", () => {
  const twoLayers: MmfLayerDef[] = [
    { index: 0, name: "L0", visible: true, toHide: false, xCoefficient: 1, yCoefficient: 1, wrapHorizontally: false, wrapVertically: false },
    { index: 1, name: "L1", visible: true, toHide: false, xCoefficient: 1, yCoefficient: 1, wrapHorizontally: false, wrapVertically: false },
  ];

  test("DefaultDirection positions relative to parent hotspot, preserves target direction, and never changes layer", () => {
    const img = solidImage(0, 16, 16, [255, 255, 255, 255], [2, 3], [10, 12]);
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 200,
        images: [img],
        layers: twoLayers,
        objects: [
          makeActiveDef(1, "Parent", { directionAtStart: 1 << 8 }),
          makeActiveDef(2, "Child", { directionAtStart: 1 << 16 }),
        ],
        instances: [
          { handle: 0, objectInfo: 1, x: 50, y: 60, parentType: 0, layer: 1 },
          { handle: 1, objectInfo: 2, x: 0, y: 0, parentType: 0, layer: 1 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
            actions: [
              makeAct(2, 1, "SetPosition", {
                objectInfo: 2,
                parameters: [
                  makePosition({
                    objectInfoParent: 1,
                    x: 5,
                    y: -3,
                    defaultDirection: true,
                    layer: 0, // differs from Child's layer 1; MMF2 SetPosition must keep layer 1!
                  }),
                ],
              }),
            ],
          },
        ],
      }),
    );
    rt.step([]);
    const child = rt.getInstances(2)[0]!;
    expect([child.x, child.y]).toEqual([55, 57]);
    expect(child.active!.direction).toBe(16);
    expect(child.layerIndex).toBe(1);
  });

  test("Action flag uses parent action point, Direction flag rotates offset by parent direction, InitialDirection copies parent direction", () => {
    // hotspot (2, 3), actionPoint (10, 12) => action point offset is (+8, +9) from parent (x, y)
    const img = solidImage(0, 16, 16, [255, 255, 255, 255], [2, 3], [10, 12]);
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 200,
        images: [img],
        objects: [
          makeActiveDef(1, "Parent", { directionAtStart: 1 << 8 }), // facing up (dir 8)
          makeActiveDef(2, "Child", { directionAtStart: 1 << 0 }), // initially facing right (dir 0)
        ],
        instances: [
          { handle: 0, objectInfo: 1, x: 50, y: 60, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 2, x: 0, y: 0, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
            actions: [
              makeAct(2, 1, "SetPosition", {
                objectInfo: 2,
                parameters: [
                  makePosition({
                    objectInfoParent: 1,
                    x: 10,
                    y: 4,
                    actionPoint: true, // parent action point = (58, 69)
                    directionFlag: true, // dir 8 (up): (10, 4) -> (4, -10)
                    initialDirection: true, // copy parent dir 8
                  }),
                ],
              }),
            ],
          },
        ],
      }),
    );
    rt.step([]);
    const child = rt.getInstances(2)[0]!;
    expect([child.x, child.y]).toEqual([62, 59]);
    expect(child.active!.direction).toBe(8);
  });

  test("unimplemented SetPosition flag combinations throw NotImplemented", () => {
    const img = solidImage(0, 8, 8, [255, 255, 255, 255]);
    const runWithPos = (posParam: MmfParameter) => {
      const rt = new MmfRuntime(
        makeGame({
          images: [img],
          objects: [makeActiveDef(1, "Parent"), makeActiveDef(2, "Child")],
          instances: [
            { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 },
            { handle: 1, objectInfo: 2, x: 0, y: 0, parentType: 0, layer: 0 },
          ],
          eventGroups: [
            {
              identifier: 1,
              conditions: [makeCond(-3, -1, "StartOfFrame", { always: false })],
              actions: [makeAct(2, 1, "SetPosition", { objectInfo: 2, parameters: [posParam] })],
            },
          ],
        }),
      );
      rt.step([]);
    };

    // Explicit direction mask without InitialDirection / DefaultDirection
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 1, direction: 1 << 8 })),
    ).toThrow(NotImplemented);

    // Conflicting InitialDirection + DefaultDirection
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 1, initialDirection: true, defaultDirection: true })),
    ).toThrow(NotImplemented);

    // Unknown upper flag bits
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 1, flagsRaw: 0x18, defaultDirection: true })),
    ).toThrow(NotImplemented);

    // Parent-relative flags without parent (0xffff)
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 0xffff, directionFlag: true })),
    ).toThrow(NotImplemented);
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 0xffff, actionPoint: true })),
    ).toThrow(NotImplemented);
    expect(() =>
      runWithPos(makePosition({ objectInfoParent: 0xffff, initialDirection: true })),
    ).toThrow(NotImplemented);
  });
});

describe("R3-J: negated IsOverlapping scoping semantics (MMF2 build 249 stdrt.exe:0x0040e8d0)", () => {
  const img = solidImage(0, 16, 16, [255, 255, 255, 255]);
  const objParam = (objectInfo: number, objectType = OBJ_TYPE.ACTIVE): MmfParameter => ({
    code: 1,
    codeName: "OBJECT",
    objectInfo,
    objectType,
  });

  test("tests only currently selected instances of A, ignores unselected overlapping A, and keeps selection", () => {
    // A@10 (selected by CompareX == 10) does NOT overlap B@50; unselected A@50 DOES overlap B@50.
    // MMF2 (stdrt.exe:0x40e931,0x40eb05) & Chowdren (overlap.cpp:447-472): passes and sets Flag 1 on A@10 only.
    // (Anaconda extension.pyx:214-216 would test all A and wrongly fail.)
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [
          { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 50, y: 10, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 2, x: 50, y: 10, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(10)], 0)] }),
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] })],
          },
        ],
      }),
    );
    rt.step([]);
    expect(rt.getInstances(1).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [10, true],
      [50, false],
    ]);
  });

  test("fails if any selected instance of A overlaps any live instance of B (does not filter A to non-overlapping)", () => {
    // Both A@10 and A@50 are selected; A@50 overlaps B@50 while A@10 does not.
    // stdrt.exe:0x40eb05-0x40eb16 checks remainingCountA >= initialCountA -> fails, so A@10 does NOT get Flag 1.
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [
          { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 50, y: 10, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 2, x: 50, y: 10, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] })],
          },
        ],
      }),
    );
    rt.step([]);
    expect(rt.getInstances(1).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [10, false],
      [50, false],
    ]);
  });

  test("tests selected A against ALL live instances of B even when B was previously filtered", () => {
    // B is narrowed to B@100, while unselected B@50 overlaps A@50.
    // stdrt.exe:0x441530 and Chowdren get_object_list(B) test against all live B -> fails.
    const rt = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [
          { handle: 0, objectInfo: 1, x: 50, y: 10, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 2, x: 50, y: 10, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 2, x: 100, y: 10, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 2, parameters: [cmpParam([intTok(100)], 0)] }),
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] })],
          },
        ],
      }),
    );
    rt.step([]);
    expect(rt.getInstances(1)[0]!.getFlag(1)).toBe(false);
  });

  test("returns false when B has 0 instances, true when A has 0 instances, and preserves selections when clear", () => {
    // 0 instances of B -> returns false (stdrt.exe:0x40eb25-0x40eb38, Chowdren overlap.cpp:468-471).
    const noB = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [{ handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 }],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] })],
          },
        ],
      }),
    );
    noB.step([]);
    expect(noB.getInstances(1)[0]!.getFlag(1)).toBe(false);

    // 0 instances of A -> returns true (stdrt.exe:0x40e931-0x40e94d -> 0x406910).
    const noA = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [{ handle: 0, objectInfo: 2, x: 50, y: 10, parentType: 0, layer: 0 }],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [makeAct(2, 35, "EnableFlag", { objectInfo: 2, parameters: [exprParam([intTok(1)])] })],
          },
        ],
      }),
    );
    noA.step([]);
    expect(noA.getInstances(2)[0]!.getFlag(1)).toBe(true);

    // Clear (no overlap): passes and preserves both A's and B's prior selections.
    const clear = new MmfRuntime(
      makeGame({
        width: 200,
        height: 64,
        images: [img],
        objects: [makeActiveDef(1, "A"), makeActiveDef(2, "B")],
        instances: [
          { handle: 0, objectInfo: 1, x: 10, y: 10, parentType: 0, layer: 0 },
          { handle: 1, objectInfo: 1, x: 30, y: 10, parentType: 0, layer: 0 },
          { handle: 2, objectInfo: 2, x: 80, y: 10, parentType: 0, layer: 0 },
          { handle: 3, objectInfo: 2, x: 120, y: 10, parentType: 0, layer: 0 },
        ],
        eventGroups: [
          {
            identifier: 1,
            conditions: [
              makeCond(2, -17, "CompareX", { objectInfo: 1, parameters: [cmpParam([intTok(10)], 0)] }),
              makeCond(2, -17, "CompareX", { objectInfo: 2, parameters: [cmpParam([intTok(80)], 0)] }),
              makeCond(2, -4, "IsOverlapping", { objectInfo: 1, negated: true, parameters: [objParam(2)] }),
            ],
            actions: [
              makeAct(2, 35, "EnableFlag", { objectInfo: 1, parameters: [exprParam([intTok(1)])] }),
              makeAct(2, 35, "EnableFlag", { objectInfo: 2, parameters: [exprParam([intTok(1)])] }),
            ],
          },
        ],
      }),
    );
    clear.step([]);
    expect(clear.getInstances(1).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [10, true],
      [30, false],
    ]);
    expect(clear.getInstances(2).map((i) => [i.x, i.getFlag(1)])).toEqual([
      [80, true],
      [120, false],
    ]);
  });
});
