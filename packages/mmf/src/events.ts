import { shapesCollide } from "./collision.ts";
import { NotImplemented } from "./errors.ts";
import { evaluateExpression, type ExpressionContext } from "./expressions.ts";
import type { MmfInstance, MmfLayer } from "./instance.ts";
import type { EventEngineSnapshot } from "./snapshot.ts";
import {
  OBJ_TYPE,
  type MmfAction,
  type MmfCondition,
  type MmfEventGroup,
  type MmfExpressionToken,
  type MmfFrameData,
  type MmfParameter,
  type MmfPositionParam,
} from "./types.ts";
import {
  addValues,
  compareValues,
  mmfInt,
  subValues,
  toInt,
  toStringVal,
  unpackColorRef,
  type MmfValue,
} from "./value.ts";

const QUALIFIER_BIT = 0x8000;
const QUALIFIER_MASK = 0x07ff;

export function isQualifierHandle(objectInfo: number): boolean {
  return (objectInfo & QUALIFIER_BIT) !== 0;
}

/** Services the runtime provides to the event engine. */
export interface EventHost {
  readonly layers: MmfLayer[];
  getInstancesByObjectInfo(objectInfo: number): MmfInstance[];
  destroyInstance(inst: MmfInstance): void;
  isKeyDown(vk: number): boolean;
  isKeyPressed(vk: number): boolean;
  randomInt(max: number): number;
  pickDirection(mask: number): number;
  getExtensionName(objectType: number): string | undefined;
  // Game / Frame actions
  requestNextFrame(): void;
  requestEndApplication(): void;
  requestRestartApplication(): void;
  centerDisplayX(x: number): void;
  getXLeftFrame(): number;
  setFrameRate(fps: number): void;
  setBackgroundColor(r: number, g: number, b: number): void;
  // Audio
  playChannelSample(handle: number, channel: number, loops: number): void;
  setChannelVolume(channel: number, volume: number): void;
  // Window Control
  getWindowWidth(): number;
  getWindowHeight(): number;
  getClientWidth(): number;
  getClientHeight(): number;
  setWindowWidth(w: number): void;
  setWindowHeight(h: number): void;
}

class GroupContainer {
  readonly id: number;
  readonly name: string;
  readonly parent: GroupContainer | null;
  enabled: boolean;

  constructor(id: number, name: string, enabled: boolean, parent: GroupContainer | null) {
    this.id = id;
    this.name = name;
    this.enabled = enabled;
    this.parent = parent;
  }

  isEnabled(): boolean {
    return this.enabled && (this.parent === null || this.parent.isEnabled());
  }
}

interface CompiledEventGroup {
  readonly identifier: number;
  readonly container: GroupContainer;
  readonly branches: MmfCondition[][];
  readonly orType: "none" | "filtered" | "logical";
  readonly notAlways: boolean;
  readonly isStartOfFrame: boolean;
  readonly onLoopParam: MmfParameter | null;
  readonly actions: MmfAction[];
  /** NotAlways state (matches Anaconda player.pyx:221-234,259-262). */
  notAlwaysEnabled: boolean;
  notAlwaysLoopCount: number;
}

interface LoopState {
  index: number;
  stopped: boolean;
}

type ConditionHandler = (cond: MmfCondition, engine: EventEngine) => boolean;
type ActionHandler = (action: MmfAction, engine: EventEngine) => void;

function evalParamExpr(param: MmfParameter | undefined, engine: EventEngine): MmfValue {
  if (!param) throw new NotImplemented("Missing expression parameter");
  if ("tokens" in param && Array.isArray(param.tokens)) {
    return engine.evalTokens(param.tokens);
  }
  if ("value" in param && typeof param.value === "number") {
    return mmfInt(param.value);
  }
  throw new NotImplemented(`Unsupported expression parameter ${param.codeName} (${param.code})`);
}

function getComparisonOp(param: MmfParameter | undefined): number {
  if (!param || !("comparison" in param) || typeof param.comparison !== "number") {
    throw new NotImplemented(`Missing comparison operator on parameter ${param?.codeName ?? "none"}`);
  }
  if (param.comparison < 0 || param.comparison > 5) {
    throw new NotImplemented(`Comparison operator ${param.comparison}`);
  }
  return param.comparison;
}

function getShortOrExpr(param: MmfParameter | undefined, engine: EventEngine): number {
  if (!param) throw new NotImplemented("Missing numeric parameter");
  if (param.code === 10 || param.code === 50 || param.code === 25) return param.value;
  return toInt(evalParamExpr(param, engine));
}

function getDirectionFromParam(param: MmfParameter | undefined, engine: EventEngine): number {
  if (!param) throw new NotImplemented("Missing direction parameter");
  if (param.code === 29) return engine.host.pickDirection(param.value);
  return toInt(evalParamExpr(param, engine)) & 31;
}

/**
 * Helper for per-instance conditions matching MMF2 build 249 `evaObject` (0x40e200) /
 * `evaExpObject` (0x40e490): iterates currently selected instances in reverse creation order,
 * mutating `oilListSelected` in place by removing failing instances as it goes (without
 * narrowing selection to `[inst]` during expression evaluation), and returns true iff at least
 * one instance remains selected.
 */
function filterObjectCondition(
  cond: MmfCondition,
  engine: EventEngine,
  predicate: (inst: MmfInstance) => boolean,
  respectsNegation: boolean,
): boolean {
  const candidates = engine.initObjectSelection(cond.objectInfo);
  if (candidates.length === 0) return false;
  let keptCount = candidates.length;
  const negate = respectsNegation && cond.negated;
  for (const inst of candidates) {
    if (predicate(inst) === negate) {
      engine.deselectInstance(inst);
      keptCount -= 1;
    }
  }
  return keptCount > 0;
}

/**
 * Helper for per-instance actions: iterates selected instances in reverse creation order,
 * setting `actionObjectIndex` and single-instance scope for expressions during each call.
 */
