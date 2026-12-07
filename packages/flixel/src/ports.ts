// Platform ports that keep `@cactusquid/flixel` headless and testable under `bun test`.

export interface DecodedImage {
  width: number;
  height: number;
  /** Straight (non-premultiplied) RGBA pixels, length = width * height * 4. */
  rgba: Uint8ClampedArray;
}

export interface AssetStore {
  getImage(assetId: string): DecodedImage | null;
  getBinary(assetId: string): Uint8Array | null;
  hasSound(assetId: string): boolean;
  getSoundDurationMs?(assetId: string): number;
}

export class MemoryAssetStore implements AssetStore {
  readonly images = new Map<string, DecodedImage>();
  readonly binaries = new Map<string, Uint8Array>();
  readonly sounds = new Set<string>();
  readonly soundDurations = new Map<string, number>();

  getImage(assetId: string): DecodedImage | null {
    return this.images.get(assetId) ?? null;
  }
  getBinary(assetId: string): Uint8Array | null {
    return this.binaries.get(assetId) ?? null;
  }
  hasSound(assetId: string): boolean {
    return this.sounds.has(assetId);
  }
  getSoundDurationMs(assetId: string): number {
    return this.soundDurations.get(assetId) ?? 0;
  }
}

export interface AudioChannelHandle {
  stop(): void;
  setTransform(volume: number, pan: number): void;
  readonly positionMs: number;
  onComplete?: () => void;
}

export interface AudioPort {
  play(assetId: string, volume: number, pan: number, loops: number, startTimeMs: number): AudioChannelHandle | null;
  getLengthMs(assetId: string): number;
  stopAll(): void;
}

export const silentAudio: AudioPort = {
  play(assetId, _volume, _pan, _loops, startTimeMs) {
    if (!assetId) return null;
    return {
      stop() {},
      setTransform() {},
      positionMs: startTimeMs,
    };
  },
  getLengthMs(assetId) {
    return tryGetPlatform()?.assets.getSoundDurationMs?.(assetId) ?? 0;
  },
  stopAll() {},
};

export interface StoragePort {
  get(name: string): Record<string, any> | null;
  set(name: string, data: Record<string, any>): void;
}

export class MemoryStorage implements StoragePort {
  private readonly store = new Map<string, string>();
  get(name: string): Record<string, any> | null {
    const raw = this.store.get(name);
    return raw ? JSON.parse(raw) : null;
  }
  set(name: string, data: Record<string, any>): void {
    this.store.set(name, JSON.stringify(data));
  }
}

export interface LineMetricsData {
  width: number;
  height: number;
  ascent: number;
  descent: number;
  leading: number;
}

export interface TextRenderRequest {
  text: string;
  font: string;
  size: number;
  color: number; // 0xRRGGBB
  width: number;
  height: number;
  align: string;
  multiline: boolean;
  wordWrap: boolean;
}

export interface FontRasterizer {
  measureLines(req: TextRenderRequest): { lines: string[]; metrics: LineMetricsData[] };
  rasterize(req: TextRenderRequest): DecodedImage;
}

export interface FlxPlatform {
  assets: AssetStore;
  audio: AudioPort;
  storage: StoragePort;
  fonts: FontRasterizer;
  /** Deterministic game clock in milliseconds (driven by FlxHost). */
  nowMs: number;
  /** Open external URLs (no-op in headless tests). */
  openUrl(url: string, target?: string): void;
}

export class NotImplemented extends Error {
  constructor(feature: string) {
    super(`Not implemented in @cactusquid/flixel: ${feature}`);
    this.name = "NotImplemented";
  }
}

let activePlatform: FlxPlatform | null = null;
let platformGeneration = 0;

export function setPlatform(platform: FlxPlatform): void {
  activePlatform = platform;
  platformGeneration++;
}

export function getPlatformGeneration(): number {
  return platformGeneration;
}

export function tryGetPlatform(): FlxPlatform | null {
  return activePlatform;
}

export function getPlatform(): FlxPlatform {
  if (!activePlatform) {
    throw new Error("Flixel platform not initialized; call setPlatform() or create a FlxHost first.");
  }
  return activePlatform;
}
