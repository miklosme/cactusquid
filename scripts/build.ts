// Builds the static site into dist/, or one game as a standalone app into out/<folder>/.
//
//   bun run build                  the site: one page, one script, a pack per game
//   bun run build:app <folder>     apps/<folder> on its own
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { encodePng, writePack } from "@cactusquid/pack";
import { normalizeProgramPath, type GameDefinition } from "@cactusquid/runner";
import { mp3DurationMs } from "../packages/flixel/src/mp3.ts";
import type { FlixelPackManifest } from "../packages/flixel/src/web.ts";
import { loadMmfDumpFromDir } from "../packages/mmf/src/node.ts";
import { serializeMmfPack, type AtlasPlacement } from "../packages/mmf/src/web.ts";

export type AppDefinition =
  | GameDefinition
  | { readonly folder: string; readonly engine: "flixel"; readonly decompiled: string }
  | { readonly folder: string; readonly engine: "mmf2"; readonly decompiled: string };

export const ROOT = resolve(import.meta.dir, "..");

/** The games in `apps/`: every folder there with a `game.ts`. */
export async function apps(): Promise<AppDefinition[]> {
  const found: AppDefinition[] = [];
  for (const folder of readdirSync(join(ROOT, "apps")).sort()) {
    const file = join(ROOT, "apps", folder, "game.ts");
    if (!existsSync(file)) continue;
    const game: AppDefinition = (await import(file)).default;
    if (game.folder !== folder) throw new Error(`apps/${folder}/game.ts says its folder is "${game.folder}"`);
    found.push(game);
  }
  return found;
}

async function bundle(page: string, outdir: string, minify: boolean): Promise<void> {
  const result = await Bun.build({
    entrypoints: [page],
    outdir,
    minify,
    splitting: true,
    sourcemap: minify ? "none" : "linked",
  });
  if (!result.success) throw new AggregateError(result.logs, `Bundling ${relative(ROOT, page)} failed`);
}

async function packFlixel(game: Extract<AppDefinition, { engine: "flixel" }>, outdir: string): Promise<void> {
  const decompiledDir = join(ROOT, "decompiled", game.decompiled);
  const embedsMod = await import(join(ROOT, "apps", game.folder, "src/generated/embeds.ts"));
  const embeddedAssets: Record<string, { className: string; kind: string; path: string }> = embedsMod.EMBEDDED_ASSETS;

  const manifest: FlixelPackManifest = {
    images: {},
    binaries: {},
    sounds: {},
    soundDurations: {},
    assetSizes: {},
    fonts: [
      { name: "system", path: "fonts/44_org.flixel.FlxGame_junk_system.ttf", isDefault: true },
      { name: "Chicago_18pt_st", path: "fonts/72_Chicago_18pt_st.ttf", isDefault: false },
      { name: "DIALOGFONT", path: "fonts/152_Assets_FontDialog_DIALOGFONT.ttf", isDefault: false },
      { name: "DIALOG", path: "fonts/269_ScrollingText_FontDialog_DIALOG.ttf", isDefault: false },
      { name: "Tabletron", path: "fonts/2_Tabletron.ttf", isDefault: false },
    ],
  };

  const copied = new Set<string>();
  const soundPathByHash = new Map<string, string>();
  const copyAsset = (relPath: string) => {
    if (!relPath || copied.has(relPath)) return;
    const src = join(decompiledDir, relPath);
    if (!existsSync(src)) return;
    const dst = join(outdir, relPath);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    manifest.assetSizes![relPath] = statSync(src).size;
    copied.add(relPath);
  };

  for (const meta of Object.values(embeddedAssets)) {
    if (!meta.path) continue;
    if (meta.kind === "image") {
      manifest.images[meta.className] = meta.path;
      copyAsset(meta.path);
    } else if (meta.kind === "binary") {
      manifest.binaries[meta.className] = meta.path;
      copyAsset(meta.path);
    } else if (meta.kind === "sound") {
      const src = join(decompiledDir, meta.path);
      if (!existsSync(src)) continue;
      const bytes = readFileSync(src);
      const hash = createHash("sha256").update(bytes).digest("hex");
      let canonicalPath = soundPathByHash.get(hash);
      if (!canonicalPath) {
        canonicalPath = meta.path;
        soundPathByHash.set(hash, canonicalPath);
        copyAsset(canonicalPath);
        const ms = mp3DurationMs(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength));
        if (ms > 0) manifest.soundDurations![canonicalPath] = Math.round(ms * 100) / 100;
      }
      manifest.sounds[meta.className] = canonicalPath;
    }
  }
  for (const f of manifest.fonts) copyAsset(f.path);

  mkdirSync(outdir, { recursive: true });
  writeFileSync(join(outdir, "manifest.json"), JSON.stringify(manifest));
}

