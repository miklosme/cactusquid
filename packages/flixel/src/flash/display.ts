// Minimal faithful software-blitting implementation of `flash.display.*`.
// Flixel 2.x renders entirely by blitting `BitmapData` onto `FlxG.buffer`.

import { getPlatform, NotImplemented } from "../ports.ts";
import { EventDispatcher, IOErrorEvent } from "./events.ts";
import { ColorTransform, Matrix, Point, Rectangle } from "./geom.ts";

export class BlendMode {
  static readonly NORMAL = "normal";
  static readonly ADD = "add";
  static readonly MULTIPLY = "multiply";
  static readonly SCREEN = "screen";
  static readonly SUBTRACT = "subtract";
  static readonly DARKEN = "darken";
  static readonly LIGHTEN = "lighten";
  static readonly OVERLAY = "overlay";
  static readonly ALPHA = "alpha";
  static readonly ERASE = "erase";
}

export class StageScaleMode {
  static readonly NO_SCALE = "noScale";
  static readonly SHOW_ALL = "showAll";
  static readonly EXACT_FIT = "exactFit";
  static readonly NO_BORDER = "noBorder";
}

export class StageAlign {
  static readonly TOP_LEFT = "TL";
  static readonly TOP = "T";
  static readonly TOP_RIGHT = "TR";
  static readonly LEFT = "L";
  static readonly RIGHT = "R";
  static readonly BOTTOM_LEFT = "BL";
  static readonly BOTTOM = "B";
  static readonly BOTTOM_RIGHT = "BR";
}

export class StageQuality {
  static readonly LOW = "low";
  static readonly MEDIUM = "medium";
  static readonly HIGH = "high";
  static readonly BEST = "best";
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function blendPixel(
  dst: Uint8ClampedArray,
  off: number,
  sr: number,
  sg: number,
  sb: number,
  sa: number,
  blendMode: string | null,
): void {
  if (sa <= 0) return;
  const dr = dst[off]!;
  const dg = dst[off + 1]!;
  const db = dst[off + 2]!;
  const da = dst[off + 3]!;

  if (blendMode === BlendMode.ADD) {
    const a = sa / 255;
    dst[off] = clampByte(dr + sr * a);
    dst[off + 1] = clampByte(dg + sg * a);
    dst[off + 2] = clampByte(db + sb * a);
    dst[off + 3] = Math.max(da, sa);
    return;
  }
  if (blendMode === BlendMode.MULTIPLY) {
    const a = sa / 255;
    const mr = (dr * sr) / 255;
    const mg = (dg * sg) / 255;
    const mb = (db * sb) / 255;
    dst[off] = clampByte(dr + (mr - dr) * a);
    dst[off + 1] = clampByte(dg + (mg - dg) * a);
    dst[off + 2] = clampByte(db + (mb - db) * a);
    dst[off + 3] = clampByte(sa + da * (1 - a));
    return;
  }
  if (blendMode === BlendMode.SCREEN) {
    const a = sa / 255;
    const scrR = 255 - ((255 - dr) * (255 - sr)) / 255;
    const scrG = 255 - ((255 - dg) * (255 - sg)) / 255;
    const scrB = 255 - ((255 - db) * (255 - sb)) / 255;
    dst[off] = clampByte(dr + (scrR - dr) * a);
    dst[off + 1] = clampByte(dg + (scrG - dg) * a);
    dst[off + 2] = clampByte(db + (scrB - db) * a);
    dst[off + 3] = clampByte(sa + da * (1 - a));
    return;
  }

  // Standard Porter-Duff source-over
  if (sa === 255) {
    dst[off] = sr;
    dst[off + 1] = sg;
    dst[off + 2] = sb;
    dst[off + 3] = 255;
    return;
  }
  if (da === 0) {
    dst[off] = sr;
    dst[off + 1] = sg;
    dst[off + 2] = sb;
    dst[off + 3] = sa;
    return;
  }
  const srcA = sa / 255;
  const invA = 1 - srcA;
  const dstA = da / 255;
  const outA = srcA + dstA * invA;
  if (outA <= 0) {
    dst[off] = dst[off + 1] = dst[off + 2] = dst[off + 3] = 0;
    return;
  }
  dst[off] = clampByte((sr * srcA + dr * dstA * invA) / outA);
  dst[off + 1] = clampByte((sg * srcA + dg * dstA * invA) / outA);
  dst[off + 2] = clampByte((sb * srcA + db * dstA * invA) / outA);
  dst[off + 3] = clampByte(outA * 255);
}

const IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 4;

export class BitmapData {
  readonly width: number;
  readonly height: number;
  readonly transparent: boolean;
  readonly rgba: Uint8ClampedArray;
  readonly rgba32: Uint32Array;
  readonly rect: Rectangle;

