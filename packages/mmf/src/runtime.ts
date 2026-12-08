import { silentMmfAudio, type MmfAudioPort } from "./audio.ts";
import { MaskCache } from "./collision.ts";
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
  private eventEngine!: EventEngine;
  private nextInstanceId = 1;
  private frameSteps = 0;

  private keysDown = new Set<number>();
  private prevKeysDown = new Set<number>();
  private pendingTransition: PendingTransition = { kind: "none" };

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
      this.audio.stopAll();
      return;
    }

    this.frameIndex = index;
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
      if (instDef.parentType !== 0) continue;
      const objDef = this.game.objects.get(instDef.objectInfo);
      if (!objDef) continue;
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
      isKeyPressed: (vk) => this.keysDown.has(vk) && !this.prevKeysDown.has(vk),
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
        this.audio.playChannelSample(handle, channel, loops);
      },
      setChannelVolume: (channel, volume) => {
        this.audio.setChannelVolume(channel, volume);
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

  /** Executes one fixed step of the MMF2 game loop with the given Windows VK codes held down. */
  step(keys: readonly number[]): void {
    if (this.ended) return;

    this.prevKeysDown = this.keysDown;
    this.keysDown = new Set(keys);
    this.pendingTransition = { kind: "none" };

    // Animation speed multiplier: TimedMovements scales by movement_timer_base / frame_rate.
    const timerMul = this.currentFrame.timedMovements
      ? this.currentFrame.movementTimerBase / (this.frameRate || 60)
      : 1.0;

    // Update Active animations before events (matches Anaconda main.pyx:460-470 and Chowdren common.cpp:1297-1315).
    if (this.frameSteps > 0) {
      for (const inst of this.allInstances) {
        if (!inst.destroyed && inst.active) {
          inst.updateAnimation(timerMul);
        }
      }
    }

    this.eventEngine.step();
    this.frameSteps++;

    // Apply deferred frame transition or termination at end of step.
    const trans = this.takePendingTransition();
    if (trans.kind === "endApp") {
      this.ended = true;
      this.audio.stopAll();
    } else if (trans.kind === "restartApp") {
      if (!this.game.samplesOverFrames) this.audio.stopAll();
      this.frameRate = this.game.frameRate || 60;
      this.loadFrame(0);
    } else if (trans.kind === "nextFrame") {
      if (!this.game.samplesOverFrames) this.audio.stopAll();
      this.loadFrame(this.frameIndex + 1);
    }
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
      nextInstanceId: this.nextInstanceId,
      frameSteps: this.frameSteps,
      keysDown: [...this.keysDown],
      prevKeysDown: [...this.prevKeysDown],
      rngState: this.rng.getState(),
      layers: captureLayerSnapshots(this.layers),
      dynamicInstances,
      liveCount: this.allInstances.length,
      eventEngine: this.eventEngine.exportState(),
    };
  }

  /** Restores the runtime to a previously captured snapshot. */
  loadState(snap: MmfRuntimeSnapshot): void {
    const crossFrame = snap.frameIndex !== this.frameIndex;
    if (crossFrame) {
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
    this.nextInstanceId = snap.nextInstanceId;
    this.frameSteps = snap.frameSteps;
    this.keysDown = new Set(snap.keysDown);
    this.prevKeysDown = new Set(snap.prevKeysDown);
    this.pendingTransition = { kind: "none" };
    this.rng.setState(snap.rngState);
    restoreLayerSnapshots(this.layers, snap.layers);

    let structuralChange = crossFrame || snap.liveCount !== this.allInstances.length;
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
  }
}
