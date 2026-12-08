import { NotImplemented } from "./errors.ts";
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
  } else {
    throw new NotImplemented(`Ink effect ${inkEffect}`);
  }
}

function rectsIntersect(x: number, y: number, w: number, h: number, dstW: number, dstH: number): boolean {
  return w > 0 && h > 0 && x < dstW && y < dstH && x + w > 0 && y + h > 0;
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
  if (!tb || !state) throw new NotImplemented("Text Blitter missing properties/state");
  if (!rectsIntersect(sx, sy, tb.width, tb.height, dstW, dstH)) return;
  if (tb.drawVertical || tb.variableWidth || tb.edgeFade || tb.balloon || (tb.animationType ?? 0) !== 0) {
    throw new NotImplemented("Unsupported Text Blitter rendering mode");
  }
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
  // In stdrt.exe (0x401ef1..0x401f2b), sleeping deletes the object's sprite (DelSprite, rcSprite = NULL)
  // until waking calls AddSprite (0x401fa7), so sleeping instances are not drawn.
  if (inst.destroyed || !inst.visible || inst.inactive) return;
  const sx = inst.followFrame ? inst.x - scrollX : inst.x;
  const sy = inst.followFrame ? inst.y - scrollY : inst.y;
  const ink = inst.def.inkEffect;
  if (inst.def.inkEffectParam !== 0) {
    throw new NotImplemented(`Ink effect parameter ${inst.def.inkEffectParam} for ink effect ${ink}`);
  }

  if (inst.objectType === OBJ_TYPE.QUICK_BACKDROP) {
    const qb = inst.def.quickBackdrop;
    if (!qb) throw new NotImplemented("QuickBackdrop missing properties");
    if (!rectsIntersect(sx, sy, qb.width, qb.height, dstW, dstH)) return;
    if (qb.shape.shape !== 2) {
      throw new NotImplemented(`Rendering QuickBackdrop shape ${qb.shape.shape}`);
    }
    if (qb.shape.borderSize > 0) {
      throw new NotImplemented(`Rendering QuickBackdrop border (size=${qb.shape.borderSize})`);
    }
    switch (qb.shape.fillType) {
      case 0: // None fill draws nothing in MMF2.
        return;
      case 1:
        if (!qb.shape.color1) throw new NotImplemented("QuickBackdrop Solid fill missing color1");
        fillRect(dst, dstW, dstH, sx, sy, qb.width, qb.height, qb.shape.color1, ink);
        return;
      case 3: {
        if (qb.shape.image === undefined) throw new NotImplemented("QuickBackdrop Motif fill missing image");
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
        return;
      }
      default:
        throw new NotImplemented(`Rendering QuickBackdrop fill type ${qb.shape.fillType}`);
    }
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

  if (inst.objectType === OBJ_TYPE.COUNTER) {
    if (!inst.counter || !inst.def.counter) {
      throw new NotImplemented("Counter missing properties/state");
    }
    const w = inst.def.counter.width;
    const h = inst.def.counter.height;
    switch (inst.counter.displayType) {
      case COUNTER_DISPLAY.HIDDEN:
        // In MMF2, Hidden counters draw nothing by design (counter.py:119,264; counter.cpp:143).
        return;
      case COUNTER_DISPLAY.NUMBERS: {
        const text = inst.formatCounterText();
        let curX = sx;
        for (let i = text.length - 1; i >= 0; i--) {
          const img = inst.getCounterDigitImage(text[i]!);
          if (!img) continue;
          curX -= img.width;
          blitSubImage(dst, dstW, dstH, img, 0, 0, img.width, img.height, curX, sy - img.height, ink);
        }
        return;
      }
      case COUNTER_DISPLAY.VERTICAL_BAR:
      case COUNTER_DISPLAY.HORIZONTAL_BAR:
        if (w > 0 && h > 0 && !rectsIntersect(sx, sy, w, h, dstW, dstH)) return;
        throw new NotImplemented(`Rendering Counter display type ${inst.counter.displayType}`);
      case COUNTER_DISPLAY.ANIMATION:
        if (w > 0 && h > 0 && !rectsIntersect(sx, sy, w, h, dstW, dstH)) return;
        throw new NotImplemented(`Rendering Counter display type ${inst.counter.displayType} (Animation)`);
      case COUNTER_DISPLAY.TEXT:
        if (
          w > 0 &&
          h > 0 &&
          !rectsIntersect(sx, sy, w, h, dstW, dstH) &&
          !rectsIntersect(sx - w, sy - h, w, h, dstW, dstH)
        ) {
          return;
        }
        throw new NotImplemented(`Rendering Counter display type ${inst.counter.displayType} (Text)`);
      default:
        throw new NotImplemented(`Rendering Counter display type ${inst.counter.displayType}`);
    }
  }

  if (inst.objectType === OBJ_TYPE.TEXT) {
    if (!inst.def.text) throw new NotImplemented("Text object missing properties");
    if (rectsIntersect(sx, sy, inst.def.text.width, inst.def.text.height, dstW, dstH)) {
      throw new NotImplemented("Rendering visible Text object");
    }
    return;
  }

  if (inst.def.extensionName === "txtblt") {
    drawTextBlitter(dst, dstW, dstH, inst, sx, sy, game);
    return;
  }

  if (inst.def.extensionName === "kclist") {
    if (!inst.def.kclist) throw new NotImplemented("kclist object missing properties");
    if (rectsIntersect(sx, sy, inst.def.kclist.width, inst.def.kclist.height, dstW, dstH)) {
      throw new NotImplemented("Rendering visible kclist (List) object");
    }
    return;
  }

  // Non-visual control extensions never render anything in the original MMF2 runtime.
  if (
    inst.def.extensionName === "Layer" ||
    inst.def.extensionName === "kcwctrl" ||
    inst.def.extensionName === "parser"
  ) {
    return;
  }

  throw new NotImplemented(
    `Rendering object type ${inst.def.objectTypeName}(${inst.objectType})` +
      (inst.def.extensionName ? ` [${inst.def.extensionName}]` : ""),
  );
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