function forEachSelectedInstance(
  action: MmfAction,
  engine: EventEngine,
  fn: (inst: MmfInstance, index: number) => void,
): void {
  const instances = engine.getSelectedInstances(action.objectInfo);
  const prevIndex = engine.actionObjectIndex;
  const prevSelection = engine.snapshotSelection();
  for (let i = 0; i < instances.length; i++) {
    const inst = instances[i]!;
    if (inst.destroyed) continue;
    engine.actionObjectIndex = i;
    engine.setSelectedInstances(action.objectInfo, [inst]);
    fn(inst, i);
  }
  engine.restoreSelection(prevSelection);
  engine.actionObjectIndex = prevIndex;
}

function checkBackdropOverlap(inst: MmfInstance, host: EventHost): boolean {
  if (inst.destroyed) return false;
  // stdrt.exe:0x441467-0x441484: sleeping sprite objects have roc.rcSprite == NULL;
  // fine-collision Actives (!collisionBox) return false immediately, while CollisionBox
  // Actives (SF_COLBOX) jump to 0x4414be and still test box overlap against backdrops.
  if (inst.inactive && !inst.def.collisionBox) return false;
  const layer = host.layers[inst.layerIndex];
  if (!layer) return false;
  const shape = inst.getCollisionShape();
  if (!shape) return false;
  return layer.obstacles.overlaps(shape);
}

// ---------- Condition Tables ----------

/** Meta/structural conditions handled during sheet compilation. */
export const META_CONDITIONS = new Set<string>([
  "-1:-25", // OrLogical
  "-1:-24", // OrFiltered
  "-1:-16", // OnLoop
  "-1:-11", // GroupEnd
  "-1:-10", // NewGroup
  "-1:-7", // NotAlways
  "-3:-1", // StartOfFrame
]);

export const BUILTIN_CONDITION_HANDLERS = new Map<string, ConditionHandler>([
  // Keyboard (-6)
  [
    "-6:-2", // KeyDown
    (cond, engine) => {
      const p = cond.parameters[0];
      if (!p || p.code !== 14) {
        throw new NotImplemented(`KeyDown expects KEY parameter, got ${p?.codeName ?? "none"}`);
      }
      return engine.host.isKeyDown(p.key) !== cond.negated;
    },
  ],
  [
    "-6:-1", // KeyPressed
    (cond, engine) => {
      const p = cond.parameters[0];
      if (!p || p.code !== 14) {
        throw new NotImplemented(`KeyPressed expects KEY parameter, got ${p?.codeName ?? "none"}`);
      }
      return engine.host.isKeyPressed(p.key) !== cond.negated;
    },
  ],

  // System (-1)
  [
    "-1:-1", // Always
    (cond) => !cond.negated,
  ],
  [
    "-1:-3", // Compare (stdrt.exe:0x40a6c0; does not scope objects, ignores EVFLAG2_NOT)
    (cond, engine) => {
      const lhs = evalParamExpr(cond.parameters[0], engine);
      const rhs = evalParamExpr(cond.parameters[1], engine);
      const op = getComparisonOp(cond.parameters[1]);
      return compareValues(op, lhs, rhs);
    },
  ],

  // Active (2)
  [
    "2:-29", // ObjectVisible (stdrt.exe:0x40f2a0 -> 0x40f280: checks RSFLAG_HIDDEN only, not layer visibility)
    (cond, engine) => filterObjectCondition(cond, engine, (inst) => inst.visible, false),
  ],
  [
    "2:-27", // CompareAlterableValue (stdrt.exe:0x40e710: index < 0 || >= 26 fails immediately)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const idx = getShortOrExpr(cond.parameters[0], engine);
          if (idx < 0 || idx >= 26) return false;
          const rhs = evalParamExpr(cond.parameters[1], engine);
          const op = getComparisonOp(cond.parameters[1]);
          return compareValues(op, inst.getAlterableValue(idx), rhs);
        },
        false,
      ),
  ],
  [
    "2:-25", // FlagOn (stdrt.exe:0x40e520 -> 0x40e4f0)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const idx = toInt(evalParamExpr(cond.parameters[0], engine));
          return inst.getFlag(idx);
        },
        false,
      ),
  ],
  [
    "2:-24", // FlagOff (stdrt.exe:0x40e560 -> 0x40e530)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const idx = toInt(evalParamExpr(cond.parameters[0], engine));
          return !inst.getFlag(idx);
        },
        false,
      ),
  ],
  [
    "2:-23", // IsOverlappingBackground (stdrt.exe:0x40f080 -> 0x40f020 -> 0x441440)
    (cond, engine) => filterObjectCondition(cond, engine, (inst) => checkBackdropOverlap(inst, engine.host), true),
  ],
  [
    "2:-17", // CompareX (stdrt.exe:0x40e5d0 -> 0x40e5b0 via 0x40e490: int RHS via 0x412b50)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const rhs = toInt(evalParamExpr(cond.parameters[0], engine));
          const op = getComparisonOp(cond.parameters[0]);
          return compareValues(op, mmfInt(inst.x), mmfInt(rhs));
        },
        false,
      ),
  ],
  [
    "2:-16", // CompareY (stdrt.exe:0x40e600 -> 0x40e5e0 via 0x40e490: int RHS via 0x412b50)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const rhs = toInt(evalParamExpr(cond.parameters[0], engine));
          const op = getComparisonOp(cond.parameters[0]);
          return compareValues(op, mmfInt(inst.y), mmfInt(rhs));
        },
        false,
      ),
  ],
  [
    "2:-4", // IsOverlapping
    (cond, engine) => {
      const otherParam = cond.parameters[0];
      if (!otherParam || otherParam.code !== 1) {
        throw new NotImplemented(`IsOverlapping expects OBJECT parameter, got ${otherParam?.codeName ?? "none"}`);
      }
      const otherInfo = otherParam.objectInfo;

      // MMF2 build 249 stdrt.exe:0x0040e8d0 calling 0x00441530 -> mmfs2.dll:0x1000e000:
      // Phase 1 (40e92b-40eb16): iterate currently selected instances of A (evt_FirstObject).
      // - If A has 0 selected/live instances: return cond.negated immediately without touching B
      //   (40e931-40e94d -> 0x406910).
      // - Test each selected A against ALL live awake instances of B. Sleeping Actives have their
      //   sprite unlinked by DelSprite (0x401f15, mmfs2.dll:0x1000c090) and roc.rcSprite = NULL
      //   (0x401f1a), so 0x441530 / 0x1000e000 never reports a collision when a.inactive || b.inactive.
      // - Record every colliding live B in `collidedB` regardless of B's prior selection.
      // - Update A's selection in place: positive keeps colliding A; negated removes colliding A
      //   and fails immediately if remainingCountA < initialCountA (40eb05-40eb16).
      // Phase 2 (40eb17-40ebb9): iterate currently selected instances of B (evt_FirstObject,
      //   seeing Phase 1's updated A selection if A and B share object handles).
      // - If B has 0 selected/live instances: return false (40eb25-40eb38).
      // - Positive keeps selected B in `collidedB`; negated removes selected B in `collidedB`
      //   (empty here, preserving B's selection). Return remainingCountB > 0.
      const listA = engine.initObjectSelection(cond.objectInfo);
      if (listA.length === 0) return cond.negated;

      const allB = engine.getAllInstancesReverse(otherInfo);
      const collidedB = new Set<MmfInstance>();
      let remainingA = listA.length;

      for (const a of listA) {
        let aHit = false;
        if (!a.destroyed && !a.inactive) {
          const shapeA = a.getCollisionShape();
          if (shapeA) {
            for (const b of allB) {
              if (a === b || b.destroyed || b.inactive || a.layerIndex !== b.layerIndex) continue;
              const shapeB = b.getCollisionShape();
              if (!shapeB) continue;
              if (shapesCollide(shapeA, shapeB)) {
                aHit = true;
                collidedB.add(b);
              }
            }
          }
        }
        if (aHit === cond.negated) {
          engine.deselectInstance(a);
          remainingA -= 1;
        }
      }

      if (cond.negated) {
        if (remainingA < listA.length) return false;
      } else {
        if (remainingA === 0) return false;
      }

      const listB = engine.initObjectSelection(otherInfo);
      if (listB.length === 0) return false;

      let remainingB = listB.length;
      for (const b of listB) {
        const inCollided = collidedB.has(b);
        if (inCollided === cond.negated) {
          engine.deselectInstance(b);
          remainingB -= 1;
        }
      }
      return remainingB > 0;
    },
  ],
  [
    "2:-3", // AnimationPlaying (stdrt.exe:0x40f5b0 -> 0x40f570/0x40f520: checks raAnimOn == idx && raAnimNumberOfFrame != 0)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const animIdx = getShortOrExpr(cond.parameters[0], engine);
          const a = inst.active;
          if (!a || a.currentAnimIndex !== animIdx || !a.currentDir || a.currentDir.frames.length === 0) {
            return false;
          }
          if (a.loopsLeft === 0) return false;
          if (a.currentDir.frames.length === 1 && a.currentDir.minSpeed === 0) return false;
          return true;
        },
        true,
      ),
  ],
  [
    "2:-1", // AnimationFrame (stdrt.exe:0x40e700 -> 0x40e6d0 via 0x40e490: int RHS via 0x412b50)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const rhs = toInt(evalParamExpr(cond.parameters[0], engine));
          const op = getComparisonOp(cond.parameters[0]);
          return compareValues(op, mmfInt(inst.active?.frameIndex ?? 0), mmfInt(rhs));
        },
        false,
      ),
  ],

  // Counter (7)
  [
    "7:-81", // CompareCounter (stdrt.exe:0x40d6d0)
    (cond, engine) =>
      filterObjectCondition(
        cond,
        engine,
        (inst) => {
          const rhs = evalParamExpr(cond.parameters[0], engine);
          const op = getComparisonOp(cond.parameters[0]);
          return compareValues(op, inst.counter?.value ?? mmfInt(0), rhs);
        },
        false,
      ),
  ],
  [
    "7:-29", // ObjectVisible (Counter; stdrt.exe:0x40f2a0 -> 0x40f280: checks RSFLAG_HIDDEN only)
    (cond, engine) => filterObjectCondition(cond, engine, (inst) => inst.visible, false),
  ],
]);