  constructor(width: number, height: number, transparent = true, fillColor = 0xffffffff) {
    this.width = Math.max(1, width | 0);
    this.height = Math.max(1, height | 0);
    this.transparent = Boolean(transparent);
    this.rgba = new Uint8ClampedArray(this.width * this.height * 4);
    this.rgba32 = new Uint32Array(this.rgba.buffer, this.rgba.byteOffset, this.width * this.height);
    this.rect = new Rectangle(0, 0, this.width, this.height);
    if (fillColor !== 0 || !this.transparent) {
      this.fillRect(this.rect, fillColor >>> 0);
    }
  }

  static fromRgba(width: number, height: number, rgba: Uint8ClampedArray): BitmapData {
    const bd = new BitmapData(width, height, true, 0);
    bd.rgba.set(rgba);
    return bd;
  }

  clone(): BitmapData {
    return BitmapData.fromRgba(this.width, this.height, this.rgba);
  }

  dispose(): void {
    // No-op in JS GC environment.
  }

  lock(): void {
    // Rendering is software-blitted on demand; Flash's dirty-region lock hint has no observable effect.
  }
  unlock(): void {
    // Paired with lock(); no-op for software-blitted BitmapData.
  }

  fillRect(rect: Rectangle, color: number): void {
    const c = color >>> 0;
    const a = this.transparent ? ((c >>> 24) & 0xff) : 255;
    const r = (c >>> 16) & 0xff;
    const g = (c >>> 8) & 0xff;
    const b = c & 0xff;

    const x0 = Math.max(0, Math.floor(rect.x));
    const y0 = Math.max(0, Math.floor(rect.y));
    const x1 = Math.min(this.width, Math.floor(rect.x + rect.width));
    const y1 = Math.min(this.height, Math.floor(rect.y + rect.height));
    if (x0 >= x1 || y0 >= y1) return;
    if (IS_LITTLE_ENDIAN) {
      const packed = (r | (g << 8) | (b << 16) | (a << 24)) >>> 0;
      const dst32 = this.rgba32;
      const w = this.width;
      if (x0 === 0 && x1 === w) {
        dst32.fill(packed, y0 * w, y1 * w);
      } else {
        for (let y = y0; y < y1; y++) {
          const rowStart = y * w + x0;
          dst32.fill(packed, rowStart, rowStart + (x1 - x0));
        }
      }
      return;
    }
    const dst = this.rgba;
    for (let y = y0; y < y1; y++) {
      let off = (y * this.width + x0) * 4;
      for (let x = x0; x < x1; x++) {
        dst[off++] = r;
        dst[off++] = g;
        dst[off++] = b;
        dst[off++] = a;
      }
    }
  }

  getPixel(x: number, y: number): number {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return 0;
    const off = (iy * this.width + ix) * 4;
    return ((this.rgba[off]! << 16) | (this.rgba[off + 1]! << 8) | this.rgba[off + 2]!) >>> 0;
  }

  getPixel32(x: number, y: number): number {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return 0;
    const off = (iy * this.width + ix) * 4;
    return (((this.rgba[off + 3]! << 24) | (this.rgba[off]! << 16) | (this.rgba[off + 1]! << 8) | this.rgba[off + 2]!) >>> 0);
  }

  setPixel(x: number, y: number, color: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const off = (iy * this.width + ix) * 4;
    this.rgba[off] = (color >>> 16) & 0xff;
    this.rgba[off + 1] = (color >>> 8) & 0xff;
    this.rgba[off + 2] = color & 0xff;
    if (!this.transparent) this.rgba[off + 3] = 255;
  }

  setPixel32(x: number, y: number, color: number): void {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const off = (iy * this.width + ix) * 4;
    this.rgba[off] = (color >>> 16) & 0xff;
    this.rgba[off + 1] = (color >>> 8) & 0xff;
    this.rgba[off + 2] = color & 0xff;
    this.rgba[off + 3] = this.transparent ? ((color >>> 24) & 0xff) : 255;
  }

  colorTransform(rect: Rectangle, ct: ColorTransform): void {
    const x0 = Math.max(0, Math.floor(rect.x));
    const y0 = Math.max(0, Math.floor(rect.y));
    const x1 = Math.min(this.width, Math.floor(rect.x + rect.width));
    const y1 = Math.min(this.height, Math.floor(rect.y + rect.height));
    const dst = this.rgba;
    for (let y = y0; y < y1; y++) {
      let off = (y * this.width + x0) * 4;
      for (let x = x0; x < x1; x++) {
        dst[off] = clampByte(dst[off]! * ct.redMultiplier + ct.redOffset);
        dst[off + 1] = clampByte(dst[off + 1]! * ct.greenMultiplier + ct.greenOffset);
        dst[off + 2] = clampByte(dst[off + 2]! * ct.blueMultiplier + ct.blueOffset);
        dst[off + 3] = this.transparent ? clampByte(dst[off + 3]! * ct.alphaMultiplier + ct.alphaOffset) : 255;
        off += 4;
      }
    }
  }

