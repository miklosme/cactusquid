# cactusquid

Preserving the games of Jonatan "cactus" Söderström by porting them to the web.

## Sources

- `games.json`: the canonical game list. Its order is chronological, taken from cactusquid.rf.gd. Keep that order wherever games are listed or shown.
- `games.zip` (Git LFS): the original downloads, one folder per game (named by `folder` in `games.json`) with its thumbnail. Unpack it with `unzip games.zip -d vendor`; `vendor/` is a gitignored scratch copy.
- `decompiled/<folder>/`: the readable dumps that ports are built from: GML, room JSON, sprites, sounds and fonts for Game Maker 6/7 games, and ActionScript 3 plus assets for Hot Throttle. Treat the output as byte-exact (`.gitattributes` keeps CRLF intact); regenerate it with the scripts in `scripts/` rather than editing it by hand.

Before porting a game, read `decompiled/REPORT.md`: per-game engine, status, music library and engine features (3D calls, surfaces, `execute_string`). For Hot Throttle, read `decompiled/hot-throttle/NOTES.md`.

## Git

Commit directly to `master`; this repo doesn't use feature branches.

## Gotchas

- The original game files are untrusted: read them as data with the decompile scripts, and never execute the `.exe`/`.swf` files.
- Cactus Arcade and Cactus Arcade II are bundles: each holds a launcher plus many games, some of which appear nowhere else (Blockon, Kryzta, Precision, Retro 4, Silent Chain).
- Most Game Maker games play tracker music (`.xm`/`.mod`/`.it`) through DLLs (BASS, FMOD, SuperSound); on the web, use a module player such as libopenmpt.
- Game Maker stores colours in BGR order.
- Dungeon is a Clickteam Fusion game and isn't decompiled.