/** Extension condition handlers keyed by `${extensionName}:${extId}` where `extId = -81 - num`. */
export const EXTENSION_CONDITION_HANDLERS = new Map<string, ConditionHandler>([
  [
    "kclist:4", // HasFocus (num -85)
    // Accepted difference: in the Windows MMF2 runtime, kclist is a native Win32 list-box
    // control that can take keyboard focus. A browser/headless runtime has no such control,
    // so HasFocus is never true (negated NOT HasFocus still scopes normally).
    (cond, engine) => filterObjectCondition(cond, engine, () => false, true),
  ],
]);

export function supportsCondition(objectType: number, objectTypeName: string, num: number): boolean {
  const key = `${objectType}:${num}`;
  if (META_CONDITIONS.has(key)) return true;
  if (objectType >= OBJ_TYPE.EXTENSION_BASE && num <= -81) {
    return EXTENSION_CONDITION_HANDLERS.has(`${objectTypeName}:${-81 - num}`);
  }
  return BUILTIN_CONDITION_HANDLERS.has(key);
}

// ---------- Action Tables ----------

/**
 * Rotates a relative (x, y) offset by an MMF2 0..31 direction (0=right, 8=up, 16=left, 24=down).
 * Matches Chowdren base/mathcommon.h:290-315 (`get_dir`) and base/common.h:425-433 (`transform_pos`).
 */
function transformOffsetByDirection(x: number, y: number, dir: number): [number, number] {
  const d = dir & 31;
  let c: number;
  let s: number;
  switch (d) {
    case 0:
      c = 1;
      s = 0;
      break;
    case 8:
      c = 0;
      s = -1;
      break;
    case 16:
      c = -1;
      s = 0;
      break;
    case 24:
      c = 0;
      s = 1;
      break;
    default: {
      const r = (d * 11.25 * Math.PI) / 180;
      c = Math.cos(r);
      s = -Math.sin(r);
      break;
    }
  }
  return [Math.trunc(x * c - y * s), Math.trunc(x * s + y * c)];
}

interface ResolvedPosition {
  x: number;
  y: number;
  parent: MmfInstance | null;
}