  copyPixels(
    source: BitmapData,
    sourceRect: Rectangle,
    destPoint: Point,
    alphaBitmapData: BitmapData | null = null,
    alphaPoint: Point | null = null,
    mergeAlpha = false,
  ): void {
    if (!source) return;
    let sx = Math.floor(sourceRect.x);
    let sy = Math.floor(sourceRect.y);
    let sw = Math.floor(sourceRect.width);
    let sh = Math.floor(sourceRect.height);
    let dx = Math.floor(destPoint.x);
    let dy = Math.floor(destPoint.y);

    // Clip against source bounds
    if (sx < 0) { dx -= sx; sw += sx; sx = 0; }
    if (sy < 0) { dy -= sy; sh += sy; sy = 0; }
    if (sx + sw > source.width) sw = source.width - sx;
    if (sy + sh > source.height) sh = source.height - sy;

    // Clip against destination bounds
    if (dx < 0) { sx -= dx; sw += dx; dx = 0; }
    if (dy < 0) { sy -= dy; sh += dy; dy = 0; }
    if (dx + sw > this.width) sw = this.width - dx;
    if (dy + sh > this.height) sh = this.height - dy;

    if (sw <= 0 || sh <= 0) return;

    const src = source.rgba;
    const dst = this.rgba;
    const srcW = source.width;
    const dstW = this.width;

    if (!alphaBitmapData && IS_LITTLE_ENDIAN) {
      const src32 = source.rgba32;
      const dst32 = this.rgba32;
      if (!mergeAlpha) {
        if (this.transparent) {
          for (let row = 0; row < sh; row++) {
            const sRow = (sy + row) * srcW + sx;
            const dRow = (dy + row) * dstW + dx;
            dst32.set(src32.subarray(sRow, sRow + sw), dRow);
          }
        } else {
          for (let row = 0; row < sh; row++) {
            const sRow = (sy + row) * srcW + sx;
            const dRow = (dy + row) * dstW + dx;
            for (let col = 0; col < sw; col++) {
              dst32[dRow + col] = (src32[sRow + col]! | 0xff000000) >>> 0;
            }
          }
        }
        return;
      }
      for (let row = 0; row < sh; row++) {
        let sIdx = (sy + row) * srcW + sx;
        let dIdx = (dy + row) * dstW + dx;
        for (let col = 0; col < sw; col++, sIdx++, dIdx++) {
          const px = src32[sIdx]!;
          const sa = px >>> 24;
          if (sa === 0) continue;
          if (sa === 255) {
            dst32[dIdx] = px;
          } else {
            blendPixel(dst, dIdx << 2, px & 0xff, (px >>> 8) & 0xff, (px >>> 16) & 0xff, sa, null);
          }
        }
      }
      return;
    }

    const ax0 = alphaPoint ? Math.floor(alphaPoint.x) : 0;
    const ay0 = alphaPoint ? Math.floor(alphaPoint.y) : 0;

    for (let row = 0; row < sh; row++) {
      const sRow = (sy + row) * srcW + sx;
      const dRow = (dy + row) * dstW + dx;
      for (let col = 0; col < sw; col++) {
        const sOff = (sRow + col) * 4;
        const dOff = (dRow + col) * 4;
        const sr = src[sOff]!;
        const sg = src[sOff + 1]!;
        const sb = src[sOff + 2]!;
        let sa = src[sOff + 3]!;
        if (alphaBitmapData) {
          const ax = ax0 + col;
          const ay = ay0 + row;
          if (ax >= 0 && ay >= 0 && ax < alphaBitmapData.width && ay < alphaBitmapData.height) {
            sa = ((sa * alphaBitmapData.rgba[(ay * alphaBitmapData.width + ax) * 4 + 3]!) / 255) | 0;
          } else {
            sa = 0;
          }
        }
        if (mergeAlpha) {
          blendPixel(dst, dOff, sr, sg, sb, sa, null);
        } else {
          dst[dOff] = sr;
          dst[dOff + 1] = sg;
          dst[dOff + 2] = sb;
          dst[dOff + 3] = this.transparent ? sa : 255;
        }
      }
    }
  }

