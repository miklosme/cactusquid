import { readFileSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { parseMmfDump, type RawMmfDump } from "./loader.ts";
import type { MmfGameData } from "./types.ts";

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];

/** Self-contained 8-bit non-interlaced PNG decoder for Node/Bun headless loading. */
export function decodePngRgba(bytes: Uint8Array): { width: number; height: number; data: Uint8Array } {
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIG[i]) throw new Error("Not a PNG file");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width = 0;
  let height = 0;
  let colorType = 0;
  let palette: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  for (let at = 8; at < bytes.length; ) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4]!, bytes[at + 5]!, bytes[at + 6]!, bytes[at + 7]!);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = view.getUint32(at + 8);
      height = view.getUint32(at + 12);
      colorType = body[9]!;
      if (body[8] !== 8 || body[12] !== 0) {
        throw new Error("Only 8-bit non-interlaced PNGs are supported");
      }
    } else if (type === "PLTE") {
      palette = body;
    } else if (type === "tRNS") {
      trns = body;
    } else if (type === "IDAT") {
      idat.push(body);
    } else if (type === "IEND") {
      break;
    }
    at += 12 + length;
  }
  const channels = [1, 0, 3, 1, 2, 0, 4][colorType];
  if (!channels) throw new Error(`Unsupported PNG color type ${colorType}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? pixels[dst + x - channels]! : 0;
      const b = y > 0 ? pixels[dst + x - stride]! : 0;
      const c = x >= channels && y > 0 ? pixels[dst + x - stride - channels]! : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b;
      else if (filter === 3) pred = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      pixels[dst + x] = (raw[src + x]! + pred) & 255;
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let i = 0, n = width * height; i < n; i++) {
    const p = i * channels;
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 255;
    if (colorType === 3) {
      if (!palette) throw new Error("Palette PNG missing PLTE");
      const k = pixels[p]!;
      r = palette[k * 3]!;
      g = palette[k * 3 + 1]!;
      b = palette[k * 3 + 2]!;
      a = trns && k < trns.length ? trns[k]! : 255;
    } else if (colorType === 0 || colorType === 4) {
      r = g = b = pixels[p]!;
      if (colorType === 4) a = pixels[p + 1]!;
    } else {
      r = pixels[p]!;
      g = pixels[p + 1]!;
      b = pixels[p + 2]!;
      if (colorType === 6) a = pixels[p + 3]!;
    }
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = a;
  }
  return { width, height, data };
}

/** Loads a dumped MMF2 directory (e.g. `decompiled/dungeon`) from disk into `MmfGameData`. */
export function loadMmfDumpFromDir(dir: string): MmfGameData {
  const readJson = (rel: string): unknown => JSON.parse(readFileSync(join(dir, rel), "utf8"));
  const game = readJson("game.json") as Record<string, unknown>;
  const objectsIndex = readJson("objects/index.json") as { file: string }[];
  const objects = objectsIndex.map((entry) => readJson(entry.file) as Record<string, unknown>);
  const imagesIndex = readJson("images/index.json") as Record<string, unknown>[];
  const imagePixels = new Map<number, { width: number; height: number; data: Uint8Array }>();
  for (const meta of imagesIndex) {
    const handle = Number(meta.handle);
    const file = String(meta.file);
    const bytes = new Uint8Array(readFileSync(join(dir, file)));
    imagePixels.set(handle, decodePngRgba(bytes));
  }
  const soundsIndex = readJson("sounds/index.json") as Record<string, unknown>[];
  const frameEntries = (game.frames ?? []) as { file: string; events_json: string }[];
  const frames = frameEntries.map((entry) => ({
    frame: readJson(entry.file) as Record<string, unknown>,
    events: readJson(entry.events_json) as Record<string, unknown>,
  }));
  const raw: RawMmfDump = { game, objects, imagesIndex, imagePixels, soundsIndex, frames };
  return parseMmfDump(raw);
}
