import { defineGame } from "@cactusquid/runner";

export default defineGame({
  folder: "cactus-arcade-ii",
  dump: "cactus-arcade-ii/arcade/dump",
  programs: {
    adnauseam2: { path: "games/adnauseam2.exe", dump: "cactus-arcade-ii/adnauseam2/dump" },
    blockon: { path: "games/blockon.exe", dump: "cactus-arcade-ii/blockon/dump" },
    evac: { path: "games/evac.exe", dump: "cactus-arcade-ii/evac/dump" },
    gamma4: { path: "games/gamma4.exe", dump: "cactus-arcade-ii/gamma4/dump" },
    krebswelte: { path: "games/krebswelte.exe", dump: "cactus-arcade-ii/krebswelte/dump" },
    kryzta: { path: "games/kryzta.exe", dump: "cactus-arcade-ii/kryzta/dump" },
    norrland: { path: "games/norrland.exe", dump: "cactus-arcade-ii/norrland/dump" },
    pingpong: { path: "games/pingpong.exe", dump: "cactus-arcade-ii/pingpong/dump" },
    precision: { path: "games/precision.exe", dump: "cactus-arcade-ii/precision/dump" },
    protogandaii: { path: "games/protogandaii.exe", dump: "cactus-arcade-ii/protogandaii/dump" },
    retro4: { path: "games/retro4.exe", dump: "cactus-arcade-ii/retro4/dump" },
    silentchain: { path: "games/silentchain.exe", dump: "cactus-arcade-ii/silentchain/dump" },
    spacefuck: { path: "games/spacefuck.exe", dump: "cactus-arcade-ii/spacefuck/dump" },
    stallionsinamerica: { path: "games/stallionsinamerica.exe", dump: "cactus-arcade-ii/stallionsinamerica/dump" },
    stenchmechanics: { path: "games/stenchmechanics.exe", dump: "cactus-arcade-ii/stenchmechanics/dump" },
    thisisinfinity: { path: "games/thisisinfinity.exe", dump: "cactus-arcade-ii/thisisinfinity/dump" },
    ultramission: { path: "games/ultramission.exe", dump: "cactus-arcade-ii/ultramission/dump" },
    xoldiers: { path: "games/xoldiers.exe", dump: "cactus-arcade-ii/xoldiers/dump" },
  },
});