function resolvePositions(pos: MmfPositionParam, engine: EventEngine): ResolvedPosition[] {
  if ((pos.flagsRaw & ~0x0f) !== 0) {
    throw new NotImplemented(`SetPosition unsupported position flags 0x${pos.flagsRaw.toString(16)}`);
  }
  if (pos.initialDirection && pos.defaultDirection) {
    throw new NotImplemented("SetPosition with both InitialDirection and DefaultDirection");
  }
  if (!pos.initialDirection && !pos.defaultDirection && pos.direction !== 0) {
    throw new NotImplemented(`SetPosition with explicit direction mask ${pos.direction}`);
  }
  if (pos.objectInfoParent === 0xffff) {
    if (pos.directionFlag || pos.actionPoint || pos.initialDirection) {
      throw new NotImplemented("SetPosition parent-relative flag without parent object");
    }
    return [{ x: pos.x, y: pos.y, parent: null }];
  }

  const parents = engine.getSelectedInstances(pos.objectInfoParent);
  const out: ResolvedPosition[] = [];
  for (const p of parents) {
    let ox = pos.x;
    let oy = pos.y;
    if (pos.directionFlag) {
      [ox, oy] = transformOffsetByDirection(ox, oy, p.active?.direction ?? 0);
    }
    if (pos.actionPoint) {
      const [ax, ay] = p.getActionPoint();
      out.push({ x: ax + ox, y: ay + oy, parent: p });
    } else {
      out.push({ x: p.x + ox, y: p.y + oy, parent: p });
    }
  }
  return out;
}

export const BUILTIN_ACTION_HANDLERS = new Map<string, ActionHandler>([
  // Game (-3)
  ["-3:0", (_a, engine) => engine.host.requestNextFrame()], // NextFrame
  ["-3:4", (_a, engine) => engine.host.requestEndApplication()], // EndApplication
  ["-3:5", (_a, engine) => engine.host.requestRestartApplication()], // RestartApplication
  [
    "-3:8", // CenterDisplayX
    (action, engine) => engine.host.centerDisplayX(toInt(evalParamExpr(action.parameters[0], engine))),
  ],
  [
    "-3:16", // SetFrameRate
    (action, engine) => engine.host.setFrameRate(toInt(evalParamExpr(action.parameters[0], engine))),
  ],
  [
    "-3:23", // SetFrameBackgroundColor
    (action, engine) => {
      const colorRef = toInt(evalParamExpr(action.parameters[0], engine));
      const [r, g, b] = unpackColorRef(colorRef);
      engine.host.setBackgroundColor(r, g, b);
    },
  ],

  // Speaker (-2)
  [
    "-2:11", // PlayChannelSample
    (action, engine) => {
      const sampleParam = action.parameters[0];
      if (!sampleParam || sampleParam.code !== 6) {
        throw new NotImplemented(`PlayChannelSample expects SAMPLE parameter, got ${sampleParam?.codeName ?? "none"}`);
      }
      const channel = toInt(evalParamExpr(action.parameters[1], engine));
      engine.host.playChannelSample(sampleParam.handle, channel, 1);
    },
  ],
  [
    "-2:12", // PlayLoopingChannelSample
    (action, engine) => {
      const sampleParam = action.parameters[0];
      if (!sampleParam || sampleParam.code !== 6) {
        throw new NotImplemented(
          `PlayLoopingChannelSample expects SAMPLE parameter, got ${sampleParam?.codeName ?? "none"}`,
        );
      }
      const channel = toInt(evalParamExpr(action.parameters[1], engine));
      const loops = toInt(evalParamExpr(action.parameters[2], engine));
      engine.host.playChannelSample(sampleParam.handle, channel, loops);
    },
  ],
  [
    "-2:17", // SetChannelVolume
    (action, engine) => {
      const channel = toInt(evalParamExpr(action.parameters[0], engine));
      const volume = toInt(evalParamExpr(action.parameters[1], engine));
      engine.host.setChannelVolume(channel, volume);
    },
  ],

  // System (-1)
  ["-1:0", () => {}], // Skip (MMF2 authentic no-op placeholder action on NewGroup/GroupEnd headers)
  [
    "-1:6", // ActivateGroup
    (action, engine) => {
      const p = action.parameters[0];
      if (!p || p.code !== 39) {
        throw new NotImplemented(`ActivateGroup expects GROUPPOINTER parameter, got ${p?.codeName ?? "none"}`);
      }
      engine.setGroupEnabled(p.id, true);
    },
  ],
  [
    "-1:7", // DeactivateGroup
    (action, engine) => {
      const p = action.parameters[0];
      if (!p || p.code !== 39) {
        throw new NotImplemented(`DeactivateGroup expects GROUPPOINTER parameter, got ${p?.codeName ?? "none"}`);
      }
      engine.setGroupEnabled(p.id, false);
    },
  ],
  [
    "-1:14", // StartLoop
    (action, engine) => {
      const name = toStringVal(evalParamExpr(action.parameters[0], engine));
      const times = toInt(evalParamExpr(action.parameters[1], engine));
      engine.runFastLoop(name, times);
    },
  ],
  [
    "-1:15", // StopLoop
    (action, engine) => {
      const name = toStringVal(evalParamExpr(action.parameters[0], engine));
      engine.stopFastLoop(name);
    },
  ],

  // Active (2)
  [
    "2:1", // SetPosition
    // In MMF2, SetPosition never changes the target's layer (POSITION.layer is only used by
    // CreateObject: mmfparser/player/event/actions/extension.pyx:116-127, create.py:53-62;
    // Chowdren/chowdren/writers/events/system.py:1181-1185,1291-1341). Dungeon Frame 2 Events
    // #14 (Active 3), #74 (Active 17), and #79 (Active 3) also carry layer=0 in POSITION for
    // Layer-2 objects.
    (action, engine) => {
      const posParam = action.parameters[0];
      if (!posParam || posParam.code !== 16) {
        throw new NotImplemented(`SetPosition expects POSITION parameter, got ${posParam?.codeName ?? "none"}`);
      }
      const pos = posParam.position;
      const positions = resolvePositions(pos, engine);
      if (positions.length === 0) return;
      const targets = engine.getSelectedInstances(action.objectInfo);
      for (let i = 0; i < targets.length; i++) {
        const inst = targets[i]!;
        if (inst.destroyed) continue;
        const resolved = positions[i % positions.length]!;
        inst.x = Math.trunc(resolved.x);
        inst.y = Math.trunc(resolved.y);
        if (pos.initialDirection && resolved.parent) {
          inst.setDirection(resolved.parent.active?.direction ?? 0);
        }
      }
    },
  ],
  [
    "2:2", // SetX
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.x = toInt(evalParamExpr(action.parameters[0], engine));
      }),
  ],
  [
    "2:3", // SetY
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.y = toInt(evalParamExpr(action.parameters[0], engine));
      }),
  ],
  [
    "2:15", // StopAnimation
    (action, engine) => forEachSelectedInstance(action, engine, (inst) => inst.stopAnimation()),
  ],
  [
    "2:16", // StartAnimation
    (action, engine) => forEachSelectedInstance(action, engine, (inst) => inst.startAnimation()),
  ],
  [
    "2:17", // ForceAnimation
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.forceAnimation(getShortOrExpr(action.parameters[0], engine));
      }),
  ],
  [
    "2:23", // SetDirection
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.setDirection(getDirectionFromParam(action.parameters[0], engine));
      }),
  ],
  [
    "2:24", // Destroy
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        engine.host.destroyInstance(inst);
      }),
  ],
  [
    "2:26", // Hide
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.visible = false;
      }),
  ],
  [
    "2:27", // Show
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.visible = true;
      }),
  ],
  [
    "2:31", // SetAlterableValue
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        const idx = getShortOrExpr(action.parameters[0], engine);
        const val = evalParamExpr(action.parameters[1], engine);
        inst.setAlterableValue(idx, val);
      }),
  ],
  [
    "2:32", // AddToAlterable
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        const idx = getShortOrExpr(action.parameters[0], engine);
        const val = evalParamExpr(action.parameters[1], engine);
        inst.setAlterableValue(idx, addValues(inst.getAlterableValue(idx), val));
      }),
  ],
  [
    "2:33", // SubtractFromAlterable
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        const idx = getShortOrExpr(action.parameters[0], engine);
        const val = evalParamExpr(action.parameters[1], engine);
        inst.setAlterableValue(idx, subValues(inst.getAlterableValue(idx), val));
      }),
  ],
  [
    "2:34", // SpreadValue (iterates in reverse creation order, matching MMF2 / Anaconda / Chowdren)
    (action, engine) => {
      const idx = getShortOrExpr(action.parameters[0], engine);
      const start = toInt(evalParamExpr(action.parameters[1], engine));
      const instances = engine.getSelectedInstances(action.objectInfo);
      for (let i = 0; i < instances.length; i++) {
        instances[i]!.setAlterableValue(idx, mmfInt(start + i));
      }
    },
  ],
  [
    "2:35", // EnableFlag
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.setFlag(toInt(evalParamExpr(action.parameters[0], engine)), true);
      }),
  ],
  [
    "2:36", // DisableFlag
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.setFlag(toInt(evalParamExpr(action.parameters[0], engine)), false);
      }),
  ],

  // Counter (7)
  [
    "7:27", // Show
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.visible = true;
      }),
  ],
  [
    "7:80", // SetCounterValue
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.setCounterValue(evalParamExpr(action.parameters[0], engine));
      }),
  ],
  [
    "7:81", // AddCounterValue
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        if (!inst.counter) return;
        const delta = evalParamExpr(action.parameters[0], engine);
        inst.setCounterValue(addValues(inst.counter.value, delta));
      }),
  ],
]);

