// Builds the static site into dist/, or one game as a standalone app into out/<folder>/.
//
//   bun run build                  the site: one page, one script, a pack per game
//   bun run build:app <folder>     apps/<folder> on its own
import { cpSync, existsSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { writePack } from "@cactusquid/pack";
import type { GameDefinition } from "@cactusquid/runner";

export const ROOT = resolve(import.meta.dir, "..");

/** The games in `apps/`: every folder there with a `game.ts`. */
export async function apps(): Promise<GameDefinition[]> {
  const found: GameDefinition[] = [];
  for (const folder of readdirSync(join(ROOT, "apps")).sort()) {
    const file = join(ROOT, "apps", folder, "game.ts");
    if (!existsSync(file)) continue;
    const game: GameDefinition = (await import(file)).default;
    if (game.folder !== folder) throw new Error(`apps/${folder}/game.ts says its folder is "${game.folder}"`);
    found.push(game);
  }
  return found;
}

async function bundle(page: string, outdir: string, minify: boolean): Promise<void> {
  const result = await Bun.build({ entrypoints: [page], outdir, minify, sourcemap: minify ? "none" : "linked" });
  if (!result.success) throw new AggregateError(result.logs, `Bundling ${relative(ROOT, page)} failed`);
}

function pack(game: GameDefinition, outdir: string): void {
  const built = writePack(join(ROOT, "decompiled", game.dump), outdir);
  if (built.unsupported.length) console.warn(`  ${game.folder}: the pack leaves out ${built.unsupported.join(", ")}`);
}

function copyLibOpenMpt(outdir: string): void {
  cpSync(join(ROOT, "packages/web/vendor/libopenmpt"), join(outdir, "libopenmpt"), { recursive: true });
}

/** Builds the site: `index.html`, its script, `libopenmpt/` and `games/<folder>/` for every app. */
export async function buildSite(outdir = join(ROOT, "dist"), minify = true): Promise<void> {
  rmSync(outdir, { recursive: true, force: true });
  await bundle(join(ROOT, "site/index.html"), outdir, minify);
  copyLibOpenMpt(outdir);
  for (const game of await apps()) pack(game, join(outdir, "games", game.folder));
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
  copyLibOpenMpt(outdir);
  pack(game, join(outdir, "pack"));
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
