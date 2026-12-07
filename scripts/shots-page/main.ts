import { boot } from "@cactusquid/web";

// The page `bun run shots --dumps` opens: it runs the pack named in `?pack=`, with nothing around it.
await boot({ canvas: document.querySelector("canvas")!, packUrl: new URLSearchParams(location.search).get("pack")! });
