import { silentMmfAudio, type ChannelState, type MmfAudioPort } from "./audio.ts";
import { MaskCache } from "./collision.ts";
import { NotImplemented } from "./errors.ts";
import { EventEngine, supportsAction, supportsCondition, type EventHost } from "./events.ts";
import { supportsExpressionToken } from "./expressions.ts";
import {
  MmfInstance,
  MmfLayer,
  SUPPORTED_BUILTIN_OBJECT_TYPES,
  SUPPORTED_EXTENSIONS,
  SUPPORTED_INK_EFFECTS,
  SUPPORTED_MOVEMENTS,
} from "./instance.ts";
import { renderFrameRgba, type RgbaBuffer } from "./render.ts";
import { MmfRng } from "./rng.ts";
import {
  captureInstanceSnapshot,
  captureLayerSnapshots,
  restoreInstanceSnapshot,
  restoreLayerSnapshots,
  type MmfRuntimeSnapshot,
} from "./snapshot.ts";
import { OBJ_TYPE, type FeatureQuery, type MmfFrameData, type MmfGameData, type MmfObjectDef } from "./types.ts";

/**
 * Reports whether the MMF2 runtime implements the queried feature.
 * Derived directly from the runtime's own handler and type tables.
 */
export function supportsFeature(feature: FeatureQuery): boolean {
  switch (feature.kind) {
    case "condition":
      return supportsCondition(feature.objectType, feature.objectTypeName, feature.num);
    case "action":
      return supportsAction(feature.objectType, feature.objectTypeName, feature.num);
    case "expression":
      return supportsExpressionToken(feature.objectType, feature.objectTypeName, feature.num);
    case "objectType":
      if (feature.objectType >= OBJ_TYPE.EXTENSION_BASE) {
        return SUPPORTED_EXTENSIONS.has(feature.objectTypeName);
      }
      return SUPPORTED_BUILTIN_OBJECT_TYPES.has(feature.objectType);
    case "movement":
      return SUPPORTED_MOVEMENTS.has(feature.num);
    case "inkEffect":
      return SUPPORTED_INK_EFFECTS.has(feature.num);
    default:
      return false;
  }
}

export interface MmfRuntimeOptions {
  seed?: number;
  audio?: MmfAudioPort;
}

type PendingTransition =
  | { kind: "none" }
  | { kind: "nextFrame" }
  | { kind: "restartApp" }
  | { kind: "endApp" };

/** Window-inactivation and playfield-kill margins (stdrt.exe 0x419e29..0x419f00, 0x41bab7..0x41bb85). */
const INACTIVE_X = 64;
const INACTIVE_Y = 16;
const KILL_X = 480;
const KILL_Y = 300;

/**
 * oilLimitFlags bits set by stdrt.exe event preparation (0x4300a8..0x430165, 0x43025c..0x4302d4)
 * and consumed by frame-start automatic sleep initialization (0x430e3e..0x430e85).
 */
const OIL_LIMIT_SPRITE_COL = 0x100; // -4 IsOverlapping, -14 OnCollision (0x4300b1, 0x4300c7 -> 0x43010e); (-6,-4/-7)
const OIL_LIMIT_BG_COL = 0x200; // -13 OnBackgroundCollision (0x4300ce -> 0x4300d9), gated by LEF_TOTALCOLMASK (0x20)
const OIL_LIMIT_PLAYFIELD = 0x400; // -11 EnteringPlayfield, -12 LeavingPlayfield (0x4300ee, 0x4300be -> 0x4300f9)

/**
 * Computes which object handles can sleep (`sleepingOis`) and auto-destroy outside the playfield
 * (`killingOis`) for `frameData`, matching stdrt.exe 0x4300a8..0x430165, 0x43025c..0x4302d4, and
 * 0x430e3e..0x430e85:
 *   - Only objects with `canSleep` (`OEPREFS_SLEEP`) participate in sleep/kill.
 *   - If `ManualSleep` (OEFlag 0x8000, 0x430e41..0x430e43): keep the author's `NeverSleep` (0x4000).
 *   - If `!ManualSleep` (Automatic, 0x430e45..0x430e82): clear `NeverSleep`, then set it (keeping
 *     the object awake) iff:
 *       * `(limitFlags & 0x500) != 0`: `-4` (IsOverlapping, 0xfffc0000) or `-14` (OnCollision,
 *         0xfff20000) on either subject or OBJECT parameter (0x100); `-11` (EnteringPlayfield,
 *         0xfff50000) or `-12` (LeavingPlayfield, 0xfff40000) on subject (0x400); or mouse
 *         object conditions `(-6, -4)` / `(-6, -7)` on OBJECT parameter (0x100); OR
 *       * `(limitFlags & 0x200) != 0 && totalCollisionMask`: `-13` (OnBackgroundCollision,
 *         0xfff30000) when frame header flag 0x20 (`LEF_TOTALCOLMASK`, 0x430e65) is set.
 *     `-23` (IsOverlappingBackground, 0xffe90000) sets NO limit flag and does not keep an object awake.
 *     Qualifiers resolve to all member object handles (0x431340..0x431390).
 *   - `killingOis` holds sleep-eligible objects with `canKill` (`OEPREFS_KILL`) and `!NeverKill`
 *     (OEFlag 0x2000, tested at 0x401f41).
 */
