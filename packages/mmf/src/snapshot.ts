import type { ChannelState } from "./audio.ts";
import type {
  ActiveRuntimeState,
  CounterRuntimeState,
  ListRuntimeState,
  MmfInstance,
  MmfLayer,
} from "./instance.ts";
import type { MmfValue } from "./value.ts";

export interface EventEngineSnapshot {
  loopCount: number;
  started: boolean;
  groupEnabled: [number, boolean][];
  startOfFrameNotAlways: [boolean, number][];
  alwaysNotAlways: [boolean, number][];
  onLoopNotAlways: [boolean, number][];
}

export type PendingTransitionKind = "none" | "nextFrame" | "restartApp" | "endApp";

export interface InstanceSnapshot {
  /** Index in the frame's initial creation list for same- and cross-frame restore. */
  creationIndex: number;
  layerIndex: number;
  x: number;
  y: number;
  visible: boolean;
  destroyed: boolean;
  inactive: boolean;
  alterableValues: MmfValue[];
  flags: boolean[];
  active: ActiveRuntimeState | null;
  counter: CounterRuntimeState | null;
  textParagraph: number;
  txtbltText: string | null;
  kclist: ListRuntimeState | null;
  parserString: string;
}

export interface LayerSnapshot {
  visible: boolean;
  xCoefficient: number;
  yCoefficient: number;
}

export interface MmfRuntimeSnapshot {
  frameIndex: number;
  ended: boolean;
  frameRate: number;
  windowWidth: number;
  windowHeight: number;
  clientWidth: number;
  clientHeight: number;
  backgroundColor: [number, number, number];
  cameraX: number;
  cameraY: number;
  frameStartInstanceId: number;
  nextInstanceId: number;
  frameSteps: number;
  keysDown: number[];
  prevKeysDown: number[];
  pendingTransition: PendingTransitionKind;
  rngState: number;
  layers: LayerSnapshot[];
  /** Snapshots of all non-backdrop live instances (in creation order). */
  dynamicInstances: InstanceSnapshot[];
  /** Creation indices of all live instances (including backdrops) to detect destruction. */
  liveCount: number;
  eventEngine: EventEngineSnapshot;
  touchedAudioChannels: number[];
  audioChannels: [number, ChannelState][];
  audioPortState?: unknown;
}

export function captureInstanceSnapshot(inst: MmfInstance, creationIndex: number): InstanceSnapshot {
  return {
    creationIndex,
    layerIndex: inst.layerIndex,
    x: inst.x,
    y: inst.y,
    visible: inst.visible,
    destroyed: inst.destroyed,
    inactive: inst.inactive,
    alterableValues: inst.alterableValues.slice(),
    flags: inst.flags.slice(),
    active: inst.active ? { ...inst.active } : null,
    counter: inst.counter ? { ...inst.counter } : null,
    textParagraph: inst.textParagraph,
    txtbltText: inst.txtblt ? inst.txtblt.text : null,
    kclist: inst.kclist
      ? {
          lines: inst.kclist.lines.slice(),
          oneBasedIndex: inst.kclist.oneBasedIndex,
        }
      : null,
    parserString: inst.parserString,
  };
}

export function restoreInstanceSnapshot(inst: MmfInstance, snap: InstanceSnapshot): void {
  inst.layerIndex = snap.layerIndex;
  inst.x = snap.x;
  inst.y = snap.y;
  inst.visible = snap.visible;
  inst.destroyed = snap.destroyed;
  inst.inactive = snap.inactive;

  inst.alterableValues.length = snap.alterableValues.length;
  for (let i = 0; i < snap.alterableValues.length; i++) {
    inst.alterableValues[i] = snap.alterableValues[i]!;
  }
  inst.flags.length = snap.flags.length;
  for (let i = 0; i < snap.flags.length; i++) {
    inst.flags[i] = snap.flags[i]!;
  }

  if (snap.active && inst.active) {
    inst.active.direction = snap.active.direction;
    inst.active.currentAnimIndex = snap.active.currentAnimIndex;
    inst.active.currentAnim = snap.active.currentAnim;
    inst.active.currentDir = snap.active.currentDir;
    inst.active.oldAnimation = snap.active.oldAnimation;
    inst.active.forcedAnimation = snap.active.forcedAnimation;
    inst.active.frameIndex = snap.active.frameIndex;
    inst.active.loopsLeft = snap.active.loopsLeft;
    inst.active.counter = snap.active.counter;
    inst.active.stopped = snap.active.stopped;
  }

  if (snap.counter && inst.counter) {
    inst.counter.value = snap.counter.value;
    inst.counter.minimum = snap.counter.minimum;
    inst.counter.maximum = snap.counter.maximum;
    inst.counter.displayType = snap.counter.displayType;
  }

  inst.textParagraph = snap.textParagraph;

  if (snap.txtbltText !== null && inst.txtblt) {
    inst.txtblt.text = snap.txtbltText;
  }

  if (snap.kclist && inst.kclist) {
    inst.kclist.lines = snap.kclist.lines.slice();
    inst.kclist.oneBasedIndex = snap.kclist.oneBasedIndex;
  }

  inst.parserString = snap.parserString;
}

export function captureLayerSnapshots(layers: readonly MmfLayer[]): LayerSnapshot[] {
  return layers.map((l) => ({
    visible: l.visible,
    xCoefficient: l.xCoefficient,
    yCoefficient: l.yCoefficient,
  }));
}

export function restoreLayerSnapshots(layers: readonly MmfLayer[], snaps: readonly LayerSnapshot[]): void {
  for (let i = 0; i < snaps.length && i < layers.length; i++) {
    const l = layers[i]!;
    const s = snaps[i]!;
    l.visible = s.visible;
    l.xCoefficient = s.xCoefficient;
    l.yCoefficient = s.yCoefficient;
  }
}
