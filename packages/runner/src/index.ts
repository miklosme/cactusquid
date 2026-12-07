export { Game, type GameOptions } from "./game.ts";
export { Instance } from "./instance.ts";
export { functions, globalVars, instVars, builtinConstants } from "./builtins.ts";
export { BM, MemoryStorage, musicBaseKey, NullGfx, silentAudio, SilentMusic, type AudioPort, type Gfx, type MusicPort, type StoragePort } from "./ports.ts";
export { GmlError, NotImplemented, Rng, gmRound, type Value } from "./values.ts";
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