export function computeSleepPolicy(
  objects: ReadonlyMap<number, MmfObjectDef>,
  frameData: MmfFrameData,
): { sleepingOis: Set<number>; killingOis: Set<number> } {
  const sleepingOis = new Set<number>();
  const killingOis = new Set<number>();

  const qualMembers = new Map<number, number[]>();
  for (const q of frameData.qualifiers) {
    qualMembers.set(q.objectInfo, q.members);
  }
  const resolve = (oi: number): number[] => qualMembers.get(oi) ?? [oi];

  const limitFlags = new Map<number, number>();
  const addLimit = (oi: number, bit: number) => {
    for (const h of resolve(oi)) {
      limitFlags.set(h, (limitFlags.get(h) ?? 0) | bit);
    }
  };

  for (const group of frameData.eventGroups) {
    for (const cond of group.conditions) {
      if (cond.objectType < 2) {
        // stdrt.exe 0x43025c (0xfff9fffa: -6,-7 ObjectClicked) & 0x4302ab (0xfffcfffa: -6,-4 MouseOnObject)
        if (cond.objectType === -6 && (cond.num === -4 || cond.num === -7)) {
          for (const p of cond.parameters) {
            if (p.code === 1) addLimit(p.objectInfo, OIL_LIMIT_SPRITE_COL);
          }
        }
        continue;
      }
      // stdrt.exe 0x4300a8..0x430165: switch on high 16 bits (cond.num << 16) by numeric code.
      switch (cond.num) {
        case -4: // IsOverlapping (0xfffc0000, 0x4300b1 -> 0x43010e)
        case -14: // OnCollision (0xfff20000, 0x4300c7 -> 0x43010e)
          addLimit(cond.objectInfo, OIL_LIMIT_SPRITE_COL);
          for (const p of cond.parameters) {
            if (p.code === 1) addLimit(p.objectInfo, OIL_LIMIT_SPRITE_COL);
          }
          break;
        case -13: // OnBackgroundCollision (0xfff30000, 0x4300ce -> 0x4300d9)
          addLimit(cond.objectInfo, OIL_LIMIT_BG_COL);
          break;
        case -11: // EnteringPlayfield (0xfff50000, 0x4300ee -> 0x4300f9)
        case -12: // LeavingPlayfield (0xfff40000, 0x4300be -> 0x4300f9)
          addLimit(cond.objectInfo, OIL_LIMIT_PLAYFIELD);
          break;
      }
    }
  }

  const totalCollisionMask = frameData.totalCollisionMask ?? true;
  for (const objDef of objects.values()) {
    if (objDef.objectType === OBJ_TYPE.QUICK_BACKDROP || objDef.objectType === OBJ_TYPE.BACKDROP) {
      continue;
    }
    const canSleep = objDef.canSleep ?? objDef.objectType === OBJ_TYPE.ACTIVE;
    if (!canSleep) continue;
    const flags = limitFlags.get(objDef.handle) ?? 0;
    const autoKeepAwake =
      (flags & (OIL_LIMIT_SPRITE_COL | OIL_LIMIT_PLAYFIELD)) !== 0 ||
      ((flags & OIL_LIMIT_BG_COL) !== 0 && totalCollisionMask);
    const hasSleep = objDef.manualSleep ? !objDef.neverSleep : !autoKeepAwake;
    if (!hasSleep) continue;
    sleepingOis.add(objDef.handle);
    const canKill = objDef.canKill ?? objDef.objectType === OBJ_TYPE.ACTIVE;
    if (canKill && !objDef.neverKill) {
      killingOis.add(objDef.handle);
    }
  }

  return { sleepingOis, killingOis };
}

