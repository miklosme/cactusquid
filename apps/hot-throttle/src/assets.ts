// Headless asset loader for Hot Throttle: reads images, binary CSV maps, sounds,
// and TTF fonts directly from `decompiled/hot-throttle/`.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { MemoryAssetStore, mp3DurationMs, TtfFontRasterizer } from "@cactusquid/flixel";
import { decodePng } from "@cactusquid/flixel/node";
import { EMBEDDED_ASSETS } from "./generated/embeds.ts";

const ROOT = resolve(import.meta.dir, "../../..");
export const DECOMPILED_DIR = join(ROOT, "decompiled/hot-throttle");

export interface LoadedHotThrottleAssets {
  assets: MemoryAssetStore;
  fonts: TtfFontRasterizer;
}

/**
 * Loads Hot Throttle's assets from `decompiled/hot-throttle/` into a headless
 * `MemoryAssetStore` and `TtfFontRasterizer`. Images are decoded on demand and cached
 * so tests that only visit MenuState stay fast while every asset remains available.
 */
export function loadHotThrottleAssets(decompiledDir = DECOMPILED_DIR): LoadedHotThrottleAssets {
  const store = new MemoryAssetStore();

  // Lazy-decode PNGs on first access while caching decoded RGBA buffers.
  const origGetImage = store.getImage.bind(store);
  store.getImage = (assetId: string) => {
    const cached = origGetImage(assetId);
    if (cached) return cached;
    const meta = EMBEDDED_ASSETS[assetId];
    if (!meta || meta.kind !== "image" || !meta.path) return null;
    const full = join(decompiledDir, meta.path);
    if (!existsSync(full)) return null;
    const decoded = decodePng(readFileSync(full));
    store.images.set(assetId, decoded);
    return decoded;
  };

  // Lazy-load binary CSV level data.
  const origGetBinary = store.getBinary.bind(store);
  store.getBinary = (assetId: string) => {
    const cached = origGetBinary(assetId);
    if (cached) return cached;
    const meta = EMBEDDED_ASSETS[assetId];
    if (!meta || meta.kind !== "binary" || !meta.path) return null;
    const full = join(decompiledDir, meta.path);
    if (!existsSync(full)) return null;
    const bytes = new Uint8Array(readFileSync(full));
    store.binaries.set(assetId, bytes);
    return bytes;
  };

  for (const meta of Object.values(EMBEDDED_ASSETS)) {
    if (meta.kind === "sound") store.sounds.add(meta.className);
  }

  // Lazy-compute MP3 duration in ms on first `Sound.length` access.
  const origGetSoundDuration = store.getSoundDurationMs.bind(store);
  store.getSoundDurationMs = (assetId: string) => {
    const cached = origGetSoundDuration(assetId);
    if (cached > 0) return cached;
    const meta = EMBEDDED_ASSETS[assetId];
    if (!meta || meta.kind !== "sound" || !meta.path) return 0;
    const full = join(decompiledDir, meta.path);
    if (!existsSync(full)) return 0;
    const ms = mp3DurationMs(new Uint8Array(readFileSync(full)));
    if (ms > 0) store.soundDurations.set(assetId, ms);
    return ms;
  };

  // Register the 5 original TrueType fonts under the exact names Hot Throttle uses.
  const fonts = new TtfFontRasterizer();
  const fontMap: [string, string, boolean][] = [
    ["system", "fonts/44_org.flixel.FlxGame_junk_system.ttf", true],
    ["Chicago_18pt_st", "fonts/72_Chicago_18pt_st.ttf", false],
    ["DIALOGFONT", "fonts/152_Assets_FontDialog_DIALOGFONT.ttf", false],
    ["DIALOG", "fonts/269_ScrollingText_FontDialog_DIALOG.ttf", false],
    ["Tabletron", "fonts/2_Tabletron.ttf", false],
  ];
  for (const [name, rel, isDefault] of fontMap) {
    const full = join(decompiledDir, rel);
    if (existsSync(full)) {
      fonts.registerFont(name, new Uint8Array(readFileSync(full)), isDefault);
    }
  }

  return { assets: store, fonts };
}