  draw(
    source: any,
    matrix: Matrix | null = null,
    colorTransform: ColorTransform | null = null,
    blendMode: string | null = null,
    clipRect: Rectangle | null = null,
    _smoothing = false,
  ): void {
    if (!source) return;
    let srcBd: BitmapData | null = null;
    let srcScrollRect: Rectangle | null = null;
    if (source instanceof BitmapData) {
      srcBd = source;
    } else if (source instanceof Bitmap) {
      srcBd = source.bitmapData;
      srcScrollRect = source.scrollRect;
    } else if (typeof source === "object" && "toRenderRequest" in source && typeof source.toRenderRequest === "function") {
      const img = getPlatform().fonts.rasterize(source.toRenderRequest());
      srcBd = BitmapData.fromRgba(img.width, img.height, img.rgba);
    } else if (source instanceof DisplayObjectContainer) {
      // Draw vector graphics on Sprite before its children (Flash display-list order).
      if (source instanceof Sprite && source.graphics.hasCommands()) {
        source.graphics._renderTo(this, matrix ?? new Matrix(), colorTransform, blendMode, clipRect);
      }
      // Draw children in order (used by FlxSprite.draw / Flash containers / overlays / Preloader).
      for (const child of source.children) {
        if (!child.visible || child.alpha <= 0) continue;
        const m = new Matrix();
        m.scale(child.scaleX, child.scaleY);
        if (child.rotation !== 0) m.rotate((child.rotation * Math.PI) / 180);
        m.translate(child.x, child.y);
        if (matrix) m.concat(matrix);
        let childCt = colorTransform;
        if (child.alpha !== 1) {
          if (colorTransform) {
            childCt = new ColorTransform(
              colorTransform.redMultiplier,
              colorTransform.greenMultiplier,
              colorTransform.blueMultiplier,
              colorTransform.alphaMultiplier * child.alpha,
              colorTransform.redOffset,
              colorTransform.greenOffset,
              colorTransform.blueOffset,
              colorTransform.alphaOffset,
            );
          } else {
            childCt = new ColorTransform(1, 1, 1, child.alpha);
          }
        }
        const childBlend = blendMode ?? (child.blendMode !== BlendMode.NORMAL ? child.blendMode : null);
        this.draw(child, m, childCt, childBlend, clipRect, _smoothing);
      }
      return;
    }
    if (!srcBd) return;

    const m = matrix ?? new Matrix();
    const srX = srcScrollRect ? Math.floor(srcScrollRect.x) : 0;
    const srY = srcScrollRect ? Math.floor(srcScrollRect.y) : 0;
    const sw = srcScrollRect ? Math.min(Math.ceil(srcScrollRect.width), Math.max(0, srcBd.width - srX)) : srcBd.width;
    const sh = srcScrollRect ? Math.min(Math.ceil(srcScrollRect.height), Math.max(0, srcBd.height - srY)) : srcBd.height;
    if (sw <= 0 || sh <= 0) return;

    // Fast path: pure integer translation with no colorTransform and normal blendMode
    if (!srcScrollRect && m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && !colorTransform && (!blendMode || blendMode === BlendMode.NORMAL) && !clipRect) {
      this.copyPixels(srcBd, srcBd.rect, new Point(Math.floor(m.tx), Math.floor(m.ty)), null, null, true);
      return;
    }

    // Compute transformed destination AABB
    const corners = [
      [0, 0],
      [sw, 0],
      [0, sh],
      [sw, sh],
    ];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [cx, cy] of corners) {
      const tx = m.a * cx! + m.c * cy! + m.tx;
      const ty = m.b * cx! + m.d * cy! + m.ty;
      if (tx < minX) minX = tx;
      if (ty < minY) minY = ty;
      if (tx > maxX) maxX = tx;
      if (ty > maxY) maxY = ty;
    }

    let x0 = Math.max(0, Math.floor(minX));
    let y0 = Math.max(0, Math.floor(minY));
    let x1 = Math.min(this.width, Math.ceil(maxX));
    let y1 = Math.min(this.height, Math.ceil(maxY));
    if (clipRect) {
      x0 = Math.max(x0, Math.floor(clipRect.x));
      y0 = Math.max(y0, Math.floor(clipRect.y));
      x1 = Math.min(x1, Math.ceil(clipRect.x + clipRect.width));
      y1 = Math.min(y1, Math.ceil(clipRect.y + clipRect.height));
    }
    if (x0 >= x1 || y0 >= y1) return;

    const inv = m.clone();
    inv.invert();

    const src = srcBd.rgba;
    const srcW = srcBd.width;
    const srcH = srcBd.height;
    const dst = this.rgba;
    for (let dy = y0; dy < y1; dy++) {
      const py = dy + 0.5;
      for (let dx = x0; dx < x1; dx++) {
        const px = dx + 0.5;
        const lx = Math.floor(inv.a * px + inv.c * py + inv.tx);
        const ly = Math.floor(inv.b * px + inv.d * py + inv.ty);
        if (lx < 0 || ly < 0 || lx >= sw || ly >= sh) continue;
        const sx = lx + srX;
        const sy = ly + srY;
        if (sx < 0 || sy < 0 || sx >= srcW || sy >= srcH) continue;
        const sOff = (sy * srcW + sx) * 4;
        let sr = src[sOff]!;
        let sg = src[sOff + 1]!;
        let sb = src[sOff + 2]!;
        let sa = src[sOff + 3]!;
        if (colorTransform) {
          sr = clampByte(sr * colorTransform.redMultiplier + colorTransform.redOffset);
          sg = clampByte(sg * colorTransform.greenMultiplier + colorTransform.greenOffset);
          sb = clampByte(sb * colorTransform.blueMultiplier + colorTransform.blueOffset);
          sa = clampByte(sa * colorTransform.alphaMultiplier + colorTransform.alphaOffset);
        }
        blendPixel(dst, (dy * this.width + dx) * 4, sr, sg, sb, sa, blendMode);
      }
    }
  }

