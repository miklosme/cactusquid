export { Game, type GameOptions } from "./game.ts";
export { Instance } from "./instance.ts";
export { functions, globalVars, instVars, builtinConstants, registerBuiltins, registerConstants } from "./builtins.ts";
export {
  BM,
  DeterministicClock,
  MemoryStorage,
  musicBaseKey,
  NullGfx,
  NullHost,
  silentAudio,
  SilentMusic,
  SystemClock,
  type AudioPort,
  type ClockPort,
  type Gfx,
  type HostPort,
  type MusicPort,
  type StoragePort,
} from "./ports.ts";
export { GmlError, NotImplemented, Rng, gmRound, type Value } from "./values.ts";
export { BakedOutlineFont, TtfFont, encodeBakedFont, rasterizeFontAtlas, type OutlineFont, type RasterizedFont } from "./ttf.ts";
export { getBakedFont, resolveSystemFont } from "./fonts-data.ts";
export { mat4Identity, mat4LookAt, mat4MakeView, mat4Multiply, mat4Ortho, mat4Perspective, mat4PerspectiveExt } from "./d3d.ts";
export * from "./pack.ts";

/** How an app in `apps/` describes its game to the build and to the runner's hosts. */
export interface GameDefinition {
  /** The game's `folder` in `games.json`; also its address on the site. */
  folder: string;
  /** The dump to run, relative to `decompiled/`. */
  dump: string;
}

export function defineGame(definition: GameDefinition): GameDefinition {
  return definition;
}