/** Extension action handlers keyed by `${extensionName}:${extId}` where `extId = num - 80`. */
export const EXTENSION_ACTION_HANDLERS = new Map<string, ActionHandler>([
  // Layer object
  [
    "Layer:32", // HideLayerByIndex (num 112, 1-based layer index)
    (action, engine) => {
      const idx = toInt(evalParamExpr(action.parameters[0], engine)) - 1;
      const layer = engine.host.layers[idx];
      if (layer) layer.visible = false;
    },
  ],

  // Text Blitter (txtblt)
  [
    "txtblt:0", // SetText (num 80)
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        if (inst.txtblt) {
          inst.txtblt.text = toStringVal(evalParamExpr(action.parameters[0], engine));
        }
      }),
  ],

  // List (kclist)
  [
    "kclist:11", // Hide (num 91)
    (action, engine) =>
      forEachSelectedInstance(action, engine, (inst) => {
        inst.visible = false;
      }),
  ],
  [
    "kclist:21", // LoseFocus (num 101)
    // Accepted difference: no native Win32 list-box control can hold focus in a browser/headless
    // runtime, so relinquishing focus is a no-op (matches kclist:HasFocus always returning false).
    () => {},
  ],

  // Window Control (kcwctrl)
  [
    "kcwctrl:3", // SetWindowWidth (num 83)
    (action, engine) => {
      engine.host.setWindowWidth(toInt(evalParamExpr(action.parameters[0], engine)));
    },
  ],
  [
    "kcwctrl:4", // SetWindowHeight (num 84)
    (action, engine) => {
      engine.host.setWindowHeight(toInt(evalParamExpr(action.parameters[0], engine)));
    },
  ],
]);

export function supportsAction(objectType: number, objectTypeName: string, num: number): boolean {
  if (objectType >= OBJ_TYPE.EXTENSION_BASE && num >= 80) {
    return EXTENSION_ACTION_HANDLERS.has(`${objectTypeName}:${num - 80}`);
  }
  return BUILTIN_ACTION_HANDLERS.has(`${objectType}:${num}`);
}

// ---------- Event Engine ----------

export class EventEngine {
  readonly host: EventHost;
  private readonly qualifiers = new Map<number, number[]>();
  private readonly containers = new Map<number, GroupContainer>();
  private readonly startOfFrameEvents: CompiledEventGroup[] = [];
  private readonly alwaysEvents: CompiledEventGroup[] = [];
  private readonly onLoopEvents: CompiledEventGroup[] = [];
  private readonly loops = new Map<string, LoopState>();

  private selectedInstances = new Map<number, MmfInstance[]>();
  private loopCount = 0;
  private started = false;
  actionObjectIndex = -1;

  private readonly exprCtx: ExpressionContext;