  hitTest(firstPoint: Point, firstAlphaThreshold: number, secondObject: any, secondBitmapDataPoint?: Point, secondAlphaThreshold = 1): boolean {
    if (secondObject instanceof Point) {
      const lx = Math.floor(secondObject.x - firstPoint.x);
      const ly = Math.floor(secondObject.y - firstPoint.y);
      if (lx < 0 || ly < 0 || lx >= this.width || ly >= this.height) return false;
      const alpha = this.rgba[(ly * this.width + lx) * 4 + 3]!;
      return alpha >= firstAlphaThreshold;
    }
    if (secondObject instanceof Rectangle) {
      const x0 = Math.max(0, Math.floor(secondObject.x - firstPoint.x));
      const y0 = Math.max(0, Math.floor(secondObject.y - firstPoint.y));
      const x1 = Math.min(this.width, Math.ceil(secondObject.x + secondObject.width - firstPoint.x));
      const y1 = Math.min(this.height, Math.ceil(secondObject.y + secondObject.height - firstPoint.y));
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          if (this.rgba[(y * this.width + x) * 4 + 3]! >= firstAlphaThreshold) return true;
        }
      }
      return false;
    }
    if (secondObject instanceof BitmapData) {
      const p2 = secondBitmapDataPoint ?? new Point(0, 0);
      const ox = Math.floor(p2.x - firstPoint.x);
      const oy = Math.floor(p2.y - firstPoint.y);
      const x0 = Math.max(0, ox);
      const y0 = Math.max(0, oy);
      const x1 = Math.min(this.width, ox + secondObject.width);
      const y1 = Math.min(this.height, oy + secondObject.height);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const a1 = this.rgba[(y * this.width + x) * 4 + 3]!;
          const a2 = secondObject.rgba[((y - oy) * secondObject.width + (x - ox)) * 4 + 3]!;
          if (a1 >= firstAlphaThreshold && a2 >= secondAlphaThreshold) return true;
        }
      }
      return false;
    }
    throw new NotImplemented(`BitmapData.hitTest with ${secondObject?.constructor?.name ?? typeof secondObject}`);
  }
}

type GraphicsCmd =
  | { kind: "rect"; x: number; y: number; w: number; h: number; color: number; alpha: number }
  | { kind: "line"; x0: number; y0: number; x1: number; y1: number; thickness: number; color: number; alpha: number };

export class Graphics {
  private readonly cmds: GraphicsCmd[] = [];
  private fillActive = false;
  private fillColor = 0;
  private fillAlpha = 1;
  private lineThickness = 0;
  private lineColor = 0;
  private lineAlpha = 0;
  private penX = 0;
  private penY = 0;

  clear(): void {
    this.cmds.length = 0;
    this.fillActive = false;
    this.lineThickness = 0;
    this.lineAlpha = 0;
    this.penX = 0;
    this.penY = 0;
  }

  beginFill(color: number, alpha = 1): void {
    this.fillActive = true;
    this.fillColor = color & 0xffffff;
    this.fillAlpha = alpha;
  }

  endFill(): void {
    this.fillActive = false;
  }

  drawRect(x: number, y: number, w: number, h: number): void {
    if (this.fillActive && w !== 0 && h !== 0) {
      const rx = w < 0 ? x + w : x;
      const ry = h < 0 ? y + h : y;
      this.cmds.push({ kind: "rect", x: rx, y: ry, w: Math.abs(w), h: Math.abs(h), color: this.fillColor, alpha: this.fillAlpha });
    }
    if (this.lineThickness > 0 && this.lineAlpha > 0) {
      const x1 = x + w;
      const y1 = y + h;
      this.cmds.push(
        { kind: "line", x0: x, y0: y, x1, y1: y, thickness: this.lineThickness, color: this.lineColor, alpha: this.lineAlpha },
        { kind: "line", x0: x1, y0: y, x1, y1, thickness: this.lineThickness, color: this.lineColor, alpha: this.lineAlpha },
        { kind: "line", x0: x1, y0: y1, x1: x, y1, thickness: this.lineThickness, color: this.lineColor, alpha: this.lineAlpha },
        { kind: "line", x0: x, y0: y1, x1: x, y1: y, thickness: this.lineThickness, color: this.lineColor, alpha: this.lineAlpha },
      );
    }
  }

  lineStyle(thickness = 0, color = 0, alpha = 1): void {
    this.lineThickness = thickness;
    this.lineColor = color & 0xffffff;
    this.lineAlpha = thickness > 0 ? alpha : 0;
  }

  moveTo(x: number, y: number): void {
    this.penX = x;
    this.penY = y;
  }

