/**
 * Copies loose music files that ship alongside game executables in `vendor/<folder>/` into
 * `decompiled/<folder>/music/` so `packages/pack` and `bun run build` work from a clean checkout
 * without `vendor/`. Never executes anything in `vendor/`.
 *
 * Bundle fallback rule: if a standalone game's vendor folder ships no loose music files, but its
 * `.exe` is byte-identical (SHA-256) to an executable inside a bundle folder (e.g. Cactus Arcade II),
 * the script copies the loose music files that the standalone game's GML explicitly names from that
 * bundle (for example, `xoldiers`, whose standalone download lost its three `.mod` files).
 *
 * Usage: bun scripts/extract-loose-music.ts [vendor-dir]
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";

const MUSIC_EXTS = new Set([
  ".xm", ".mod", ".it", ".s3m", ".mp3", ".ogg", ".wav", ".mid", ".mo3", ".umx", ".mtm",
]);

const MUSIC_LITERAL_RE = /["']([^"'\r\n]+\.(?:xm|mod|it|s3m|mp3|ogg|wav|mid|mo3|umx|mtm))["']/gi;

const root = resolve(import.meta.dir, "..");
const vendorDir = resolve(process.argv[2] ?? join(root, "vendor"));
const decompiledDir = join(root, "decompiled");

if (!existsSync(vendorDir)) {
  console.error(`Vendor directory not found: ${vendorDir}`);
  process.exit(1);
}

function findFilesByExt(dir: string, exts: Set<string>): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...findFilesByExt(full, exts));
    } else if (entry.isFile() && exts.has(extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out.sort();
}

function sha256File(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function collectReferencedMusicNames(dumpDir: string): Set<string> {
  const refs = new Set<string>();
  for (const sub of ["objects", "scripts", "rooms", "timelines"]) {
    const dir = join(dumpDir, sub);
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile() || extname(entry.name).toLowerCase() !== ".gml") continue;
      const text = readFileSync(join(dir, entry.name), "utf8");
      for (const m of text.matchAll(MUSIC_LITERAL_RE)) {
        const ref = m[1]!;
        refs.add(basename(ref.replaceAll("\\", "/")).toLowerCase());
      }
    }
  }
  return refs;
}

const vendorEntries = readdirSync(vendorDir, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .sort((a, b) => a.name.localeCompare(b.name));

// Index executables inside bundle folders (folders with >1 .exe and loose music files).
const bundleExeMusic = new Map<string, Map<string, string>>();
const EXE_EXT = new Set([".exe"]);
for (const entry of vendorEntries) {
  const dir = join(vendorDir, entry.name);
  const exes = findFilesByExt(dir, EXE_EXT);
  if (exes.length <= 1) continue;
  const music = findFilesByExt(dir, MUSIC_EXTS);
  if (music.length === 0) continue;
  const byName = new Map<string, string>();
  for (const m of music) {
    const key = basename(m).toLowerCase();
    if (!byName.has(key)) byName.set(key, m);
  }
  for (const exe of exes) {
    bundleExeMusic.set(sha256File(exe), byName);
  }
}

let copied = 0;
let folders = 0;

for (const entry of vendorEntries) {
  const gameDecompiled = join(decompiledDir, entry.name);
  if (!existsSync(gameDecompiled)) continue;

  const gameVendorDir = join(vendorDir, entry.name);
  let files = findFilesByExt(gameVendorDir, MUSIC_EXTS);
  let fromBundle = false;

  if (files.length === 0) {
    const dumpDir = join(gameDecompiled, "dump");
    if (existsSync(dumpDir)) {
      const exes = findFilesByExt(gameVendorDir, EXE_EXT);
      for (const exe of exes) {
        const bundleMusic = bundleExeMusic.get(sha256File(exe));
        if (!bundleMusic) continue;
        const refs = collectReferencedMusicNames(dumpDir);
        const matched: string[] = [];
        for (const ref of [...refs].sort()) {
          const hit = bundleMusic.get(ref);
          if (hit) matched.push(hit);
        }
        if (matched.length > 0) {
          files = matched;
          fromBundle = true;
          break;
        }
      }
    }
  }

  const outDir = join(gameDecompiled, "music");
  if (files.length === 0) {
    if (existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
    continue;
  }

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const seen = new Set<string>();
  for (const src of files) {
    const name = basename(src);
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    copyFileSync(src, join(outDir, name));
    copied++;
  }
  folders++;
  const tag = fromBundle ? " (from byte-identical bundle copy)" : "";
  console.log(`${entry.name}: ${seen.size} loose music file(s) -> decompiled/${entry.name}/music/${tag}`);
}

console.log(`Done: copied ${copied} loose music file(s) across ${folders} game folder(s).`);
