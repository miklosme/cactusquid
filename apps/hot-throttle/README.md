# Hot Throttle (Flash / Flixel 2.11 port)

Hot Throttle is an ActionScript 3 / Flixel 2.11 game (400×300 scaled 2× to 800×600, 60 fps). Unlike the 37 Game Maker games in this repository, it runs on `@cactusquid/flixel` (`packages/flixel/`), a headless TypeScript reimplementation of the `flash.*` APIs, `TweenLite`, and software `BitmapData` blitting underneath the mechanically translated game and Flixel 2.11 code.

## Architecture

1. **Translator (`scripts/translate-as3.ts`)** — Mechanically parses and translates the decompiled AS3 under `decompiled/hot-throttle/scripts/` into `apps/hot-throttle/src/generated/` (110 classes: 82 game classes + 28 `org.flixel` classes, plus 306 embedded asset wrapper classes in `embeds.ts` resolved via `decompiled/hot-throttle/symbolClass/symbols.csv`).
   - Preserves original class/member names, structure, statement order, and Hot Throttle's custom Flixel 2.11 modifications (`FlxText` 4-way outline shadow, `FlxU.randomInt`/`point_distance`/`point_direction`, `FlxSprite.setAnimationFramerate`, etc.).
   - Preserves AS3 semantics: `int`/`uint` truncation, AS3 field defaults (`Number` -> `NaN`, `int`/`uint` -> `0`, `Boolean` -> `false`, objects -> `null`), `is`/`as`, `Array.sortOn`, function-scoped `var`, bound method closures (`as3Bind`), implicit `:String` parameter coercion (e.g. `ByteArrayAsset` -> CSV string in `FlxTilemap.loadMap`), and non-strict undeclared globals (e.g. `cactus` in `MenuState`, `i` in `Flame`, `leftHead` in `WinCutscene1`).
   - **Skipped on purpose:** `Preloader.as`, `org/flixel/data/FlxFactory.as`, `com/adultswim/Preroll/*`, `prerollAssets*`, `mx/*`, and Flex style/locale boilerplate. The Adult Swim preroll streamed an FLV ad from `i.cdn.turner.com` (long defunct); the game starts directly at `BurningEnthusiasm`, which is what `Preloader.jumpToGame()` instantiates once the preroll finishes.
2. **Platform core (`packages/flixel/`)** — Headless, zero-dependency TypeScript implementation of:
   - `flash.display.*` (`BitmapData` software blitter with `copyPixels`, `draw`, `fillRect`, `colorTransform`, `hitTest`, `BlendMode`; `Bitmap`, `DisplayObject`, `DisplayObjectContainer`, `Sprite`, `Stage`, `StageScaleMode`, `StageAlign`, `Graphics`, `Loader`)
   - `flash.geom.*` (`Point`, `Rectangle`, `Matrix`, `ColorTransform`)
   - `flash.events.*` (`Event`, `EventDispatcher`, `KeyboardEvent`, `MouseEvent`, `IOErrorEvent`)
   - `flash.text.*` (`TextField`, `TextFormat`, `TextLineMetrics`, `AntiAliasType`, `GridFitType`) + pure-TS TrueType (`glyf`) font parser & scanline rasterizer (`ttf.ts`) for all 5 original `.ttf` fonts
   - `flash.media.*`, `flash.net.*` (`SharedObject`, `URLRequest`, `URLLoader`, `navigateToURL`), `flash.utils.*` (`ByteArray`, `getTimer`, `getDefinitionByName`, `getQualifiedClassName`), `flash.ui.Mouse`, `flash.external.ExternalInterface`
   - `com.greensock` (`TweenLite`, `Quad`, `Linear`) driven by the deterministic game clock
   - `com.adobe.crypto.MD5` (pure TS) and `com.adultswim.Preroll.GlobalVarContainer`
   - `FlxHost` headless runner + pure-TS PNG decoder/encoder (`png.ts`)
3. **App (`apps/hot-throttle/`)** — Headless asset loader (`src/assets.ts`), generated code (`src/generated/`), and headless tests (`game.test.ts`). Not listed in `site/games.ts` yet until the full game is playable in the browser.

## What works

- Regenerating all 110 AS3 classes and 306 embed classes cleanly with `bun scripts/translate-as3.ts`; `bun run typecheck` passes with 0 errors.
- Booting `BurningEnthusiasm` headlessly under `bun test` into `MenuState` (intro splash sequence, skipping to title screen with `X`/`ENTER`, tweens, fire/confetti/heads, opening mode select `TOURNAMENT` / `SINGLE RACE` / `MORE GAMES`, navigating options).
- Transitioning to `MapSelect` and into `PlayState` (Track 1: Justice City), loading all CSV tilemaps and object maps, rendering the traffic-light countdown, HUD, and active racing.
- Pixel-exact 400×300 software rendering using the original PNG sprites and all 5 original TTF fonts (`system`, `Chicago_18pt_st`, `DIALOGFONT`, `DIALOG`, `Tabletron`).

## What is not done yet

- **Browser host & asset packing:** No `index.html`, `main.ts`, browser Canvas 2D / WebGL2 blitter (nearest-neighbor 2× scaling), Web Audio MP3 playback (`AudioPort`), `localStorage` `StoragePort`, or build-time asset pack for `decompiled/hot-throttle/{images,sounds,binaryData,fonts}`.
- **Site & build integration:** `apps/hot-throttle/` has no `game.ts` yet and is not in `site/games.ts`; `scripts/build.ts` and `site/games.test.ts` still only build Game Maker apps.
- **Full-game verification:** Only `MenuState`, `MapSelect`, and Track 1 (`PlayState` start/running) have been exercised headlessly so far. Tracks 2–5 (Junkyard, Beach, Facility, Forest), all 16 cutscenes, `UpgradeState`, `RankingState`, `PodiumState`, collisions/pickups/buffs, and pause/mute hotkeys still need end-to-end tests and visual checks.
- **Browser-side PNG/font loading:** `packages/flixel/src/png.ts` uses `node:zlib` for headless Bun asset loading; browser builds should decode PNGs via `createImageBitmap`/Canvas and not bundle `png.ts`.

## Next steps (in order)

1. Exercise all 5 tracks (`GameData.currentLevel = 1..5`), all cutscenes (`CityIntroCutscene`, etc.), `UpgradeState`, `RankingState`, and `PodiumState` in headless tests; fix any missing `flash.*` methods or AS3 translation edge cases discovered.
2. Split `packages/flixel/src/png.ts` out of the browser entrypoint (e.g. `@cactusquid/flixel/node`) so `@cactusquid/flixel` has zero `node:*` imports when bundled for the browser.
3. Implement the browser host in `packages/flixel` (or `apps/hot-throttle/main.ts`): 400×300 canvas scaled with `image-rendering: pixelated` / nearest-neighbor, Web Audio MP3 `AudioPort`, `localStorage` `StoragePort`, keyboard/mouse listeners, and fixed-60fps `requestAnimationFrame` loop.
4. Add a small Flixel/static-assets pack step to `scripts/build.ts` (copying/packing `images/`, `sounds/`, `binaryData/`, `fonts/`) and add `apps/hot-throttle/index.html`, `main.ts`, and `game.ts`.
5. Playtest all 5 tracks, cutscenes, upgrades, saves, and audio in a real browser, then add Hot Throttle to `site/games.ts` and `site/package.json`.
