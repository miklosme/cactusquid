import { boot } from "@cactusquid/web";

// The standalone app: the page is the game. `bun run build:app <folder>` puts the pack next to it.
await boot({ canvas: document.querySelector("canvas")!, packUrl: "./pack/" });
