import type { GameDefinition } from "@cactusquid/runner";
import adNauseam2 from "@cactusquid/ad-nauseam-2";
import stenchMechanics from "@cactusquid/stench-mechanics";
import protoganda2 from "@cactusquid/protoganda-2";
import shotgunNinja from "@cactusquid/shotgun-ninja";
import ultraMission from "@cactusquid/ultra-mission";
import burnTheTrash from "@cactusquid/burn-the-trash";
import gammaIv from "@cactusquid/gamma-iv";
import dearAgent from "@cactusquid/dear-agent";
import minubeat from "@cactusquid/minubeat";
import tedsWetAdventure from "@cactusquid/ted-s-wet-adventure";
import hotThrottle from "@cactusquid/hot-throttle";

export type SiteGame = GameDefinition | typeof hotThrottle;

/** The games that are playable on the site, in the order of `games.json`. Add each new app in `apps/` here. */
export const ported: SiteGame[] = [
  adNauseam2,
  stenchMechanics,
  protoganda2,
  shotgunNinja,
  ultraMission,
  burnTheTrash,
  gammaIv,
  dearAgent,
  minubeat,
  tedsWetAdventure,
  hotThrottle,
];
