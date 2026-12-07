import { defineGame } from "@cactusquid/runner";

export default defineGame({
  folder: "cactus-arcade",
  dump: "cactus-arcade/arcade/dump",
  programs: {
    trash: { path: "games/trash.exe", dump: "cactus-arcade/trash/dump" },
    clean: { path: "games/clean.exe", dump: "cactus-arcade/clean/dump" },
    fract: { path: "games/fract.exe", dump: "cactus-arcade/fract/dump" },
    space: { path: "games/space.exe", dump: "cactus-arcade/space/dump" },
    gcttc: { path: "games/gcttc.exe", dump: "cactus-arcade/gcttc/dump" },
    illegal: { path: "games/illegal.exe", dump: "cactus-arcade/illegal/dump" },
    minubeat: { path: "games/minubeat.exe", dump: "cactus-arcade/minubeat/dump" },
    agency: { path: "games/agency.exe", dump: "cactus-arcade/agency/dump" },
    mondo: { path: "games/mondo.exe", dump: "cactus-arcade/mondo/dump" },
    msoids: { path: "games/msoids.exe", dump: "cactus-arcade/msoids/dump" },
    proto: { path: "games/proto.exe", dump: "cactus-arcade/proto/dump" },
    psycho: { path: "games/psycho.exe", dump: "cactus-arcade/psycho/dump" },
    retro: { path: "games/retro.exe", dump: "cactus-arcade/retro/dump" },
    seizure: { path: "games/seizure.exe", dump: "cactus-arcade/seizure/dump" },
    shotgun: { path: "games/shotgun.exe", dump: "cactus-arcade/shotgun/dump" },
    design: { path: "games/design.exe", dump: "cactus-arcade/design/dump" },
    xwung: { path: "games/xwung.exe", dump: "cactus-arcade/xwung/dump" },
  },
});
