import type { MmfInstance, MmfLayer } from "./instance.ts";
import {
  COUNTER_DISPLAY,
  INK_EFFECT,
  OBJ_TYPE,
  type MmfGameData,
  type MmfImage,
  type MmfTextBlitterProps,
} from "./types.ts";

export interface RgbaBuffer {
  width: number;
  height: number;
  data: Uint8Array;
}

function blendPixel(
  dst: Uint8Array,
  di: number,
  sr: number,
  sg: number,
  sb: number,
  sa: number,
  inkEffect: number,
): void {
  if (sa === 0) return;
  if (inkEffect === INK_EFFECT.NONE) {
    if (sa === 255) {
      dst[di] = sr;
      dst[di + 1] = sg;
      dst[di + 2] = sb;
      dst[di + 3] = 255;
    } else {
      const inv = 255 - sa;
      dst[di] = ((sr * sa + dst[di]! * inv + 127) / 255) | 0;
      dst[di + 1] = ((sg * sa + dst[di + 1]! * inv + 127) / 255) | 0;
      dst[di + 2] = ((sb * sa + dst[di + 2]! * inv + 127) / 255) | 0;
      dst[di + 3] = 255;
    }
  } else if (inkEffect === INK_EFFECT.XOR) {
    dst[di] = dst[di]! ^ sr;
    dst[di + 1] = dst[di + 1]! ^ sg;
    dst[di + 2] = dst[di + 2]! ^ sb;
    dst[di + 3] = 255;
  } else if (inkEffect === INK_EFFECT.SUBTRACT) {
    const subR = sa === 255 ? sr : ((sr * sa + 127) / 255) | 0;
    const subG = sa === 255 ? sg : ((sg * sa + 127) / 255) | 0;
    const subB = sa === 255 ? sb : ((sb * sa + 127) / 255) | 0;
    const dr = dst[di]! - subR;
    const dg = dst[di + 1]! - subG;
    const db = dst[di + 2]! - subB;
    dst[di] = dr > 0 ? dr : 0;
    dst[di + 1] = dg > 0 ? dg : 0;
    dst[di + 2] = db > 0 ? db : 0;
    dst[di + 3] = 255;
  }
}

function blitSubImage(
  dst: Uint8Array,
  dstW: number,
  dstH: number,
  img: MmfImage,
  srcX: number,
  srcY: number,
  subW: number,
  subH: number,
  destX: number,
  destY: number,
  inkEffect: number,
  clipX1 = 0,
  clipY1 = 0,
  clipX2 = dstW,
  clipY2 = dstH,
  transparentColor?: [number, number, number] | null,
): void {
  const cx1 = Math.max(0, clipX1);
  const cy1 = Math.max(0, clipY1);
  const cx2 = Math.min(dstW, clipX2);
  const cy2 = Math.min(dstH, clipY2);

  let x0 = Math.max(destX, cx1);
  let y0 = Math.max(destY, cy1);
  let x1 = Math.min(destX + subW, cx2);
  let y1 = Math.min(destY + subH, cy2);
  if (x0 >= x1 || y0 >= y1) return;

  const src = img.rgba;
  const imgW = img.width;
  const imgH = img.height;
  const tr = transparentColor ? transparentColor[0] : -1;
  const tg = transparentColor ? transparentColor[1] : -1;
  const tb = transparentColor ? transparentColor[2] : -1;

  for (let y = y0; y < y1; y++) {
    const sy = srcY + (y - destY);
    if (sy < 0 || sy >= imgH) continue;
    const dstRow = y * dstW;
    const srcRow = sy * imgW;
    for (let x = x0; x < x1; x++) {
      const sx = srcX + (x - destX);
      if (sx < 0 || sx >= imgW) continue;
      const si = (srcRow + sx) * 4;
      const sa = src[si + 3]!;
      if (sa === 0) continue;
      const sr = src[si]!;
      const sg = src[si + 1]!;
      const sb = src[si + 2]!;
      if (transparentColor && sr === tr && sg === tg && sb === tb) continue;
      blendPixel(dst, (dstRow + x) * 4, sr, sg, sb, sa, inkEffect);
    }
  }
}