/** Headless Clickteam Multimedia Fusion 2 runtime. */
export class MmfRuntime {
  readonly game: MmfGameData;
  readonly audio: MmfAudioPort;
  readonly rng: MmfRng;
  private readonly masks = new MaskCache();

  frameIndex = 0;
  ended = false;
  frameRate: number;
  windowWidth: number;
  windowHeight: number;
  clientWidth: number;
  clientHeight: number;

  private currentFrame!: MmfFrameData;
  private backgroundColor: [number, number, number] = [0, 0, 0];
  private cameraX = 0;
  private cameraY = 0;
  private layers: MmfLayer[] = [];
  private initialInstances: MmfInstance[] = [];
  private allInstances: MmfInstance[] = [];
  private instancesByOi = new Map<number, MmfInstance[]>();
  private sleepingOis = new Set<number>();
  private killingOis = new Set<number>();
  private eventEngine!: EventEngine;
  private frameStartInstanceId = 1;
  private nextInstanceId = 1;
  private frameSteps = 0;

  private keysDown = new Set<number>();
  private prevKeysDown = new Set<number>();
  private keysPressed: Set<number> | null = null;
  private pendingTransition: PendingTransition = { kind: "none" };
  private readonly touchedAudioChannels = new Set<number>();
  private readonly audioChannels = new Map<number, ChannelState>();

  constructor(game: MmfGameData, options: MmfRuntimeOptions = {}) {
    this.game = game;
    this.audio = options.audio ?? silentMmfAudio;
    this.rng = new MmfRng(options.seed ?? 1);
    this.frameRate = game.frameRate || 60;
    this.windowWidth = game.windowWidth;
    this.windowHeight = game.windowHeight;
    this.clientWidth = game.windowWidth;
    this.clientHeight = game.windowHeight;

    if (game.frames.length === 0) {
      this.ended = true;
    } else {
      this.loadFrame(0);
    }
  }

  get frame(): number {
    return this.frameIndex;
  }

  /** Whether the last step queued a frame change (or the application's end past the last frame) for the next `step()`. */
  get transitionPending(): boolean {
    return this.pendingTransition.kind !== "none";
  }

  /** Frame index the next `step()` will load before running, or `null` if staying or ending. */
  get pendingFrame(): number | null {
    if (this.pendingTransition.kind === "restartApp") return this.game.frames.length > 0 ? 0 : null;
    if (this.pendingTransition.kind === "nextFrame") {
      const next = this.frameIndex + 1;
      return next < this.game.frames.length ? next : null;
    }
    return null;
  }

  get scrollX(): number {
    return this.cameraX;
  }

  get scrollY(): number {
    return this.cameraY;
  }

  get currentBackgroundColor(): readonly [number, number, number] {
    return this.backgroundColor;
  }

  /** Live instances of `objectInfo` in recorded runtime order. */
  objects(objectInfo: number): { x: number; y: number }[] {
    const list = this.instancesByOi.get(objectInfo);
    if (!list) return [];
    const out: { x: number; y: number }[] = [];
    for (const inst of list) {
      if (!inst.destroyed) out.push({ x: inst.x, y: inst.y });
    }
    return out;
  }

  /** Direct access to live instances of `objectInfo` for diagnostics and tests. */
  getInstances(objectInfo: number): readonly MmfInstance[] {
    const list = this.instancesByOi.get(objectInfo);
    if (!list) return [];
    return list.filter((inst) => !inst.destroyed);
  }

  /** Direct access to layers for diagnostics and tests. */
  getLayers(): readonly MmfLayer[] {
    return this.layers;
  }

