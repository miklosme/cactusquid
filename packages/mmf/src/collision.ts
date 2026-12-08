import type { MmfImage } from "./types.ts";

/** Collision shape in frame-world coordinates. */
export interface CollisionShape {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  height: number;
  isBox: boolean;
  /** Per-pixel solid mask (0 or 1), row-major `y * width + x`. Null when `isBox` is true. */
  mask: Uint8Array | null;
}

/** Builds and caches fine collision bitmasks (alpha > 0) for every image in a game. */
export class MaskCache {
  private readonly masks = new Map<number, Uint8Array>();

  getMask(image: MmfImage): Uint8Array {
    let mask = this.masks.get(image.handle);
    if (mask) return mask;
    const count = image.width * image.height;
    mask = new Uint8Array(count);
    const rgba = image.rgba;
    for (let i = 0; i < count; i++) {
      mask[i] = rgba[i * 4 + 3]! > 0 ? 1 : 0;
    }
    this.masks.set(image.handle, mask);
    return mask;
  }
}

/** Pixel-exact / box collision test between two collision shapes. */
export function shapesCollide(a: CollisionShape, b: CollisionShape): boolean {
  if (a.width <= 0 || a.height <= 0 || b.width <= 0 || b.height <= 0) return false;
  if (a.x2 <= b.x1 || a.y2 <= b.y1 || a.x1 >= b.x2 || a.y1 >= b.y2) return false;
  if (a.isBox && b.isBox) return true;

  const ix1 = a.x1 > b.x1 ? a.x1 : b.x1;
  const iy1 = a.y1 > b.y1 ? a.y1 : b.y1;
  const ix2 = a.x2 < b.x2 ? a.x2 : b.x2;
  const iy2 = a.y2 < b.y2 ? a.y2 : b.y2;

  const aMask = a.mask;
  const bMask = b.mask;
  const aw = a.width;
  const bw = b.width;
  const aOffX = ix1 - a.x1;
  const bOffX = ix1 - b.x1;
  const spanW = ix2 - ix1;

  if (a.isBox && bMask) {
    for (let y = iy1; y < iy2; y++) {
      const bRow = (y - b.y1) * bw + bOffX;
      for (let dx = 0; dx < spanW; dx++) {
        if (bMask[bRow + dx]!) return true;
      }
    }
    return false;
  }
  if (b.isBox && aMask) {
    for (let y = iy1; y < iy2; y++) {
      const aRow = (y - a.y1) * aw + aOffX;
      for (let dx = 0; dx < spanW; dx++) {
        if (aMask[aRow + dx]!) return true;
      }
    }
    return false;
  }
  if (aMask && bMask) {
    for (let y = iy1; y < iy2; y++) {
      const aRow = (y - a.y1) * aw + aOffX;
      const bRow = (y - b.y1) * bw + bOffX;
      for (let dx = 0; dx < spanW; dx++) {
        if (aMask[aRow + dx]! && bMask[bRow + dx]!) return true;
      }
    }
    return false;
  }
  return false;
}

const BUCKET_WIDTH = 64;

/** Spatial column index for static background obstacle shapes on a single layer. */
export class ObstacleIndex {
  private readonly buckets = new Map<number, CollisionShape[]>();

  add(shape: CollisionShape): void {
    if (shape.width <= 0 || shape.height <= 0) return;
    const minCol = Math.floor(shape.x1 / BUCKET_WIDTH);
    const maxCol = Math.floor((shape.x2 - 1) / BUCKET_WIDTH);
    for (let col = minCol; col <= maxCol; col++) {
      let bucket = this.buckets.get(col);
      if (!bucket) {
        bucket = [];
        this.buckets.set(col, bucket);
      }
      bucket.push(shape);
    }
  }

  overlaps(shape: CollisionShape): boolean {
    if (shape.width <= 0 || shape.height <= 0) return false;
    const minCol = Math.floor(shape.x1 / BUCKET_WIDTH);
    const maxCol = Math.floor((shape.x2 - 1) / BUCKET_WIDTH);
    for (let col = minCol; col <= maxCol; col++) {
      const bucket = this.buckets.get(col);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        if (shapesCollide(shape, bucket[i]!)) return true;
      }
    }
    return false;
  }
}