function packMmf(game: Extract<AppDefinition, { engine: "mmf2" }>, outdir: string): void {
  const decompiledDir = join(ROOT, "decompiled", game.decompiled);
  const gameData = loadMmfDumpFromDir(decompiledDir);

  // Deduplicate identical images by content hash and shelf-pack unique images into one PNG atlas.
  const unique: { hash: string; width: number; height: number; rgba: Uint8Array }[] = [];
  const hashToHandles = new Map<string, number[]>();
  for (const img of gameData.images.values()) {
    const hash = createHash("sha256")
      .update(`${img.width}x${img.height}:`)
      .update(img.rgba)
      .digest("hex");
    let handles = hashToHandles.get(hash);
    if (!handles) {
      handles = [];
      hashToHandles.set(hash, handles);
      unique.push({ hash, width: img.width, height: img.height, rgba: img.rgba });
    }
    handles.push(img.handle);
  }
  unique.sort((a, b) => b.height - a.height || b.width - a.width || a.hash.localeCompare(b.hash));

  const maxW = unique.reduce((m, u) => Math.max(m, u.width), 1);
  const atlasW = Math.max(1024, maxW);
  const placements = new Map<number, AtlasPlacement>();
  const positioned: { ax: number; ay: number; width: number; height: number; rgba: Uint8Array }[] = [];
  let x = 0;
  let y = 0;
  let rowH = 0;
  for (const u of unique) {
    if (x > 0 && x + u.width > atlasW) {
      x = 0;
      y += rowH;
      rowH = 0;
    }
    for (const handle of hashToHandles.get(u.hash)!) {
      placements.set(handle, { ax: x, ay: y });
    }
    positioned.push({ ax: x, ay: y, width: u.width, height: u.height, rgba: u.rgba });
    x += u.width;
    if (u.height > rowH) rowH = u.height;
  }
  const atlasH = Math.max(1, y + rowH);
  const atlasData = new Uint8Array(atlasW * atlasH * 4);
  for (const item of positioned) {
    const rowBytes = item.width * 4;
    for (let ry = 0; ry < item.height; ry++) {
      atlasData.set(
        item.rgba.subarray(ry * rowBytes, (ry + 1) * rowBytes),
        ((item.ay + ry) * atlasW + item.ax) * 4,
      );
    }
  }

  mkdirSync(outdir, { recursive: true });
  writeFileSync(join(outdir, "atlas.png"), encodePng({ width: atlasW, height: atlasH, data: atlasData }));

  const copiedSounds = new Set<string>();
  for (const s of gameData.sounds.values()) {
    if (!s.file || copiedSounds.has(s.file)) continue;
    const src = join(decompiledDir, s.file);
    if (!existsSync(src)) continue;
    const dst = join(outdir, s.file);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    copiedSounds.add(s.file);
  }

  const built = serializeMmfPack(gameData, { file: "atlas.png", width: atlasW, height: atlasH }, placements);
  writeFileSync(join(outdir, "game.json"), JSON.stringify(built));
}

function packDigest(pack: object): string {
  const { assetBase: _ignored, ...rest } = pack as { assetBase?: string };
  return createHash("sha256").update(JSON.stringify(rest)).digest("hex");
}

interface PackSiteContext {
  assetDir: string;
  /** Maps canonical pack JSON digest (without `assetBase`) to its `games/<folder>` name. */
  standaloneByDigest: Map<string, string>;
}

async function pack(game: AppDefinition, outdir: string, siteCtx?: PackSiteContext): Promise<void> {
  if ("engine" in game) {
    if (game.engine === "flixel") await packFlixel(game, outdir);
    else packMmf(game, outdir);
    return;
  }
  const assetDir = siteCtx?.assetDir;
  const musicDir = !assetDir && game.programs ? join(outdir, "music") : undefined;
  const built = writePack(join(ROOT, "decompiled", game.dump), outdir, { musicDir, assetDir });
  if (built.unsupported.length) console.warn(`  ${game.folder}: the pack leaves out ${built.unsupported.join(", ")}`);
  if (siteCtx && !game.programs) {
    siteCtx.standaloneByDigest.set(packDigest(built), game.folder);
  }
  if (game.programs) {
    const programs: Record<string, { pack: string }> = {};
    for (const [id, entry] of Object.entries(game.programs)) {
      const childOut = join(outdir, "programs", id);
      if (siteCtx) {
        const child = writePack(join(ROOT, "decompiled", entry.dump), childOut, { assetDir, skipGameJson: true });
        if (child.unsupported.length) console.warn(`  ${game.folder}/${id}: the pack leaves out ${child.unsupported.join(", ")}`);
        const existing = siteCtx.standaloneByDigest.get(packDigest(child));
        if (existing) {
          programs[normalizeProgramPath(entry.path)] = { pack: `../${existing}/` };
        } else {
          mkdirSync(childOut, { recursive: true });
          writeFileSync(join(childOut, "game.json"), JSON.stringify(child));
          programs[normalizeProgramPath(entry.path)] = { pack: `programs/${id}/` };
        }
      } else {
        const child = writePack(join(ROOT, "decompiled", entry.dump), childOut, { musicDir });
        if (child.unsupported.length) console.warn(`  ${game.folder}/${id}: the pack leaves out ${child.unsupported.join(", ")}`);
        programs[normalizeProgramPath(entry.path)] = { pack: `programs/${id}/` };
      }
    }
    built.programs = programs;
    writeFileSync(join(outdir, "game.json"), JSON.stringify(built));
  }
}

