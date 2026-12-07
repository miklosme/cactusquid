// Pure-TypeScript PNG decoder & encoder using `node:zlib` (zero external dependencies).
// Used for headless asset loading and saving rendered frames as PNG evidence.

import { deflateSync, inflateSync } from "node:zlib";
import type { DecodedImage } from "./ports.ts";

const PNG_SIG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

function readU32BE(buf: Uint8Array, off: number): number {
  return ((buf[off]! << 24) | (buf[off + 1]! << 16) | (buf[off + 2]! << 8) | buf[off + 3]!) >>> 0;
}

function writeU32BE(buf: Uint8Array, off: number, val: number): void {
  buf[off] = (val >>> 24) & 0xff;
  buf[off + 1] = (val >>> 16) & 0xff;
  buf[off + 2] = (val >>> 8) & 0xff;
  buf[off + 3] = val & 0xff;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}

function crc32(buf: Uint8Array, start: number, len: number): number {
  let c = 0xffffffff;
  for (let i = 0; i < len; i++) {
    c = crcTable[(c ^ buf[start + i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function decodePng(bytes: Uint8Array): DecodedImage {
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIG[i]) throw new Error("decodePng: invalid PNG signature");
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  let plte: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idatChunks: Uint8Array[] = [];

  let pos = 8;
  while (pos + 8 <= bytes.length) {
    const len = readU32BE(bytes, pos);
    const type = String.fromCharCode(bytes[pos + 4]!, bytes[pos + 5]!, bytes[pos + 6]!, bytes[pos + 7]!);
    const dataStart = pos + 8;
    const data = bytes.subarray(dataStart, dataStart + len);
    pos = dataStart + len + 4;

    if (type === "IHDR") {
      width = readU32BE(data, 0);
      height = readU32BE(data, 4);
      bitDepth = data[8]!;
      colorType = data[9]!;
      interlace = data[12]!;
      if (interlace !== 0) throw new Error("decodePng: interlaced PNG not supported");
    } else if (type === "PLTE") {
      plte = data;
    } else if (type === "tRNS") {
      trns = data;
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
  }

  const totalIdat = idatChunks.reduce((s, c) => s + c.length, 0);
  const compressed = new Uint8Array(totalIdat);
  let off = 0;
  for (const c of idatChunks) {
    compressed.set(c, off);
    off += c.length;
  }
  const raw = new Uint8Array(inflateSync(compressed));

  const channels = colorType === 0 ? 1 : colorType === 2 ? 3 : colorType === 3 ? 1 : colorType === 4 ? 2 : colorType === 6 ? 4 : 0;
  if (channels === 0) throw new Error(`decodePng: unsupported colorType ${colorType}`);
  const bpp = Math.max(1, Math.ceil((channels * bitDepth) / 8));
  const stride = Math.ceil((width * channels * bitDepth) / 8);

  const scanlines = new Uint8Array(height * stride);
  let srcOff = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[srcOff++]!;
    const rowOff = y * stride;
    const prevOff = (y - 1) * stride;
    for (let x = 0; x < stride; x++) {
      const f = raw[srcOff++]!;
      const a = x >= bpp ? scanlines[rowOff + x - bpp]! : 0;
      const b = y > 0 ? scanlines[prevOff + x]! : 0;
      const c = (x >= bpp && y > 0) ? scanlines[prevOff + x - bpp]! : 0;
      let val = f;
      if (filter === 1) val = (f + a) & 0xff;
      else if (filter === 2) val = (f + b) & 0xff;
      else if (filter === 3) val = (f + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (f + paeth(a, b, c)) & 0xff;
      else if (filter !== 0) throw new Error(`decodePng: unknown filter ${filter}`);
      scanlines[rowOff + x] = val;
    }
  }

  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      if (colorType === 6 && bitDepth === 8) {
        const s = rowOff + x * 4;
        rgba[dst] = scanlines[s]!;
        rgba[dst + 1] = scanlines[s + 1]!;
        rgba[dst + 2] = scanlines[s + 2]!;
        rgba[dst + 3] = scanlines[s + 3]!;
      } else if (colorType === 2 && bitDepth === 8) {
        const s = rowOff + x * 3;
        rgba[dst] = scanlines[s]!;
        rgba[dst + 1] = scanlines[s + 1]!;
        rgba[dst + 2] = scanlines[s + 2]!;
        rgba[dst + 3] = 255;
      } else if (colorType === 3) {
        let idx = 0;
        if (bitDepth === 8) idx = scanlines[rowOff + x]!;
        else if (bitDepth === 4) idx = (scanlines[rowOff + (x >> 1)]! >> ((1 - (x & 1)) * 4)) & 0xf;
        else if (bitDepth === 2) idx = (scanlines[rowOff + (x >> 2)]! >> ((3 - (x & 3)) * 2)) & 0x3;
        else if (bitDepth === 1) idx = (scanlines[rowOff + (x >> 3)]! >> (7 - (x & 7))) & 0x1;
        rgba[dst] = plte ? plte[idx * 3]! : 0;
        rgba[dst + 1] = plte ? plte[idx * 3 + 1]! : 0;
        rgba[dst + 2] = plte ? plte[idx * 3 + 2]! : 0;
        rgba[dst + 3] = trns && idx < trns.length ? trns[idx]! : 255;
      } else if (colorType === 0 && bitDepth === 8) {
        const g = scanlines[rowOff + x]!;
        rgba[dst] = g;
        rgba[dst + 1] = g;
        rgba[dst + 2] = g;
        rgba[dst + 3] = 255;
      } else if (colorType === 4 && bitDepth === 8) {
        const s = rowOff + x * 2;
        const g = scanlines[s]!;
        rgba[dst] = g;
        rgba[dst + 1] = g;
        rgba[dst + 2] = g;
        rgba[dst + 3] = scanlines[s + 1]!;
      } else {
        throw new Error(`decodePng: unsupported bitDepth=${bitDepth} colorType=${colorType}`);
      }
    }
  }

  return { width, height, rgba };
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  writeU32BE(out, 0, data.length);
  out[4] = type.charCodeAt(0);
  out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2);
  out[7] = type.charCodeAt(3);
  out.set(data, 8);
  writeU32BE(out, 8 + data.length, crc32(out, 4, 4 + data.length));
  return out;
}

export function encodePng(width: number, height: number, rgba: Uint8ClampedArray | Uint8Array): Uint8Array {
  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, width);
  writeU32BE(ihdr, 4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = new Uint8Array(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (1 + width * 4);
    raw[rowOff] = 0; // filter None
    raw.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), rowOff + 1);
  }
  const compressed = new Uint8Array(deflateSync(raw));

  const chunks = [PNG_SIG, makeChunk("IHDR", ihdr), makeChunk("IDAT", compressed), makeChunk("IEND", new Uint8Array(0))];
  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}
