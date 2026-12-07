import type { Builtin } from "../interp.ts";
import { toNumber, truthy } from "../values.ts";

export const functions: Record<string, Builtin> = {
  sleep: (g, _, a) => {
    const ms = toNumber(a[0] ?? 0, "milliseconds");
    if (ms > 0 && Number.isFinite(ms)) g.gfx.wait(ms);
    return 0;
  },
  screen_refresh: (g) => {
    g.gfx.screenRefresh();
    return 0;
  },
  screen_redraw: (g) => {
    g.drawRoom();
    g.gfx.screenRefresh();
    return 0;
  },
  set_automatic_draw: (g, _, a) => {
    g.timing.autoDraw = truthy(a[0] ?? 0);
    return 0;
  },
};
