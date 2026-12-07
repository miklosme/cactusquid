import { BBOX_NONE, type Instance } from "./instance.ts";
import type { PackSprite } from "./pack.ts";
import { gmRound } from "./values.ts";

/**
 * Collision geometry, following OpenGMK's reimplementation of the Game Maker 8 runner (the nearest
 * documented relative of the 6/7 runners): an inclusive bounding box of the scaled and rotated
 * mask, then a per-pixel test over the overlap of the two boxes.
 */

const DEG = Math.PI / 180;

/** A sprite's collision mask: one bitmap per frame for precise sprites, the bounding box otherwise. */
export class Mask {
  private readonly frames: Uint8Array[];

  constructor(readonly sprite: PackSprite) {
    this.frames = sprite.masks.map((b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  }

  /** Whether pixel `(x, y)` of the given frame is solid. */
  solid(frame: number, x: number, y: number): boolean {
    const s = this.sprite;
    if (x < s.bbox.left || x > s.bbox.right || y < s.bbox.top || y > s.bbox.bottom) return false;
    if (!s.precise) return true;
    const n = this.frames.length;
    if (n === 0) return false;
    const bits = this.frames[((frame % n) + n) % n]!;
    const i = y * s.width + x;
    return ((bits[i >> 3]! >> (i & 7)) & 1) === 1;
  }
}

/** Recomputes an instance's bounding box in room coordinates from its mask sprite. */
export function updateBbox(inst: Instance, sprite: PackSprite | null): void {
  if (!inst.bboxStale) return;
  inst.bboxStale = false;
  if (!sprite) {
    inst.bboxLeft = inst.bboxRight = inst.bboxTop = inst.bboxBottom = BBOX_NONE;
    return;
  }
  const { x, y, image_xscale: xs, image_yscale: ys } = inst;
  let left = x - sprite.originX * xs + sprite.bbox.left * xs;
  let top = y - sprite.originY * ys + sprite.bbox.top * ys;
  let right = left + (sprite.bbox.right + 1 - sprite.bbox.left) * xs - 1;
  let bottom = top + (sprite.bbox.bottom + 1 - sprite.bbox.top) * ys - 1;
  if (xs <= 0) [left, right] = [right, left];
  if (ys <= 0) [top, bottom] = [bottom, top];
  const a = -inst.image_angle * DEG;
  const sin = Math.sin(a);
  const cos = Math.cos(a);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [cx, cy] of [[left, top], [right, top], [left, bottom], [right, bottom]] as const) {
    const dx = cx - x;
    const dy = cy - y;
    const rx = x + dx * cos - dy * sin;
    const ry = y + dx * sin + dy * cos;
    if (rx < minX) minX = rx;
    if (rx > maxX) maxX = rx;
    if (ry < minY) minY = ry;
    if (ry > maxY) maxY = ry;
  }
  inst.bboxLeft = gmRound(minX);
  inst.bboxRight = gmRound(maxX);
  inst.bboxTop = gmRound(minY);
  inst.bboxBottom = gmRound(maxY);
}

/** Whether room pixel `(px, py)` lands on a solid pixel of the instance's mask. */
function hits(inst: Instance, mask: Mask, px: number, py: number, sin: number, cos: number): boolean {
  const dx = px - gmRound(inst.x);
  const dy = py - gmRound(inst.y);
  const lx = Math.floor(mask.sprite.originX + (dx * cos - dy * sin) / inst.image_xscale);
  const ly = Math.floor(mask.sprite.originY + (dx * sin + dy * cos) / inst.image_yscale);
  // A scale of zero leaves no pixels to hit.
  if (!Number.isFinite(lx) || !Number.isFinite(ly)) return false;
  return mask.solid(Math.floor(inst.image_index), lx, ly);
}

/** Whether two instances overlap. Both bounding boxes must be up to date. */
export function collide(a: Instance, ma: Mask | null, b: Instance, mb: Mask | null): boolean {
  if (a === b) return false;
  if (a.bboxRight < b.bboxLeft || b.bboxRight < a.bboxLeft || a.bboxBottom < b.bboxTop || b.bboxBottom < a.bboxTop) {
    return false;
  }
  if (!ma || !mb) return false;
  const sinA = Math.sin(a.image_angle * DEG), cosA = Math.cos(a.image_angle * DEG);
  const sinB = Math.sin(b.image_angle * DEG), cosB = Math.cos(b.image_angle * DEG);
  const top = Math.max(a.bboxTop, b.bboxTop);
  const bottom = Math.min(a.bboxBottom, b.bboxBottom);
  const left = Math.max(a.bboxLeft, b.bboxLeft);
  const right = Math.min(a.bboxRight, b.bboxRight);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (hits(a, ma, x, y, sinA, cosA) && hits(b, mb, x, y, sinB, cosB)) return true;
    }
  }
  return false;
}