  private loadFrame(index: number): void {
    if (index < 0 || index >= this.game.frames.length) {
      this.ended = true;
      this.stopAllAudio();
      return;
    }

    this.frameIndex = index;
    this.frameStartInstanceId = this.nextInstanceId;
    const frameData = this.game.frames[index]!;
    this.currentFrame = frameData;
    this.backgroundColor = [
      frameData.backgroundColor[0],
      frameData.backgroundColor[1],
      frameData.backgroundColor[2],
    ];
    this.cameraX = 0;
    this.cameraY = 0;
    this.frameSteps = 0;
    this.initialInstances = [];
    this.allInstances = [];
    this.instancesByOi = new Map();
    const policy = computeSleepPolicy(this.game.objects, frameData);
    this.sleepingOis = policy.sleepingOis;
    this.killingOis = policy.killingOis;
    this.layers = frameData.layers.map((l) => new MmfLayer(l));
    if (this.layers.length === 0) {
      this.layers.push(
        new MmfLayer({
          index: 0,
          name: "Layer 1",
          visible: true,
          toHide: false,
          xCoefficient: 1,
          yCoefficient: 1,
          wrapHorizontally: false,
          wrapVertically: false,
        }),
      );
    }

    // Create instances in exact recorded order (not handle order).
    for (const instDef of frameData.instances) {
      if (instDef.parentType !== 0) {
        throw new NotImplemented(
          `Frame ${index} instance handle=${instDef.handle} (objectInfo=${instDef.objectInfo}) has unsupported parentType ${instDef.parentType}`,
        );
      }
      const objDef = this.game.objects.get(instDef.objectInfo);
      if (!objDef) {
        throw new NotImplemented(
          `Frame ${index} instance handle=${instDef.handle} references missing objectInfo ${instDef.objectInfo}`,
        );
      }
      const layerIdx = Math.max(0, Math.min(instDef.layer, this.layers.length - 1));
      const inst = new MmfInstance(
        this.nextInstanceId++,
        objDef,
        instDef.x,
        instDef.y,
        layerIdx,
        this.game,
        this.masks,
        this.rng,
      );
      this.initialInstances.push(inst);
      this.allInstances.push(inst);
      let list = this.instancesByOi.get(inst.objectInfo);
      if (!list) {
        list = [];
        this.instancesByOi.set(inst.objectInfo, list);
      }
      list.push(inst);
      this.layers[layerIdx]!.addInstance(inst);
    }

    const host: EventHost = {
      layers: this.layers,
      getInstancesByObjectInfo: (oi) => this.instancesByOi.get(oi) ?? [],
      destroyInstance: (inst) => this.destroyInstance(inst),
      isKeyDown: (vk) => this.keysDown.has(vk),
      isKeyPressed: (vk) =>
        this.keysPressed !== null ? this.keysPressed.has(vk) : this.keysDown.has(vk) && !this.prevKeysDown.has(vk),
      randomInt: (max) => this.rng.nextInt(max),
      pickDirection: (mask) => this.rng.pickDirection(mask),
      getExtensionName: (ot) => this.game.extensions.get(ot)?.name,
      // stdrt.exe: each of the three actions stores into the same `rhQuit` word without testing it
      // (0x408560 = 1, 0x4085e0 = 0xFFFE, 0x4085f0 = 4), so the last one run in a pass decides.
      requestNextFrame: () => {
        this.pendingTransition = { kind: "nextFrame" };
      },
      requestEndApplication: () => {
        this.pendingTransition = { kind: "endApp" };
      },
      requestRestartApplication: () => {
        this.pendingTransition = { kind: "restartApp" };
      },
      centerDisplayX: (x) => this.centerDisplayX(x),
      getXLeftFrame: () => this.cameraX,
      setFrameRate: (fps) => {
        if (fps > 0) this.frameRate = fps;
      },
      setBackgroundColor: (r, g, b) => {
        this.backgroundColor = [r & 0xff, g & 0xff, b & 0xff];
      },
      playChannelSample: (handle, channel, loops) => {
        this.playAudioSample(handle, channel, loops);
      },
      setChannelVolume: (channel, volume) => {
        this.setAudioChannelVolume(channel, volume);
      },
      getWindowWidth: () => this.windowWidth,
      getWindowHeight: () => this.windowHeight,
      getClientWidth: () => this.clientWidth,
      getClientHeight: () => this.clientHeight,
      setWindowWidth: (w) => {
        const border = this.windowWidth - this.clientWidth;
        this.windowWidth = w;
        this.clientWidth = Math.max(0, w - border);
      },
      setWindowHeight: (h) => {
        const border = this.windowHeight - this.clientHeight;
        this.windowHeight = h;
        this.clientHeight = Math.max(0, h - border);
      },
    };

    this.eventEngine = new EventEngine(frameData, host);
  }

  private destroyInstance(inst: MmfInstance): void {
    if (inst.destroyed) return;
    inst.destroyed = true;
    const layer = this.layers[inst.layerIndex];
    if (layer) layer.removeInstance(inst);
    const list = this.instancesByOi.get(inst.objectInfo);
    if (list) {
      const idx = list.indexOf(inst);
      if (idx >= 0) list.splice(idx, 1);
    }
    const allIdx = this.allInstances.indexOf(inst);
    if (allIdx >= 0) this.allInstances.splice(allIdx, 1);
  }

