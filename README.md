<p align="center">
  <img src="site/art/header.png" alt="cactus // Jonatan Söderström" width="401" />
</p>

<p align="center">
  <strong>Preserving the games of Jonatan "cactus" Söderström by porting them to the web.</strong>
</p>

<h2 align="center">
  <a href="https://miklosme.github.io/cactusquid/">▶ Play all 39 games in your browser ◀</a>
</h2>

<p align="center">
  <a href="https://miklosme.github.io/cactusquid/cactus-arcade/"><img src="site/public/thumbs/arcade1.png" width="156" alt="Cactus Arcade" title="Cactus Arcade" /></a>
  <a href="https://miklosme.github.io/cactusquid/cactus-arcade-ii/"><img src="site/public/thumbs/arcade2.png" width="156" alt="Cactus Arcade II" title="Cactus Arcade II" /></a>
  <a href="https://miklosme.github.io/cactusquid/norrland/"><img src="site/public/thumbs/norrland.png" width="156" alt="Norrland" title="Norrland" /></a>
  <a href="https://miklosme.github.io/cactusquid/keyboard-drumset-fucking-werewolf/"><img src="site/public/thumbs/fwa.png" width="156" alt="Keyboard Drumset Fucking Werewolf" title="Keyboard Drumset Fucking Werewolf" /></a>
  <a href="https://miklosme.github.io/cactusquid/mondo-medicals/"><img src="site/public/thumbs/medicals.png" width="156" alt="Mondo Medicals" title="Mondo Medicals" /></a><br />
  <a href="https://miklosme.github.io/cactusquid/mondo-agency/"><img src="site/public/thumbs/mondoagency.png" width="156" alt="Mondo Agency" title="Mondo Agency" /></a>
  <a href="https://miklosme.github.io/cactusquid/clean-asia/"><img src="site/public/thumbs/cleanasia.png" width="156" alt="Clean Asia!" title="Clean Asia!" /></a>
  <a href="https://miklosme.github.io/cactusquid/akuchizoku/"><img src="site/public/thumbs/akuchizoku.png" width="156" alt="Akuchizoku" title="Akuchizoku" /></a>
  <a href="https://miklosme.github.io/cactusquid/ad-nauseam-2/"><img src="site/public/thumbs/adnauseam2.png" width="156" alt="Ad Nauseam 2" title="Ad Nauseam 2" /></a>
  <a href="https://miklosme.github.io/cactusquid/ping-pong/"><img src="site/public/thumbs/pingpong.png" width="156" alt="Ping Pong" title="Ping Pong" /></a><br />
  <a href="https://miklosme.github.io/cactusquid/protoganda-strings/"><img src="site/public/thumbs/protoganda.png" width="156" alt="Protoganda: Strings" title="Protoganda: Strings" /></a>
  <a href="https://miklosme.github.io/cactusquid/shotgun-ninja/"><img src="site/public/thumbs/shotgunninja.png" width="156" alt="Shotgun Ninja" title="Shotgun Ninja" /></a>
  <a href="https://miklosme.github.io/cactusquid/psychosomnium/"><img src="site/public/thumbs/psychosomnium.png" width="156" alt="Psychosomnium" title="Psychosomnium" /></a>
  <a href="https://miklosme.github.io/cactusquid/illegal-communication/"><img src="site/public/thumbs/illegalcommunication.png" width="156" alt="Illegal Communication" title="Illegal Communication" /></a>
  <a href="https://miklosme.github.io/cactusquid/this-is-infinity/"><img src="site/public/thumbs/infinity.png" width="156" alt="This is Infinity" title="This is Infinity" /></a><br />
  <a href="https://miklosme.github.io/cactusquid/xoldiers/"><img src="site/public/thumbs/xoldiers.png" width="156" alt="xOLDIERS" title="xOLDIERS" /></a>
  <a href="https://miklosme.github.io/cactusquid/seizuredome/"><img src="site/public/thumbs/seizuredome.png" width="156" alt="Seizuredome" title="Seizuredome" /></a>
  <a href="https://miklosme.github.io/cactusquid/ted-s-wet-adventure/"><img src="site/public/thumbs/twa.png" width="156" alt="Ted's Wet Adventure" title="Ted's Wet Adventure" /></a>
  <a href="https://miklosme.github.io/cactusquid/god-came-to-the-cave/"><img src="site/public/thumbs/gcttc.png" width="156" alt="God Came to the Cave" title="God Came to the Cave" /></a>
  <a href="https://miklosme.github.io/cactusquid/hot-throttle/"><img src="site/public/thumbs/hotthrottle.png" width="156" alt="Hot Throttle" title="Hot Throttle" /></a>
</p>

## How it works

Each port runs from the original decompiled code and assets, preserving the original resolution, timing, physics, audio, and quirks.

- **Game Maker 6/7 (37 titles):** A shared TypeScript runtime reimplements the Game Maker 6/7 runner and interprets each game's original GML, rendering 2D, 3D, surfaces, and blend modes with WebGL2 and playing sound effects, tracker modules (`.xm`/`.mod`/`.it` via libopenmpt), MIDI, and DirectSound effects through Web Audio.
- **Flash / Flixel 2.11 (_Hot Throttle_):** Mechanically translated from decompiled ActionScript 3 and run on `@cactusquid/flixel`, a headless TypeScript implementation of the `flash.*` APIs and software `BitmapData` blitter with a Canvas 2D browser host.
- **Clickteam Multimedia Fusion 2 (_Dungeon_):** `@cactusquid/mmf`, a headless TypeScript runtime for MMF2 build 249, interprets the game's original event sheets, objects, and sounds as dumped from the executable, with a Canvas 2D and Web Audio browser host.

Each game is its own small app in `apps/`; all 39 build into one static site reproducing the original `cactusquid.rf.gd` index, or individually as standalone pages.

## Running it

Needs [Bun](https://bun.sh).

```sh
bun install
bun run dev                              # serve the site at http://localhost:3000, rebuilt on change
bun test                                 # run unit tests and headless gameplay tests
bun run typecheck                        # typecheck all workspaces
bun run build                            # build the static site into dist/
bun run build:app ted-s-wet-adventure    # build one game as a standalone page into out/
bun run status                           # per-game port and verification status
bun run audit                            # inspect GML built-in coverage across games
```

## Layout

| Path                      | Contents                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `games.json`, `games.zip` | Canonical chronological game list and archived original downloads (Git LFS).                                                                                                                                 |
| `decompiled/`             | Decompiled GML and resources for Game Maker 6/7 games, ActionScript 3 and assets for _Hot Throttle_, and event sheets, objects, and assets for _Dungeon_.                                                    |
| `packages/`               | Shared runtimes: `gml` (parser), `runner` (headless GM 6/7 interpreter), `pack` (asset packer), `web` (WebGL2 & Web Audio host), `flixel` (Flash / Flixel 2.11 runtime), and `mmf` (Clickteam MMF2 runtime). |
| `apps/`                   | 39 game apps, one per ported title, each with headless gameplay tests.                                                                                                                                       |
| `site/`                   | Static site that lists and plays all ported games.                                                                                                                                                           |
| `scripts/`                | Build, dev server, decompilation, AS3 translation, and verification tooling.                                                                                                                                 |