function fillRect(
  dst: Uint8Array,
  dstW: number,
  dstH: number,
  x: number,
  y: number,
  w: number,
  h: number,
  color: [number, number, number],
  inkEffect: number,
): void {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(dstW, x + w);
  const y1 = Math.min(dstH, y + h);
  if (x0 >= x1 || y0 >= y1) return;
  const [r, g, b] = color;
  for (let py = y0; py < y1; py++) {
    const row = py * dstW;
    for (let px = x0; px < x1; px++) {
      blendPixel(dst, (row + px) * 4, r, g, b, 255, inkEffect);
    }
  }
}

function splitTextBlitterLines(text: string, tb: MmfTextBlitterProps, boxW: number): string[] {
  if (!tb.multiline) {
    return [text.replace(/[\r\n]/g, "")];
  }
  const rawLines = text.replace(/\r\n/g, "\n").replace(/\r/g, "").split("\n");
  if (!tb.wordWrapping || tb.charWidth <= 0) return rawLines;
  const xAdd = tb.charWidth + tb.charSpacingX;
  if (xAdd <= 0) return rawLines;
  const maxChars = Math.max(1, Math.floor(boxW / xAdd));
  const out: string[] = [];
  for (const line of rawLines) {
    if (line.length <= maxChars) {
      out.push(line);
      continue;
    }
    let start = 0;
    while (start < line.length) {
      if (start + maxChars >= line.length) {
        out.push(line.slice(start));
        break;
      }
      let cut = line.lastIndexOf(" ", start + maxChars);
      if (cut <= start) {
        out.push(line.slice(start, start + maxChars));
        start += maxChars;
      } else {
        out.push(line.slice(start, cut));
        start = cut + 1;
      }
    }
  }
  return out;
}

function drawTextBlitter(
  dst: Uint8Array,
  dstW: number,
  dstH: number,
  inst: MmfInstance,
  sx: number,
  sy: number,
  game: MmfGameData,
): void {
  const tb = inst.def.txtblt;
  const state = inst.txtblt;
  if (!tb || !state) return;
  const img = game.images.get(tb.image);
  if (!img || tb.charWidth <= 0 || tb.charHeight <= 0) return;

  const boxX = sx + tb.margins.left;
  const boxY = sy + tb.margins.top;
  const boxW = tb.width - tb.margins.left - tb.margins.right;
  const boxH = tb.height - tb.margins.top - tb.margins.bottom;
  const clipX1 = sx;
  const clipY1 = sy;
  const clipX2 = sx + tb.width;
  const clipY2 = sy + tb.height;

  const lines = splitTextBlitterLines(state.text, tb, boxW);
  const xStep = tb.charWidth + tb.charSpacingX;
  const yStep = tb.charHeight + tb.charSpacingY;
  const cols = Math.max(1, Math.floor(tb.imageWidth / tb.charWidth));

  let yy = boxY;
  if (tb.verticalAlign === "Center") {
    const totalH = lines.length * tb.charHeight + Math.max(0, lines.length - 1) * tb.charSpacingY;
    yy = boxY + Math.trunc((boxH - totalH) / 2);
  } else if (tb.verticalAlign === "Bottom") {
    const totalH = lines.length * tb.charHeight + Math.max(0, lines.length - 1) * tb.charSpacingY;
    yy = boxY + (boxH - totalH);
  }

  const transColor = tb.transparent ? tb.transparentColor : null;
  const ink = inst.def.inkEffect;

  for (const line of lines) {
    if (yy + tb.charHeight > clipY1 && yy < clipY2) {
      const lineW = line.length > 0 ? line.length * xStep - tb.charSpacingX : 0;
      let xx = boxX;
      if (tb.horizontalAlign === "Center") {
        xx = boxX + Math.trunc((boxW - lineW) / 2);
      } else if (tb.horizontalAlign === "Right") {
        xx = boxX + (boxW - lineW);
      }

      for (let i = 0; i < line.length; i++) {
        const code = (line.charCodeAt(i) - tb.charOffset) & 0xff;
        const ci = state.charMapLookup[code]!;
        if (ci >= 0) {
          const srcX = (ci % cols) * tb.charWidth + tb.imageOffsetX;
          const srcY = Math.floor(ci / cols) * tb.charHeight + tb.imageOffsetY;
          blitSubImage(
            dst,
            dstW,
            dstH,
            img,
            srcX,
            srcY,
            tb.charWidth,
            tb.charHeight,
            xx,
            yy,
            ink,
            clipX1,
            clipY1,
            clipX2,
            clipY2,
            transColor,
          );
        }
        xx += xStep;
      }
    }
    yy += yStep;
  }
}