  private centerDisplayX(centerX: number): void {
    const viewW = Math.min(this.currentFrame.width, this.game.windowWidth);
    const maxOffset = Math.max(0, this.currentFrame.virtualWidth - viewW);
    const desired = Math.trunc(centerX - viewW / 2);
    this.cameraX = Math.max(0, Math.min(maxOffset, desired));
  }

  /**
   * Executes one fixed step of the MMF2 game loop with the given Windows VK codes held down.
   *
   * Step and frame-transition order (re-derived from stdrt.exe `f_GameLoop` 0x41a330..0x41a993,
   * `PlayApplication` 0x404ba0..0x404d69, sprite sleep/wake handler 0x401de0..0x401fb6, and
   * original captures):
   *   1. Input sampling: roll `keysDown` into `prevKeysDown` and record the step's held keys so
   *      `KeyPressed` fires on rising edges (or on the explicit `pressed` edges a host passes).
   *   2. Pending frame transition (from the PREVIOUS step's event pass): on the step whose event
   *      pass requests `NextFrame` (0x408560, `rhQuit = 1`) or `RestartApplication` (0x4085f0,
   *      `rhQuit = 4`), `f_GameLoop` still calls `f_ScreenUpdate` (0x41a92d..0x41a93b -> 0x41b800)
   *      to draw and present the departing frame before returning `rhQuit` to `PlayApplication`
   *      (0x404cbd -> `EndFrame` 0x419b10). `StartFrame` (0x404c3e -> 0x4189d0 -> `f_InitLoop`
   *      0x431d10) creates objects with `rhOldTimer = GetFrameTick()` (0x432964), so the new frame
   *      runs its first pass (`StartOfFrame` + events + draw) on the NEXT step.
   *      On `RestartApplication`, unconditionally stop all samples even when `SamplesOverFrames`
   *      is set and reset channel volumes to 100 and `frameRate` to the app default; on
   *      `NextFrame`, stop samples only when `!samplesOverFrames`. If `NextFrame` advances past
   *      the last frame, mark `ended` and stop audio without presenting a new frame.
   *   3. Per-object update and sleep/wake handler (`f_GameLoop` object loop 0x41a823..0x41a88e ->
   *      0x401de0..0x401fb6), before events on every step including `frameSteps === 0`, using
   *      inactive margins `INACTIVE_X=64`, `INACTIVE_Y=16` (clamped to `KILL_X=480`/`KILL_Y=300`
   *      at frame edges; 0x419e29..0x419f00, 0x41bab7..0x41bb85):
   *      - If currently sleeping (`RSFLAG_SLEEPING`, 0x401df0..0x401df7 -> 0x401f5a..0x401fb6):
   *        test bbox against inactive box (0x401f5a..0x401f9a); if back inside, clear
   *        `RSFLAG_SLEEPING` (0x401f9c..0x401fa3) and call `AddSprite` (0x401fa7) so it will draw
   *        and collide again; return WITHOUT calling movement/animation (`[esi+0xc0]`).
   *      - If currently awake (0x401dfd..0x401f59): run movement/animation (`call [esi+0xc0]`,
   *        0x401e66) FIRST (strict `counter > 100`, counter preserved across `ForceAnimation` and
   *        finite completion; 0x421d46, 0x421de9). Then if not `NeverSleep` (0x401e7d..0x401e87,
   *        computed by `computeSleepPolicy` per 0x4300a8..0x430165 & 0x430e3e..0x430e85):
   *          * inside inactive box (0x401e8d..0x401ecb): stay awake;
   *          * outside inactive box, inside kill box (0x401ed1..0x401eef): set `RSFLAG_SLEEPING`
   *            and delete the sprite (`DelSprite`, `rcSprite = NULL`, 0x401ef1..0x401f2b) so the
   *            sleeping object is not drawn and excluded from sprite/fine-backdrop collisions;
   *          * outside kill box (0x401f3d..0x401f59): if `NeverKill` (0x2000, 0x401f41..0x401f44)
   *            return awake (neither killed nor put to sleep); else queue destruction via
   *            `f_KillObject` (0x401f4a -> 0x41c330, destroyed at 0x41a8d7 -> 0x41c370).
   *   4. Event pass (0x41a897 `0x442080`, 0x41a8b7 `0x442240`): on step 0, run `StartOfFrame`
   *      events before regular events; then evaluate regular event groups top-to-bottom.
   *      Frame-change actions defer until the pass finishes. Deferred kill-list destruction runs
   *      after the event pass (0x41a8d7 -> 0x41c370).
   *   5. Departing render & `EndApplication`: `f_GameLoop` calls `f_ScreenUpdate` (0x41a92d..0x41a93b
   *      -> 0x41b800) whenever `rhQuit != 0`, BEFORE testing `rhQuit == 0xFFFE` (`EndApplication`,
   *      0x4085e0, tested at 0x41a946..0x41a969). Thus on `EndApplication`, `ended` becomes `true`
   *      and audio stops while `screenshot()` still reflects the ending step's picture (which
   *      `web.ts` presents once on `ended`). `NextFrame` and `RestartApplication` remain queued in
   *      `pendingTransition` so this step's departing picture is presented and step 2 of the next
   *      `step()` loads the destination frame.
   */
  step(keys: readonly number[], pressed?: readonly number[]): void {
    if (this.ended) return;

    this.prevKeysDown = this.keysDown;
    this.keysDown = new Set(keys);
    this.keysPressed = pressed ? new Set(pressed) : null;

    const pending = this.takePendingTransition();
    if (pending.kind === "restartApp") {
      this.resetApplicationForRestart();
      this.loadFrame(0);
    } else if (pending.kind === "nextFrame") {
      if (!this.game.samplesOverFrames) this.stopAllAudio();
      this.loadFrame(this.frameIndex + 1);
    }
    if (this.ended) return;

    this.runFrameStep();

    if (this.pendingTransition.kind === "endApp") {
      this.pendingTransition = { kind: "none" };
      this.ended = true;
      this.stopAllAudio();
    }
  }

