# cactusquid

Preserving the games of Jonatan "cactus" Söderström by porting them to the web.

The games are not rewritten. A shared TypeScript runtime reimplements the Game Maker 6/7 runner and interprets each game's original GML, decompiled from the archived executables, drawing with WebGL2 on a canvas. Each game is its own small app in `apps/`; all of them build into one static site.

Playable so far: Ted's Wet Adventure.

## Running it

Needs [Bun](https://bun.sh).

```sh
bun install
bun run dev                              # the site at http://localhost:3000, rebuilt on change
bun test                                 # runs the games headlessly
bun run build                            # the static site, in dist/
bun run build:app ted-s-wet-adventure    # one game as a standalone page, in out/
bun run audit                            # what each game still needs from the runtime
```

## Layout

- `games.json`, `games.zip`: the game list and the original downloads.
- `decompiled/`: the GML, sprites, sounds and rooms that the ports run from.
- `packages/`: the shared runtime: GML parser, runner, asset packer, browser host.
- `apps/`: one app per ported game.
- `site/`: the page that lists and plays them.

`AGENTS.md` describes the architecture and how to port another game.