function drawInstance(
  dst: Uint8Array,
  dstW: number,
  dstH: number,
  inst: MmfInstance,
  scrollX: number,
  scrollY: number,
  game: MmfGameData,
): void {
  if (inst.destroyed || !inst.visible) return;
  const sx = inst.followFrame ? inst.x - scrollX : inst.x;
  const sy = inst.followFrame ? inst.y - scrollY : inst.y;
  const ink = inst.def.inkEffect;

  if (inst.objectType === OBJ_TYPE.QUICK_BACKDROP && inst.def.quickBackdrop) {
    const qb = inst.def.quickBackdrop;
    if (qb.shape.fillType === 1 && qb.shape.color1) {
      fillRect(dst, dstW, dstH, sx, sy, qb.width, qb.height, qb.shape.color1, ink);
    } else if (qb.shape.fillType === 3 && qb.shape.image !== undefined) {
      const img = game.images.get(qb.shape.image);
      if (img && img.width > 0 && img.height > 0) {
        const rx1 = Math.max(0, sx);
        const ry1 = Math.max(0, sy);
        const rx2 = Math.min(dstW, sx + qb.width);
        const ry2 = Math.min(dstH, sy + qb.height);
        if (rx1 < rx2 && ry1 < ry2) {
          const startTileX = Math.floor((rx1 - sx) / img.width);
          const endTileX = Math.floor((rx2 - 1 - sx) / img.width);
          const startTileY = Math.floor((ry1 - sy) / img.height);
          const endTileY = Math.floor((ry2 - 1 - sy) / img.height);
          for (let ty = startTileY; ty <= endTileY; ty++) {
            for (let tx = startTileX; tx <= endTileX; tx++) {
              blitSubImage(
                dst,
                dstW,
                dstH,
                img,
                0,
                0,
                img.width,
                img.height,
                sx + tx * img.width,
                sy + ty * img.height,
                ink,
                rx1,
                ry1,
                rx2,
                ry2,
              );
            }
          }
        }
      }
    }
    return;
  }

  if (inst.objectType === OBJ_TYPE.BACKDROP) {
    const img = inst.getCurrentImage();
    if (img) {
      blitSubImage(dst, dstW, dstH, img, 0, 0, img.width, img.height, sx, sy, ink);
    }
    return;
  }

  if (inst.objectType === OBJ_TYPE.ACTIVE) {
    const img = inst.getCurrentImage();
    if (img) {
      blitSubImage(
        dst,
        dstW,
        dstH,
        img,
        0,
        0,
        img.width,
        img.height,
        sx - img.xHotspot,
        sy - img.yHotspot,
        ink,
      );
    }
    return;
  }

  if (inst.objectType === OBJ_TYPE.COUNTER && inst.counter && inst.def.counter) {
    if (inst.counter.displayType === COUNTER_DISPLAY.NUMBERS) {
      const text = inst.formatCounterText();
      let curX = sx;
      for (let i = text.length - 1; i >= 0; i--) {
        const img = inst.getCounterDigitImage(text[i]!);
        if (!img) continue;
        curX -= img.width;
        blitSubImage(dst, dstW, dstH, img, 0, 0, img.width, img.height, curX, sy - img.height, ink);
      }
    }
    return;
  }

  if (inst.def.extensionName === "txtblt") {
    drawTextBlitter(dst, dstW, dstH, inst, sx, sy, game);
  }
}

/** Renders the current frame state headlessly into a 32-bit RGBA buffer at window resolution. */
export function renderFrameRgba(
  width: number,
  height: number,
  backgroundColor: [number, number, number],
  layers: readonly MmfLayer[],
  cameraX: number,
  cameraY: number,
  game: MmfGameData,
): RgbaBuffer {
  const data = new Uint8Array(width * height * 4);
  const [br, bg, bb] = backgroundColor;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = br;
    data[i + 1] = bg;
    data[i + 2] = bb;
    data[i + 3] = 255;
  }

  for (const layer of layers) {
    if (!layer.visible) continue;
    const scrollX = Math.trunc(cameraX * layer.xCoefficient);
    const scrollY = Math.trunc(cameraY * layer.yCoefficient);
    for (const inst of layer.backInstances) {
      drawInstance(data, width, height, inst, scrollX, scrollY, game);
    }
    for (const inst of layer.instances) {
      drawInstance(data, width, height, inst, scrollX, scrollY, game);
    }
  }

  return { width, height, data };
}