  private getSleepOffset(inst: MmfInstance): { offX: number; offY: number } {
    if (inst.followFrame) {
      const layer = this.layers[inst.layerIndex];
      return {
        offX: this.cameraX - Math.trunc(this.cameraX * (layer?.xCoefficient ?? 1)),
        offY: this.cameraY - Math.trunc(this.cameraY * (layer?.yCoefficient ?? 1)),
      };
    }
    // ScrollingIndependent instances keep screen-relative coordinates in this runtime.
    return { offX: this.cameraX, offY: this.cameraY };
  }

  private runFrameStep(): void {
    // Animation speed multiplier: TimedMovements scales by movement_timer_base / frame_rate.
    const timerMul = this.currentFrame.timedMovements
      ? this.currentFrame.movementTimerBase / (this.frameRate || 60)
      : 1.0;

    // Inactive/kill box in frame coordinates (stdrt.exe 0x419e29..0x419f00, 0x41bab7..0x41bb85).
    const viewW = Math.min(this.currentFrame.width, this.game.windowWidth);
    const viewH = Math.min(this.currentFrame.height, this.game.windowHeight);
    const vw = this.currentFrame.virtualWidth;
    const vh = this.currentFrame.virtualHeight;
    let baseX1 = this.cameraX - INACTIVE_X;
    if (baseX1 < 0) baseX1 = -KILL_X;
    let baseX2 = this.cameraX + viewW + INACTIVE_X;
    if (baseX2 > vw) baseX2 = vw + KILL_X;
    let baseY1 = this.cameraY - INACTIVE_Y;
    if (baseY1 < 0) baseY1 = -KILL_Y;
    let baseY2 = this.cameraY + viewH + INACTIVE_Y;
    if (baseY2 > vh) baseY2 = vh + KILL_Y;

    const toKill: MmfInstance[] = [];
    for (const inst of this.allInstances) {
      if (inst.destroyed) continue;
      if (inst.inactive) {
        // stdrt.exe 0x401df0..0x401df7 -> 0x401f5a..0x401fb6: wake if back inside inactive box
        // (clearing RSFLAG_SLEEPING and calling AddSprite at 0x401fa7), and return WITHOUT
        // calling movement/animation ([esi+0xc0]) on the wake step.
        const { offX, offY } = this.getSleepOffset(inst);
        const b = inst.getBounds();
        const inInactive =
          b.x1 <= baseX2 - offX && b.y1 <= baseY2 - offY && b.x2 >= baseX1 - offX && b.y2 >= baseY1 - offY;
        if (inInactive) {
          inst.inactive = false;
        }
        continue;
      }

      // stdrt.exe 0x401e65..0x401e66: awake object runs movement/animation ([esi+0xc0]) FIRST.
      if (inst.active) {
        inst.updateAnimation(timerMul);
      }

      // stdrt.exe 0x401e7d..0x401f59: after updating, check inactive box then kill box.
      if (this.sleepingOis.has(inst.objectInfo)) {
        const { offX, offY } = this.getSleepOffset(inst);
        const b = inst.getBounds();
        const inInactive =
          b.x1 <= baseX2 - offX && b.y1 <= baseY2 - offY && b.x2 >= baseX1 - offX && b.y2 >= baseY1 - offY;
        if (!inInactive) {
          const inKill =
            b.x1 <= vw + KILL_X - offX &&
            b.y1 <= vh + KILL_Y - offY &&
            b.x2 >= -KILL_X - offX &&
            b.y2 >= -KILL_Y - offY;
          if (inKill) {
            // stdrt.exe 0x401ef1..0x401f2b: RSFLAG_SLEEPING |= 4, DelSprite, rcSprite = NULL.
            inst.inactive = true;
          } else if (this.killingOis.has(inst.objectInfo)) {
            // stdrt.exe 0x401f3d..0x401f4a: outside kill box and !NeverKill -> f_KillObject (0x41c330).
            // If NeverKill (0x2000), 0x401f44 returns without sleeping or killing.
            toKill.push(inst);
          }
        }
      }
    }

    this.eventEngine.step();
    // stdrt.exe 0x41a8d7 -> 0x41c370: destroy queued kill-list objects after the event pass.
    for (const inst of toKill) {
      this.destroyInstance(inst);
    }
    this.frameSteps++;
  }