  constructor(frameData: MmfFrameData, host: EventHost) {
    this.host = host;

    for (const q of frameData.qualifiers) {
      this.qualifiers.set(q.qualifierId, [...q.members]);
    }

    this.exprCtx = {
      getInstance: (oi) => this.getExpressionInstance(oi),
      getAllInstances: (oi) => this.getAllInstancesReverse(oi),
      randomInt: (max) => this.host.randomInt(max),
      getLoopIndex: (name) => this.loops.get(name.toLowerCase())?.index ?? 0,
      getXLeftFrame: () => this.host.getXLeftFrame(),
      getWindowWidth: () => this.host.getWindowWidth(),
      getWindowHeight: () => this.host.getWindowHeight(),
      getClientWidth: () => this.host.getClientWidth(),
      getClientHeight: () => this.host.getClientHeight(),
      getExtensionName: (ot) => this.host.getExtensionName(ot),
    };

    this.compile(frameData.eventGroups);
  }

  private compile(rawGroups: MmfEventGroup[]): void {
    const root = new GroupContainer(-1, "__root__", true, null);
    let currentContainer = root;

    for (const raw of rawGroups) {
      if (raw.conditions.length === 0) continue;
      const first = raw.conditions[0]!;

      // NewGroup (-1, -10)
      if (first.objectType === OBJ_TYPE.SYSTEM && first.num === -10) {
        const gp = first.parameters[0];
        if (!gp || gp.code !== 38) {
          throw new NotImplemented(`NewGroup expects GROUP parameter, got ${gp?.codeName ?? "none"}`);
        }
        const container = new GroupContainer(gp.id, gp.name, !gp.inactive, currentContainer);
        this.containers.set(gp.id, container);
        currentContainer = container;
        continue;
      }

      // GroupEnd (-1, -11)
      if (first.objectType === OBJ_TYPE.SYSTEM && first.num === -11) {
        if (currentContainer.parent) currentContainer = currentContainer.parent;
        continue;
      }

      // Split on OrFiltered (-1, -24) or OrLogical (-1, -25) and extract NotAlways (-1, -7).
      let orType: "none" | "filtered" | "logical" = "none";
      let notAlways = false;
      const branches: MmfCondition[][] = [];
      let currentBranch: MmfCondition[] = [];

      for (const c of raw.conditions) {
        if (c.objectType === OBJ_TYPE.SYSTEM && (c.num === -10 || c.num === -11)) {
          throw new NotImplemented(`Unexpected group marker ${c.name} (${c.num}) inside event conditions`);
        }
        if (c.objectType === OBJ_TYPE.SYSTEM && (c.num === -24 || c.num === -25)) {
          const nextOrType = c.num === -25 ? "logical" : "filtered";
          if (orType !== "none" && orType !== nextOrType) {
            throw new NotImplemented("Mixing OrFiltered and OrLogical in one event");
          }
          orType = nextOrType;
          if (currentBranch.length > 0) {
            branches.push(currentBranch);
            currentBranch = [];
          }
          continue;
        }
        if (c.objectType === OBJ_TYPE.SYSTEM && c.num === -7) {
          notAlways = true;
          continue;
        }
        // Validate every non-meta condition is implemented (fail fast, no silent stubs).
        if (!supportsCondition(c.objectType, c.objectTypeName, c.num)) {
          throw new NotImplemented(`Condition ${c.objectTypeName}(${c.objectType}):${c.num} (${c.name})`);
        }
        currentBranch.push(c);
      }
      if (currentBranch.length > 0) branches.push(currentBranch);
      if (branches.length === 0) continue;

      // Validate every action is implemented.
      for (const a of raw.actions) {
        if (!supportsAction(a.objectType, a.objectTypeName, a.num)) {
          throw new NotImplemented(`Action ${a.objectTypeName}(${a.objectType}):${a.num} (${a.name})`);
        }
      }

      const b0First = branches[0]![0]!;
      const isStartOfFrame = b0First.objectType === OBJ_TYPE.GAME && b0First.num === -1;
      const isOnLoop = b0First.objectType === OBJ_TYPE.SYSTEM && b0First.num === -16;

      // Strip trigger condition (StartOfFrame / OnLoop) from branch 0 since dispatch handles it.
      const compiledBranches = branches.map((b, bi) =>
        bi === 0 && (isStartOfFrame || isOnLoop) ? b.slice(1) : b,
      );

      const compiled: CompiledEventGroup = {
        identifier: raw.identifier,
        container: currentContainer,
        branches: compiledBranches,
        orType,
        notAlways,
        isStartOfFrame,
        onLoopParam: isOnLoop ? (b0First.parameters[0] ?? null) : null,
        actions: raw.actions,
        notAlwaysEnabled: true,
        notAlwaysLoopCount: -1,
      };

      if (isStartOfFrame) {
        this.startOfFrameEvents.push(compiled);
      } else if (isOnLoop) {
        this.onLoopEvents.push(compiled);
      } else {
        this.alwaysEvents.push(compiled);
      }
    }
  }

  /** Runs one event-loop pass (including StartOfFrame on the very first step). */
  step(): void {
    this.loopCount += 1;
    if (!this.started) {
      this.started = true;
      for (const ev of this.startOfFrameEvents) {
        this.executeGroup(ev);
      }
    }
    for (const ev of this.alwaysEvents) {
      this.executeGroup(ev);
    }
  }

  setGroupEnabled(id: number, enabled: boolean): void {
    const c = this.containers.get(id);
    if (c) c.enabled = enabled;
  }

  resolveHandles(objectInfo: number): number[] {
    if (isQualifierHandle(objectInfo)) {
      return this.qualifiers.get(objectInfo & QUALIFIER_MASK) ?? [];
    }
    return [objectInfo];
  }

  /**
   * Returns all live instances of `objectInfo` (or qualifier members) in reverse creation order
   * (newest to oldest), matching MMF2 / Chowdren `ObjectIterator`.
   */
  getAllInstancesReverse(objectInfo: number): MmfInstance[] {
    const handles = this.resolveHandles(objectInfo);
    const out: MmfInstance[] = [];
    for (const h of handles) {
      const list = this.host.getInstancesByObjectInfo(h);
      for (let i = list.length - 1; i >= 0; i--) {
        const inst = list[i]!;
        if (!inst.destroyed) out.push(inst);
      }
    }
    return out;
  }

