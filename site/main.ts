import catalogue from "../games.json";
import { ported } from "./games.ts";

const playableByFolder = new Map(ported.map((g) => [g.folder, g]));
const playable = new Set(playableByFolder.keys());
const list = document.querySelector<HTMLElement>("#list")!;
const player = document.querySelector<HTMLElement>("#player")!;
const stage = document.querySelector<HTMLElement>("#stage")!;
const title = document.querySelector<HTMLElement>("#title")!;

// The list keeps the order of games.json, which is chronological.
const entries = document.querySelector<HTMLElement>("#games")!;
for (const game of catalogue) {
  const item = document.createElement("li");
  const name = document.createElement(playable.has(game.folder) ? "a" : "span");
  name.textContent = game.name;
  if (name instanceof HTMLAnchorElement) name.href = `#/${game.folder}`;
  else item.className = "pending";
  item.append(name);
  if (game.credits.length) {
    const credits = document.createElement("small");
    credits.textContent = game.credits.join(", ");
    item.append(credits);
  }
  entries.append(item);
}
document.querySelector("#count")!.textContent = `${playable.size} of ${catalogue.length} playable`;

let running: { stop(): void } | null = null;
/** Counts route changes, so a game that finishes loading after the player left is dropped. */
let visit = 0;

function decodeHash(hash: string): string {
  const raw = hash.replace(/^#\/?/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return "";
  }
}

async function route(): Promise<void> {
  const folder = decodeHash(location.hash);
  const game = catalogue.find((g) => g.folder === folder && playable.has(folder));
  const mine = ++visit;
  running?.stop();
  running = null;
  stage.replaceChildren();
  list.hidden = !!game;
  player.hidden = !game;
  document.title = game ? `${game.name} · cactusquid` : "cactusquid";
  if (!game) return;

  title.textContent = game.name;
  // Each visit gets a fresh canvas: a stopped game gives up its WebGL context for good.
  const canvas = document.createElement("canvas");
  stage.append(canvas);
  try {
    const entry = playableByFolder.get(game.folder);
    const started =
      entry && "engine" in entry && entry.engine === "flixel"
        ? await (await import("@cactusquid/hot-throttle/web")).bootHotThrottle({ canvas, packUrl: `games/${game.folder}/` })
        : await (await import("@cactusquid/web")).boot({
            canvas,
            packUrl: `games/${game.folder}/`,
            onEnd: () => (location.hash = ""),
          });
    if (mine === visit) running = started;
    else started.stop();
  } catch (error) {
    console.error(error);
    if (mine !== visit) return;
    const message = document.createElement("p");
    message.className = "failure";
    message.textContent = `The game could not be loaded: ${error instanceof Error ? error.message : String(error)}`;
    stage.replaceChildren(message);
  }
}

document.querySelector("#fullscreen")!.addEventListener("click", () => void stage.requestFullscreen());
window.addEventListener("hashchange", () => void route());
void route();