  private playAudioSample(handle: number, channel: number, loops: number): void {
    let ch = this.audioChannels.get(channel);
    if (!ch) {
      ch = { handle: null, loops: 0, volume: 100 };
      this.audioChannels.set(channel, ch);
    }
    ch.handle = handle;
    ch.loops = loops;
    this.audio.playChannelSample(handle, channel, loops);
  }

  private setAudioChannelVolume(channel: number, volume: number): void {
    this.touchedAudioChannels.add(channel);
    const clamped = Math.max(0, Math.min(100, Math.trunc(volume)));
    let ch = this.audioChannels.get(channel);
    if (!ch) {
      ch = { handle: null, loops: 0, volume: 100 };
      this.audioChannels.set(channel, ch);
    }
    ch.volume = clamped;
    this.audio.setChannelVolume(channel, volume);
  }

  private stopAllAudio(): void {
    for (const ch of this.audioChannels.values()) {
      ch.handle = null;
      ch.loops = 0;
    }
    this.audio.stopAll();
  }

  private resetApplicationForRestart(): void {
    this.stopAllAudio();
    for (const ch of this.touchedAudioChannels) {
      this.setAudioChannelVolume(ch, 100);
    }
    this.touchedAudioChannels.clear();
    this.frameRate = this.game.frameRate || 60;
  }

  private takePendingTransition(): PendingTransition {
    const trans = this.pendingTransition;
    this.pendingTransition = { kind: "none" };
    return trans;
  }

  /** Renders the game's window at its native resolution (e.g. 320x240) as RGBA. */
  screenshot(): RgbaBuffer {
    const w = this.game.windowWidth;
    const h = this.game.windowHeight;
    if (!this.currentFrame) {
      return { width: w, height: h, data: new Uint8Array(w * h * 4) };
    }
    return renderFrameRgba(w, h, this.backgroundColor, this.layers, this.cameraX, this.cameraY, this.game);
  }

  /** Captures a full, restorable snapshot of the runtime state. */
  saveState(): MmfRuntimeSnapshot {
    const dynamicInstances = [];
    for (let i = 0; i < this.initialInstances.length; i++) {
      const inst = this.initialInstances[i]!;
      if (!inst.isBackdrop) dynamicInstances.push(captureInstanceSnapshot(inst, i));
    }
    const audioChannels: [number, ChannelState][] = [];
    for (const [ch, s] of this.audioChannels) {
      audioChannels.push([ch, { handle: s.handle, loops: s.loops, volume: s.volume }]);
    }
    return {
      frameIndex: this.frameIndex,
      ended: this.ended,
      frameRate: this.frameRate,
      windowWidth: this.windowWidth,
      windowHeight: this.windowHeight,
      clientWidth: this.clientWidth,
      clientHeight: this.clientHeight,
      backgroundColor: [this.backgroundColor[0], this.backgroundColor[1], this.backgroundColor[2]],
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      frameStartInstanceId: this.frameStartInstanceId,
      nextInstanceId: this.nextInstanceId,
      frameSteps: this.frameSteps,
      keysDown: [...this.keysDown],
      prevKeysDown: [...this.prevKeysDown],
      pendingTransition: this.pendingTransition.kind,
      rngState: this.rng.getState(),
      layers: captureLayerSnapshots(this.layers),
      dynamicInstances,
      liveCount: this.allInstances.length,
      eventEngine: this.eventEngine.exportState(),
      touchedAudioChannels: [...this.touchedAudioChannels],
      audioChannels,
      audioPortState: this.audio.saveState?.(),
    };
  }

