import catalogue from "../games.json";
import { controls } from "./controls.ts";
import { ported } from "./games.ts";

const playableByFolder = new Map(ported.map((g) => [g.folder, g]));
const playable = new Set(playableByFolder.keys());
const list = document.querySelector<HTMLElement>("#list")!;
const player = document.querySelector<HTMLElement>("#player")!;
const stage = document.querySelector<HTMLElement>("#stage")!;
const title = document.querySelector<HTMLElement>("#title")!;
const controlsTrigger = document.querySelector<HTMLElement>("#controls")!;
const controlsRows = document.querySelector<HTMLElement>("#controls-card tbody")!;

/** Fills the header's controls card for a game, or hides it when the game has no controls listed. */
function showControls(folder: string): void {
  const rows = controls[folder] ?? [];
  controlsTrigger.hidden = rows.length === 0;
  controlsRows.replaceChildren(
    ...rows.map(({ keys, action }) => {
      const row = document.createElement("tr");
      const keyCell = document.createElement("td");
      for (const key of keys) {
        const kbd = document.createElement("kbd");
        kbd.textContent = key;
        keyCell.append(kbd);
      }
      const actionCell = document.createElement("td");
      actionCell.textContent = action;
      row.append(keyCell, actionCell);
      return row;
    }),
  );
}

// The list keeps the order of games.json, which is chronological. Each game is a thumbnail that shows
// its title and credits on hover, as on cactusquid.rf.gd. Built lazily when the list is shown so a
// direct visit to a game page does not spend bandwidth fetching hidden thumbnails before the game boots.
const entries = document.querySelector<HTMLElement>("#games")!;
let listBuilt = false;
function ensureList(): void {
  if (listBuilt) return;
  listBuilt = true;
  for (const game of catalogue) {
    // Every game in the catalogue is ported and its whole thumbnail links to it.
    const container = document.createElement("a");
    container.className = "container";
    container.href = `${game.folder}/`;
    const thumb = document.createElement("img");
    thumb.src = `thumbs/${game.thumbnail}`;
    thumb.width = 256;
    thumb.height = 192;
    thumb.alt = game.name;
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    const text = document.createElement("div");
    text.className = "text";
    const heading = document.createElement("p");
    heading.className = "impact";
    heading.textContent = game.name;
    text.append(heading);
    game.credits.forEach((credit, i) => text.append(...(i ? [document.createElement("br")] : []), credit));
    overlay.append(text);
    container.append(thumb, overlay);
    entries.append(container, document.createElement("br"));
  }
}

let running: { stop(): void } | null = null;
/** Counts route changes, so a game that finishes loading after the player left is dropped. */
let visit = 0;

/**
 * The site's root. A game's page lives at `<root>/<folder>/`: the build writes a copy of this page
 * there with `<base href="../">`, so relative URLs resolve against the root on every page.
 */
const root = new URL("./", document.baseURI);
// Pin relative URLs to the root, so they still resolve there once the address moves to a game's folder.
if (!document.querySelector("base")) {
  const base = document.createElement("base");
  base.href = root.href;
  document.head.prepend(base);
}

/** The folder the address names, or "" for the list. */
function currentFolder(): string {
  if (!location.pathname.startsWith(root.pathname)) return "";
  const raw = location.pathname.slice(root.pathname.length).replace(/\/+$/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return "";
  }
}

function navigate(url: URL): void {
  history.pushState(null, "", url);
  void route();
}

async function route(): Promise<void> {
  const folder = currentFolder();
  const game = catalogue.find((g) => g.folder === folder && playable.has(folder));
  const mine = ++visit;
  running?.stop();
  running = null;
  stage.replaceChildren();
  list.hidden = !!game;
  player.hidden = !game;
  document.title = game ? `${game.name} · cactusquid` : "cactus // Jonatan Soderstrom";
  if (!game) {
    ensureList();
    return;
  }

  title.textContent = game.name;
  showControls(game.folder);
  // Each visit gets a fresh canvas: a stopped game gives up its WebGL context for good.
  const canvas = document.createElement("canvas");
  stage.append(canvas);
  try {
    const entry = playableByFolder.get(game.folder);
    // Absolute, so the per-game storage key is the same whichever page loaded the game.
    const packUrl = new URL(`games/${game.folder}/`, root).href;
    const started =
      entry && "engine" in entry && entry.engine === "flixel"
        ? await (await import("@cactusquid/hot-throttle/web")).bootHotThrottle({ canvas, packUrl })
        : entry && "engine" in entry && entry.engine === "mmf2"
          ? await (await import("@cactusquid/dungeon/web")).bootDungeon({
              canvas,
              packUrl,
              onEnd: () => navigate(root),
            })
          : await (await import("@cactusquid/web")).boot({
              canvas,
              packUrl,
              onEnd: () => navigate(root),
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

// A click must not focus the trigger: focus would keep the card open over the game after the pointer leaves.
controlsTrigger.querySelector("button")!.addEventListener("mousedown", (event) => event.preventDefault());
document.querySelector("#fullscreen")!.addEventListener("click", () => void stage.requestFullscreen());
window.addEventListener("popstate", () => void route());
// Links inside the site change the address without reloading the page.
document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest?.("a");
  if (!link || link.target) return;
  const url = new URL(link.href);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  event.preventDefault();
  if (url.href !== location.href) navigate(url);
});
// Old links named the game in the hash (`#/<folder>`).
if (location.hash.startsWith("#/")) {
  const folder = location.hash.slice(2).replace(/\/+$/, "");
  history.replaceState(null, "", folder ? new URL(`${folder}/`, root) : root);
}
void route();