  lineTo(x: number, y: number): void {
    if (this.lineThickness > 0 && this.lineAlpha > 0) {
      this.cmds.push({
        kind: "line",
        x0: this.penX,
        y0: this.penY,
        x1: x,
        y1: y,
        thickness: this.lineThickness,
        color: this.lineColor,
        alpha: this.lineAlpha,
      });
    }
    this.penX = x;
    this.penY = y;
  }

  hasCommands(): boolean {
    return this.cmds.length > 0;
  }

  _getBounds(): Rectangle | null {
    if (this.cmds.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of this.cmds) {
      if (c.kind === "rect") {
        if (c.x < minX) minX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.x + c.w > maxX) maxX = c.x + c.w;
        if (c.y + c.h > maxY) maxY = c.y + c.h;
      } else {
        const half = c.thickness * 0.5;
        minX = Math.min(minX, c.x0 - half, c.x1 - half);
        minY = Math.min(minY, c.y0 - half, c.y1 - half);
        maxX = Math.max(maxX, c.x0 + half, c.x1 + half);
        maxY = Math.max(maxY, c.y0 + half, c.y1 + half);
      }
    }
    return new Rectangle(minX, minY, Math.max(0, maxX - minX), Math.max(0, maxY - minY));
  }

  _renderTo(
    target: BitmapData,
    matrix: Matrix,
    colorTransform: ColorTransform | null,
    blendMode: string | null,
    clipRect: Rectangle | null,
  ): void {
    const dst = target.rgba;
    const tw = target.width;
    const th = target.height;
    const clipX0 = clipRect ? Math.max(0, Math.floor(clipRect.x)) : 0;
    const clipY0 = clipRect ? Math.max(0, Math.floor(clipRect.y)) : 0;
    const clipX1 = clipRect ? Math.min(tw, Math.ceil(clipRect.x + clipRect.width)) : tw;
    const clipY1 = clipRect ? Math.min(th, Math.ceil(clipRect.y + clipRect.height)) : th;
    if (clipX0 >= clipX1 || clipY0 >= clipY1) return;

    const inv = matrix.clone();
    inv.invert();

    const applyCt = (color: number, alpha: number): [number, number, number, number] => {
      let r = (color >>> 16) & 0xff;
      let g = (color >>> 8) & 0xff;
      let b = color & 0xff;
      let a = clampByte(Math.round(alpha * 255));
      if (colorTransform) {
        r = clampByte(r * colorTransform.redMultiplier + colorTransform.redOffset);
        g = clampByte(g * colorTransform.greenMultiplier + colorTransform.greenOffset);
        b = clampByte(b * colorTransform.blueMultiplier + colorTransform.blueOffset);
        a = clampByte(a * colorTransform.alphaMultiplier + colorTransform.alphaOffset);
      }
      return [r, g, b, a];
    };

    for (const c of this.cmds) {
      const [r, g, b, a] = applyCt(c.color, c.alpha);
      if (a <= 0) continue;
      if (c.kind === "rect") {
        const corners = [
          [c.x, c.y],
          [c.x + c.w, c.y],
          [c.x, c.y + c.h],
          [c.x + c.w, c.y + c.h],
        ];
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const [cx, cy] of corners) {
          const tx = matrix.a * cx! + matrix.c * cy! + matrix.tx;
          const ty = matrix.b * cx! + matrix.d * cy! + matrix.ty;
          if (tx < minX) minX = tx;
          if (ty < minY) minY = ty;
          if (tx > maxX) maxX = tx;
          if (ty > maxY) maxY = ty;
        }
        const x0 = Math.max(clipX0, Math.floor(minX));
        const y0 = Math.max(clipY0, Math.floor(minY));
        const x1 = Math.min(clipX1, Math.ceil(maxX));
        const y1 = Math.min(clipY1, Math.ceil(maxY));
        for (let dy = y0; dy < y1; dy++) {
          const py = dy + 0.5;
          for (let dx = x0; dx < x1; dx++) {
            const px = dx + 0.5;
            const sx = inv.a * px + inv.c * py + inv.tx;
            const sy = inv.b * px + inv.d * py + inv.ty;
            if (sx < c.x || sx >= c.x + c.w || sy < c.y || sy >= c.y + c.h) continue;
            blendPixel(dst, (dy * tw + dx) * 4, r, g, b, a, blendMode);
          }
        }
      } else {
        const tx0 = matrix.a * c.x0 + matrix.c * c.y0 + matrix.tx;
        const ty0 = matrix.b * c.x0 + matrix.d * c.y0 + matrix.ty;
        const tx1 = matrix.a * c.x1 + matrix.c * c.y1 + matrix.tx;
        const ty1 = matrix.b * c.x1 + matrix.d * c.y1 + matrix.ty;
        const scale = Math.hypot(matrix.a, matrix.b) || 1;
        const radius = Math.max(0.5, (c.thickness * scale) / 2);
        const minX = Math.max(clipX0, Math.floor(Math.min(tx0, tx1) - radius));
        const minY = Math.max(clipY0, Math.floor(Math.min(ty0, ty1) - radius));
        const maxX = Math.min(clipX1, Math.ceil(Math.max(tx0, tx1) + radius));
        const maxY = Math.min(clipY1, Math.ceil(Math.max(ty0, ty1) + radius));
        const vx = tx1 - tx0;
        const vy = ty1 - ty0;
        const len2 = vx * vx + vy * vy;
        const r2 = radius * radius;
        for (let dy = minY; dy < maxY; dy++) {
          const py = dy + 0.5;
          for (let dx = minX; dx < maxX; dx++) {
            const px = dx + 0.5;
            let t = len2 > 0 ? ((px - tx0) * vx + (py - ty0) * vy) / len2 : 0;
            if (t < 0) t = 0;
            else if (t > 1) t = 1;
            const cx = tx0 + t * vx - px;
            const cy = ty0 + t * vy - py;
            if (cx * cx + cy * cy <= r2) {
              blendPixel(dst, (dy * tw + dx) * 4, r, g, b, a, blendMode);
            }
          }
        }
      }
    }
  }
}

