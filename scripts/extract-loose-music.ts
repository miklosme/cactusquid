/**
 * Copies loose music files that ship alongside game executables in `vendor/<folder>/` into
 * `decompiled/<folder>/music/` so `packages/pack` and `bun run build` work from a clean checkout
 * without `vendor/`. Never executes anything in `vendor/`.
 *
 * Usage: bun scripts/extract-loose-music.ts [vendor-dir]
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";

const MUSIC_EXTS = new Set([
  ".xm", ".mod", ".it", ".s3m", ".mp3", ".ogg", ".wav", ".mid", ".mo3", ".umx", ".mtm",
]);

const root = resolve(import.meta.dir, "..");
const vendorDir = resolve(process.argv[2] ?? join(root, "vendor"));
const decompiledDir = join(root, "decompiled");

if (!existsSync(vendorDir)) {
  console.error(`Vendor directory not found: ${vendorDir}`);
  process.exit(1);
}

function findMusicFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...findMusicFiles(full));
    } else if (entry.isFile() && MUSIC_EXTS.has(extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out.sort();
}

let copied = 0;
let folders = 0;

for (const entry of readdirSync(vendorDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
  if (!entry.isDirectory()) continue;
  const gameDecompiled = join(decompiledDir, entry.name);
  if (!existsSync(gameDecompiled)) continue;

  const files = findMusicFiles(join(vendorDir, entry.name));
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
  console.log(`${entry.name}: ${seen.size} loose music file(s) -> decompiled/${entry.name}/music/`);
}

console.log(`Done: copied ${copied} loose music file(s) across ${folders} game folder(s).`);
