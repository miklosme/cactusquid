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
- **Chunk coverage:** 25 / 25 top-level chunks decoded (including all 4 `FRAME` subchunk lists and all 78 `FRAMEITEMS` object subchunk lists); 0 undecoded chunks; 0 trailing bytes after `LAST`. Every condition, action, expression token, and parameter across all 120 event groups is decoded and named.

## Executable & engine facts

| Field | Value |
|---|---|
| Engine | Clickteam Multimedia Fusion 2 (`PAME`, ANSI, runtime `0x0302`, product version `3`, build `249`) |
| PE overlay offset | `0x17000` (94,208) |
| `PAME` offset | `0x84120` (540,960) |
| Window size | `320x240` (Frame 0 resizes the desktop window to `640x480` via `Window Control`) |
| Frame rate | `60` fps (`movement_timer_base = 50` on all 4 frames; unused because all movements are `Static`) |
| Graphic mode | `4` (16 million colors / 24-bit) |
| Notable app flags | `Stretch=true`, `MenuHidden=true`, `MultiSamples=true`, `Protected=true`, `OneFile=true`, `SamplesOverFrames=true`, `SamplesWhenNotFocused=true`, `KeepScreenRatio=true` |
| Global values / strings | None (no `GLOBALVALUES` or `GLOBALSTRINGS` chunks) |
| Embedded pack files (9) | `stdrt.exe`, `mmfs2.dll`, `Layer.mfx`, `txtblt.mfx`, `kclist.mfx`, `parser.mfx`, `kcwctrl.mfx`, `waveflt.sft`, `oggflt.sft` (metadata & sha256 in `game.json`; binaries are not extracted) |
| Editor source path | `C:\Documents and Settings\Arthur Lee.MRPODUNKIAN\My Documents\My Received Files\cactus_tragedy\game20.mfa` |

## Frames (in execution order)

All 4 frames are listed in `application.frame_handles` as `[2, 1, 3, 0]`:

