import { showMmfError } from "@cactusquid/mmf/web";
import { bootDungeon } from "./web.ts";

// The standalone app: the page is the game. `bun run build:app dungeon` puts the pack next to it.
const canvas = document.querySelector("canvas")!;
try {
  await bootDungeon({ canvas, packUrl: "./pack/" });
} catch (error) {
  console.error(error);
  showMmfError(canvas, error);
}
