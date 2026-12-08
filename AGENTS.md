# cactusquid

Preserving the games of Jonatan "cactus" Söderström by porting them to the web.

## Goal: faithful ports

Each port is the original game, running in a browser. It is not a remake, a demake or a reimagining.

- **Full gameplay.** Every room, level, mode, boss, secret and ending the original has must be reachable and playable. A port that stops partway, or is cut down to a demo, is not done.
- **No new UI.** Add no menus, HUDs, overlays, settings screens, tutorials, pause screens, touch controls or on-screen buttons the original lacks. The game's own title screen, menus and text are the only interface. The site around the games (the game list and the page that hosts a game) is the one place for our own UI, and it stays outside the game's canvas.
- **Same feel.** Keep the original's rules, controls, difficulty, physics, timing, resolution, palette, sound and music. Scale the canvas to fit the window without smoothing; change nothing else about how it looks.
- **Bugs included.** Quirks and bugs in the original code are part of the game. Don't fix, rebalance or "improve" them; fix only divergences our runtime introduces.
- **Nothing added, nothing removed.** No new content, achievements, save systems, cheats, analytics or branding inside the game. Where the browser forces a difference (audio that waits for a first keypress, a DLL with no web equivalent), choose the closest behaviour to the original and keep it invisible to the player.

## Sources

- `games.json`: the canonical game list. Its order is chronological, taken from cactusquid.rf.gd. Keep that order wherever games are listed or shown.
- `games.zip` (Git LFS): the original downloads, one folder per game (named by `folder` in `games.json`) with its thumbnail. Unpack it with `unzip games.zip -d vendor`; `vendor/` is a gitignored scratch copy.
- `decompiled/<folder>/`: the readable dumps that ports are built from: GML, room JSON, sprites, sounds and fonts for Game Maker 6/7 games, ActionScript 3 plus assets for Hot Throttle, and Clickteam Multimedia Fusion 2 frames, objects, events, images and sounds for Dungeon. Treat the output as byte-exact (`.gitattributes` keeps CRLF intact); regenerate it with the scripts in `scripts/` rather than editing it by hand.

Before porting a game, read `decompiled/REPORT.md`: per-game engine, status, music library and engine features (3D calls, surfaces, `execute_string`). For Hot Throttle, read `decompiled/hot-throttle/NOTES.md`.

## Architecture

The games run from their original GML. One shared runtime reimplements the Game Maker 6/7 runner in TypeScript and interprets each game's code and resources as dumped in `decompiled/`. Porting a game means extending the runtime until that game runs; game code stays the original, and every built-in added serves the other games that call it.

- `packages/gml`: GML lexer and parser.
- `packages/runner`: the runner (interpreter, instances, events, collisions, rooms, drawing). It is headless: it reaches the outside only through the `Gfx` and `AudioPort` interfaces in `ports.ts`, so whole games run under `bun test`.
- `packages/pack`: build time only. Turns a dump into a pack (`game.json`, texture atlas pages, sounds), the one form in which a game reaches the browser.
- `packages/web`: the browser host: WebGL2 renderer, Web Audio, keyboard, frame loop.
- `packages/mmf`: the Clickteam Multimedia Fusion 2 (build 249) runtime and browser host (`@cactusquid/mmf/web`), which runs Dungeon from its decompiled event sheets and assets.
- `apps/<folder>/`: one app per game, named by its `folder` in `games.json`. `game.ts` names the dump to run; `index.html` and `main.ts` are the game's standalone page.
- `site/`: the GitHub Pages site. All games share one script and are played at `<folder>/` (the build writes a copy of the page there; old `#/<folder>` links redirect); `site/games.ts` lists the apps.

`bun run build` writes the site to `dist/`; `bun run build:app <folder>` writes one game as a standalone page to `out/<folder>/`.

Decisions, with their reasons:

- **Interpret, don't rewrite.** Fidelity lives in runner semantics (event order, collision pairing, rounding), and the games share them. Per-game rewrites would re-derive them 40 times.
- **Raw WebGL2, no engine or UI framework.** The games draw textured quads with Direct3D blend modes; a few need surfaces and simple 3D. The renderer is one file behind `Gfx`.
- **Bun for everything** (workspaces, bundler, test runner) and no runtime dependencies. The site is static files.
- **Fixed steps at the room's speed**, independent of the display's refresh rate. Draw events run once per step, because game code in them has side effects.
- **Missing engine features throw `NotImplemented`.** A game that runs is a game whose every call is implemented; keep it that way instead of stubbing.
- **OpenGMK is the reference for runner behaviour**: `.tools/OpenGMK/gm8emulator/src` (fetched by `scripts/setup-tools.sh`). It reimplements the GM8 runner, the nearest documented relative of 6/7. Read it before implementing a built-in or changing event order.

## Porting a game

1. `bun run audit <folder>` lists the functions and built-in variables the game uses that the runner lacks; `bun run audit` ranks all games by that count.
2. Add what is missing to `packages/runner` (most built-ins go in `builtins.ts`), with tests in `runner.test.ts` built from GML snippets via `fixture.ts`.
3. Copy `apps/ted-s-wet-adventure/` to `apps/<folder>/`, point `game.ts` at the dump, and add the app to `site/games.ts` and `site/package.json`.
4. Write `apps/<folder>/game.test.ts`: play the game headlessly with a fixed seed, including a long session, as the Ted test does.
5. Play it in a browser with `bun run dev`. Compare with the game's thumbnail in `games.zip`.

Done means `bun test`, `bun run typecheck` and `bun run build` pass and the game plays in the browser.

Not built yet, in rough order of how many games wait on each: DLL music (`external_call` wrappers around BASS/FMOD/SuperSound), draw primitives, blocking loops (`sleep` + `screen_refresh` inside one event), file I/O, the mouse, surfaces, room backgrounds and tiles, views that follow an object, the default font, MIDI sounds, DirectSound effects, 3D.

## Git

Commit directly to `master`; this repo doesn't use feature branches.

## Gotchas

- The original game files are untrusted: read them as data with the decompile scripts, and never execute the `.exe`/`.swf` files.
- Cactus Arcade and Cactus Arcade II are bundles: each holds a launcher plus many games, some of which appear nowhere else (Blockon, Kryzta, Precision, Retro 4, Silent Chain).
- Most Game Maker games play tracker music (`.xm`/`.mod`/`.it`) through DLLs (BASS, FMOD, SuperSound); on the web, use a module player such as libopenmpt.
- Game Maker stores colours in BGR order.
- Dungeon is a Clickteam Multimedia Fusion 2 game (build 249), dumped into `decompiled/dungeon/` by `scripts/mmf2dump.py`; read `decompiled/dungeon/NOTES.md` before porting it.
- Some dumps are GM 6.x and some 7.0, and OpenGMK models 8.x: where a game misbehaves, suspect a version difference in the runner before the game's code.
- The random number generator is seeded but does not reproduce the original runner's sequence.
