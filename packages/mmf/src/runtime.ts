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
import { OBJ_TYPE, type FeatureQuery, type MmfFrameData, type MmfGameData } from "./types.ts";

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

/** Window-inactivation and playfield-kill margins (Chowdren `base/common.cpp:636-639`). */
const INACTIVE_X = 64;
const INACTIVE_Y = 16;
const KILL_X = 480;
const KILL_Y = 300;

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
    this.computeSleepPolicy(frameData);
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
      requestNextFrame: () => {
        if (this.pendingTransition.kind === "none") {
          this.pendingTransition = { kind: "nextFrame" };
        }
      },
      requestEndApplication: () => {
        this.pendingTransition = { kind: "endApp" };
      },
      requestRestartApplication: () => {
        if (this.pendingTransition.kind === "none") {
          this.pendingTransition = { kind: "restartApp" };
        }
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

  /**
   * Computes which object handles can sleep (`has_sleep`) and auto-destroy outside the
   * playfield (`has_kill`) for `frameData`.
   * Matches Chowdren `chowdren/writers/objects/__init__.py:71-91` and
   * `chowdren/writers/events/system.py:471-528,1008-1018`:
   *   - Only objects with `canSleep` (`preferences.Sleep` / `OEPREFS_SLEEP`) can sleep.
   *   - If `ManualSleep`: sleeps iff `!NeverSleep`.
   *   - If `!ManualSleep` (Automatic): sleeps iff the object has no collision/playfield-border
   *     events in this frame (`IsOverlapping`, `OnCollision`, `LeavingPlayfield`,
   *     `EnteringPlayfield`, or `IsOverlappingBackground`/`OnBackgroundCollision` when
   *     `TotalCollisionMask` is set). Qualifiers resolve to all member object handles.
   *   - `hasKill` iff `canKill` (`preferences.Kill`), `hasSleep`, and `!NeverKill`.
   */
  private computeSleepPolicy(frameData: MmfFrameData): void {
    this.sleepingOis = new Set();
    this.killingOis = new Set();

    const qualMembers = new Map<number, number[]>();
    for (const q of frameData.qualifiers) {
      qualMembers.set(q.objectInfo, q.members);
    }
    const resolve = (oi: number): number[] => qualMembers.get(oi) ?? [oi];

    const totalCollisionMask = frameData.totalCollisionMask ?? true;
    const collisionOis = new Set<number>();
    for (const group of frameData.eventGroups) {
      for (const cond of group.conditions) {
        if (cond.objectType < 0) continue;
        if (cond.num === -4 || cond.name === "IsOverlapping" || cond.name === "OnCollision") {
          for (const h of resolve(cond.objectInfo)) collisionOis.add(h);
          for (const p of cond.parameters) {
            if (p.code === 1) {
              for (const h of resolve(p.objectInfo)) collisionOis.add(h);
            }
          }
        } else if (
          totalCollisionMask &&
          (cond.num === -23 ||
            cond.num === -14 ||
            cond.name === "IsOverlappingBackground" ||
            cond.name === "OnBackgroundCollision")
        ) {
          for (const h of resolve(cond.objectInfo)) collisionOis.add(h);
        } else if (cond.name === "LeavingPlayfield" || cond.name === "EnteringPlayfield") {
          for (const h of resolve(cond.objectInfo)) collisionOis.add(h);
        }
      }
    }

    for (const objDef of this.game.objects.values()) {
      if (objDef.objectType === OBJ_TYPE.QUICK_BACKDROP || objDef.objectType === OBJ_TYPE.BACKDROP) {
        continue;
      }
      const canSleep = objDef.canSleep ?? objDef.objectType === OBJ_TYPE.ACTIVE;
      if (!canSleep) continue;
      const hasSleep = objDef.manualSleep ? !objDef.neverSleep : !collisionOis.has(objDef.handle);
      if (!hasSleep) continue;
      this.sleepingOis.add(objDef.handle);
      const canKill = objDef.canKill ?? objDef.objectType === OBJ_TYPE.ACTIVE;
      if (canKill && !objDef.neverKill) {
        this.killingOis.add(objDef.handle);
      }
    }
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
   * Step and frame-transition order (established from Chowdren, Anaconda, and original captures):
   *   1. Input sampling: roll `keysDown` into `prevKeysDown` and record the step's held keys so
   *      `KeyPressed` fires on rising edges (or on the explicit `pressed` edges a host passes)
   *      (Chowdren `base/run.cpp:616-625` `GameManager::update`, `InputList::update`).
   *   2. Pending frame transition (from the PREVIOUS step's event pass): both Chowdren and
   *      Anaconda agree that on the step whose event pass requests `NextFrame` or
   *      `RestartApplication`, a picture of the departing frame IS drawn before the new frame
   *      loads, and the destination frame loads and runs its first pass on the NEXT step:
   *      - Chowdren: `NextFrame` sets `next_frame = index + 1` (`writers/events/system.py:1709-1747`)
   *        and `RestartApplication` sets `next_frame = -2` (`base/common.cpp:1079-1082`) during
   *        `Frame::update()` (`base/common.cpp:1314`). `Frame::update()` returns `!has_quit` =
   *        `true` (`base/common.cpp:1322`), `GameManager::update_frame()` returns `1`
   *        (`base/run.cpp:263-266`), and `GameManager::update()` calls `draw()` on the departing
   *        frame (`base/run.cpp:712-734`). At the start of the NEXT `update_frame()`, lines
   *        `231-235` see `frame->next_frame != -1`, call `set_frame(frame->next_frame)`
   *        (`base/run.cpp:389-428`), and fall through to line `263` (`frame->update()`, running
   *        `init()`, `update_objects()`, `on_start()`, `handle_events()`, `update_display_center()`),
   *        then `draw()` presents the finished first picture of the new frame.
   *      - Anaconda: `NextFrame` (`actions/application.py:35-39`) and `RestartApplication`
   *        (`actions/application.py:29-33`, `main.pyx:356-359`) call `set_frame(index)`, which
   *        defers the switch via `clock.schedule_once(self._update_now, 0, index)` and returns
   *        without detaching `eventPlayer` (`main.pyx:293-298`). `GamePlayer.update()` completes
   *        `eventPlayer.loop()` (`main.pyx:469`), sees `not eventPlayer.detached` (`472`) and
   *        `not self.finished` (`476`), and calls `self.draw(); window.flip()` (`481-482`) on the
   *        departing frame. `_update_now` (`287-288`) then calls `set_frame(index, forced=True)`
   *        before the next `update()` runs the new frame's `StartOfFrame` + event pass + `draw()`.
   *      On `RestartApplication`, unconditionally stop all samples even when `SamplesOverFrames`
   *      is set and reset channel volumes to 100 and `frameRate` to the app default (Chowdren
   *      `base/run.cpp:405-416`, Anaconda `mmfparser/player/media.py:125-127,217-220`); on
   *      `NextFrame`, stop samples only when `!samplesOverFrames` (`run.cpp:398-400`,
   *      `main.pyx:320-321`). If `NextFrame` advances past the last frame, mark `ended` and stop
   *      audio without presenting a new frame (`main.pyx:325-329`).
   *   3. Sleep/kill check and Active animations: before events on every step including the
   *      frame's first step (`frameSteps === 0`), evaluate window inactivation (`INACTIVE_X=64`,
   *      `INACTIVE_Y=16`, clamped to `KILL_X=480`/`KILL_Y=300` at frame edges, Chowdren
   *      `base/common.cpp:636-690,2271-2303`) for sleep-eligible objects (`converter.py:847-864`).
   *      Sleeping objects skip `updateAnimation()` (and movements) and resume seamlessly on the
   *      step they re-enter the inactive box. Awake Actives advance their animation counter using
   *      strict `counter > 100` with `counter` preserved across `ForceAnimation` and across finite
   *      completion (Chowdren `base/common.cpp:1284-1311`, `base/objects/active.cpp:61-78,225-274`;
   *      confirmed by `vaud/motion-run-walk-scroll`, `vaud/motion-jump`, and `vaud-r4/`).
   *   4. Event pass: on the frame's first step, run `StartOfFrame` events before regular events;
   *      then evaluate regular event groups top-to-bottom. Frame-change actions defer until the
   *      pass finishes.
   *   5. Immediate quit on `EndApplication`: both Chowdren (`base/common.cpp:1322`,
   *      `base/run.cpp:264-266,723-724`) and Anaconda (`main.pyx:366-375,476-482`) terminate on
   *      the step `EndApplication` ran without drawing the departing step. `NextFrame` and
   *      `RestartApplication` remain queued in `pendingTransition` so this step's picture of the
   *      departing frame is presented and step 2 of the next `step()` loads the destination frame.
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

  private runFrameStep(): void {
    // Animation speed multiplier: TimedMovements scales by movement_timer_base / frame_rate.
    const timerMul = this.currentFrame.timedMovements
      ? this.currentFrame.movementTimerBase / (this.frameRate || 60)
      : 1.0;

    // Inactive/kill box in frame coordinates (Chowdren base/common.cpp:636-690).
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
      if (this.sleepingOis.has(inst.objectInfo)) {
        const layer = this.layers[inst.layerIndex];
        let offX: number;
        let offY: number;
        if (inst.followFrame) {
          offX = this.cameraX - Math.trunc(this.cameraX * (layer?.xCoefficient ?? 1));
          offY = this.cameraY - Math.trunc(this.cameraY * (layer?.yCoefficient ?? 1));
        } else {
          // ScrollingIndependent instances keep screen-relative coordinates in this runtime.
          offX = this.cameraX;
          offY = this.cameraY;
        }
        const ix1 = baseX1 - offX;
        const ix2 = baseX2 - offX;
        const iy1 = baseY1 - offY;
        const iy2 = baseY2 - offY;
        const b = inst.getBounds();
        const inInactive = b.x1 <= ix2 && b.y1 <= iy2 && b.x2 >= ix1 && b.y2 >= iy1;

        if (this.killingOis.has(inst.objectInfo)) {
          // Chowdren FrameObject::update_kill (base/common.cpp:2282-2303).
          if (inst.inactive) {
            if (inInactive) inst.inactive = false;
          } else if (!inInactive) {
            inst.inactive = true;
            const kx1 = -KILL_X - offX;
            const kx2 = vw + KILL_X - offX;
            const ky1 = -KILL_Y - offY;
            const ky2 = vh + KILL_Y - offY;
            const inKill = b.x1 <= kx2 && b.y1 <= ky2 && b.x2 >= kx1 && b.y2 >= ky1;
            if (!inKill) {
              toKill.push(inst);
              continue;
            }
          }
        } else {
          // Chowdren FrameObject::update_inactive (base/common.cpp:2271-2280).
          inst.inactive = !inInactive;
        }

        if (inst.inactive) continue;
      }

      if (inst.active) {
        inst.updateAnimation(timerMul);
      }
    }
    for (const inst of toKill) {
      this.destroyInstance(inst);
    }

    this.eventEngine.step();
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
