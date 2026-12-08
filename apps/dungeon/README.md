# Dungeon (Clickteam Multimedia Fusion 2 port)

Dungeon v2.00 is a Clickteam Multimedia Fusion 2 (build 249) game (320×240, 60 fps). Unlike the Game Maker games in this repository, it runs on `@cactusquid/mmf` (`packages/mmf/`), a headless TypeScript reimplementation of the MMF2 runtime that interprets the game's original event sheets and object data directly from `decompiled/dungeon/`.

## Architecture

1. **Dump (`scripts/mmf2dump.py`, `decompiled/dungeon/`)** — Parses `Dungeon v2.exe` purely as data (PE overlay, pack header, `PAME` chunks, frames, layers, instances, objects, event sheets, PNG images, and WAV/Ogg Vorbis sounds) into `decompiled/dungeon/`.
2. **Runtime (`packages/mmf/`)** — Headless, zero-dependency TypeScript MMF2 runtime (`MmfRuntime`, `EventEngine`, expression evaluator, Active/Backdrop/QuickBackdrop/Counter/String objects, `txtblt`/`kclist`/`Layer`/`kcwctrl`/`parser` extensions, Box & Fine collisions, `None`/`XOR`/`Subtract` ink effects, software RGBA renderer, and channel audio port) plus browser host (`@cactusquid/mmf/web`: nearest-neighbor 320×240 Canvas 2D presentation, exact PNG atlas hydration, Web Audio numbered-channel WAV/Ogg playback with `SamplesOverFrames` and per-channel volumes, Windows VK keyboard mapping, and a fixed-step loop tracking `SetFrameRate`).
3. **Pack & app (`scripts/build.ts`, `apps/dungeon/`)** — Build-time `packMmf` writes a single `game.json`, deduplicated `atlas.png`, and `sounds/` into `dist/games/dungeon/` (and `out/dungeon/pack/` for `bun run build:app dungeon`). `apps/dungeon/` holds the standalone page (`index.html`, `main.ts`), site entry (`game.ts`, `web.ts`, listed in `site/games.ts`), headless entry (`headless.ts`), and tests (`game.test.ts`).

## Accepted differences

- Browser constraints shared with the other ports: audio unlocks on the first key press or pointer click; the 320×240 canvas scales to fit the window with nearest-neighbor rendering; the desktop window title, icon, menu bar, `Window Control` 2× window resize, and Alt+F4 behave as a web page does. `EndApplication` (and `NextFrame` past the ending frame) stops the game and returns to the site list on the hosted site.
- Native List-box focus (`kclist:HasFocus` / `LoseFocus`): in the original Windows executable, `List`, `List 2`, and `List 3` are native Win32 list-box controls that can take keyboard focus, and Frame 2's Events #6–#8 immediately give focus back (`HasFocus -> LoseFocus`). A browser page has no such Win32 control, so `kclist:HasFocus` is always false and `kclist:LoseFocus` is a no-op.
- The RNG is seeded (Mulberry32) and does not reproduce the original runner's sequence.
