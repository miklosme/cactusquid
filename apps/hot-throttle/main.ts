import { bootHotThrottle } from "./src/boot.ts";

// The standalone app: the page is the game. `bun run build:app hot-throttle` puts the pack next to it.
await bootHotThrottle({ canvas: document.querySelector("canvas")!, packUrl: "./pack/" });