export class LoaderInfo extends EventDispatcher {
  url = "";
  parameters: Record<string, string> = {};
  bytesLoaded = 1;
  bytesTotal = 1;
  content: DisplayObject | null = null;
}

let pendingDocumentStage: Stage | null = null;

/** Internal hook used by `FlxHost` so the document class sees `stage` and `root` during its constructor. */
export function _setPendingDocumentStage(stage: Stage | null): void {
  pendingDocumentStage = stage;
}

export class DisplayObject extends EventDispatcher {
  x = 0;
  y = 0;
  scaleX = 1;
  scaleY = 1;
  alpha = 1;
  visible = true;
  rotation = 0;
  name = "";
  parent: any = null;
  stage: any = null;
  protected _mouseX = 0;
  protected _mouseY = 0;
  blendMode = BlendMode.NORMAL;
  scrollRect: Rectangle | null = null;
  mask: DisplayObject | null = null;
  root: any = null;
  loaderInfo: LoaderInfo = new LoaderInfo();

  constructor() {
    super();
    if (pendingDocumentStage) {
      this.stage = pendingDocumentStage;
      this.root = this;
      pendingDocumentStage = null;
    }
  }

  get width(): number { return 0; }
  set width(_v: number) {}
  get height(): number { return 0; }
  set height(_v: number) {}

  get mouseX(): number {
    if (this.parent) {
      const px = this.parent.mouseX;
      return this.scaleX !== 0 ? (px - this.x) / this.scaleX : 0;
    }
    return this._mouseX;
  }
  set mouseX(v: number) {
    this._mouseX = v;
  }

  get mouseY(): number {
    if (this.parent) {
      const py = this.parent.mouseY;
      return this.scaleY !== 0 ? (py - this.y) / this.scaleY : 0;
    }
    return this._mouseY;
  }
  set mouseY(v: number) {
    this._mouseY = v;
  }

  getRect(_targetCoordinateSpace: DisplayObject): Rectangle {
    return new Rectangle(0, 0, this.width, this.height);
  }

  _propagateStage(stage: Stage | null, root: DisplayObject | null = null): void {
    this.stage = stage;
    this.root = stage ? (root ?? this) : null;
  }
}

export class Bitmap extends DisplayObject {
  bitmapData: BitmapData | null;
  pixelSnapping: string;
  smoothing: boolean;

  constructor(bitmapData: BitmapData | null = null, pixelSnapping = "auto", smoothing = false) {
    super();
    this.bitmapData = bitmapData;
    this.pixelSnapping = pixelSnapping;
    this.smoothing = smoothing;
  }

  override get width(): number {
    return (this.bitmapData?.width ?? 0) * Math.abs(this.scaleX);
  }
  override set width(v: number) {
    if (this.bitmapData && this.bitmapData.width > 0) this.scaleX = v / this.bitmapData.width;
  }
  override get height(): number {
    return (this.bitmapData?.height ?? 0) * Math.abs(this.scaleY);
  }
  override set height(v: number) {
    if (this.bitmapData && this.bitmapData.height > 0) this.scaleY = v / this.bitmapData.height;
  }
  override getRect(_targetCoordinateSpace: DisplayObject): Rectangle {
    return new Rectangle(0, 0, this.bitmapData?.width ?? 0, this.bitmapData?.height ?? 0);
  }
}

export class DisplayObjectContainer extends DisplayObject {
  readonly children: DisplayObject[] = [];
  mouseEnabled = true;
  mouseChildren = true;
  tabEnabled = false;

