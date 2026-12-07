# Hot Throttle: decompilation notes

Source: `vendor/hot-throttle/hot_throttle.swf` (Newgrounds CDN copy, 6,979,479 bytes; ZLIB-compressed `CWS`, 7,603,481 bytes uncompressed), archived in `games.zip`.
Regenerate everything except this file with:

```sh
scripts/decompile-swf.sh vendor/hot-throttle/hot_throttle.swf decompiled/hot-throttle
```

## Tooling

- JPEXS Free Flash Decompiler (FFDec) **26.6.0**, `ffdec-cli.jar`, official GitHub release zip (sha256-pinned).
- Run on a portable Eclipse Temurin **JRE 21.0.13.1+2** (Adoptium), unpacked into `.tools/`. No system Java and no sudo needed.
- The SWF was only parsed as data. It was never played or emulated.
- RABCDAsm was not needed. FFDec decompiled all 541 AS3 classes with no errors or timeouts.

## SWF facts

| | |
|---|---|
| SWF version | 10, ZLIB-compressed |
| Stage | 800x600, 30 fps (stage rate; Flixel sets `stage.frameRate = 60` at runtime), white background |
| FileAttributes | AS3, UseNetwork, HasMetadata |
| Compiler | Flex SDK mxmlc 3.4 build 10084 (from the ProductInfo tag) |
| Main timeline | 2 frames. Frame 1 is labelled `Preloader` and holds DoABC2 `frame1` (89 KB). Frame 2 is labelled `BurningEnthusiasm` and holds DoABC2 `frame2` (264 KB) plus almost all assets |
| Document class | `Preloader` (SymbolClass id 0) |

**ActionScript 3** throughout. No AS1/AS2.

## Framework and libraries

- **Flixel 2.x** (`org.flixel`, `FlxG.LIBRARY_MAJOR_VERSION = 2`, `MINOR = 11`). This is an old Flixel with `FlxPanel`, `FlxKong`, `FlxFactory`, and the `org.flixel.data` package. The game is a standard Flixel game: `FlxState` subclasses, `FlxSprite` entities, `FlxTilemap` levels loaded from CSV.
- **GreenSock TweenLite** (`com.greensock`). Only the preloader uses it.
- **Adult Swim preroll** (`com.adultswim.Preroll`, `prerollAssets*`). An Adult Swim splash/preroll that streams an FLV ad from `i.cdn.turner.com` and sets `GlobalVarContainer.vars.prerollDone` on click.
- **Flex framework stubs** (`mx.*`, `_*Style`, `en_US$*_properties`). Embed and style boilerplate that mxmlc compiled in. None of it is game logic.
- `com.adobe.crypto` / `com.adobe.utils` (as3corelib MD5 etc.).
- No physics engine (no Box2D or Nape). Movement and collision use Flixel's built-in collision.

**Obfuscation: none.** All class, method and field names are the originals (e.g. `Runner`, `PlayState`, `GameData.SaveData`). Local variables appear as `_loc1_` and parameters as `param1`, which is normal for AS3 decompilation. No encryption, no packer, no loader stub.

**Nested SWFs: none.** All 22 `DefineBinaryData` tags are plain-text CSV level data. The script still checks every binaryData blob for `FWS`/`CWS`/`ZWS` magic and decompiles any match recursively into `nested/`.

## Code structure (`scripts/`)

Entry flow:

1. `Preloader` (extends `org.flixel.data.FlxFactory`) is the document class on frame 1. It shows the loading screen (crowd, hero, tummy-fill progress bar), starts the Adult Swim `Preroller`, and waits for the load to finish and for a click or keypress.
2. `jumpToGame()` calls `nextFrame()`, then `getDefinitionByName("BurningEnthusiasm")`.
3. `BurningEnthusiasm extends FlxGame` calls `super(400, 300, MenuState, 2)`: a 400x300 game scaled 2x to 800x600, starting in `MenuState`.

Game classes (about 83 hand-written, at the top level of `scripts/`):

- **States:** `MenuState`, `MapSelect`, `UpgradeState`, `PlayState` (the race), `RankingState`, `PodiumState`.
- **Cutscenes:** `CityIntroCutscene`, `CityIntroCutsceneTwo`, `CityOutroCutscene`, `ForestIntro/OutroCutscene`, `BeachCutscene`, `BeachOutroCutscene`, `FacilityCutscene`, `FacilityOutroCutscene`, `JunkyardIntroCutscene`, `JunkyardCutscene`, `WinCutscene1-3`, `LoseCutscene`, `LoseCutscene2`. The supporting classes are `ScrollingText` (typewriter dialog), `Portrait` and `StateAnnouncer`.
- **Race core:** `Runner` (player/racer, 628 lines), `Opponent`, `RaceManager`, `RaceProfile`, `WayPoint`, `Goal`, `RoadArrow`, `Camera`, `Inventory`/`InventoryPip`, `Pickup`, `Buff`, `TrafficLight`.
- **Levels:** `LevelLoader` parses the CSV tile maps (16/32/64 px layers plus `_top` overlay layers) and the object maps (`objWayPoint,x,y,` lines and similar) into Flixel tilemaps and entities.
- **Obstacles/NPCs:** `Obstacle`, `TempObstacle`, `BeachObstacle`, `Wall`, `FenceHor/Vert`, `Barricade`, `Gate`, `Container`, `House`, `SmallHouse`, `Trash`, `Flower`, `Dog`, `Bird`, `Hobo`, `Drunkard`, `Hatman`, `Woman`, `BikiniBabe`, `Monster`, `SnapClam`, `Dildo`, `SmokeBot`, `SmudgeBot`, `PukeBot`, `CarrierBot`, `Bike`, `Flame`.
- **FX:** `ParticleGenerator`, `Particle`, `ParticlePattern`, `ParticleType`, `Confetti`, `ColorUtil`.
- **Data/persistence:** `GameData` (5 tracks, unlocks, best lap/time/place, saved via `SharedObject.getLocal("userData")`), `TrackData`, `hi_score`, `Assets` (shared sounds and fonts).
- **Worlds:** City, Forest, Beach, Facility, Junkyard.