  getSelectedInstances(objectInfo: number): MmfInstance[] {
    const handles = this.resolveHandles(objectInfo);
    const out: MmfInstance[] = [];
    for (const h of handles) {
      const sel = this.selectedInstances.get(h);
      if (sel !== undefined) {
        for (const inst of sel) {
          if (!inst.destroyed) out.push(inst);
        }
      } else {
        const list = this.host.getInstancesByObjectInfo(h);
        for (let i = list.length - 1; i >= 0; i--) {
          const inst = list[i]!;
          if (!inst.destroyed) out.push(inst);
        }
      }
    }
    return out;
  }

  /**
   * Mirrors `evt_FirstObject` (stdrt.exe:0x442d10 / 0x442e50): initializes `oilListSelected`
   * for any member handle not yet selected in this event (to all live instances in reverse
   * creation order) and returns a snapshot array of the instances to iterate.
   */
  initObjectSelection(objectInfo: number): MmfInstance[] {
    const handles = this.resolveHandles(objectInfo);
    const out: MmfInstance[] = [];
    for (const h of handles) {
      let sel = this.selectedInstances.get(h);
      if (sel === undefined) {
        sel = [];
        const list = this.host.getInstancesByObjectInfo(h);
        for (let i = list.length - 1; i >= 0; i--) {
          const inst = list[i]!;
          if (!inst.destroyed) sel.push(inst);
        }
        this.selectedInstances.set(h, sel);
      } else {
        for (let i = sel.length - 1; i >= 0; i--) {
          if (sel[i]!.destroyed) sel.splice(i, 1);
        }
      }
      for (const inst of sel) out.push(inst);
    }
    return out;
  }

  /** Mirrors `evt_DeleteCurrentObject` (stdrt.exe:0x443140): removes `inst` from its OI selection in place. */
  deselectInstance(inst: MmfInstance): void {
    const sel = this.selectedInstances.get(inst.objectInfo);
    if (!sel) return;
    const idx = sel.indexOf(inst);
    if (idx >= 0) sel.splice(idx, 1);
  }

  setSelectedInstances(objectInfo: number, instances: MmfInstance[]): void {
    const handles = this.resolveHandles(objectInfo);
    if (handles.length === 1) {
      this.selectedInstances.set(handles[0]!, instances);
      return;
    }
    for (const h of handles) {
      this.selectedInstances.set(
        h,
        instances.filter((inst) => inst.objectInfo === h),
      );
    }
  }

  snapshotSelection(): Map<number, MmfInstance[]> {
    const copy = new Map<number, MmfInstance[]>();
    for (const [k, v] of this.selectedInstances) {
      copy.set(k, [...v]);
    }
    return copy;
  }

  restoreSelection(snap: Map<number, MmfInstance[]>): void {
    this.selectedInstances = snap;
  }

  private getExpressionInstance(objectInfo: number): MmfInstance | null {
    let list = this.getSelectedInstances(objectInfo);
    if (list.length === 0) {
      // stdrt.exe:0x443522, 0x4435b3, 0x44382b (exp_GetObject): when the selected list is
      // empty, fall back to all live instances (oilObject) in reverse creation order.
      list = this.getAllInstancesReverse(objectInfo);
      if (list.length === 0) return null;
    }
    if (this.actionObjectIndex >= 0) {
      return list[this.actionObjectIndex % list.length]!;
    }
    // Outside an action loop, MMF2 returns the head of oilListSelected (newest surviving).
    return list[0]!;
  }

  evalTokens(tokens: readonly MmfExpressionToken[]): MmfValue {
    return evaluateExpression(tokens, this.exprCtx);
  }

  private evalCondition(cond: MmfCondition): boolean {
    if (cond.objectType >= OBJ_TYPE.EXTENSION_BASE && cond.num <= -81) {
      const extName = this.host.getExtensionName(cond.objectType) ?? cond.objectTypeName;
      const handler = EXTENSION_CONDITION_HANDLERS.get(`${extName}:${-81 - cond.num}`);
      if (!handler) {
        throw new NotImplemented(`Extension condition ${extName}(${cond.objectType}):${cond.num} (${cond.name})`);
      }
      return handler(cond, this);
    }
    const handler = BUILTIN_CONDITION_HANDLERS.get(`${cond.objectType}:${cond.num}`);
    if (!handler) {
      throw new NotImplemented(`Condition ${cond.objectTypeName}(${cond.objectType}):${cond.num} (${cond.name})`);
    }
    return handler(cond, this);
  }

  private execAction(action: MmfAction): void {
    if (action.objectType >= OBJ_TYPE.EXTENSION_BASE && action.num >= 80) {
      const extName = this.host.getExtensionName(action.objectType) ?? action.objectTypeName;
      const handler = EXTENSION_ACTION_HANDLERS.get(`${extName}:${action.num - 80}`);
      if (!handler) {
        throw new NotImplemented(`Extension action ${extName}(${action.objectType}):${action.num} (${action.name})`);
      }
      handler(action, this);
      return;
    }
    const handler = BUILTIN_ACTION_HANDLERS.get(`${action.objectType}:${action.num}`);
    if (!handler) {
      throw new NotImplemented(`Action ${action.objectTypeName}(${action.objectType}):${action.num} (${action.name})`);
    }
    handler(action, this);
  }

  /**
   * Collects every concrete object handle statically referenced for scoping by conditions in a branch
   * (including qualifier members and OBJECT parameters such as IsOverlapping's target object).
   */
  private collectBranchObjectHandles(branch: readonly MmfCondition[]): Set<number> {
    const handles = new Set<number>();
    for (const cond of branch) {
      if (cond.objectType >= 0) {
        for (const h of this.resolveHandles(cond.objectInfo)) {
          handles.add(h);
        }
      }
      for (const p of cond.parameters) {
        if (p.code === 1) {
          for (const h of this.resolveHandles(p.objectInfo)) {
            handles.add(h);
          }
        }
      }
    }
    return handles;
  }

