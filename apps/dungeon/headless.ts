import { resolve } from "node:path";
import {
  MmfRuntime,
  supportsFeature,
  type MmfAudioPort,
  type FeatureQuery,
  type MmfGameData,
} from "@cactusquid/mmf";
import { loadMmfDumpFromDir } from "@cactusquid/mmf/node";

export interface Headless {
  /** One step of the game at its frame rate, with these Windows virtual-key codes held down. */
  step(keys: readonly number[]): void;
  /** Index of the running frame in the application's frame order (0 title, 1 flash, 2 game, 3 ending). */
  readonly frame: number;
  /** True once the application has ended (EndApplication, or NextFrame past the last frame). */
  readonly ended: boolean;
  /** The live instances of an object, by its object info handle in the dump, in runtime order. */
  objects(objectInfo: number): { x: number; y: number }[];
  /** What the game's window shows now: RGBA, at the game's own resolution. */
  screenshot(): { width: number; height: number; data: Uint8Array };
}

const DECOMPILED_DIR = resolve(import.meta.dir, "../../decompiled/dungeon");

let cachedGameData: MmfGameData | null = null;

export function loadDungeonGameData(): MmfGameData {
  if (!cachedGameData) {
    cachedGameData = loadMmfDumpFromDir(DECOMPILED_DIR);
  }
  return cachedGameData;
}

/** True when the runtime implements this feature of the format as the original runtime behaves. */
export function supports(feature: FeatureQuery): boolean {
  return supportsFeature(feature);
}

export function createHeadless(options?: {
  seed?: number;
  audio?: MmfAudioPort;
}): Headless {
  const gameData = loadDungeonGameData();
  return new MmfRuntime(gameData, {
    seed: options?.seed,
    audio: options?.audio,
  });
}

export function createDungeonRuntime(options?: {
  seed?: number;
  audio?: MmfAudioPort;
}): MmfRuntime {
  const gameData = loadDungeonGameData();
  return new MmfRuntime(gameData, {
    seed: options?.seed,
    audio: options?.audio,
  });
}