function copyLibOpenMpt(outdir: string): void {
  cpSync(join(ROOT, "packages/web/vendor/libopenmpt"), join(outdir, "libopenmpt"), { recursive: true });
}

function copySoundFont(outdir: string): void {
  cpSync(join(ROOT, "packages/web/vendor/soundfont"), join(outdir, "soundfont"), { recursive: true });
}

function copyAudioFx(outdir: string): void {
  cpSync(join(ROOT, "packages/web/vendor/audio-fx"), join(outdir, "audio-fx"), { recursive: true });
}

/**
 * Gives every game an address of its own, `<folder>/`: a copy of the site's page whose `<base>` points
 * back at the site's root, so its script, art and packs load from the same URLs as on the list.
 */
function writeGamePages(outdir: string, games: AppDefinition[]): void {
  const page = readFileSync(join(outdir, "index.html"), "utf8");
  if (!/<head>/i.test(page)) throw new Error("dist/index.html has no <head> to put a <base> in");
  const copy = page.replace(/<head>/i, '<head><base href="../" />');
  for (const game of games) {
    mkdirSync(join(outdir, game.folder), { recursive: true });
    writeFileSync(join(outdir, game.folder, "index.html"), copy);
  }
}

/** Builds the site: `index.html`, its script, `site/public/`, `libopenmpt/`, `assets/` and `games/<folder>/` for every app. */
export async function buildSite(outdir = join(ROOT, "dist"), minify = true): Promise<void> {
  rmSync(outdir, { recursive: true, force: true });
  await bundle(join(ROOT, "site/index.html"), outdir, minify);
  // Files the index page loads by name: its background and the thumbnails from games.zip.
  cpSync(join(ROOT, "site/public"), outdir, { recursive: true });
  copyLibOpenMpt(outdir);
  copySoundFont(outdir);
  copyAudioFx(outdir);
  const siteCtx: PackSiteContext = { assetDir: join(outdir, "assets"), standaloneByDigest: new Map() };
  const allApps = await apps();
  // Pack standalone games first so bundle children can reuse identical `game.json` manifests.
  const ordered = [
    ...allApps.filter((g) => "engine" in g || !g.programs),
    ...allApps.filter((g) => !("engine" in g) && !!g.programs),
  ];
  for (const game of ordered) await pack(game, join(outdir, "games", game.folder), siteCtx);
  writeGamePages(outdir, allApps);
  // GitHub Pages serves the folder as it is, without running Jekyll over it.
  writeFileSync(join(outdir, ".nojekyll"), "");
}

/** Builds one game as a page of its own. */
export async function buildApp(folder: string, minify = true): Promise<string> {
  const game = (await apps()).find((g) => g.folder === folder);
  if (!game) throw new Error(`There is no app in apps/${folder}`);
  const outdir = join(ROOT, "out", folder);
  rmSync(outdir, { recursive: true, force: true });
  await bundle(join(ROOT, "apps", folder, "index.html"), outdir, minify);
  if (!("engine" in game)) {
    copyLibOpenMpt(outdir);
    copySoundFont(outdir);
    copyAudioFx(outdir);
  }
  await pack(game, join(outdir, "pack"));
  return outdir;
}

function report(dir: string): void {
  let total = 0;
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const path = join(d, name);
      const stat = statSync(path);
      if (stat.isDirectory()) walk(path);
      else total += stat.size;
    }
  };
  walk(dir);
  console.log(`${relative(ROOT, dir)}/  ${(total / 1024).toFixed(0)} KB`);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args[0] === "--app") {
    if (!args[1]) throw new Error("Usage: bun run build:app <folder>");
    report(await buildApp(args[1]));
  } else {
    await buildSite();
    report(join(ROOT, "dist"));
  }
}
