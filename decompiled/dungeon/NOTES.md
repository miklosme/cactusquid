# Dungeon v2.00: decompilation notes

Source: `vendor/dungeon/Dungeon v2.exe` (3,655,978 bytes, sha256 `0982b119c34279251bf4f3ca4db5f157d9a2dcb63a99135e0aca19df0615a32d`), archived in `games.zip`.
Authors (from `APPNAME` / `APPAUTHOR` / `readme.txt`): Arthur "Mr. Podunkian" Lee and Jonatan "cactus" Söderström (2009, Mini Ludum Dare 14).

Regenerate everything in `decompiled/dungeon/` except this file with:

```sh
scripts/decompile-mmf.sh vendor/dungeon
```

## Tooling

- **`scripts/mmf2dump.py`** (written for this project, Python 3 standard library only, run with `python3 -I`): parses the PE overlay, pack header, `PAME` game data header, and every chunk purely as data. The executable was never executed.
- Format references (read-only, pinned in `scripts/setup-tools.sh`): Anaconda/`mmfparser` (`fnmwolf/Anaconda`) and CTFAK 2.0 (`CTFAK/CTFAK2.0`).
- **Chunk coverage:** 26 / 26 top-level chunk records in `game.json["chunks"]` decoded (25 data chunks + 1 `LAST` sentinel, including all 4 `FRAME` subchunk lists and all 78 `FRAMEITEMS` object subchunk lists); 0 undecoded chunks; 0 trailing bytes after `LAST`. Every condition, action, expression token, and parameter across all 120 event groups is decoded and named.

## Executable & engine facts

| Field | Value |
|---|---|
| Engine | Clickteam Multimedia Fusion 2 (`PAME`, ANSI, runtime `0x0302`, product version `3`, build `249`) |
| PE overlay offset | `0x17000` (94,208) |
| `PAME` offset | `0x84120` (540,960) |
| Window size | `320x240` (Frame 0 resizes the desktop window to `640x480` via `Window Control`) |
| Frame rate | `60` fps (`movement_timer_base = 50` on all 4 frames; `TimedMovements = true` on Frames 0, 1, 3 and `false` on Frame 2 — see subtlety 11) |
| Graphic mode | `4` (16 million colors / 24-bit) |
| Notable app flags | `Stretch=true`, `MenuHidden=true`, `MultiSamples=true`, `Protected=true`, `OneFile=true`, `SamplesOverFrames=true`, `SamplesWhenNotFocused=true`, `KeepScreenRatio=true` |
| Global values / strings | None (no `GLOBALVALUES` or `GLOBALSTRINGS` chunks) |
| Embedded pack files (9) | `stdrt.exe`, `mmfs2.dll`, `Layer.mfx`, `txtblt.mfx`, `kclist.mfx`, `parser.mfx`, `kcwctrl.mfx`, `waveflt.sft`, `oggflt.sft` (metadata & sha256 in `game.json`; binaries are not extracted) |
| Editor source path | `C:\Documents and Settings\Arthur Lee.MRPODUNKIAN\My Documents\My Received Files\cactus_tragedy\game20.mfa` |

## Frames (in execution order)

All 4 frames are mapped by `application.frame_handles` (`[2, 1, 3, 0]`), which maps **handle → frame index** (`.tools/anaconda/mmfparser/player/event/actions/application.py:61`, `.tools/anaconda/Chowdren/chowdren/writers/events/system.py:1731`, `.tools/CTFAK2.0/Plugins/CTFAK.Decompiler/FTDecompile.cs:266-276`), giving handles `3, 1, 0, 2` for frame indices `0..3`:

| Index | Handle | Name in exe | Size | BG color | Layers | Instances | Event groups | Role |
|---|---|---|---|---|---|---|---|---|
| 0 | 3 | `Frame 2` | `320x240` | `#009300` | 3 | 6 | 9 | **Title screen.** Castle & king backdrop (`img 51`), `DUNGEON` (`Text Blitter 2`) and `hit return key\r\nat your peril, sire!` (`Text Blitter`), scanline overlay (`img 26`, `Subtract`), periodic 25-frame `XOR` color-flash (`Active` #4 + `gameover_0`/`die` SFX every `Random(300)+50` ticks), looping `music_0` on channel 32, and `Window Control` 2x resize. `Return` -> next frame; `Escape` -> end app. |
| 1 | 1 | `Frame 2` | `320x240` | `#009300` | 3 | 2 | 4 | **Intro transition flash.** Plays `gameover_0` + `die` on step 1 (`Alt A = 0`) and flashes `Active` #4 (`XOR` solid red/green/magenta/cyan) with scanlines for 26 presented steps (`Alt A` enters as `0..25` and leaves as `1..26`: on step 26 Event #3 sees `Alt A >= 25` and queues `NextFrame` while Event #4 increments `Alt A` to `26` and presents the departing flash picture; the next step loads and initializes Frame 2 before presenting, per Chowdren `base/common.cpp:1314-1322`, `base/run.cpp:231-235,263-266,712-734` and Anaconda `mmfparser/player/main.pyx:287-298,469-482`; `Return` also queues `NextFrame`; no `Escape` event). |
| 2 | 0 | `Frame 1` | `32000x480` | `#009300` | 4 | 1572 | 101 | **Entire playable game world.** One horizontal strip of 29 screen-sized (`320x240`) rooms from `x = 0` to `x ≈ 9280` (scrolling snaps by screen: `CenterDisplayX(X(Active 2) / 320 * 320 + 160)`). Plays `music_2` looping on channel 32. Reaching the bloody dagger (`Active 20` at `x = 8672, y = 192`) triggers `NextFrame` (unless prank mode `Counter = 13`, which calls `RestartApplication`). |
| 3 | 2 | `Frame 2` | `320x240` | `#8b0000` | 3 | 5 | 6 | **Ending / Game Over screen.** Deep red background (`#8b0000`), black silhouette backdrop (`img 102`), scanlines (`img 26`, `Subtract`), 24-step initial `XOR` flash (`Active` #77: Event #2 increments `Alt A` before Event #4 destroys it at `Alt A >= 25`, so it renders for 24 steps and is destroyed on step 25), `gameover_0` + `die` SFX, looping `music_1` on channel 32, `Text Blitter 2` quote (`"WHEN THE CHESS GAME IS OVER,\r\nTHE KING AND THE PAWN\r\nGO IN THE SAME BOX."`), and `Text Blitter` prompt (`"GAME OVER\r\n\r\nhit return"`). `Return` -> `NextFrame` (exits app on last frame); `Escape` -> `EndApplication`. |

### Rooms in Frame 2

Room titles come from 1-based `GetLine(List, XPosition(Active 2) / 320 + 1)` displayed by `Text Blitter` (#19) at `(0, 0)` on Layer 2 (`ScrollingIndependent=true`). The 29 rooms in `List` (#22) are:

1. `DUNGEON`
2. `BY CACTUS & MR. PODUNKIAN`
3. `Z TO JUMP`
4. `THE KING HAS BEEN MURDERED!`
5. `THE BLOODIED DAGGER...`
6. `AND THE MURDERER'S ESCAPE!`
7. `HOT ON HIS TRAIL...`
8. `NO PUSSYFOOTING`
9. `WHERE FALLEN HEROES LAY`
10. `GO FORTH WITH UNRELENTING BRAVERY...`
11. `...AND YE SHALL BE REWARDED!`
12. `A LONG AND WINDING JOURNEY PART I`
13. `A LONG AND WINDING JOURNEY PART II`
14. `THE PERILS OF SELF DOUBT...`
15. `...IT WASN'T...`
16. `...ME...`
17. `...IT WAS...`
18. `RETURNING TO THE KING'S CASTLE...`
19. `A PIECE OF CAKE`
20. `A COWARD'S REWARD...`
21. `THE GREAT BAT TANGO`
22. `A LEAP OF FAITH`
23. `PUSSY!`
24. `TO THE KING'S CHAMBERS...`
25. `RETRACING YOUR STEPS`
26. `FORBIDDEN GROUNDS`
27. `THE MURDER`
28. `THE SUICIDE`
29. `THE FINAL DECISION`

(`List` #22, `List 2` #71, and `List 3` #72 each store 30 lines: the 29 titles above plus a trailing empty string `""` at 1-based index 30. `List 2` #71 contains alternate titles used in prank mode `Counter = 7`; `List 3` #72 swaps rooms 7 and 22, used in prank mode `Counter = 9`.)

## Objects & what the events make them do

There are **78 objects** (`objects/000_*.json` .. `objects/077_*.json`):

- **Player (`Active 2` #9 + `Active` #6):** `Active 2` is the invisible `28x32` hitbox (`img 11`, hotspot `(14, 31)`) that runs all movement and collision events. `Active` (#6) is the visible character sprite snapped every frame to `(0, 0)` relative to `Active 2`, switching directions (`0` right / `16` left) and animations (`0` Stopped, `1` Walking, `7` Jumping, `8` Falling) and playing `step1`/`step2` on Walking frames `1` and `4` (plus `2` and `5` in `Counter = 8`).
- **Checkpoints (`Active 3` #11, `Active 9` #23, `Active 10` #31):** `Active 3` is the active respawn marker (starts at `(62, 47)`). Overlapping any of the 9 invisible `Active 9` checkpoint markers moves `Active 3` to that marker. In prank mode `Counter = 4`, `Active 3` is forced back to `Active 10` `(62, 47)` every frame.
- **Hazards — `Group.Bad` qualifier (id 3, 6 Active objects):**
  - `Active 5` (#18, 57 instances): patrolling enemies/bats/fires. Starts in **direction `8`** (`direction_at_start = 256 = 1 << 8`, `Stopped` frames `[25, 23]`). Initial `Alt A = 1` (vertical velocity), `Alt B` stores initial Y (set in `InitFires` loop via `SpreadValue` on `Alt C`). Moves vertically inside `DoEnemyMove` loop (`1` iteration normally, `4` when `Counter = 2`), reversing on background collision or `Y > 224` / `Y < 16`. Overlapping invisible `Active 14` (#39, 18 instances) switches those instances to direction `0` (`frames [50, 59, 54, 62]`) in `Event #84`. Reset to `(Alt B, Alt A=1)` on room change (`Event #85`) or death (`Event #74`) via `Restart` -> `RestartFires`.
  - `Active 7` (#33, 13 instances in 1-based rooms 8, 12, 13, 14, 22, and 23): spikes/hazards; direction set to `0` normally (`Event #12`), or `8` (taller spikes) when `Counter = 5` (`Event #13`). (0 instances of `Active 7` exist in room 19 `"A PIECE OF CAKE"`.)
  - `Active 11` (#34, 9 instances), `Active 12` (#35, 3 instances), `Active 13` (#36, 1 instance): static `Bad` hazards.
  - `Active 21` (#67, 1 instance at `(6288, 112)`): red lion hazard (`img 103/104`).
- **Scrolling lava (`Active 4` #13):** `640x32` red wave sprite (`img 19`) at `y = 208` on Layer 1. Scrolls continuously (`SetX(XLeftFrame - Alt A mod 32)`). Normally harmless (falling below `y = 304` kills the player); in prank mode `Counter = 10`, touching `Y >= Y(Active 4) + 8` kills the player.
- **Death flash controller (`Active 8` #20):** `32x32` off-screen sprite (`img 30`, labelled `FLASH`) whose top-row pixels `(0..4, 0)` store `#009300`, `#ff2323`, `#fff300`, `#3b6bcb`, `#ff00ff`. When `Active 2` Flag 2 is set (death, `Event #47`), `Event #4` (top of the next step) deactivates `GameLogic` and pauses animations, `Event #98` mutes channel 32, `Event #73` plays `die` on channel 3 and loads `Alt A = Alt B` (`100`, or `400` in `Counter = 12`), and `Event #67` counts `Alt A` down by 1 per step. While `Alt A > Alt B - Alt C` (`Alt C = 40`), background color flashes every 4th step via `GetColorAt(Active 8, Random(5), 0)` (`#71`); then background goes black (`0`) until `Alt A == 0` (`#72`), when `Event #74` restores background to `GetColorAt(Active 8, 0, 0)` (`#009300`), clears Flag 2, respawns `Active 2` at `Active 3` with `Alt A = Alt B = 0`, runs `Restart` (resetting `Active 5`), and resets `Active 17` to `Active 18` with `Alt A = 0`.
- **Fleeing murderer (`Active 17` #45, `Active 18` #46, `Active 19` #53):** Starts at `(2504, 152)`. Each step inside `GameLogic` while visible: if `X(Active 17) <= X(Active 2) + 24` (`Event #59`), `Alt A` is set to `20`; then `Event #60` immediately decrements `Alt A` by `1` whenever `Alt A > 0` (so continuous pursuit sustains `Alt A = 19` and moves right by `19 / 4 = 4` px/frame in `#61`, while once out of range `Alt A` counts down `19..0` over subsequent steps). Plays `Walking` when `Alt A != 0` (`#62`) and `Stopped` when `Alt A == 0` (`#63`), hiding on overlap with `Active 19` `(3200, 144)` (`#64`). Respawn (`Event #74`) moves `Active 17` back to `Active 18` `(2496, 152)`, shows it, and sets `Alt A = 0`; room change (`Event #85`) runs `Restart` (`#68–#70`), which resets `Active 5` only.
- **Decorative / story sprites:** `Active 6` (#32, 35 instances: flickering torches/flames picking randomly among directions `{0, 8, 16}` via `SetDirection(Dir[0,8,16])` when `Alt A == 0`, resetting `Alt A = 5` in `Event #66` and decrementing by 1 per step in `#65`), `Active 15` (#42, 1 instance at `(1072, 190)` in room 4: 31-frame `Stopped` animation at speed `25`, `NeverSleep = false, ManualSleep = false`, no events), `Active 16` (#44, 1 instance at `(3248, 112)`: white lion), `Active 20` (#64, 1 instance at `(8672, 192)`: bloody dagger / goal trigger).
- **Hidden prank/debug system (`Counter` #24, `Counter 2` #69, `String` #7, `Active 22` #70, `String Parser` #25):**
  - On `StartOfFrame`, `FindGameNum` loops `StringLength(CurrentText(String))` (`4`, from `String` #7's text `"Text"`) times and sets `Counter = 0` (`Events #9–#10`). `versionhistory.txt` lists v2.0 fixes for bugs "on certain computers", and `String Parser` #25 is present in the object list but unused in events (the v2 binary does not contain the v1 mode-selection logic).
  - Holding **`Shift+A+R+T`** reveals `Counter` (#24, starts hidden). While visible, **`Q`** and **`E`** decrement/increment `Counter` to activate any of the 14 prank/bug modes (`1`: weakened jump `H = -6` on `Active 22` in 1-based room 3 `"Z TO JUMP"` (`X/320 == 2`); `2`: 4x enemy speed; `3`: slippery friction delay `Alt K = 10`; `4`: broken checkpoints; `5`: `Active 7` switches to taller-spike direction `8` in rooms 8, 12, 13, 14, 22, 23; `6`: weakened jump `H = -6` on `Active 22` in 1-based room 19 `"A PIECE OF CAKE"` (`X/320 == 18`); `7`: alternate titles `List 2`; `8`: loud SFX + extra footsteps on Walking frames 2 & 5; `9`: swapped titles `List 3`; `10`: lethal lava; `11`: random 5–14 fps framerate; `12`: 400-frame death freeze; `13`: dagger restarts app instead of ending; `14`: floaty jump `H = -13, D = 4`).
  - `Counter 2` (#69, off-screen at `(188, -14)`) tracks the current 0-based room index `X(Active 2) / 320`.
- **Layers & backdrops in Frame 2:**
  - Layer 0 (`Layer 1`, `QuickBackdrop` #12): hidden at `StartOfFrame` via `Layer object: HideLayerByIndex(1)` (1-based index `1` = Layer 0, `.tools/anaconda/Chowdren/chowdren/writers/extensions/Layer.py`).
  - Layer 1 (`Layer 2`, `QuickBackdrop` #21 + `Active 4` lava): background & lava.
  - Layer 2 (`Layer 3`, 1,567 instances): all gameplay tiles (1,307 solid backdrops across 13 objects — 983 `Box` instances including `Backdrop` #8 x868 and `Backdrop` #41 x8 using semi-transparent `img 60`, plus 324 `Fine` instances including #10 x289; 92 non-obstacle backdrops), player, enemies, and `Text Blitter` #19.
  - Layer 3 (`Layer 4`, scroll coeff `(0.0, 0.0)`): `Backdrop` #15 at `(0, 0)` (`img 26`, 320×240 alternating transparent / `#1e1e1e` rows, `Subtract` ink — the scanline overlay) and `Backdrop` #14 at `(0, 240)` (`img 22`, 320×240 **solid `#181818`**, `Subtract` ink — not scanlines; sits below the 240px viewport).

## Player movement engine

Dungeon does **not** use MMF2's built-in Platform movement. Every moving object has movement type `0` (`Static`). The platformer physics live mainly in Frame 2's `GameLogic` group (`Group #0`, **Events `#12–#66`**, 55 events), with jump-parameter events **`#80–#83` outside `GameLogic`** (so `#80–#83` continue running even while `GameLogic` is deactivated during death freeze):

| Alterable Value | Initial | Role |
|---|---|---|
| `A` | `0` | Horizontal velocity (`vx` numerator) |
| `B` | `0` | Vertical velocity (`vy` numerator; `+1` gravity added every frame) |
| `C` | `1` | Horizontal speed divisor (`dx = A / C`, integer division in MMF2) |
| `D` | `2` | Vertical speed divisor (`dy = B / D`, reset to `2` on ground, or `4` if `Counter = 14`) |
| `E` | `4` | Max horizontal speed (`|A|` clamped to `E * C = 4`) |
| `F`, `G`, `I` | `4`, `0`, `15` | Unused in events |
| `H` | `-8` | Jump impulse assigned to `B` on `Z` press (`-8` normally, `-6` in prank modes `1`/`6`, `-13` in mode `14`) |
| `J` | `0` | Deceleration cooldown timer (decrements toward `0` each frame) |
| `K` | `5` (set to `0` or `10` every frame) | Deceleration cooldown reset value (`0` normally = immediate `-1`/frame friction; `10` in slippery mode `Counter = 3`) |
| `L` | `0` | Last screen index `X / 320` (triggers `Restart` loop on room change) |
| Flag `0` | `false` | Grounded flag (probed each frame by shifting `Y+1`, checking `IsOverlappingBackground`, then shifting `Y-1`) |
| Flag `2` | `false` | Dead / death-freeze state |

Per-frame step inside `GameLogic` (`#17–#44`):
1. Ground probe: `DisableFlag(0)` (`#17`), `Y += 1` (`#18`), `IsOverlappingBackground` -> `EnableFlag(0)` (`#19`), `Y -= 1` (`#20`).
2. Horizontal input (`Right` -> `A += 1`, `Left` -> `A -= 1`, `#21–#22`), clamped to `[-E*C, +E*C]` (`#23–#24`).
3. `X += A / C` (`#25`). If overlapping background (`#26`), run fastloop `"FixX"` `Ceil(Abs(A / C))` times, stepping `X -= A / Abs(A)` per iteration (`#27`) and stopping once clear (`#28`).
4. Friction timer & deceleration: if `J > 0`, `J -= 1` (`#29`); then if neither `Left` nor `Right` is held, `A != 0`, and `J == 0` (`#30`), `A -= A / Abs(A)` and `J = K`.
5. Gravity `B += 1` (`#31`); if `Z` pressed and Flag 0 is on (`#32`), `B = H` and play `jump` on channel 1.
6. `Y += B / D` (`#33`). If overlapping background (`#34`), run fastloop `"FixY"` `Ceil(Abs(B / D))` times (stepping `Y -= B / Abs(B)` per iteration in `#35`, stopping when clear in `#36`) and then set `B = 0`. In MMF2 `StartLoop("FixY", ...)` runs synchronously *before* `SetAlterableValue(B, 0)` on the next action line of Event #34 (`.tools/anaconda/mmfparser/player/event/actions/system.pyx:99-120`), so `FixY` still sees the pre-zero `B` sign.
7. Clamp `X >= 12` (zeroing `A` on clamp, `#43`), snap camera `CenterDisplayX(X / 320 * 320 + 160)` (`#44`).

## Controls

Actual controls read by `Keyboard` conditions in the events (the app header's default MMF2 player control keys `Shift`/`Control`/`Space`/`Return` are never queried by any `Player` condition):

- **Title (Frame 0) & Ending (Frame 3):** `Return` (`NextFrame`), `Escape` (`EndApplication`).
- **Intro Transition Flash (Frame 1):** `Return` (`NextFrame`), or automatic `NextFrame` at `Alt A >= 25`. **No `Escape` event.**
- **Gameplay (Frame 2):** `Left` / `Right` (move), `Z` (jump), `Escape` (`RestartApplication`).
- **Two frame changes in one step:** `NextFrame` (`0x408560`), `EndApplication` (`0x4085e0`) and `RestartApplication` (`0x4085f0`) each store into the same `rhQuit` word of `stdrt.exe` without testing it, so the last one run in a step's event pass decides. In Frame 2 the dagger's `NextFrame` runs before `Escape`'s `RestartApplication`: `Escape` pressed on the step that touches the dagger returns to the title instead of showing the ending.
- **Hidden debug / prank selector (Frame 2):** hold `Shift`+`A`+`R`+`T` to show `Counter`, then `Q` / `E` to decrement / increment mode `Counter`.

## Engine features used (with counts)

### Object types (10 types, 78 objects)

| `object_type` | Name | Object count |
|---|---|---|
| 0 | `QuickBackdrop` | 2 |
| 1 | `Backdrop` | 38 |
| 2 | `Active` | 24 |
| 3 | `Text` (`String`) | 1 |
| 7 | `Counter` | 2 |
| 35 | `Layer` (`Layer.mfx`) | 1 |
| 36 | `txtblt` (`txtblt.mfx`) | 5 |
| 37 | `kclist` (`kclist.mfx`) | 3 |
| 38 | `parser` (`parser.mfx`) | 1 (unused in events) |
| 39 | `kcwctrl` (`kcwctrl.mfx`) | 1 |

### Movements, ink effects, transitions

- **Movements:** `Static` (`0`) only — 38 objects. No built-in Platform, Ball, Path, or extension movements.
- **Ink effects & image alpha:** `None` (`0`, 73 objects), `XOR` (`3`, 2 objects: `Active` #4 and #77 flash overlays), `Subtract` (`11`, 3 objects: scanline `Backdrop` #1 and #15 using `img 26`, and solid `#181818` `Backdrop` #14 using `img 22`). Separately from ink effects, **1 of 110 images** has an alpha channel (`flags = 16`, `Alpha`): `img 60` (32×32, `rgba(255, 255, 254, 7)` on all 1,024 pixels), used by the 8 Solid/Box instances of `Backdrop` #41 in Frame 2 (rooms 10 and 25).
- **Transitions:** None (0 frame transitions, 0 object fade-in/fade-out transitions).
- **Qualifiers:** 1 qualifier used — `Bad` (id `3`, object type `2` Active, 6 member objects).

### Conditions (23 distinct, 184 total)

| `object_type` | Type name | `num` | Name | Count |
|---|---|---|---|---|
| 2 | Active | -27 | `CompareAlterableValue` | 31 |
| 7 | Counter | -81 | `CompareCounter` | 24 |
| -1 | System | -1 | `Always` | 14 |
| -1 | System | -16 | `OnLoop` | 13 |
| 2 | Active | -25 | `FlagOn` | 10 |
| -6 | Keyboard | -1 | `KeyPressed` | 9 |
| -6 | Keyboard | -2 | `KeyDown` | 8 |
| -3 | Game | -1 | `StartOfFrame` | 8 |
| 2 | Active | -24 | `FlagOff` | 8 |
| 2 | Active | -23 | `IsOverlappingBackground` | 8 |
| 2 | Active | -4 | `IsOverlapping` | 8 |
| -1 | System | -7 | `NotAlways` (only one action when event loops) | 7 |
| 2 | Active | -3 | `AnimationPlaying` | 7 |
| 2 | Active | -29 | `ObjectVisible` | 5 |
| 2 | Active | -16 | `CompareY` | 5 |
| -1 | System | -3 | `Compare` | 4 |
| 2 | Active | -1 | `AnimationFrame` | 4 |
| 37 | kclist | -85 | `HasFocus` (ext #4) | 3 |
| -1 | System | -24 | `OrFiltered` | 2 |
| 2 | Active | -17 | `CompareX` | 2 |
| 7 | Counter | -29 | `ObjectVisible` | 2 |
| -1 | System | -10 | `NewGroup` | 1 |
| -1 | System | -11 | `GroupEnd` | 1 |

### Actions (39 distinct, 175 total)

| `object_type` | Type name | `num` | Name | Count |
|---|---|---|---|---|
| 2 | Active | 31 | `SetAlterableValue` | 34 |
| -2 | Speaker | 11 | `PlayChannelSample` | 12 |
| -2 | Speaker | 17 | `SetChannelVolume` | 12 |
| -1 | System | 14 | `StartLoop` | 9 |
| 2 | Active | 3 | `SetY` | 9 |
| 2 | Active | 23 | `SetDirection` | 9 |
| 2 | Active | 32 | `AddToAlterable` | 7 |
| 2 | Active | 1 | `SetPosition` | 6 |
| 2 | Active | 17 | `ForceAnimation` | 6 |
| -3 | Game | 0 | `NextFrame` | 5 |
| 2 | Active | 2 | `SetX` | 5 |
| 2 | Active | 33 | `SubtractFromAlterable` | 5 |
| 2 | Active | 15 | `StopAnimation` | 4 |
| 2 | Active | 16 | `StartAnimation` | 4 |
| -3 | Game | 23 | `SetFrameBackgroundColor` | 3 |
| -2 | Speaker | 12 | `PlayLoopingChannelSample` | 3 |
| 2 | Active | 27 | `Show` | 3 |
| 36 | txtblt | 80 | `SetText` (ext #0) | 3 |
| 37 | kclist | 91 | `Hide` (ext #11) | 3 |
| 37 | kclist | 101 | `LoseFocus` (ext #21) | 3 |
| -3 | Game | 4 | `EndApplication` | 2 |
| -3 | Game | 5 | `RestartApplication` | 2 |
| -3 | Game | 16 | `SetFrameRate` | 2 |
| -1 | System | 0 | `Skip` | 2 |
| -1 | System | 15 | `StopLoop` | 2 |
| 2 | Active | 26 | `Hide` | 2 |
| 2 | Active | 34 | `SpreadValue` | 2 |
| 2 | Active | 35 | `EnableFlag` | 2 |
| 2 | Active | 36 | `DisableFlag` | 2 |
| 7 | Counter | 80 | `SetCounterValue` | 2 |
| 7 | Counter | 81 | `AddCounterValue` | 2 |
| -3 | Game | 8 | `CenterDisplayX` | 1 |
| -1 | System | 6 | `ActivateGroup` | 1 |
| -1 | System | 7 | `DeactivateGroup` | 1 |
| 2 | Active | 24 | `Destroy` | 1 |
| 7 | Counter | 27 | `Show` | 1 |
| 35 | Layer | 112 | `HideLayerByIndex` (ext #32) | 1 |
| 39 | kcwctrl | 83 | `SetWindowWidth` (ext #3) | 1 |
| 39 | kcwctrl | 84 | `SetWindowHeight` (ext #4) | 1 |

### Expressions (27 distinct tokens excluding `End`, 421 total; 28 distinct / 670 total including `End`)

| `object_type` | `num` | Name | Count |
|---|---|---|---|
| -1 | 0 | `Long` | 213 |
| 2 | 16 | `AlterableValue` | 40 |
| -1 | -2 | `EndParenthesis` | 27 |
| -1 | 3 | `String` | 26 |
| 0 | 2 | `Plus` (`+`) | 18 |
| 0 | 8 | `Divide` (`/`) | 17 |
| 2 | 11 | `XPosition` | 13 |
| 0 | 4 | `Minus` (`-`) | 12 |
| -1 | -1 | `Parenthesis` (`(`) | 8 |
| 0 | 6 | `Multiply` (`*`) | 8 |
| 2 | 1 | `YPosition` | 8 |
| -1 | 29 | `Abs` | 5 |
| -1 | 1 | `Random` | 4 |
| 37 | 84 | `GetLine` (`kclist` ext #4) | 3 |
| -1 | -3 | `Virgule` (`,`) | 2 |
| -1 | 30 | `Ceil` | 2 |
| -1 | 46 | `LoopIndex` | 2 |
| 0 | 10 | `Modulus` (`mod`) | 2 |
| 2 | 15 | `ObjectCount` | 2 |
| 2 | 80 | `GetColorAt` | 2 |
| -3 | 2 | `XLeftFrame` | 1 |
| -1 | 22 | `StringLength` | 1 |
| 3 | 81 | `CurrentText` | 1 |
| 39 | 82 | `GetWindowWidth` (`kcwctrl` ext #2) | 1 |
| 39 | 83 | `GetWindowHeight` (`kcwctrl` ext #3) | 1 |
| 39 | 87 | `GetClientWidth` (`kcwctrl` ext #7) | 1 |
| 39 | 88 | `GetClientHeight` (`kcwctrl` ext #8) | 1 |

## Sounds, music, and fonts

No separate `MusicBank` chunk (`MUSICS` is absent); both SFX and music are stored in `SoundBank` (`SOUNDS`):

| Handle | Name | Format | Details | Usage |
|---|---|---|---|---|
| 0 | `jump` | WAV | 1ch, 44100 Hz, 16-bit, 7,056 B | Channel 1, jump SFX |
| 1 | `step1` | WAV | 1ch, 44100 Hz, 16-bit, 7,034 B | Channel 2, footstep 1 |
| 2 | `step2` | WAV | 1ch, 44100 Hz, 16-bit, 7,034 B | Channel 2, footstep 2 |
| 3 | `die` | WAV | 1ch, 44100 Hz, 16-bit, 74,602 B | Channel 3, death & title/ending flash |
| 4 | `gameover_0` | WAV | 1ch, 44100 Hz, 16-bit, 53,986 B | Channel 1, title/intro/ending flash |
| 5 | `music_1` | OGG Vorbis | 1ch, 44100 Hz, 180,327 B | Channel 32 (looping), Frame 3 ending |
| 7 | `music_0` | OGG Vorbis | 1ch, 44100 Hz, 1,823,648 B | Channel 32 (looping), Frame 0 title (persists into Frame 1 via `SamplesOverFrames`) |
| 8 | `music_2` | OGG Vorbis | 1ch, 44100 Hz, 1,085,125 B | Channel 32 (looping), Frame 2 gameplay |

*(Sound handle 6 and image handle 28 are absent / deleted slots in the offset tables.)*

**Font bank:** 1 font (`handle 0`, Arial 10pt regular), used only by the hidden `String`/`List` objects; all visible text in the game is bitmap-rendered by `Text Blitter` using `images/0020.png` (`128x96`, `8x16` cells, ASCII starting at space `0x20`).

## Porting subtleties & edge cases

1. **Integer division in MMF2 expressions:** When both operands of `/` are integers (e.g. `XPosition(Active 2) / 320`, `Alterable Value A / Alterable Value C`, `Alterable Value B / Alterable Value D`), MMF2 truncates toward zero (C integer division, returning `0` on division by zero; `.tools/anaconda/mmfparser/player/event/expressions/operators.pyx:77-92`). Getting this wrong breaks room snapping, sub-pixel acceleration/gravity, and `FixX`/`FixY` loop counts.
2. **Synchronous fastloops (`StartLoop` / `StopLoop`):** `StartLoop` runs all matching `OnLoop` events immediately before continuing to the next action in the same event (`.tools/anaconda/mmfparser/player/event/actions/system.pyx:99-120`). In Event #34 (`FixY`), `StartLoop("FixY", ...)` must run while `Alterable Value B` still holds its pre-zero value, before the following `SetAlterableValue(B, 0)` action executes.
3. **Backdrop collision modes (Box vs Fine), Active fine collisions & `TotalCollisionMask`:** Every Active object has `CollisionBox = false` (`FineCollisions = true`), and every frame has `TotalCollisionMask = true`. Solid `Backdrop` obstacles in Frame 2 (13 objects, 1,307 instances) do **not** all collide per pixel — MMF2 stores `collision_mode` independently from `obstacle_type` (`0 = Fine`, `1 = Box`; `.tools/anaconda/mmfparser/data/chunkloaders/objects.pyx:164-171`, `.tools/anaconda/Chowdren/chowdren/writers/objects/system.py:240-243`, `.tools/CTFAK2.0/Core/CTFAK.Core/CCN/Chunks/Objects/Backdrop.cs:17-21`):
   - **6 Solid objects use `Box` (`collision_mode = 1`, 983 instances):** `#8` (868, `img 12`, 352/1,024 transparent px), `#17` (40, `img 16`, 80/256 transparent px), `#52` (32, `img 88`, 160/256 transparent px), `#29` (22, `img 46`, 124/256 transparent px), `#27` (13, `img 44`, 136/256 transparent px), and `#41` (8, `img 60`, 32×32 with alpha `7/255` on all 1,024 px). All 983 collide as full bounding boxes regardless of transparent or low-alpha pixels.
   - **7 Solid objects use `Fine` (`collision_mode = 0`, 324 instances):** `#10` (289), `#60` (16), `#62` (14), `#56` (2), `#61` (1), `#63` (1), `#73` (1) — these collide per non-transparent pixel.
   - `Active 2` is invisible (`VisibleAtStart = false`), yet MMF2 still tests `IsOverlapping` and `IsOverlappingBackground` against invisible instances (`.tools/anaconda/mmfparser/player/event/conditions/extension.pyx:199-230`).
4. **Object scoping & `SpreadValue`:** `SpreadValue(Alt C, 0)` assigns `0, 1, ..., N-1` across all 57 `Active 5` instances (Anaconda iterates `reversed(instances)` in `.tools/anaconda/mmfparser/player/event/actions/extension.pyx:53-63`; Chowdren iterates `ObjectIterator` in `.tools/anaconda/Chowdren/base/common.h:332-338`; in Dungeon, `InitFires` `#46` and `RestartFires` `#70` only use the spread index to visit each instance once to save/restore its own initial `Y` in `Alt B`, so any bijection over the 57 instances produces the same result). `OnLoop("DoEnemyMove")` updates all 57 `Active 5` instances, and `Active 5: IsOverlappingBackground` scopes only the colliding instances. Note also `Active 5` starts in direction `8` (`direction_at_start = 256`, `directions_at_start = [8]`, frames `[25, 23]`; `.tools/anaconda/mmfparser/player/movements/static.pyx:33-40`), and only instances overlapping `Active 14` are switched to direction `0` (`frames [50, 59, 54, 62]`) by `Event #84`.
5. **`NotAlways` (`(-1, -7)` — "Only one action when event loops"):** Qualifies the **whole event**, wherever it appears in the condition list — it fires once when all conditions of the event transition from false to true, and will not fire again until the whole event evaluates false on a subsequent step (`.tools/anaconda/mmfparser/player/event/player.pyx:117,221-234,259-262`, `.tools/anaconda/Chowdren/chowdren/converter.py:1396-1398`). All 7 occurrences are in Frame 2: `#54–#57` (footsteps, placed before `AnimationFrame`), `#73` (death trigger, first condition before `FlagOn(2)`), `#74` (respawn, placed before `FlagOn(2)`), and `#93` (frame-rate restore, first condition before `CompareCounter(<> 11)`).
6. **`OR (filtered)` (`Event #47`) & OR selection:** Evaluates three death branches; each branch checks `Active 2: FlagOff(2)` and its own condition (`Y > 304`, `IsOverlapping(Group.Bad)`, or `Counter == 10 && Y >= Y(Active 4) + 8`). Per MMF2 and Chowdren (`.tools/anaconda/Chowdren/chowdren/converter.py:2639-2682,2785-2823`), each branch evaluates with a fresh selection, **only passing branches** contribute selected instances to the union (failing branches do not leak partial selections, unlike Anaconda `player.pyx:212`), and under `OR (filtered)` (`-1, -24`) any object statically referenced only in failing branches receives an empty selection (`[]`), whereas under `OR (logical)` (`-1, -25`) it stays unfiltered. (In Dungeon, `Event #47` is the only OR event and `Active 2` is a singleton.) Note also that `Event #80–#83` sit **outside** `GameLogic` (`Group #0`, `#12–#66`) and keep running while `GameLogic` is deactivated.
7. **Ink effects (`XOR` and `Subtract`) & alpha channel (`img 60`):** `Active` #4 and #77 draw solid RGB colors with bitwise `XOR` over the green/red scene; `Backdrop` #1 and #15 (`img 26`) draw dark horizontal scanlines with `Subtract` (`dst - src`, clamped at 0), and `Backdrop` #14 (`img 22` at `(0, 240)` on Layer 3) is a solid `#181818` `Subtract` rectangle (not scanlines). Plain alpha blending will not reproduce the scanlines or title/ending flashes. Conversely, `Backdrop` #41's `img 60` uses a true alpha channel (`flags = 16`, alpha `7/255` on every pixel), so rendering must honor PNG alpha rather than only transparent color key.
8. **`Text Blitter` (`txtblt.mfx`):** Renders bitmap text (`char_size: [8, 16]`, `transparent_color: #000000`) from `images/0020.png` using `character_map` (raw bytes `0x20..0xFF`, stored losslessly as latin-1 and `character_map_hex`, plus the 4,096-byte `char_table`). Alignment and multiline flags vary by object:
   - Frame 0 `#2` (`Text Blitter`, 320×47 at `(-56, 24)`) and `#3` (`Text Blitter 2`, 320×36 at `(-56, 4)`): `Center` / `Top`, `Multiline = true` (`flags_raw = 67`). Centered around `x = -56 + 160 = 104`, right above the castle on the left half of the title screen (compare `vendor/dungeon/dungeon.png`).
   - Frame 2 `#19` (`Text Blitter`, 320×16 at `(0, 0)`, `ScrollingIndependent = true`): `Center` / `Top`, **`Multiline = false`** (`flags_raw = 3`, single-line room title pinned at top-center of the viewport).
   - Frame 3 `#74` (`Text Blitter 2`, 320×81 at `(0, 128)`) and `#76` (`Text Blitter`, 320×47 at `(0, 192)`): **`Right`** / `Top`, `Multiline = true` (`flags_raw = 67`).
9. **`GetColorAt(Active 8, x, y)`:** Reads a pixel from `Active 8`'s current animation frame (`img 30`) and returns a Win32 `COLORREF` (`R | (G << 8) | (B << 16)`; `.tools/anaconda/mmfparser/player/event/expressions/active.py:51-64`, `.tools/anaconda/mmfparser/player/common.pxd:22-27`), which `SetFrameBackgroundColor` consumes in the same RGB byte order.
10. **Channel-based audio, `SamplesOverFrames`, volume curve, & `RestartApplication` reset:** Music plays as a looping sample on channel 32 (channels are 1-based `1..32` in events, mapped to `channel - 1` internally; loops `0` = infinite loop; `.tools/anaconda/mmfparser/player/event/actions/media.py:41-72`). `SamplesOverFrames = true` means Frame 0's `music_0` keeps playing uninterrupted across `NextFrame` into Frame 1 until Frame 2 replaces channel 32 with `music_2`. By contrast, **`RestartApplication`** (`Escape` in Frame 2 or touching the dagger in mode 13) unconditionally stops all samples even when `SamplesOverFrames = true`, resets all channel volumes back to `100` (clearing Frame 2 Event `#94`/`#95` volume overrides), and resets `frameRate` to the app default (`60` fps, clearing mode 11's `SetFrameRate`), per Chowdren `.tools/anaconda/Chowdren/base/run.cpp:405-416` and Anaconda `.tools/anaconda/mmfparser/player/media.py:125-127,217-220`. Event volume (`0..100`) is **not linear**: verified statically from Dungeon's embedded `mmfs2.dll` (`0x1003b520` called by `0x1003d1c0` before `IDirectSoundBuffer::SetVolume`) and corroborated by capture audio (normal-to-mode-8 footstep amplitude ratio ≈ 0.068), MMF2 scales `v` (`0..100`) by `10` to `0..1000` and computes DirectSound attenuation `dsb = trunc(log10(v / 100) * (10000 / 3))` hundredths of a dB (`-10000` at `v <= 0`, `0` at `v >= 100`), yielding linear gain `10 ** (dsb / 2000)` (~`(v / 100) ** (5/3)`).
11. **Step order, animation speed (`TimedMovements` / `movement_timer_base`), & direction masks:**
    - **Step order & off-screen sleeping (`packages/mmf/src/runtime.ts`, `packages/mmf/src/render.ts:277`):** Verified statically from Dungeon's embedded `stdrt.exe` (`f_GameLoop` `0x41a330..0x41a993`, `PlayApplication` `0x404ba0..0x404d69`, sprite sleep/wake handler `0x401de0..0x401fb6`, keep-awake table `0x4300a8..0x430165`, `0x43025c..0x4302d4`, `0x430e3e..0x430e85`). Each step (1) samples input (`KeyPressed` on rising edges), (2) executes any `NextFrame` (`rhQuit = 1`, `0x408560`) or `RestartApplication` (`rhQuit = 4`, `0x4085f0`) queued by the **previous** step's event pass before running the new frame's first pass — because `f_GameLoop` calls `f_ScreenUpdate` (`0x41a92d..0x41a93b -> 0x41b800`) on the departing step before returning `rhQuit` and `StartFrame`/`f_InitLoop` (`0x4189d0`, `0x431d10`, `0x432964`) initializes `rhOldTimer = GetFrameTick()` so the destination frame runs its first pass (`StartOfFrame` + events + draw) on the **next** step, (3) runs the per-object update and sleep/wake handler (`0x401de0..0x401fb6`) before events on every step including `frameSteps === 0` with inactive margins `INACTIVE_X=64`, `INACTIVE_Y=16` clamped to `KILL_X=480`/`KILL_Y=300` at frame edges (`0x419e29..0x419f00`, `0x41bab7..0x41bb85`): an **awake** object runs movement/animation (`[esi+0xc0]`, `0x401e66`) **first**, then if sleep-eligible (`preferences.Sleep` set, and either `ManualSleep && !NeverSleep` or automatic without a keep-awake condition: `-4` `IsOverlapping`, `-14` `OnCollision`, `-11` `EnteringPlayfield`, `-12` `LeavingPlayfield`, or mouse object conditions `(-6,-4)`/`(-6,-7)` unconditionally, or `-13` `OnBackgroundCollision` when frame header flag `0x20` `TotalCollisionMask` is set; `-23` `IsOverlappingBackground` does **not** keep an object awake) tests the inactive box (`0x401e8d..0x401ecb`) and kill box (`0x401ed1..0x401f59`), putting objects inside the kill box to sleep (`RSFLAG_SLEEPING`, `DelSprite`, `rcSprite = NULL`, `0x401ef1..0x401f2b`, so sleeping objects are **not drawn** and skip sprite/fine-backdrop collisions) and outside the kill box queueing destruction (`f_KillObject`, `0x401f4a -> 0x41c330`) unless `NeverKill` (`0x2000`, `0x401f44`, which returns awake); a **sleeping** object (`0x401f5a..0x401fb6`) that re-enters the inactive box clears `RSFLAG_SLEEPING`, recreates its sprite (`AddSprite`, `0x401fa7`), and returns **without** updating movement/animation on the wake step (hence Room 4's `Active 15` #42 is still asleep and absent on Room 4's first camera-snap picture, appears at frame 0 `img 75` on the second picture, and starts its 48-step `img 70` hold 21 steps after Room 4 appears, matching `vaud` 17–22 s), (4) runs `StartOfFrame` events (step 0 only) and regular event groups top-to-bottom with frame-change actions deferred until the pass finishes, followed by kill-list destruction (`0x41a8d7 -> 0x41c370`), and (5) draws/presents the departing step's picture (`0x41a93b -> 0x41b800`) even when `EndApplication` (`rhQuit = 0xFFFE`, `0x4085e0`) ran on that step before testing `rhQuit` (`0x41a946..0x41a969`) and terminating (`MmfRuntime` sets `ended = true` and stops audio while leaving `screenshot()` at the ending step's picture, which `web.ts` presents once on `ended`), while leaving `NextFrame` and `RestartApplication` queued for step 2 of the next step.
    - **Animation counter rule (`packages/mmf/src/instance.ts:358-428`):** `TimedMovements` is **`true` on Frames 0, 1, and 3** (`movement_timer_base = 50`, scaling increments by `timer_mul = movement_timer_base / frame_rate`) and **`false` on Frame 2** (`movement_timer_base = 50`, `timer_mul = 1.0`; `.tools/anaconda/mmfparser/player/main.pyx:454-457,505-510`, `.tools/anaconda/mmfparser/player/objects/active.pyx:116-142,438-446`, `.tools/anaconda/Chowdren/chowdren/converter.py:1563-1564`, `.tools/anaconda/Chowdren/base/objects/active.cpp:61-78,225-274`). Each step adds `trunc(speed * timer_mul)` to `counter` and advances a frame while **`counter > 100`** (strictly `>`), **preserving `counter` across `ForceAnimation` and across the end of a finite animation** (`loopsLeft` reaching `0` returns without overwriting `counter`, and a completed forced finite animation holds its last frame for one step before reverting to `oldAnimation` on the next `updateAnimation()`, per Chowdren `base/objects/active.cpp:227-231,260-268`). On Frame 2, `Active` (#6) `Stopped` has speed `50` and `repeat = 1` (1 frame), so from rest its counter reaches `100` and stays at `100` when the finite animation finishes; when `Event #39` forces `Walking` (speed `50`, `repeat = 0`, 6 frames `[img 3, 5, 4, 6, 7, 4]`), the first pose `img 3` shows for **1 step** (the step `ForceAnimation` runs), then `100 + 50 = 150 > 100` advances to `img 5` (`counter = 50`) on the next step, and every subsequent pose holds **2 steps** (`50 -> 100 -> 150 > 100`, 12 steps / 48 px per 6-frame cycle), triggering `step1`/`step2` on frames `1` and `4` (Events `#54`, `#56`; plus `2` and `5` in mode `8`, Events `#55`, `#57`). During `Jumping`/`Falling` (infinite `repeat = 0`, speed `50`), `counter` alternates `50 <-> 100`, so landing on an even step (`counter = 50`) holds `img 3` for **2 steps** (`50 -> 100 -> 150 > 100`) before `img 5`. Both cases match the original captures: `vaud/motion-run-walk-scroll/frame_044.png..frame_051.png` (`frame_045.png` already shows `img 5` at `dx = +3` = step 2 from rest, then 2 steps per pose) and `vaud/motion-jump/frame_028.png..frame_029.png` (`img 3` held 2 steps after an even-step landing before `img 5`, which rules out `counter >= 100` with a preserved counter). On Frames 0, 1, and 3, the only Active objects (`#4` and `#77`) have 1-frame animations per direction.
    - `SetDirection` takes a 32-bit direction bitmask (`NEWDIRECTION`): MMF2 picks uniformly at random among the set bits (`randrange(0, 32)` for `Dir[ALL]` = `-1`, or `choice(set_bits)` for e.g. `Dir[0,8,16]`), sets the instance direction to that value, and displays the **nearest defined animation direction** (`.tools/anaconda/mmfparser/player/movements/__init__.py:20-24`, `.tools/anaconda/mmfparser/data/chunkloaders/objects.pyx:273-355`). Thus `Active` #4/#77 (Frame 0 `#8`, Frame 1 `#4`, Frame 3 `#2`) pick randomly among all 32 directions before nearest-direction fallback onto their 4 defined directions `{0, 8, 16, 24}`, and `Active 6` torches (Frame 2 Events `#65–#66`) pick **randomly** among `{0, 8, 16}` every 5 steps rather than cycling in order (`Event #65` decrements `Alt A` from `5` to `0` over 5 steps and `Event #66` immediately tests `Alt A = 0` in the same event pass, rerolling direction and resetting `Alt A = 5`).
12. **Hidden `Counter` (`Shift+A+R+T`) and `SetFrameRate`:** In prank mode `Counter = 11`, `Game: SetFrameRate(5 + Random(10))` changes the step rate every frame (`Event #92`), and leaving mode `11` restores `60` fps once via `NotAlways` (`Event #93`). `Counter` (#24) uses `DisplayType = Numbers` with custom digit images (check `objects/024_Counter.json`).
13. **`SetPosition` (`2:1`) and layers:** In MMF2, `SetPosition` never changes the target object's layer (`POSITION.layer` is used only by `CreateObject`: `.tools/anaconda/mmfparser/player/event/actions/extension.pyx:116-127`, `create.py:53-62`, `.tools/anaconda/Chowdren/chowdren/writers/events/system.py:1181-1185,1291-1341`). In Frame 2, Events `#14` (`Active 3`), `#74` (`Active 17`), and `#79` (`Active 3`) carry `layer = 0` in `POSITION` for Layer-2 objects (while `#3`, `#74` (`Active 2`), and `#77` carry `layer = 2`). Relative offsets respect the `POSITION` flags (`DirectionFlag`, `ActionPoint`, `InitialDirection`, `DefaultDirection`); all 6 Dungeon `SetPosition` actions use `flags_raw = 8` (`DefaultDirection`) with `(0, 0)` offset.