  protected _unscaledBounds(): Rectangle | null {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of this.children) {
      const cw = c.width;
      const ch = c.height;
      if (cw === 0 && ch === 0) continue;
      if (c.x < minX) minX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.x + cw > maxX) maxX = c.x + cw;
      if (c.y + ch > maxY) maxY = c.y + ch;
    }
    if (!Number.isFinite(minX)) return null;
    return new Rectangle(minX, minY, Math.max(0, maxX - minX), Math.max(0, maxY - minY));
  }

  override get width(): number {
    const b = this._unscaledBounds();
    return b ? b.width * Math.abs(this.scaleX) : 0;
  }
  override set width(v: number) {
    const b = this._unscaledBounds();
    if (b && b.width > 0) this.scaleX = v / b.width;
  }
  override get height(): number {
    const b = this._unscaledBounds();
    return b ? b.height * Math.abs(this.scaleY) : 0;
  }
  override set height(v: number) {
    const b = this._unscaledBounds();
    if (b && b.height > 0) this.scaleY = v / b.height;
  }

  get numChildren(): number {
    return this.children.length;
  }

  addChild<T extends DisplayObject>(child: T): T {
    if (child.parent) child.parent.removeChild(child);
    child.parent = this;
    child._propagateStage(this.stage, this.root ?? child);
    this.children.push(child);
    return child;
  }

  addChildAt<T extends DisplayObject>(child: T, index: number): T {
    if (child.parent) child.parent.removeChild(child);
    child.parent = this;
    child._propagateStage(this.stage, this.root ?? child);
    this.children.splice(index, 0, child);
    return child;
  }

  removeChild<T extends DisplayObject>(child: T): T {
    const idx = this.children.indexOf(child);
    if (idx >= 0) {
      this.children.splice(idx, 1);
      child.parent = null;
      child._propagateStage(null);
    }
    return child;
  }

  removeChildAt(index: number): DisplayObject {
    const child = this.children[index]!;
    return this.removeChild(child);
  }

  swapChildren(a: DisplayObject, b: DisplayObject): void {
    const ia = this.children.indexOf(a);
    const ib = this.children.indexOf(b);
    if (ia >= 0 && ib >= 0) {
      this.children[ia] = b;
      this.children[ib] = a;
    }
  }

  getChildAt(index: number): DisplayObject {
    return this.children[index]!;
  }

  getChildIndex(child: DisplayObject): number {
    return this.children.indexOf(child);
  }

  contains(child: DisplayObject): boolean {
    return this.children.includes(child);
  }

  override _propagateStage(stage: Stage | null, root: DisplayObject | null = null): void {
    this.stage = stage;
    this.root = stage ? (root ?? this) : null;
    for (const c of this.children) c._propagateStage(stage, this.root);
  }
}

export class Sprite extends DisplayObjectContainer {
  readonly graphics = new Graphics();
  buttonMode = false;
  useHandCursor = true;

  protected override _unscaledBounds(): Rectangle | null {
    const cb = super._unscaledBounds();
    const gb = this.graphics._getBounds();
    if (!cb) return gb;
    if (!gb) return cb;
    const minX = Math.min(cb.x, gb.x);
    const minY = Math.min(cb.y, gb.y);
    const maxX = Math.max(cb.x + cb.width, gb.x + gb.width);
    const maxY = Math.max(cb.y + cb.height, gb.y + gb.height);
    return new Rectangle(minX, minY, maxX - minX, maxY - minY);
  }
}

export class MovieClip extends Sprite {
  framesLoaded = 2;
  totalFrames = 2;
  currentFrame = 1;
  private _playing = true;
  stop(): void {
    this._playing = false;
  }
  play(): void {
    this._playing = true;
  }
  get isPlaying(): boolean {
    return this._playing;
  }
  nextFrame(): void {
    if (this.currentFrame < this.totalFrames) this.currentFrame++;
  }
  prevFrame(): void {
    if (this.currentFrame > 1) this.currentFrame--;
  }
  gotoAndStop(frame: number): void {
    this.currentFrame = frame;
    this._playing = false;
  }
  gotoAndPlay(frame: number): void {
    this.currentFrame = frame;
    this._playing = true;
  }
}

export class Stage extends DisplayObjectContainer {
  stageWidth: number;
  stageHeight: number;
  frameRate: number;
  color: number;
  scaleMode = StageScaleMode.SHOW_ALL;
  align = "";
  quality = StageQuality.HIGH;
  showDefaultContextMenu = false;

  constructor(width = 800, height = 600, frameRate = 60, color = 0xffffff) {
    super();
    this.stageWidth = width;
    this.stageHeight = height;
    this.frameRate = frameRate;
    this.color = color & 0xffffff;
    this.stage = this;
  }
}

export class Loader extends DisplayObjectContainer {
  readonly contentLoaderInfo = new LoaderInfo();
  get content(): DisplayObject | null {
    return this.contentLoaderInfo.content;
  }
  load(_req: any): void {
    // External SWF loading (e.g. Kongregate API) cannot reach defunct servers on the web;
    // behave as an offline/failed connection (dispatch IO_ERROR, never COMPLETE), matching
    // Flash Player when offline and leaving content null.
    this.contentLoaderInfo.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, "offline"));
  }
}
