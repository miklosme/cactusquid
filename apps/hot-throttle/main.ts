import { showFlixelError } from "@cactusquid/flixel/web";
import { bootHotThrottle } from "./src/boot.ts";

// The standalone app: the page is the game. `bun run build:app hot-throttle` puts the pack next to it.
const canvas = document.querySelector("canvas")!;
try {
  await bootHotThrottle({ canvas, packUrl: "./pack/" });
} catch (error) {
  console.error(error);
  showFlixelError(canvas, error);
}
