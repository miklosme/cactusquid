import type { GameDefinition } from "@cactusquid/runner";
import tedsWetAdventure from "@cactusquid/ted-s-wet-adventure";
import hotThrottle from "@cactusquid/hot-throttle";

export type SiteGame = GameDefinition | typeof hotThrottle;

/** The games that are playable on the site. Add each new app in `apps/` here. */
export const ported: SiteGame[] = [tedsWetAdventure, hotThrottle];