  private executeGroup(ev: CompiledEventGroup): void {
    if (!ev.container.isEnabled()) return;

    const prevSelection = this.selectedInstances;
    let passed = false;

    if (ev.orType === "none") {
      this.selectedInstances = new Map();
      passed = true;
      const branch = ev.branches[0]!;
      for (const cond of branch) {
        if (!this.evalCondition(cond)) {
          passed = false;
          break;
        }
      }
    } else {
      // OR (filtered) and OR (logical) per Chowdren (converter.py:2639-2682,2785-2823) and MMF2:
      // - Each branch evaluates independently with a fresh selection.
      // - Only PASSING branches contribute their selections to the union (failing branches never
      //   leak partial selections from earlier conditions, unlike Anaconda player.pyx:212).
      // - For OR (filtered): every object handle statically referenced in a failing branch
      //   (including conditions skipped after short-circuit) gets an empty selection unless a
      //   passing branch also selected/referenced it.
      // - For OR (logical): objects only referenced in failing branches stay unfiltered (all instances).
      const unionSelected = new Map<number, MmfInstance[]>();
      const passedUnfiltered = new Set<number>();
      const referencedInFailed = new Set<number>();

      for (const branch of ev.branches) {
        this.selectedInstances = new Map();
        let branchPassed = true;
        for (const cond of branch) {
          if (!this.evalCondition(cond)) {
            branchPassed = false;
            break;
          }
        }
        const branchHandles = this.collectBranchObjectHandles(branch);
        if (branchPassed) {
          passed = true;
          for (const [h, list] of this.selectedInstances) {
            const existing = unionSelected.get(h);
            if (!existing) {
              unionSelected.set(h, [...list]);
            } else {
              for (const inst of list) {
                if (!existing.includes(inst)) existing.push(inst);
              }
            }
          }
          for (const h of branchHandles) {
            if (!this.selectedInstances.has(h)) {
              passedUnfiltered.add(h);
            }
          }
        } else if (ev.orType === "filtered") {
          for (const h of branchHandles) {
            referencedInFailed.add(h);
          }
        }
      }

      for (const h of passedUnfiltered) {
        unionSelected.delete(h);
      }
      if (ev.orType === "filtered") {
        for (const h of referencedInFailed) {
          if (!unionSelected.has(h) && !passedUnfiltered.has(h)) {
            unionSelected.set(h, []);
          }
        }
      }
      this.selectedInstances = unionSelected;
    }

    // Whole-event NotAlways ("only one action when event loops").
    if (!passed) {
      if (ev.notAlways) {
        ev.notAlwaysEnabled = true;
      }
      this.selectedInstances = prevSelection;
      return;
    }

    if (ev.notAlways && !ev.notAlwaysEnabled) {
      if (ev.notAlwaysLoopCount + 1 < this.loopCount) {
        ev.notAlwaysEnabled = true;
      } else {
        ev.notAlwaysLoopCount = this.loopCount;
        this.selectedInstances = prevSelection;
        return;
      }
    }

    for (const action of ev.actions) {
      this.execAction(action);
    }

    if (ev.notAlways) {
      ev.notAlwaysEnabled = false;
      ev.notAlwaysLoopCount = this.loopCount;
    }
    this.selectedInstances = prevSelection;
  }

  /** Executes a synchronous fast loop (MMF2 StartLoop). */
  runFastLoop(name: string, times: number): void {
    const key = name.toLowerCase();
    let loop = this.loops.get(key);
    if (!loop) {
      loop = { index: 0, stopped: false };
      this.loops.set(key, loop);
    }

    const oldIndex = loop.index;
    const oldStopped = loop.stopped;
    const savedSelection = this.snapshotSelection();
    const savedActionIndex = this.actionObjectIndex;

    loop.stopped = false;
    this.actionObjectIndex = -1;

    const matching: CompiledEventGroup[] = [];
    for (const ev of this.onLoopEvents) {
      if (!ev.onLoopParam) continue;
      const evName = toStringVal(evalParamExpr(ev.onLoopParam, this)).toLowerCase();
      if (evName === key) matching.push(ev);
    }

    let i = 0;
    while (true) {
      if (times >= 0 && i >= times) break;
      loop.index = i;
      for (const ev of matching) {
        this.executeGroup(ev);
      }
      if (loop.stopped) break;
      i = loop.index + 1;
    }

    loop.index = oldIndex;
    loop.stopped = oldStopped;
    this.actionObjectIndex = savedActionIndex;
    this.restoreSelection(savedSelection);
  }

  stopFastLoop(name: string): void {
    const key = name.toLowerCase();
    let loop = this.loops.get(key);
    if (!loop) {
      loop = { index: 0, stopped: true };
      this.loops.set(key, loop);
    } else {
      loop.stopped = true;
    }
  }

  exportState(): EventEngineSnapshot {
    return {
      loopCount: this.loopCount,
      started: this.started,
      groupEnabled: [...this.containers.entries()].map(([id, c]) => [id, c.enabled]),
      startOfFrameNotAlways: this.startOfFrameEvents.map((e) => [e.notAlwaysEnabled, e.notAlwaysLoopCount]),
      alwaysNotAlways: this.alwaysEvents.map((e) => [e.notAlwaysEnabled, e.notAlwaysLoopCount]),
      onLoopNotAlways: this.onLoopEvents.map((e) => [e.notAlwaysEnabled, e.notAlwaysLoopCount]),
    };
  }

  importState(snap: EventEngineSnapshot): void {
    this.loopCount = snap.loopCount;
    this.started = snap.started;
    this.selectedInstances.clear();
    this.loops.clear();
    this.actionObjectIndex = -1;
    for (const [id, enabled] of snap.groupEnabled) {
      const c = this.containers.get(id);
      if (c) c.enabled = enabled;
    }
    for (let i = 0; i < snap.startOfFrameNotAlways.length; i++) {
      const e = this.startOfFrameEvents[i]!;
      [e.notAlwaysEnabled, e.notAlwaysLoopCount] = snap.startOfFrameNotAlways[i]!;
    }
    for (let i = 0; i < snap.alwaysNotAlways.length; i++) {
      const e = this.alwaysEvents[i]!;
      [e.notAlwaysEnabled, e.notAlwaysLoopCount] = snap.alwaysNotAlways[i]!;
    }
    for (let i = 0; i < snap.onLoopNotAlways.length; i++) {
      const e = this.onLoopEvents[i]!;
      [e.notAlwaysEnabled, e.notAlwaysLoopCount] = snap.onLoopNotAlways[i]!;
    }
  }
}
