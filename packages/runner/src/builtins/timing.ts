import type { Builtin } from "../interp.ts";
import { toInt, truthy } from "../values.ts";

export const functions: Record<string, Builtin> = {
  sleep: (g, _, a) => {
    const ms = toInt(a[0] ?? 0, "milliseconds");
    if (ms > 0 && Number.isFinite(ms)) {
      g.gfx.wait(ms);
      g.clock.sleep(ms);
    }
    return 0;
  },
  screen_refresh: (g) => {
    g.gfx.screenRefresh();
    return 0;
  },
  screen_redraw: (g) => {
    g.drawRoom();
    if (g.surfaces.target === null) g.gfx.screenRefresh();
    return 0;
  },
  set_automatic_draw: (g, _, a) => {
    g.timing.autoDraw = truthy(a[0] ?? 0);
    return 0;
  },
};
