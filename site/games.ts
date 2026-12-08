import type { GameDefinition } from "@cactusquid/runner";
import cactusArcade from "@cactusquid/cactus-arcade";
import cactusArcadeIi from "@cactusquid/cactus-arcade-ii";
import norrland from "@cactusquid/norrland";
import keyboardDrumsetFuckingWerewolf from "@cactusquid/keyboard-drumset-fucking-werewolf";
import mondoMedicals from "@cactusquid/mondo-medicals";
import mondoAgency from "@cactusquid/mondo-agency";
import cleanAsia from "@cactusquid/clean-asia";
import akuchizoku from "@cactusquid/akuchizoku";
import adNauseam2 from "@cactusquid/ad-nauseam-2";
import stenchMechanics from "@cactusquid/stench-mechanics";
import pingPong from "@cactusquid/ping-pong";
import protogandaStrings from "@cactusquid/protoganda-strings";
import protoganda2 from "@cactusquid/protoganda-2";
import shotgunNinja from "@cactusquid/shotgun-ninja";
import ultraMission from "@cactusquid/ultra-mission";
import burnTheTrash from "@cactusquid/burn-the-trash";
import psychosomnium from "@cactusquid/psychosomnium";
import illegalCommunication from "@cactusquid/illegal-communication";
import thisIsInfinity from "@cactusquid/this-is-infinity";
import gammaIv from "@cactusquid/gamma-iv";
import dearAgent from "@cactusquid/dear-agent";
import minubeat from "@cactusquid/minubeat";
import xoldiers from "@cactusquid/xoldiers";
import fractalFighter from "@cactusquid/fractal-fighter";
import fuckSpace from "@cactusquid/fuck-space";
import dungeon from "@cactusquid/dungeon";
import evac from "@cactusquid/evac";
import seizuredome from "@cactusquid/seizuredome";
import msoids from "@cactusquid/msoids";
import nordicGameJamTheGame from "@cactusquid/nordic-game-jam-the-game";
import tedsWetAdventure from "@cactusquid/ted-s-wet-adventure";
import xwung from "@cactusquid/xwung";
import krebswelte from "@cactusquid/krebswelte";
import decontrologic from "@cactusquid/decontrologic";
import theDesign from "@cactusquid/the-design";
import godCameToTheCave from "@cactusquid/god-came-to-the-cave";
import saruGaDaisuki from "@cactusquid/saru-ga-daisuki";
import stallionsInAmerica from "@cactusquid/stallions-in-america";
import hotThrottle from "@cactusquid/hot-throttle";

export type SiteGame = GameDefinition | typeof hotThrottle | typeof dungeon;

/** The games that are playable on the site, in the order of `games.json`. Add each new app in `apps/` here. */
export const ported: SiteGame[] = [
  cactusArcade,
  cactusArcadeIi,
  norrland,
  keyboardDrumsetFuckingWerewolf,
  mondoMedicals,
  mondoAgency,
  cleanAsia,
  akuchizoku,
  adNauseam2,
  stenchMechanics,
  pingPong,
  protogandaStrings,
  protoganda2,
  shotgunNinja,
  ultraMission,
  burnTheTrash,
  psychosomnium,
  illegalCommunication,
  thisIsInfinity,
  gammaIv,
  dearAgent,
  minubeat,
  xoldiers,
  fractalFighter,
  fuckSpace,
  dungeon,
  evac,
  seizuredome,
  msoids,
  nordicGameJamTheGame,
  tedsWetAdventure,
  xwung,
  krebswelte,
  decontrologic,
  theDesign,
  godCameToTheCave,
  saruGaDaisuki,
  stallionsInAmerica,
  hotThrottle,
];
