// Minimal faithful software-blitting implementation of `flash.display.*`.
// Flixel 2.x renders entirely by blitting `BitmapData` onto `FlxG.buffer`.

import { getPlatform } from "../ports.ts";
import { EventDispatcher } from "./events.ts";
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
}

export class StageAlign {
  static readonly TOP_LEFT = "TL";
  static readonly TOP = "T";
  static readonly LEFT = "L";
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

export class BitmapData {
  readonly width: number;
  readonly height: number;
  readonly transparent: boolean;
  readonly rgba: Uint8ClampedArray;
  readonly rect: Rectangle;

  constructor(width: number, height: number, transparent = true, fillColor = 0xffffffff) {
    this.width = Math.max(1, width | 0);
    this.height = Math.max(1, height | 0);
    this.transparent = Boolean(transparent);
    this.rgba = new Uint8ClampedArray(this.width * this.height * 4);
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

  lock(): void {}
  unlock(): void {}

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
    const ax0 = alphaPoint ? Math.floor(alphaPoint.x) : 0;
    const ay0 = alphaPoint ? Math.floor(alphaPoint.y) : 0;

    for (let row = 0; row < sh; row++) {
      const sRow = (sy + row) * source.width + sx;
      const dRow = (dy + row) * this.width + dx;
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
    if (source instanceof BitmapData) {
      srcBd = source;
    } else if (source instanceof Bitmap) {
      srcBd = source.bitmapData;
    } else if (typeof source.toRenderRequest === "function") {
      const img = getPlatform().fonts.rasterize(source.toRenderRequest());
      srcBd = BitmapData.fromRgba(img.width, img.height, img.rgba);
    } else if (source instanceof DisplayObjectContainer) {
      // Draw children in order (used by FlxSprite.draw / Flash containers).
      for (const child of source.children) {
        if (!child.visible) continue;
        const m = new Matrix();
        m.scale(child.scaleX, child.scaleY);
        if (child.rotation !== 0) m.rotate((child.rotation * Math.PI) / 180);
        m.translate(child.x, child.y);
        if (matrix) m.concat(matrix);
        this.draw(child, m, colorTransform, blendMode, clipRect, _smoothing);
      }
      return;
    }
    if (!srcBd) return;

    const m = matrix ?? new Matrix();
    const sw = srcBd.width;
    const sh = srcBd.height;

    // Fast path: pure integer translation with no colorTransform and normal blendMode
    if (m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && !colorTransform && (!blendMode || blendMode === BlendMode.NORMAL) && !clipRect) {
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
    const dst = this.rgba;
    for (let dy = y0; dy < y1; dy++) {
      const py = dy + 0.5;
      for (let dx = x0; dx < x1; dx++) {
        const px = dx + 0.5;
        const sx = Math.floor(inv.a * px + inv.c * py + inv.tx);
        const sy = Math.floor(inv.b * px + inv.d * py + inv.ty);
        if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) continue;
        const sOff = (sy * sw + sx) * 4;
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

  hitTest(firstPoint: Point, firstAlphaThreshold: number, secondObject: any): boolean {
    if (secondObject instanceof Point) {
      const lx = Math.floor(secondObject.x - firstPoint.x);
      const ly = Math.floor(secondObject.y - firstPoint.y);
      if (lx < 0 || ly < 0 || lx >= this.width || ly >= this.height) return false;
      const alpha = this.rgba[(ly * this.width + lx) * 4 + 3]!;
      return alpha >= firstAlphaThreshold;
    }
    return false;
  }
}

export class Graphics {
  clear(): void {}
  beginFill(_color: number, _alpha = 1): void {}
  endFill(): void {}
  drawRect(_x: number, _y: number, _w: number, _h: number): void {}
  lineStyle(_thickness = 0, _color = 0, _alpha = 1): void {}
  moveTo(_x: number, _y: number): void {}
  lineTo(_x: number, _y: number): void {}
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
  mouseX = 0;
  mouseY = 0;
  blendMode = BlendMode.NORMAL;
  scrollRect: Rectangle | null = null;
  mask: DisplayObject | null = null;
  root: any = null;
  loaderInfo: { url: string; parameters: Record<string, string> } = { url: "", parameters: {} };

  get width(): number { return 0; }
  set width(_v: number) {}
  get height(): number { return 0; }
  set height(_v: number) {}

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
    return (this.bitmapData?.width ?? 0) * this.scaleX;
  }
  override set width(v: number) {
    if (this.bitmapData && this.bitmapData.width > 0) this.scaleX = v / this.bitmapData.width;
  }
  override get height(): number {
    return (this.bitmapData?.height ?? 0) * this.scaleY;
  }
  override set height(v: number) {
    if (this.bitmapData && this.bitmapData.height > 0) this.scaleY = v / this.bitmapData.height;
  }
}

export class DisplayObjectContainer extends DisplayObject {
  readonly children: DisplayObject[] = [];
  mouseEnabled = true;
  mouseChildren = true;
  tabEnabled = false;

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
}

export class Stage extends DisplayObjectContainer {
  stageWidth: number;
  stageHeight: number;
  frameRate = 60;
  scaleMode = StageScaleMode.NO_SCALE;
  align = StageAlign.TOP_LEFT;
  showDefaultContextMenu = false;

  constructor(width = 800, height = 600) {
    super();
    this.stageWidth = width;
    this.stageHeight = height;
    this.stage = this;
  }
}

export class Loader extends DisplayObjectContainer {
  readonly contentLoaderInfo = new EventDispatcher();
  load(_req: any): void {
    // External SWF loading (e.g. Kongregate API) is a no-op on the web; servers are gone.
  }
}