| Index | Handle | Name in exe | Size | BG color | Layers | Instances | Event groups | Role |
|---|---|---|---|---|---|---|---|---|
| 0 | 2 | `Frame 2` | `320x240` | `#009300` | 3 | 6 | 9 | **Title screen.** Castle & king backdrop (`img 51`), `DUNGEON` (`Text Blitter 2`) and `hit return key\r\nat your peril, sire!` (`Text Blitter`), scanline overlay (`img 26`, `Subtract`), periodic 25-frame `XOR` color-flash (`Active` #4 + `gameover_0`/`die` SFX every `Random(300)+50` ticks), looping `music_0` on channel 32, and `Window Control` 2x resize. `Return` -> next frame; `Escape` -> end app. |
| 1 | 1 | `Frame 2` | `320x240` | `#009300` | 3 | 2 | 4 | **Intro transition flash.** Plays `gameover_0` + `die` on frame 0 and flashes `Active` #4 (`XOR` solid red/green/magenta/cyan) with scanlines for 25 frames, then auto-advances via `NextFrame` (or immediately on `Return`). |
| 2 | 3 | `Frame 1` | `32000x480` | `#009300` | 4 | 1572 | 101 | **Entire playable game world.** One horizontal strip of 29 screen-sized (`320x240`) rooms from `x = 0` to `x ≈ 9280` (scrolling snaps by screen: `CenterDisplayX(X(Active 2) / 320 * 320 + 160)`). Plays `music_2` looping on channel 32. Reaching the bloody dagger (`Active 20` at `x = 8672, y = 192`) triggers `NextFrame` (unless prank mode `Counter = 13`, which calls `RestartApplication`). |
| 3 | 0 | `Frame 2` | `320x240` | `#8b0000` | 3 | 5 | 6 | **Ending / Game Over screen.** Deep red background (`#8b0000`), black silhouette backdrop (`img 102`), scanlines (`img 26`, `Subtract`), 25-frame initial `XOR` flash (`Active` #77, destroyed at `Alt A >= 25`), `gameover_0` + `die` SFX, looping `music_1` on channel 32, `Text Blitter 2` quote (`"WHEN THE CHESS GAME IS OVER,\r\nTHE KING AND THE PAWN\r\nGO IN THE SAME BOX."`), and `Text Blitter` prompt (`"GAME OVER\r\n\r\nhit return"`). `Return` -> `NextFrame` (exits app on last frame); `Escape` -> `EndApplication`. |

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

(`List 2` #71 contains alternate "corrupted" titles used only in prank mode `Counter = 7`; `List 3` #72 swaps rooms 7 and 22, used only in prank mode `Counter = 9`.)

## Objects & what the events make them do

There are **78 objects** (`objects/000_*.json` .. `objects/077_*.json`):

- **Player (`Active 2` #9 + `Active` #6):** `Active 2` is the invisible `28x32` hitbox (`img 11`, hotspot `(14, 31)`) that runs all movement and collision events. `Active` (#6) is the visible character sprite snapped every frame to `(0, 0)` relative to `Active 2`, switching directions (`0` right / `16` left) and animations (`0` Stopped, `1` Walking, `7` Jumping, `8` Falling) and playing `step1`/`step2` on Walking frames `1` and `4` (plus `2` and `5` in `Counter = 8`).
- **Checkpoints (`Active 3` #11, `Active 9` #23, `Active 10` #31):** `Active 3` is the active respawn marker (starts at `(62, 47)`). Overlapping any of the 9 invisible `Active 9` checkpoint markers moves `Active 3` to that marker. In prank mode `Counter = 4`, `Active 3` is forced back to `Active 10` `(62, 47)` every frame.
- **Hazards — `Group.Bad` qualifier (id 3, 6 Active objects):**
  - `Active 5` (#18, 57 instances): patrolling enemies/bats/fires. Initial `Alt A = 1` (vertical velocity), `Alt B` stores initial Y (set in `InitFires` loop via `SpreadValue` on `Alt C`). Moves vertically inside `DoEnemyMove` loop (`1` iteration normally, `4` when `Counter = 2`), reversing on background collision or `Y > 224` / `Y < 16`. Overlapping invisible `Active 14` (#39, 18 instances) sets direction `0`. Reset to `(Alt B, Alt A=1)` on room change or death (`Restart` -> `RestartFires`).
  - `Active 7` (#33, 13 instances): spikes/hazards; direction set to `0` normally, or `8` when `Counter = 5` (blocking "A PIECE OF CAKE").
  - `Active 11` (#34, 9 instances), `Active 12` (#35, 3 instances), `Active 13` (#36, 1 instance): static `Bad` hazards.
  - `Active 21` (#67, 1 instance at `(6288, 112)`): red lion hazard (`img 103/104`).
- **Scrolling lava (`Active 4` #13):** `640x32` red wave sprite (`img 19`) at `y = 208` on Layer 1. Scrolls continuously (`SetX(XLeftFrame - Alt A mod 32)`). Normally harmless (falling below `y = 304` kills the player); in prank mode `Counter = 10`, touching `Y >= Y(Active 4) + 8` kills the player.
- **Death flash controller (`Active 8` #20):** `32x32` off-screen sprite (`img 30`, labelled `FLASH`) whose top-row pixels `(0..4, 0)` store `#009300`, `#ff2323`, `#fff300`, `#3b6bcb`, `#ff00ff`. When `Active 2` Flag 2 is set (death), `GameLogic` group is deactivated, animations pause, channel 32 mutes, `die` plays on channel 3, and `Alt A` counts down from `Alt B` (`100`, or `400` in `Counter = 12`). While `Alt A > Alt B - Alt C` (`Alt C = 40`), background color flashes every 4th frame via `GetColorAt(Active 8, Random(5), 0)`; then background goes black (`0`) until `Alt A == 0`, when background restores to `GetColorAt(Active 8, 0, 0)` (`#009300`), Flag 2 clears, player respawns at `Active 3`, and `Restart` resets fires and `Active 17`.
- **Fleeing murderer (`Active 17` #45, `Active 18` #46, `Active 19` #53):** Starts at `(2504, 152)`. When the player comes within 24px (`X(Active 17) <= X(Active 2) + 24`), `Alt A` is set to `20` and decrements by 1 per frame while moving right by `Alt A / 4` px/frame (`Walking` anim when moving, `Stopped` when `0`), hiding on overlap with `Active 19` `(3200, 144)`. Respawn moves it back to `Active 18` `(2496, 152)` and shows it.
- **Decorative / story sprites:** `Active 6` (#32, 35 instances: flickering torches/flames cycling directions `0, 8, 16` every 5 frames), `Active 15` (#42, 1 instance at `(1072, 190)`), `Active 16` (#44, 1 instance at `(3248, 112)`: white lion), `Active 20` (#64, 1 instance at `(8672, 192)`: bloody dagger / goal trigger).
- **Hidden prank/debug system (`Counter` #24, `Counter 2` #69, `String` #7, `Active 22` #70, `String Parser` #25):**
  - On `StartOfFrame`, `FindGameNum` loops `StringLength(CurrentText(String))` (`4`) times and sets `Counter = 0` (this is how v2.00 neutralized v1.00's per-computer "bug" hash; `String Parser` #25 is left over unused).
  - Holding **`Shift+A+R+T`** reveals `Counter` (#24, starts hidden). While visible, **`Q`** and **`E`** decrement/increment `Counter` to activate any of the 14 prank/bug modes referenced in `versionhistory.txt` (`1`: weakened jump in room 2 on `Active 22`; `2`: 4x enemy speed; `3`: slippery friction delay `Alt K = 10`; `4`: broken checkpoints; `5`: `Active 7` blocks "A PIECE OF CAKE"; `6`: weakened jump in room 18 on `Active 22`; `7`: corrupted titles `List 2`; `8`: loud SFX + double footsteps; `9`: swapped titles `List 3`; `10`: lethal lava; `11`: random 5–14 fps framerate; `12`: 400-frame death freeze; `13`: dagger restarts app instead of ending; `14`: floaty easy jump `H=-13, D=4`).
  - `Counter 2` (#69, off-screen at `(188, -14)`) tracks the current room index `X(Active 2) / 320`.
- **Layers & backdrops in Frame 2:**
  - Layer 0 (`Layer 1`, `QuickBackdrop` #12): hidden at `StartOfFrame` via `Layer object: HideLayerByIndex(1)` (1-based index `1` = Layer 0!).
  - Layer 1 (`Layer 2`, `QuickBackdrop` #21 + `Active 4` lava): background & lava.
  - Layer 2 (`Layer 3`, 1,567 instances): all gameplay tiles (`Backdrop` #8 x868 solid, #10 x289, etc.), player, enemies, and `Text Blitter` #19.
  - Layer 3 (`Layer 4`, scroll coeff `(0.0, 0.0)`): `Backdrop` #14 (`y=240`) and #15 (`y=0`) — fixed scanline overlays with `Subtract` ink effect.

## Player movement engine

Dungeon does **not** use MMF2's built-in Platform movement. Every moving object has movement type `0` (`Static`). The platformer physics are implemented directly in Frame 2's `GameLogic` event group (Events #15–#43, #80–#83) on `Active 2`:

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

Per-frame step inside `GameLogic`:
1. Ground probe (`Y += 1`, check `IsOverlappingBackground` -> Flag 0, `Y -= 1`).
2. Horizontal input (`Right` -> `A += 1`, `Left` -> `A -= 1`), clamped to `[-E*C, +E*C]`.
3. `X += A / C`. If overlapping background, run fastloop `"FixX"` `Ceil(Abs(A / C))` times, stepping `X -= sign(A)` per iteration and stopping once clear.
4. Deceleration when neither `Left` nor `Right` is held and `J == 0`: `A -= sign(A)`, `J = K`.
5. Gravity `B += 1`; if `Z` pressed and Flag 0 is on, `B = H` and play `jump` on channel 1.
6. `Y += B / D`. If overlapping background, run fastloop `"FixY"` `Ceil(Abs(B / D))` times (stepping `Y -= sign(B)` per iteration, stopping when clear) and set `B = 0`. Note that in MMF2 `StartLoop("FixY", ...)` runs synchronously *before* `SetAlterableValue(B, 0)` on the next action line of Event #34, so `FixY` still sees the pre-zero `B` sign!
7. Clamp `X >= 12` (zeroing `A` on clamp), snap camera `CenterDisplayX(X / 320 * 320 + 160)`.

## Controls

Actual controls read by `Keyboard` conditions in the events (the app header's default MMF2 player control keys `Shift`/`Control`/`Space`/`Return` are never queried by any `Player` condition):

- **Title / Transition / Ending:** `Return` (advance), `Escape` (quit).
- **Gameplay (Frame 2):** `Left` / `Right` (move), `Z` (jump), `Escape` (restart application).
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
- **Ink effects:** `None` (`0`, 73 objects), `XOR` (`3`, 2 objects: `Active` #4 and #77 flash overlays), `Subtract` (`11`, 3 objects: `Backdrop` #1, #14, #15 scanline overlays).
- **Transitions:** None (0 frame transitions, 0 object fade-in/fade-out transitions).
- **Qualifiers:** 1 qualifier used — `Bad` (id `3`, object type `2` Active, 6 member objects).

### Conditions (23 distinct, 191 total)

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

### Actions (39 distinct, 189 total)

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

### Expressions (27 distinct tokens, excluding `End`)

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

1. **Integer division in MMF2 expressions:** When both operands of `/` are integers (e.g. `XPosition(Active 2) / 320`, `Alterable Value A / Alterable Value C`, `Alterable Value B / Alterable Value D`), MMF2 truncates toward zero (C integer division, NOT floating-point division). Getting this wrong breaks room snapping, sub-pixel acceleration/gravity, and `FixX`/`FixY` loop counts!
2. **Synchronous fastloops (`StartLoop` / `StopLoop`):** `StartLoop` runs all matching `OnLoop` events immediately before continuing to the next action in the same event. In Event #34 (`FixY`), `StartLoop("FixY", ...)` must run while `Alterable Value B` still holds its pre-zero value, before the following `SetAlterableValue(B, 0)` action executes.
3. **Fine pixel collisions & `TotalCollisionMask`:** Every Active object has `CollisionBox = false` (`FineCollisions = true`), and every frame has `TotalCollisionMask = true`. Solid `Backdrop` obstacles (e.g. #8, #27, #41) collide per non-transparent pixel against `Active 2`'s `img 11` hitbox (with hotspot `(14, 31)`) and `Active 5`'s sprites. Note `Active 2` is invisible (`VisibleAtStart = false`), yet MMF2 still tests `IsOverlapping` and `IsOverlappingBackground` on invisible objects!
4. **Object scoping & `SpreadValue`:** `SpreadValue(Alt C, 0)` assigns `0, 1, ..., N-1` across all 57 `Active 5` instances (in MMF2, spread order is newest-to-oldest instance, though here every instance just saves/restores its own initial `Y` so any bijection works). `OnLoop("DoEnemyMove")` updates all 57 `Active 5` instances, and `Active 5: IsOverlappingBackground` scopes only the colliding instances.
5. **`NotAlways` (`(-1, -7)` — "Only one action when event loops"):** Fires once when all preceding conditions transition from false to true, and will not fire again until the event evaluates false on a subsequent step. Used for footsteps (`Event #54–#57`), death trigger (`Event #73`), respawn (`Event #74`), and framerate restore (`Event #93`).
6. **`OR (filtered)` (`Event #47`):** Evaluates three death branches; each branch must check `Active 2: FlagOff(2)` and its own condition (`Y > 304`, `IsOverlapping(Group.Bad)`, or `Counter == 10 && Y >= Y(Active 4) + 8`).
7. **Ink effects (`XOR` and `Subtract`):** `Active` #4 and #77 draw solid RGB colors with bitwise `XOR` over the green/red scene; scanline `Backdrop` #1, #14, #15 draw dark horizontal stripes with `Subtract` (`dst - src`, clamped at 0). Plain alpha blending will not reproduce the scanlines or title/ending flashes.
8. **`Text Blitter` (`txtblt.mfx`):** Renders multiline centered text (`horizontal_align: Center`, `vertical_align: Top`, `char_size: [8, 16]`, `transparent_color: #000000`) from `images/0020.png` using `character_map`. Notice Frame 0 places `Text Blitter` (#2) and `Text Blitter 2` (#3) at `x = -56` with `width = 320` (centered around `x = -56 + 160 = 104`, right above the castle on the left half of the title screen — compare `vendor/dungeon/dungeon.png`!). Frame 2's `Text Blitter` (#19) has `ScrollingIndependent = true` so the room title stays pinned at top-center `(0, 0)` of the viewport.
9. **`GetColorAt(Active 8, x, y)`:** Reads a pixel from `Active 8`'s current animation frame (`img 30`) and returns a Win32 `COLORREF` (`R | (G << 8) | (B << 16)`), which `SetFrameBackgroundColor` consumes in the same RGB byte order.
10. **Channel-based audio & `SamplesOverFrames`:** Music plays as a looping sample on channel 32 (channels are 1-based, 1..32; loops `0` = infinite loop). `SamplesOverFrames = true` means Frame 0's `music_0` keeps playing uninterrupted across Frame 1 until Frame 2 replaces channel 32 with `music_2`. Volume is `0..100`.
11. **Animation speed & direction:** `Active` (#6) `Walking` has speed `50` (out of 100; in MMF2 at 60 fps, animation step timing controls when frames `1` and `4` trigger `step1`/`step2`). `SetDirection(Dir[ALL])` picks uniformly at random among the object's defined directions (`0, 8, 16, 24` on `Active` #4/#77).
12. **Hidden `Counter` (`Shift+A+R+T`) and `SetFrameRate`:** In prank mode `Counter = 11`, `Game: SetFrameRate(5 + Random(10))` changes the step rate every frame. Also `Counter` (#24) uses `DisplayType = Numbers` with custom digit images (check `objects/024_Counter.json`).
