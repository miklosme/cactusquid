import type { GameDefinition } from "@cactusquid/runner";
import cactusArcade from "@cactusquid/cactus-arcade";
import cactusArcadeIi from "@cactusquid/cactus-arcade-ii";
import norrland from "@cactusquid/norrland";
import adNauseam2 from "@cactusquid/ad-nauseam-2";
import stenchMechanics from "@cactusquid/stench-mechanics";
import protoganda2 from "@cactusquid/protoganda-2";
import shotgunNinja from "@cactusquid/shotgun-ninja";
import ultraMission from "@cactusquid/ultra-mission";
import burnTheTrash from "@cactusquid/burn-the-trash";
import gammaIv from "@cactusquid/gamma-iv";
import dearAgent from "@cactusquid/dear-agent";
import minubeat from "@cactusquid/minubeat";
import fractalFighter from "@cactusquid/fractal-fighter";
import fuckSpace from "@cactusquid/fuck-space";
import seizuredome from "@cactusquid/seizuredome";
import msoids from "@cactusquid/msoids";
import nordicGameJamTheGame from "@cactusquid/nordic-game-jam-the-game";
import tedsWetAdventure from "@cactusquid/ted-s-wet-adventure";
import xwung from "@cactusquid/xwung";
import decontrologic from "@cactusquid/decontrologic";
import theDesign from "@cactusquid/the-design";
import saruGaDaisuki from "@cactusquid/saru-ga-daisuki";
import stallionsInAmerica from "@cactusquid/stallions-in-america";
import hotThrottle from "@cactusquid/hot-throttle";

export type SiteGame = GameDefinition | typeof hotThrottle;

/** The games that are playable on the site, in the order of `games.json`. Add each new app in `apps/` here. */
export const ported: SiteGame[] = [
  cactusArcade,
  cactusArcadeIi,
  norrland,
  adNauseam2,
  stenchMechanics,
  protoganda2,
  shotgunNinja,
  ultraMission,
  burnTheTrash,
  gammaIv,
  dearAgent,
  minubeat,
  fractalFighter,
  fuckSpace,
  seizuredome,
  msoids,
  nordicGameJamTheGame,
  tedsWetAdventure,
  xwung,
  decontrologic,
  theDesign,
  saruGaDaisuki,
  stallionsInAmerica,
  hotThrottle,
];