Most of the remaining ~300 top-level files (`Foo_ImgBar.as`, `Foo_SndBar.as`, `LevelLoader_*Map*.as`, ...) are mxmlc `[Embed]` wrapper classes. Each one is bound to an asset by `symbolClass/symbols.csv`.

## Exported assets

| Folder | Count | Notes |
|---|---|---|
| `scripts/` | 541 `.as` | 406 top-level (about 83 game logic, 297 embed wrappers, 26 Flex style/locale), `org/flixel` 47, `mx` 67, `com/greensock` 6, `com/adultswim` 6, `com/adobe` 2, `prerollAssets*` 7 |
| `images/` | 174 PNG | All game art is bitmaps (DefineBitsLossless2): sprite sheets, tilesets, backgrounds, portraits |
| `sounds/` | 61 MP3 | Music (menu, two level themes, interstitial, cutscene tracks) and SFX |
| `binaryData/` | 22 `.bin` | CSV tile maps and object maps (text) |
| `fonts/` | 5 TTF | Tabletron, Chicago 18pt, DIALOGFONT (x2 embeds), the Flixel `junk` system font |
| `texts/` | 5 TXT | 4 DefineText labels from the preroll button art and 1 DefineEditText (the `Assets_FontHolder` "Textbox") |
| `shapes/` | 10 SVG | Vector shapes, almost all from the preroll button art |
| `sprites/` | 24 sprites, 326 SVG frames | Preroll/preloader MovieClips (play button states etc.). Not used by the game itself. *Not committed; regenerate with `scripts/decompile-swf.sh`* |
| `png/` | 338 PNG | Raster renders of sprites, shapes and the 2 main-timeline frames. *Not committed; regenerate with `scripts/decompile-swf.sh`* |
| `morphshapes/`, `movies/` | 0 | Empty; the SWF has no morph shapes or video tags. *Not committed* |
| `symbolClass/symbols.csv` | 392 rows | characterId to AS3 class name mapping |
| `swf.xml` | | Full tag tree (placements, matrices, frame labels), 21 MB. *Not committed; regenerate with `scripts/decompile-swf.sh`* |
| `dumpSWF.txt`, `header.txt` | | Tag list with offsets, and the header |

File names are `<characterId>_<ClassName>.<ext>`. When several classes embed the same asset (e.g. id 131 is `MapSelect_ImgBeachBG`, `BeachCutscene_ImgBG` and `BeachOutroCutscene_ImgBG`), FFDec writes only the id (e.g. `131.png`). Look those up in `symbols.csv`.

## Porting notes

**Running it in Ruffle as-is.** Plausible, but not verified here, because the SWF was deliberately not executed. Reasons it should work:

- It is a simple AS3 / Flixel 2 bitmap game. It uses `BitmapData.copyPixels`/`draw`, embedded MP3s, `SharedObject` and keyboard input, and Ruffle supports Flixel games well.

Possible issues to check:

- The preloader starts a `NetConnection`/`NetStream` for an FLV preroll from `i.cdn.turner.com`, which is long dead. The code sets `prerollDone = true` on the first click before it touches the stream, so offline play should still be able to start the game.
- `navigateToURL` "More games" links point to adultswim.com.
- A `FlxKong` reference to the Kongregate API also exists in the code.

**Rewriting for the web** (e.g. TypeScript plus Canvas/WebGL, or a Flixel-like JS engine such as Phaser):

- All game art is PNG and all audio is MP3, so assets drop in directly. The level data is CSV, so `LevelLoader` ports almost line for line.
- Logic size is modest: 83 game classes, about 11k lines of decompiled AS3.
- Port the parts of Flixel 2 that the game uses: `FlxSprite` (animations from sprite sheets, facing, velocity/acceleration/drag), `FlxTilemap` + `FlxU.collide`, `FlxG` (keys, mouse, play/playMusic, quake/flash/fade), `FlxState`, `FlxEmitter`-style particles and `FlxText`. These are about 47 files in `scripts/org/flixel/`, and porting them faithfully is the main job.
- Render at 400x300 with nearest-neighbour 2x scaling to 800x600. Flixel runs `stage.frameRate = 60`.
- Use the original fonts for bitmap-style text (`fonts/`). Flixel's `junk` system font is in there too.
- Replace `SharedObject("userData")` with `localStorage` (fields: `bestLaps`, `bestTimes`, `bestPlaces`, `unlocks`, 5 entries each).
- Drop the Adult Swim preroll, the Flex `mx.*` stubs, TweenLite (preloader only) and the `FlxPanel` social links.
