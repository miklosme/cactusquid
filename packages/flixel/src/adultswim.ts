// Replaces `com.adultswim.Preroll.*` and `prerollAssets._mcPlay`.
// The Adult Swim preroll ad server (`i.cdn.turner.com`) is gone, so the preroll
// ad is skipped (accepted difference) and `GlobalVarContainer.vars.prerollDone`
// is immediately set to `true` when `Preroller` is constructed.

import { MovieClip } from "./flash/display.ts";

export class GlobalVarContainer {
  static vars: Record<string, any> = {
    strDomain: "cactusquid",
    prerollDone: true,
  };
}

export class Preroller {
  constructor() {
    // Dead Adult Swim FLV ad server (`i.cdn.turner.com`) is gone; mark preroll complete immediately.
    GlobalVarContainer.vars.prerollDone = true;
  }
}

export class _mcPlay extends MovieClip {}