  private audioChannelsEqual(target: readonly [number, ChannelState][]): boolean {
    if (this.audioChannels.size !== target.length) return false;
    for (const [ch, s] of target) {
      const cur = this.audioChannels.get(ch);
      if (!cur || cur.handle !== s.handle || cur.loops !== s.loops || cur.volume !== s.volume) {
        return false;
      }
    }
    return true;
  }

  private restoreAudioState(snap: MmfRuntimeSnapshot): void {
    if (this.audio.loadState) {
      this.audio.loadState(snap.audioPortState);
    } else if (!this.audioChannelsEqual(snap.audioChannels)) {
      this.audio.stopAll();
      const targetMap = new Map<number, ChannelState>(snap.audioChannels);
      const resetSet = new Set<number>([...this.audioChannels.keys(), ...this.touchedAudioChannels]);
      for (const ch of resetSet) {
        if (!targetMap.has(ch)) {
          const prevVol = this.audioChannels.get(ch)?.volume ?? 100;
          if (prevVol !== 100 || this.touchedAudioChannels.has(ch)) {
            this.audio.setChannelVolume(ch, 100);
          }
        }
      }
      for (const [ch, s] of snap.audioChannels) {
        const prevVol = this.audioChannels.get(ch)?.volume ?? 100;
        if (prevVol !== s.volume || s.volume !== 100) {
          this.audio.setChannelVolume(ch, s.volume);
        }
        if (s.handle !== null && s.loops === 0) {
          this.audio.playChannelSample(s.handle, ch, s.loops);
        }
      }
    }

    this.audioChannels.clear();
    for (const [ch, s] of snap.audioChannels) {
      this.audioChannels.set(ch, { handle: s.handle, loops: s.loops, volume: s.volume });
    }
    this.touchedAudioChannels.clear();
    for (const ch of snap.touchedAudioChannels) {
      this.touchedAudioChannels.add(ch);
    }
  }

  /** Restores the runtime to a previously captured snapshot. */
  loadState(snap: MmfRuntimeSnapshot): void {
    const needsReload =
      snap.frameIndex !== this.frameIndex || snap.frameStartInstanceId !== this.frameStartInstanceId;
    if (needsReload) {
      this.nextInstanceId = snap.frameStartInstanceId;
      this.loadFrame(snap.frameIndex);
    }
    this.ended = snap.ended;
    this.frameRate = snap.frameRate;
    this.windowWidth = snap.windowWidth;
    this.windowHeight = snap.windowHeight;
    this.clientWidth = snap.clientWidth;
    this.clientHeight = snap.clientHeight;
    this.backgroundColor = [snap.backgroundColor[0], snap.backgroundColor[1], snap.backgroundColor[2]];
    this.cameraX = snap.cameraX;
    this.cameraY = snap.cameraY;
    this.frameStartInstanceId = snap.frameStartInstanceId;
    this.nextInstanceId = snap.nextInstanceId;
    this.frameSteps = snap.frameSteps;
    this.keysDown = new Set(snap.keysDown);
    this.prevKeysDown = new Set(snap.prevKeysDown);
    this.keysPressed = null;
    this.pendingTransition = { kind: snap.pendingTransition };
    this.rng.setState(snap.rngState);
    restoreLayerSnapshots(this.layers, snap.layers);

    let structuralChange = needsReload || snap.liveCount !== this.allInstances.length;
    for (const s of snap.dynamicInstances) {
      const inst = this.initialInstances[s.creationIndex]!;
      if (inst.destroyed !== s.destroyed || inst.layerIndex !== s.layerIndex) {
        structuralChange = true;
      }
      restoreInstanceSnapshot(inst, s);
    }

    if (structuralChange) {
      this.allInstances = [];
      this.instancesByOi = new Map();
      for (const layer of this.layers) layer.instances.length = 0;
      for (const inst of this.initialInstances) {
        if (inst.destroyed) continue;
        this.allInstances.push(inst);
        let list = this.instancesByOi.get(inst.objectInfo);
        if (!list) {
          list = [];
          this.instancesByOi.set(inst.objectInfo, list);
        }
        list.push(inst);
        if (!inst.isBackdrop) {
          this.layers[inst.layerIndex]!.instances.push(inst);
        }
      }
    }

    this.eventEngine.importState(snap.eventEngine);
    this.restoreAudioState(snap);
  }
}
