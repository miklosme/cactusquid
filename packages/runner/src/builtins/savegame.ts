import type { Builtin } from "../interp.ts";
import { saveGame } from "../savegame.ts";
import { GmlError, type Value } from "../values.ts";

const str = (a: Value[], i: number): string => {
  const v = a[i] ?? "";
  if (typeof v !== "string") throw new GmlError(`Expected a string, got ${v}`);
  return v;
};

const doSave: Builtin = (g, _f, a) => {
  saveGame(g, str(a, 0));
  return 0;
};

const doLoad: Builtin = (g, _f, a) => {
  g.requestLoad(str(a, 0));
  return 0;
};

export const functions: Record<string, Builtin> = {
  game_save: doSave,
  game_load: doLoad,
  action_save_game: doSave,
  action_load_game: doLoad,
};
