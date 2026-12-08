import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { RecordingAudioPort, toNumber, type MmfRuntime } from "@cactusquid/mmf";
import { createDungeonRuntime } from "./headless.ts";

// Windows virtual-key codes read by Dungeon's Keyboard conditions.
const VK_RETURN = 13;
const VK_ESCAPE = 27;
const VK_RIGHT = 39;
const VK_Z = 90;

// Object info handles (decompiled/dungeon/objects/index.json).
const OI_PLAYER_SPRITE = 6; // Active (visible player sprite)
const OI_PLAYER_HITBOX = 9; // Active 2 (invisible 28x32 hitbox)
const OI_ENEMY = 18; // Active 5 (57 patrolling bats/fires)
const OI_TITLE_BLITTER = 19; // Text Blitter (Frame 2 room title bar)
const OI_FLASH_CTRL = 20; // Active 8 (death flash controller, img 30 palette)
const OI_KING_ROOM4 = 42; // Active 15 (room 4 figure, 31-frame animation at speed 25)
const OI_INTRO_FLASH = 4; // Active (Frame 1 XOR flash controller)

const ROOM_WIDTH = 320;

interface PlaythroughScript {
  seed: number;
  runs: [number, number[]][];
}

function pixelAt(
  buf: { width: number; data: Uint8Array },
  x: number,
  y: number,
): [number, number, number] {
  const o = (y * buf.width + x) * 4;
  return [buf.data[o]!, buf.data[o + 1]!, buf.data[o + 2]!];
}

function enterRoom1AtRest(options?: { seed?: number; audio?: RecordingAudioPort }): MmfRuntime {
  const rt = createDungeonRuntime({ seed: options?.seed ?? 1, audio: options?.audio });
  rt.step([]);
  rt.step([VK_RETURN]); // Frame 0 queues NextFrame, presents departing Frame 0
  expect(rt.frame).toBe(0);
  for (let i = 0; i < 60 && rt.frame !== 2; i++) rt.step([]);
  expect(rt.frame).toBe(2);

  let still = 0;
  let last = rt.objects(OI_PLAYER_HITBOX)[0];
  for (let i = 0; i < 120 && still < 10; i++) {
    rt.step([]);
    const p = rt.getInstances(OI_PLAYER_HITBOX)[0];
    if (p && last && p.x === last.x && p.y === last.y && p.getFlag(0)) {
      still++;
    } else {
      still = 0;
    }
    last = p ? { x: p.x, y: p.y } : undefined;
  }
  expect(still).toBeGreaterThanOrEqual(10);
  return rt;
}

describe("Dungeon v2.00 fidelity against original Windows captures", () => {
  test("jump rise per step: 16 px hitbox rise, 20 px sprite top rise, 17-step arc", () => {
    // Capture measurement (reference/INDEX.md, "Jump height" & "Jump duration"):
    //   Sources: 2.0x vaud/motion-jump/frame_019.png..frame_028.png and
    //            3.0x billy/motion-jump/frame_005.png..frame_015.png (pure vertical standing jump).
    //   Hitbox rises 16 px (y: 111 -> 95), airborne 16 steps (t=1..16), landing on t=17 (0.283 s @ 60 fps).
    //   Verified integer-truncation rise at t = 0, 2, 6, 8, 12, 14, 16, 18: 0, +7, +15, +16, +14, +10, +4, 0.
    //   Visible sprite top rises 20 px (y = 84 -> 64) because Jumping (img 3, ink y=0..27) is drawn
    //   4 px higher inside its 28x32 frame than Stopped (img 1, ink y=4..31).
    // Events: Frame 2 #31-#36 (gravity B += 1, Z press B = H, Y += B / D), #80 (H = -8, D = 2).
    const rt = enterRoom1AtRest();
    const base = rt.objects(OI_PLAYER_HITBOX)[0]!;
    expect(base).toEqual({ x: 62, y: 111 });

    // Find topmost white sprite pixel while standing (Stopped, img 1) in Room 1's shaft (x = 48..75).
    const findSpriteTop = (): number => {
      const shot = rt.screenshot();
      for (let y = 16; y <= base.y; y++) {
        for (let x = base.x - 14; x < base.x + 14; x++) {
          const [r, g, b] = pixelAt(shot, x, y);
          if (r > 200 && g > 200 && b > 200) return y;
        }
      }
      return -1;
    };
    const standingTopY = findSpriteTop();
    expect(standingTopY).toBe(84);

    const rise: number[] = [0];
    let apexTopY = standingTopY;
    for (let t = 1; t <= 18; t++) {
      rt.step(t === 1 ? [VK_Z] : []);
      rise.push(base.y - rt.objects(OI_PLAYER_HITBOX)[0]!.y);
      if (t === 8) apexTopY = findSpriteTop();
    }

    // Full step-by-step rise (t = 0..18) and exact capture sample points.
    expect(rise).toEqual([0, 4, 7, 10, 12, 14, 15, 16, 16, 16, 16, 15, 14, 12, 10, 7, 4, 0, 0]);
    expect([0, 2, 6, 8, 12, 14, 16, 18].map((t) => rise[t])).toEqual([0, 7, 15, 16, 14, 10, 4, 0]);
    expect(apexTopY).toBe(64);
    expect(standingTopY - apexTopY).toBe(20);
  });

  test("run acceleration (1,2,3,4,4,4), full speed (4 px/step), and deceleration (4,3,2,1,0)", () => {
    // Capture measurement (reference/INDEX.md, "Horizontal speed at full run" & "Frames to reach full speed"):
    //   Sources: 2.0x vaud/motion-run-walk-scroll/frame_001.png..frame_074.png,
    //            frame_044.png..frame_047.png (accel: +3=1+2, +7=3+4, +8=4+4),
    //            frame_035.png..frame_038.png (stop: +15=4+4+4+3, +3=2+1),
    //            vaud/motion-jump/frame_007.png..frame_011.png,
    //            2.8125x indiegamer/motion-run-walk/frame_016.png..frame_050.png.
    //   Full run: 4.0 px / 60 fps frame (240 px/s).
    //   Acceleration from standstill: 4 frames (A = 1, 2, 3, 4; +10 px total) then steady +4 px/frame.
    //   Deceleration on release: release step moves +4 (Event #25 runs before #30), then 3 frames +3, +2, +1 (+6 px), then 0.
    // Events: Frame 2 #21-#25, #29-#30 (C=1, E=4, K=0).
    const rt = enterRoom1AtRest();
    let prevX = rt.objects(OI_PLAYER_HITBOX)[0]!.x;

    const accel: number[] = [];
    for (let t = 1; t <= 6; t++) {
      rt.step([VK_RIGHT]);
      const x = rt.objects(OI_PLAYER_HITBOX)[0]!.x;
      accel.push(x - prevX);
      prevX = x;
    }
    expect(accel).toEqual([1, 2, 3, 4, 4, 4]);

    // Steady full run: +4 px on every step.
    const steady: number[] = [];
    for (let t = 0; t < 20; t++) {
      rt.step([VK_RIGHT]);
      const x = rt.objects(OI_PLAYER_HITBOX)[0]!.x;
      steady.push(x - prevX);
      prevX = x;
    }
    expect(steady.every((dx) => dx === 4)).toBe(true);

    // Release Right: dx per step from the release step is 4, 3, 2, 1, 0.
    const decel: number[] = [];
    for (let t = 0; t < 5; t++) {
      rt.step([]);
      const x = rt.objects(OI_PLAYER_HITBOX)[0]!.x;
      decel.push(x - prevX);
      prevX = x;
    }
    expect(decel).toEqual([4, 3, 2, 1, 0]);
  });

  test("enemy speed: patrolling bats move 1 px/step down and up, reversing at y=224", () => {
    // Capture measurement (reference/INDEX.md, "Enemy speed (patrolling bats)"):
    //   Sources: 2.0x vaud/motion-enemy/frame_001.png..frame_065.png
    //              (right bat y: 95 -> 199 = +104 px in 52 vframes = +2.00 px/vframe @ 30 fps;
    //               left bat y: 196 -> 146 = -50 px in 25 vframes = -2.00 px/vframe @ 30 fps)
    //            4.5x 365indies/motion-enemy/frame_001.png..frame_045.png (+2 px/vframe).
    //   1.0 px / 60 fps frame (60 px/s) both downward and upward; reverses at y = 224 (240 - 16, behind lava).
    // Events: Frame 2 #48 (DoEnemyMove x1), #50-#53 (Y += Alt A; reverse on backdrop, Y > 224, Y < 16).
    const rt = enterRoom1AtRest();
    const enemies = rt.getInstances(OI_ENEMY);
    expect(enemies.length).toBe(57);

    // Room 7's two bats: left at x=2008 (starts y=160), right at x=2136 (starts y=80).
    const room7Left = enemies.find((e) => e.x === 2008)!;
    expect(room7Left).toBeDefined();

    const allDeltas = new Set<number>();
    let sawDown = false;
    let sawUp = false;
    let maxBatY = 0;
    let prevAll = enemies.map((e) => e.y);
    let prevBatY = room7Left.y;

    for (let t = 0; t < 160; t++) {
      rt.step([]);
      const nowAll = enemies.map((e) => e.y);
      for (let i = 0; i < nowAll.length; i++) {
        allDeltas.add(nowAll[i]! - prevAll[i]!);
      }
      prevAll = nowAll;

      const dy = room7Left.y - prevBatY;
      if (dy === 1) sawDown = true;
      if (dy === -1) sawUp = true;
      if (room7Left.y > maxBatY) maxBatY = room7Left.y;
      prevBatY = room7Left.y;
    }

    expect([...allDeltas].every((d) => d === -1 || d === 0 || d === 1)).toBe(true);
    expect(sawDown).toBe(true);
    expect(sawUp).toBe(true);
    expect(maxBatY).toBe(224); // Event #52 clamps and reverses at Y > 240 - 16 = 224
  });

  test("death sequence: 40 steps flashing every 4th step, 60 steps black (100 total), checkpoint respawn and green bg", () => {
    // Capture measurement (reference/INDEX.md, "Death freeze duration (normal / v2)"):
    //   Sources: 2.0x vaud/motion-death/frame_011.png..frame_057.png and
    //            3.0x billy/motion-death/frame_008.png..frame_056.png (exact 30 black video frames @ 29.97 fps = 60 game frames).
    //   100 game frames @ 60 fps (1.667 s): 40 game frames flashing random 5-color background every 4th step,
    //   then 60 game frames pure #000000 black background, then instant respawn at checkpoint with #009300 green background.
    // Events: Frame 2 #4, #47, #67, #71-#74, #96 (Alt B=100, Alt C=40; Active 8 img 30 palette).
    const rt = enterRoom1AtRest();
    const paletteKeys = new Set([
      "0,147,0", // #009300
      "255,35,35", // #ff2323
      "255,243,0", // #fff300
      "59,107,203", // #3b6bcb
      "255,0,255", // #ff00ff
    ]);

    let deathStep = -1;
    let deathPos: { x: number; y: number } | null = null;
    let prevBg = rt.currentBackgroundColor.join(",");
    let respawnDt = -1;
    let flashPhaseSteps = 0;
    let blackPhaseSteps = 0;
    let sawBlackShot = false;

    for (let s = 0; s < 400; s++) {
      rt.step([VK_RIGHT]);
      const p = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
      const flashCtrl = rt.getInstances(OI_FLASH_CTRL)[0]!;
      const bg = rt.currentBackgroundColor;
      const bgKey = bg.join(",");

      if (deathStep === -1 && p.getFlag(2)) {
        deathStep = s;
        deathPos = { x: p.x, y: p.y };
        expect(toNumber(flashCtrl.getAlterableValue(0))).toBe(100); // Event #73: Alt A = Alt B = 100
        prevBg = bgKey;
      } else if (deathStep !== -1) {
        const dt = s - deathStep;
        if (!p.getFlag(2)) {
          respawnDt = dt;
          // Event #74: instant respawn at Active 3 checkpoint (62, 111) and green #009300 background.
          expect(p.x).toBe(62);
          expect(p.y).toBe(111);
          expect(bg).toEqual([0, 147, 0]);
          const respawnShot = rt.screenshot();
          expect(pixelAt(respawnShot, 100, 30)).toEqual([0, 147, 0]);
          expect(pixelAt(respawnShot, 100, 31)).toEqual([0, 117, 0]);
          break;
        }

        // Player remains completely frozen during the death sequence (Event #4 deactivates GameLogic).
        expect(p.x).toBe(deathPos!.x);
        expect(p.y).toBe(deathPos!.y);

        if (dt < 40) {
          flashPhaseSteps++;
          expect(paletteKeys.has(bgKey)).toBe(true);
          // Event #71 only changes background color when Alt A mod 4 == 0 (dt = 4, 8, ..., 36).
          if (dt % 4 !== 0) {
            expect(bgKey).toBe(prevBg);
          }
        } else {
          blackPhaseSteps++;
          expect(bg).toEqual([0, 0, 0]);
          if (dt === 50) {
            // During black phase, sky is pure black while top blue title bar remains visible.
            const blackShot = rt.screenshot();
            expect(pixelAt(blackShot, 100, 30)).toEqual([0, 0, 0]);
            expect(pixelAt(blackShot, 0, 0)).toEqual([0, 0, 255]);
            sawBlackShot = true;
          }
        }
        prevBg = bgKey;
      }
    }

    expect(deathStep).toBeGreaterThan(0);
    expect(respawnDt).toBe(100);
    expect(flashPhaseSteps).toBe(39); // dt=0 (death trigger) + dt=1..39 = 40 flash-phase steps
    expect(blackPhaseSteps).toBe(60); // dt=40..99 = exact 60 black steps
    expect(sawBlackShot).toBe(true);
  });

  test("room title bar: 16 rows (y=0..15), horizontally centered text (y=2..13), scanlines on odd rows", () => {
    // Capture measurement (reference/INDEX.md, "Room title bar position"):
    //   Sources: 2.0x vaud/room-01-dungeon.png (blue_y = 0..15, "DUNGEON" text_x = 133..186, text_y = 2..13),
    //            2.0x vaud/room-10-go-forth-with-unrelenting-bravery.png (text_x = 17..300, text_y = 2..13),
    //            lossless web_screenshots/tigsource_rinku.png (blue (0,0,255)/(0,0,225), text (254,255,255)/(224,225,225)).
    //   Top 16 rows (y=0..15) across full width x=0..319; white 8x16 bitmap text centered at x0 = (320 - len*8) / 2,
    //   visible ink on y=2..13; odd rows carry -30 Subtract scanlines on both bar and white text.
    const rt = enterRoom1AtRest();
    const r1 = rt.screenshot();

    // Check every pixel in rows y=0..15 for Room 1 ("DUNGEON", 7 chars = 56 px -> x0 = 132, x1 = 188).
    let minTx = 320;
    let maxTx = -1;
    let minTy = 16;
    let maxTy = -1;
    for (let y = 0; y < 16; y++) {
      const odd = y % 2 === 1;
      const expectedBar: [number, number, number] = odd ? [0, 0, 225] : [0, 0, 255];
      const expectedText: [number, number, number] = odd ? [224, 225, 225] : [254, 255, 255];
      for (let x = 0; x < 320; x++) {
        const px = pixelAt(r1, x, y);
        const isBar = px[0] === expectedBar[0] && px[1] === expectedBar[1] && px[2] === expectedBar[2];
        const isText = px[0] === expectedText[0] && px[1] === expectedText[1] && px[2] === expectedText[2];
        expect(isBar || isText).toBe(true);
        if (isText) {
          if (x < minTx) minTx = x;
          if (x > maxTx) maxTx = x;
          if (y < minTy) minTy = y;
          if (y > maxTy) maxTy = y;
        }
      }
    }
    expect(minTx).toBe(133);
    expect(maxTx).toBe(186);
    expect(minTy).toBe(2);
    expect(maxTy).toBe(13);

    // Row y=16 is below the 16-row title bar (white brick / green sky, not pure blue).
    expect(pixelAt(r1, 0, 16)).not.toEqual([0, 0, 255]);

    // Walk into Room 2 ("BY CACTUS & MR. PODUNKIAN", 25 chars = 200 px -> x0 = 60, x1 = 260) and check centering.
    for (let i = 0; i < 120 && rt.scrollX < 320; i++) rt.step([VK_RIGHT]);
    expect(rt.scrollX).toBe(320);
    const r2 = rt.screenshot();
    let r2MinX = 320;
    let r2MaxX = -1;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 320; x++) {
        const [r, g] = pixelAt(r2, x, y);
        if (r > 200 && g > 200) {
          if (x < r2MinX) r2MinX = x;
          if (x > r2MaxX) r2MaxX = x;
        }
      }
    }
    expect(r2MinX).toBeGreaterThanOrEqual(60);
    expect(r2MaxX).toBeLessThan(260);
    expect(Math.abs((r2MinX + r2MaxX) / 2 - 159.5)).toBeLessThanOrEqual(1.5);
  });

  test("scanlines cover the whole Frame 2 window and Frame 0 art, but NOT Frame 0 title screen text", () => {
    // Capture measurement (reference/INDEX.md, "Scanlines over whole window?"):
    //   Sources: lossless 2.0x superfundungeonrun/dungeon_000.png (Frame 0 Title),
    //            lossless web_screenshots/tigsource_rinku.png (Frame 2 Gameplay),
    //            vaud/title-flash.png.
    //   Frame 0 (Title): sky (0,147,0)/(0,117,0) and king (255,255,255)/(225,225,225) alternate by -30,
    //     while "DUNGEON" and "hit return key / at your peril, sire!" text is uniform (254,255,255)
    //     on BOTH even and odd rows (rendered above both scanlines and the XOR flash overlay).
    //   Frame 2 (Gameplay): every odd row darkened by Subtract(30,30,30) across the entire 320x240 window:
    //     blue bar (0,0,255)/(0,0,225), title text (254,255,255)/(224,225,225), green (0,147,0)/(0,117,0),
    //     white bricks (255,255,254)/(225,225,224), red lava (128,0,0)/(98,0,0).
    const rt = createDungeonRuntime({ seed: 1 });

    // During Frame 0's initial 25-step XOR flash (step 2): title text stays pure un-scanlined, un-XORed white.
    rt.step([]);
    rt.step([]);
    const flashShot = rt.screenshot();
    const flashTextColorsEven = new Set<string>();
    const flashTextColorsOdd = new Set<string>();
    for (let y = 4; y < 20; y++) {
      for (let x = 75; x < 135; x++) {
        const [r, g, b] = pixelAt(flashShot, x, y);
        if (r === 254 && g === 255 && b === 255) {
          (y % 2 === 0 ? flashTextColorsEven : flashTextColorsOdd).add(`${r},${g},${b}`);
        }
      }
    }
    expect([...flashTextColorsEven]).toEqual(["254,255,255"]);
    expect([...flashTextColorsOdd]).toEqual(["254,255,255"]);

    // After Frame 0's initial 25-step flash ends (step 30): check sky, king artwork, and title text.
    for (let i = 0; i < 30; i++) rt.step([]);
    const titleShot = rt.screenshot();
    expect(pixelAt(titleShot, 0, 0)).toEqual([0, 147, 0]);
    expect(pixelAt(titleShot, 0, 1)).toEqual([0, 117, 0]);

    // King artwork on right half (x = 180..319, y = 50..200) has scanlined white (255,255,255)/(225,225,225).
    let sawKingEven = false;
    let sawKingOdd = false;
    for (let y = 50; y < 200; y++) {
      for (let x = 180; x < 319; x++) {
        const [r, g, b] = pixelAt(titleShot, x, y);
        if (y % 2 === 0 && r === 255 && g === 255 && b === 255) sawKingEven = true;
        if (y % 2 === 1 && r === 225 && g === 225 && b === 225) sawKingOdd = true;
      }
    }
    expect(sawKingEven).toBe(true);
    expect(sawKingOdd).toBe(true);

    // Title Text Blitter glyphs ("DUNGEON" at y=4..20 and "hit return key..." at y=24..56, left half x=20..180):
    // uniform (254,255,255) on BOTH even and odd rows, NEVER darkened to (224,225,225).
    let evenTitleTextPx = 0;
    let oddTitleTextPx = 0;
    let darkenedTitleTextPx = 0;
    for (let y = 4; y < 56; y++) {
      for (let x = 20; x < 180; x++) {
        const [r, g, b] = pixelAt(titleShot, x, y);
        if (r === 254 && g === 255 && b === 255) {
          if (y % 2 === 0) evenTitleTextPx++;
          else oddTitleTextPx++;
        } else if (r === 224 && g === 225 && b === 225) {
          darkenedTitleTextPx++;
        }
      }
    }
    expect(evenTitleTextPx).toBeGreaterThan(50);
    expect(oddTitleTextPx).toBeGreaterThan(50);
    expect(darkenedTitleTextPx).toBe(0);

    // Now enter Frame 2 (Room 1): scanlines apply across the ENTIRE 320x240 window.
    const r2 = enterRoom1AtRest();
    const gameShot = r2.screenshot();
    // Blue title bar.
    expect(pixelAt(gameShot, 0, 0)).toEqual([0, 0, 255]);
    expect(pixelAt(gameShot, 0, 1)).toEqual([0, 0, 225]);
    // Room title white text (y=2..13, x=133..186) carries scanlines.
    let gameTextEven = 0;
    let gameTextOdd = 0;
    for (let y = 2; y <= 13; y++) {
      for (let x = 133; x <= 186; x++) {
        const [r, g, b] = pixelAt(gameShot, x, y);
        if (y % 2 === 0 && r === 254 && g === 255 && b === 255) gameTextEven++;
        if (y % 2 === 1 && r === 224 && g === 225 && b === 225) gameTextOdd++;
      }
    }
    expect(gameTextEven).toBeGreaterThan(20);
    expect(gameTextOdd).toBeGreaterThan(20);
    // White brick wall at top-left below bar (x=0, y=16/17).
    expect(pixelAt(gameShot, 0, 16)).toEqual([255, 255, 254]);
    expect(pixelAt(gameShot, 0, 17)).toEqual([225, 225, 224]);
    // Green background inside shaft (x=62, y=30/31).
    expect(pixelAt(gameShot, 62, 30)).toEqual([0, 147, 0]);
    expect(pixelAt(gameShot, 62, 31)).toEqual([0, 117, 0]);
    // Red lava at bottom of viewport (y=208..239): find solid red wave pair (128,0,0)/(98,0,0).
    let sawLavaScanline = false;
    for (let y = 208; y < 238; y += 2) {
      for (let x = 0; x < 320; x++) {
        const even = pixelAt(gameShot, x, y);
        const odd = pixelAt(gameShot, x, y + 1);
        if (
          even[0] === 128 &&
          even[1] === 0 &&
          even[2] === 0 &&
          odd[0] === 98 &&
          odd[1] === 0 &&
          odd[2] === 0
        ) {
          sawLavaScanline = true;
          break;
        }
      }
      if (sawLavaScanline) break;
    }
    expect(sawLavaScanline).toBe(true);
  });

  test("instant 320-pixel camera snap between rooms with same-frame title update", () => {
    // Capture measurement (reference/INDEX.md, "Scroll behaviour between rooms"):
    //   Sources: 2.0x vaud/motion-run-walk-scroll/frame_027.png (Room 1, x=308) -> frame_028.png (Room 2, x=4);
    //            frame_075.png (Room 2, x=312) -> frame_076.png (Room 3, x=8).
    //   Zero panning frames: crossing X = 320*k immediately snaps viewport to [320*k, 320*(k+1))
    //   and updates the room title on the same frame.
    // Events: Frame 2 #44 (CenterDisplayX(X(Active 2) / 320 * 320 + 160)), #78 (Text Blitter SetText).
    const rt = enterRoom1AtRest();
    const blitter = rt.getInstances(OI_TITLE_BLITTER)[0]!;

    const seenScrolls = new Set<number>([rt.scrollX]);
    let room2SnapOk = false;
    let room3SnapOk = false;
    let prevScroll = rt.scrollX;

    for (let s = 0; s < 200; s++) {
      rt.step([VK_RIGHT]);
      const x = rt.objects(OI_PLAYER_HITBOX)[0]!.x;
      const expectedScroll = Math.trunc(x / ROOM_WIDTH) * ROOM_WIDTH;
      expect(rt.scrollX).toBe(expectedScroll);
      seenScrolls.add(rt.scrollX);

      if (prevScroll === 0 && rt.scrollX === 320) {
        expect(blitter.txtblt!.text).toBe("BY CACTUS & MR. PODUNKIAN");
        room2SnapOk = true;
      }
      if (prevScroll === 320 && rt.scrollX === 640) {
        expect(blitter.txtblt!.text).toBe("Z TO JUMP");
        room3SnapOk = true;
        break;
      }
      prevScroll = rt.scrollX;
    }

    expect(room2SnapOk).toBe(true);
    expect(room3SnapOk).toBe(true);
    expect([...seenScrolls]).toEqual([0, 320, 640]);
  });

  test("sounds: jump (ch 1), alternating footsteps (ch 2), death (ch 3 + muted ch 32), and all 3 music tracks", () => {
    // Sources: decompiled/dungeon/frames/00..03_*_events.txt, decompiled/dungeon/NOTES.md ("Sounds, music, and fonts"),
    //          and vaud playthrough audio.
    //   - Frame 0 Event #1: music_0 (handle 7) looping (loops=0) on ch 32, vol 100; Event #4: gameover_0 (4, ch 1) + die (3, ch 3).
    //   - Frame 0 -> Frame 1: SamplesOverFrames=true -> music_0 persists (no stopAll); Frame 1 Event #2: gameover_0 (4, ch 1) + die (3, ch 3).
    //   - Frame 1 -> Frame 2: music_2 (handle 8) looping (loops=0) on ch 32, vol 100 (Event #11).
    //   - Jump: jump (handle 0, loops=1) on ch 1 (Frame 2 Event #32).
    //   - Footsteps: alternating step1 (handle 1) and step2 (handle 2) on ch 2 (Events #54, #56), every 6 steps at full run.
    //   - Death: die (handle 3, loops=1) on ch 3 (Event #73); ch 32 muted (vol 0, Event #98) during freeze, restored to 100 (#94) on respawn (#74).
    //   - Frame 2 -> Frame 3 (dagger): SamplesOverFrames=true (no stopAll); Frame 3 Events #3 & #5 play music_1 (handle 5, loops=0) on ch 32
    //     plus gameover_0 (4, ch 1) and die (3, ch 3).
    //   - Frame 3 -> end (Return/Escape): stopAll stops audio.
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });

    // Frame 0: music_0 starts looping on channel 32.
    rt.step([]);
    expect(
      audio.calls.some((c) => c.kind === "play" && c.handle === 7 && c.channel === 32 && c.loops === 0),
    ).toBe(true);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 4 && c.channel === 1)).toBe(true);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3)).toBe(true);

    // Frame 0 -> Frame 1 -> Frame 2: pressing Return presents departing Frame 0; next step enters
    // Frame 1 with music_0 persisting (no stopAll) and gameover_0 + die played; after 26 flash
    // pictures the next step enters Frame 2 and immediately starts music_2 on ch 32.
    audio.calls.length = 0;
    rt.step([VK_RETURN]);
    expect(rt.frame).toBe(0);
    rt.step([]);
    expect(rt.frame).toBe(1);
    expect(audio.calls.some((c) => c.kind === "stopAll")).toBe(false);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 4 && c.channel === 1)).toBe(true);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3)).toBe(true);

    for (let i = 0; i < 60 && rt.frame !== 2; i++) rt.step([]);
    expect(rt.frame).toBe(2);
    // Frame 2's StartOfFrame already ran on the entry step: music_2 is playing on ch 32 without stopAll.
    expect(audio.calls.some((c) => c.kind === "stopAll")).toBe(false);
    expect(
      audio.calls.some((c) => c.kind === "play" && c.handle === 8 && c.channel === 32 && c.loops === 0),
    ).toBe(true);

    // Wait for landing on Room 1 floor.
    for (let i = 0; i < 40; i++) rt.step([]);

    // Jump SFX: handle 0 ("jump") on channel 1, loops = 1.
    audio.calls.length = 0;
    rt.step([VK_Z]);
    expect(
      audio.calls.some((c) => c.kind === "play" && c.handle === 0 && c.channel === 1 && c.loops === 1),
    ).toBe(true);
    for (let i = 0; i < 25; i++) rt.step([]);

    // Footsteps: alternating step1 (handle 1) and step2 (handle 2) on channel 2, 6 steps apart at full run.
    for (let i = 0; i < 6; i++) rt.step([VK_RIGHT]);
    const stepEvents: { t: number; handle: number }[] = [];
    for (let t = 0; t < 24; t++) {
      audio.calls.length = 0;
      rt.step([VK_RIGHT]);
      for (const c of audio.calls) {
        if (c.kind === "play" && c.channel === 2) {
          stepEvents.push({ t, handle: c.handle });
        }
      }
    }
    expect(stepEvents.length).toBe(4);
    for (let i = 1; i < stepEvents.length; i++) {
      expect(stepEvents[i]!.t - stepEvents[i - 1]!.t).toBe(6);
      expect(stepEvents[i]!.handle).toBe(3 - stepEvents[i - 1]!.handle); // alternates 1 <-> 2
    }

    // Death SFX: walk into Room 3 pit -> die (handle 3) on ch 3, ch 32 muted to 0 during freeze, restored to 100 on respawn.
    audio.calls.length = 0;
    let died = false;
    let mutedDuringFreeze = false;
    let unmutedAfterRespawn = false;
    for (let s = 0; s < 350; s++) {
      rt.step([VK_RIGHT]);
      const p = rt.getInstances(OI_PLAYER_HITBOX)[0]!;
      if (!died && p.getFlag(2)) {
        died = true;
      } else if (died && p.getFlag(2)) {
        if (audio.channels.get(32)?.volume === 0) mutedDuringFreeze = true;
      } else if (died && !p.getFlag(2)) {
        rt.step([]);
        unmutedAfterRespawn = audio.channels.get(32)?.volume === 100;
        break;
      }
    }
    expect(died).toBe(true);
    expect(mutedDuringFreeze).toBe(true);
    expect(unmutedAfterRespawn).toBe(true);
    expect(
      audio.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3 && c.loops === 1),
    ).toBe(true);

    // Frame 2 -> Frame 3 (ending via playthrough reaching the dagger) -> application end:
    // music_1 (handle 5) starts looping on ch 32 without stopAll on transition; ending app calls stopAll.
    const script = JSON.parse(
      readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8"),
    ) as PlaythroughScript;
    const audioEnd = new RecordingAudioPort();
    const rtEnd = createDungeonRuntime({ seed: script.seed, audio: audioEnd });
    let clearedBeforeDagger = false;
    outer: for (const [count, keys] of script.runs) {
      for (let i = 0; i < count; i++) {
        if (rtEnd.frame === 2 && !clearedBeforeDagger) {
          const p = rtEnd.objects(OI_PLAYER_HITBOX)[0];
          if (p && Math.floor(p.x / ROOM_WIDTH) + 1 === 29) {
            audioEnd.calls.length = 0;
            clearedBeforeDagger = true;
          }
        }
        rtEnd.step(keys);
        if (rtEnd.frame === 3) break outer;
      }
    }
    expect(rtEnd.frame).toBe(3);
    // Frame 3's StartOfFrame already ran on the entry step.
    expect(audioEnd.calls.some((c) => c.kind === "stopAll")).toBe(false);
    expect(
      audioEnd.calls.some((c) => c.kind === "play" && c.handle === 5 && c.channel === 32 && c.loops === 0),
    ).toBe(true);
    expect(audioEnd.calls.some((c) => c.kind === "play" && c.handle === 4 && c.channel === 1)).toBe(true);
    expect(audioEnd.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3)).toBe(true);

    // Ending the application from Frame 3 stops all audio.
    audioEnd.calls.length = 0;
    rtEnd.step([VK_ESCAPE]);
    expect(rtEnd.ended).toBe(true);
    expect(audioEnd.calls.some((c) => c.kind === "stopAll")).toBe(true);
  });

  test("Escape pressed on the step that touches the dagger restarts to the title: the last frame-change action of a pass wins", () => {
    // stdrt.exe: NextFrame (0x408560), EndApplication (0x4085e0) and RestartApplication (0x4085f0)
    // each store into `rhQuit` without testing it. Frame 2 runs the dagger's NextFrame before
    // Escape's RestartApplication, so with both on one step the game goes back to the title.
    const script = JSON.parse(
      readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8"),
    ) as PlaythroughScript;
    const flat: number[][] = [];
    for (const [count, keys] of script.runs) for (let i = 0; i < count; i++) flat.push(keys);

    const probe = createDungeonRuntime({ seed: script.seed });
    let daggerStep = -1;
    for (let i = 0; i < flat.length; i++) {
      probe.step(flat[i]!);
      if (probe.frame === 2 && probe.pendingFrame === 3) {
        daggerStep = i;
        break;
      }
    }
    expect(daggerStep).toBeGreaterThan(0);

    const rt = createDungeonRuntime({ seed: script.seed });
    for (let i = 0; i < daggerStep; i++) rt.step(flat[i]!);
    rt.step([...flat[daggerStep]!, VK_ESCAPE]);
    expect(rt.frame).toBe(2);
    expect(rt.pendingFrame).toBe(0);
    rt.step([]);
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);
  });

  test("Return on the ending queues the application's end for the next step and reports no destination frame", () => {
    const script = JSON.parse(
      readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8"),
    ) as PlaythroughScript;
    const rt = createDungeonRuntime({ seed: script.seed });
    outer: for (const [count, keys] of script.runs) {
      for (let i = 0; i < count; i++) {
        rt.step(keys);
        if (rt.frame === 3) break outer;
      }
    }
    expect(rt.frame).toBe(3);
    rt.step([]);
    expect(rt.transitionPending).toBe(false);
    rt.step([VK_RETURN]);
    // The step that reads Return still shows the ending; the host must paint it before the exit.
    expect(rt.ended).toBe(false);
    expect(rt.transitionPending).toBe(true);
    expect(rt.pendingFrame).toBeNull();
    rt.step([]);
    expect(rt.ended).toBe(true);
  });

  test("walk animation poses per step from standstill: first pose held 1 step, then a new pose every 2 steps", () => {
    // Capture measurement (reference/INDEX.md, "Walk animation frame duration" + round-2 neon F3 / sol F4):
    //   Sources: 2.0x vaud/motion-run-walk-scroll/frame_023.png..frame_059.png and
    //            2.8125x indiegamer/motion-run-walk/frame_016.png..frame_024.png.
    //   Walking (anim 1, speed = 50, TimedMovements = false) advances on counter >= 100:
    //   from standstill when Right is held, first pose (img 3, frame 0) is held 1 step (t=1),
    //   then each subsequent pose is held 2 steps:
    //     t=1: img 3, t=2..3: img 5, t=4..5: img 4, t=6..7: img 6, t=8..9: img 7, t=10..11: img 4, t=12..13: img 3.
    //   Full 6-frame cycle [3, 5, 4, 6, 7, 4] takes 12 game frames (48 px at full run).
    //   Footsteps (Events #54, #56 on Walking frames 1 & 4) fire at t=2 (step1) and t=8 (step2).
    //   (Expected to fail until the steploop animation timing fix lands.)
    const audio = new RecordingAudioPort();
    const rt = enterRoom1AtRest({ audio });
    const sprite = rt.getInstances(OI_PLAYER_SPRITE)[0]!;
    expect(sprite.getCurrentImage()!.handle).toBe(1); // Stopped (img 1)

    const images: number[] = [];
    const poseSigs: string[] = [];
    const footstepSteps: { t: number; handle: number }[] = [];

    const capturePose = (): string => {
      const shot = rt.screenshot();
      const p = rt.objects(OI_PLAYER_HITBOX)[0]!;
      const sx = p.x % ROOM_WIDTH;
      let sig = "";
      for (let y = p.y - 31; y <= p.y; y++) {
        for (let x = sx - 14; x < sx + 14; x++) {
          if (x < 0 || y < 0 || x >= shot.width || y >= shot.height) {
            sig += ".";
            continue;
          }
          sig += shot.data[(y * shot.width + x) * 4]! > 100 ? "#" : ".";
        }
      }
      return sig;
    };

    for (let t = 1; t <= 13; t++) {
      audio.calls.length = 0;
      rt.step([VK_RIGHT]);
      images.push(sprite.getCurrentImage()!.handle);
      poseSigs.push(capturePose());
      for (const c of audio.calls) {
        if (c.kind === "play" && c.channel === 2) {
          footstepSteps.push({ t, handle: c.handle });
        }
      }
    }

    expect(images).toEqual([3, 5, 5, 4, 4, 6, 6, 7, 7, 4, 4, 3, 3]);

    const runLengths: number[] = [];
    for (let i = 0, n = 1; i < poseSigs.length; i++, n++) {
      if (i + 1 === poseSigs.length || poseSigs[i + 1] !== poseSigs[i]) {
        runLengths.push(n);
        n = 0;
      }
    }
    expect(runLengths.slice(0, 6)).toEqual([1, 2, 2, 2, 2, 2]);
    expect(footstepSteps).toEqual([
      { t: 2, handle: 1 },
      { t: 8, handle: 2 },
    ]);
  });

  test("first picture of the game frame after frame change is already the finished Room 1", () => {
    // Capture measurement (vaud intro -> Room 1 transition, round-2 opus F1 / neon F2 / sol F3):
    //   In the original Windows capture, the first frame shown after Frame 1's intro flash is already
    //   the finished Room 1 (title "DUNGEON", Layer 0 grey QuickBackdrop hidden by Event #3,
    //   player at Room 1 spawn x=62, green #009300 sky) — never an uninitialized step showing
    //   placeholder "LEVELTITLE", the grey collision layer, and the player off-screen at x=-66.
    //   (Expected to fail until the steploop frame-transition fix lands.)
    const rt = createDungeonRuntime({ seed: 1 });
    rt.step([]);
    rt.step([VK_RETURN]); // Frame 0 queues NextFrame, presents departing Frame 0
    expect(rt.frame).toBe(0);
    for (let i = 0; i < 60 && rt.frame !== 2; i++) rt.step([]);
    expect(rt.frame).toBe(2);

    // Immediately upon entering Frame 2 (before stepping again):
    // Capture vaud intro -> Room 1 (v_209.png) shows the finished Room 1 on the very first frame:
    // blue title bar with "DUNGEON", Layer 0 hidden, player already visible falling at (62, 47)
    // (white sprite covering (62, 30..31)), and green #009300/#007500 sky on either side in the shaft.
    const first = rt.screenshot();
    expect(rt.getInstances(OI_TITLE_BLITTER)[0]!.txtblt!.text).toBe("DUNGEON");
    expect(rt.getLayers()[0]!.visible).toBe(false);
    expect(rt.objects(OI_PLAYER_HITBOX)[0]).toEqual({ x: 62, y: 47 });
    expect(pixelAt(first, 0, 0)).toEqual([0, 0, 255]);
    expect(pixelAt(first, 0, 1)).toEqual([0, 0, 225]);
    expect(pixelAt(first, 62, 30)).toEqual([255, 255, 255]);
    expect(pixelAt(first, 62, 31)).toEqual([225, 225, 225]);
    expect(pixelAt(first, 40, 30)).toEqual([0, 147, 0]);
    expect(pixelAt(first, 40, 31)).toEqual([0, 117, 0]);
    expect(pixelAt(first, 80, 30)).toEqual([0, 147, 0]);
    expect(pixelAt(first, 80, 31)).toEqual([0, 117, 0]);

    // Compare against the next step: only the falling player, scrolling lava, and torches change (< 5000 px).
    const firstCopy = first.data.slice();
    rt.step([]);
    const second = rt.screenshot().data;
    let differingPx = 0;
    for (let i = 0; i < firstCopy.length; i += 4) {
      if (
        firstCopy[i] !== second[i] ||
        firstCopy[i + 1] !== second[i + 1] ||
        firstCopy[i + 2] !== second[i + 2]
      ) {
        differingPx++;
      }
    }
    expect(differingPx).toBeLessThan(5000);
  });

  test("intro flash presents 26 pictures (departing frame shown on NextFrame, Room 1 on next step)", () => {
    // Reference order (Chowdren base/common.cpp:1314-1322, base/run.cpp:231-235,263-266,712-734;
    // Anaconda mmfparser/player/main.pyx:287-298,469-482, actions/application.py:35-39):
    //   - On the step Return is pressed in Frame 0, Event #2 queues NextFrame and Frame 0's
    //     departing picture is still shown (frame stays 0).
    //   - On the next step, Frame 1 loads and runs its first pass (Event #2 plays gameover_0 + die
    //     while Alt A = 0; Event #4 sets Alt A = 1).
    //   - Steps 1..25 of Frame 1 present Alt A = 1..25; on step 26 Event #3 sees Alt A >= 25 and
    //     queues NextFrame while Event #4 increments Alt A to 26 and presents flash picture #26.
    //   - On the following step (step 27 after Frame 0's Return step), Frame 2 loads, runs
    //     StartOfFrame + first pass, and presents Room 1's finished picture.
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });
    rt.step([]);
    expect(rt.frame).toBe(0);

    // Pressing Return on Frame 0 presents Frame 0's departing picture before switching.
    audio.calls.length = 0;
    rt.step([VK_RETURN]);
    expect(rt.frame).toBe(0);
    expect(audio.calls).toEqual([]);

    // Step through Frame 1: exactly 26 presented flash pictures (Alt A 1..26), each with scanlines.
    const altASeq: number[] = [];
    let sawFirstFlashAudio = false;
    for (let i = 0; i < 40; i++) {
      rt.step([]);
      if (rt.frame !== 1) break;
      const flash = rt.getInstances(OI_INTRO_FLASH)[0]!;
      altASeq.push(toNumber(flash.getAlterableValue(0)));
      if (altASeq.length === 1) {
        sawFirstFlashAudio =
          audio.calls.some((c) => c.kind === "play" && c.handle === 4 && c.channel === 1) &&
          audio.calls.some((c) => c.kind === "play" && c.handle === 3 && c.channel === 3);
      }
      // Every presented Frame 1 picture has scanlines (odd row y=1 darker than even row y=0 by -30 on non-zero channels).
      const shot = rt.screenshot();
      const even = pixelAt(shot, 0, 0);
      const odd = pixelAt(shot, 0, 1);
      expect(odd[0]).toBe(Math.max(0, even[0] - 30));
      expect(odd[1]).toBe(Math.max(0, even[1] - 30));
      expect(odd[2]).toBe(Math.max(0, even[2] - 30));
    }

    expect(sawFirstFlashAudio).toBe(true);
    expect(altASeq.length).toBe(26);
    expect(altASeq).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    // The step immediately after flash picture #26 enters Frame 2 with Room 1 already initialized.
    expect(rt.frame).toBe(2);
    expect(rt.getInstances(OI_TITLE_BLITTER)[0]!.txtblt!.text).toBe("DUNGEON");
    expect(rt.objects(OI_PLAYER_HITBOX)[0]).toEqual({ x: 62, y: 47 });

    // Skipping Frame 1 with Return also presents the departing Frame 1 picture, then enters Frame 2 next step.
    const rtSkip = createDungeonRuntime({ seed: 1 });
    rtSkip.step([]);
    rtSkip.step([VK_RETURN]);
    expect(rtSkip.frame).toBe(0);
    rtSkip.step([]);
    expect(rtSkip.frame).toBe(1);
    rtSkip.step([VK_RETURN]);
    expect(rtSkip.frame).toBe(1);
    rtSkip.step([]);
    expect(rtSkip.frame).toBe(2);
  });

  test("off-screen animation & sleeping sprite: room 4's figure is absent from the first picture, appears at frame 0 on the second, and starts its 48-step held picture 20 +-2 steps later", () => {
    // Capture measurement (vaud 17.0-22.0 s, round-3/opus/king4.txt, round-4/sol/capture-r4.txt,
    // round-4/neon/vaud_r4/f_013.png..f_014.png; stdrt.exe 0x401de0..0x401fb6):
    //   Active 15 (#42, Room 4 at (1072, 190)) has NeverSleep=false, ManualSleep=false and no
    //   collision events, so MMF2 puts it to sleep while outside the window inactive box (+-64/16 px),
    //   deleting its sprite (DelSprite, 0x401ef1..0x401f2b). On the camera-snap step into Room 4,
    //   0x401de0 ran before CenterDisplayX, so Active 15 is still asleep and ABSENT from Room 4's
    //   first picture (0 px diff vs hidden; 20 background white pixels in x=104..135, y=176..207).
    //   On Room 4's second picture it wakes (AddSprite, 0x401fa7) without advancing animation,
    //   drawing frame 0 (img 75: 72 figure pixels appear in the region), and enters the 48-step
    //   held picture (frames 5..16, img 70) 20 +-2 steps after Room 4 appears.
    const script = JSON.parse(
      readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8"),
    ) as PlaythroughScript;
    const rt = createDungeonRuntime({ seed: script.seed });

    const sigs: string[] = [];
    const regionRgb: Uint8Array[] = [];
    let entered = false;
    let sleptBeforeRoom4 = false;
    let firstPictureInactive = false;
    let firstPictureDiffVsHidden = -1;
    let secondPictureInactive = true;
    let secondPictureFrameIndex = -1;
    let secondPictureImageHandle = -1;
    let secondPictureDiffVsHidden = -1;

    const captureRegion = (shot: { width: number; data: Uint8Array }): { sig: string; rgb: Uint8Array } => {
      let sig = "";
      const rgb = new Uint8Array(32 * 32 * 3);
      let k = 0;
      for (let y = 176; y <= 207; y++) {
        for (let x = 104; x <= 135; x++) {
          const o = (y * shot.width + x) * 4;
          const r = shot.data[o]!;
          const g = shot.data[o + 1]!;
          const b = shot.data[o + 2]!;
          sig += r > 200 ? "#" : ".";
          rgb[k++] = r;
          rgb[k++] = g;
          rgb[k++] = b;
        }
      }
      return { sig, rgb };
    };

    const countRgbDiff = (a: Uint8Array, b: Uint8Array): number => {
      let diff = 0;
      for (let i = 0; i < a.length; i += 3) {
        if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) diff++;
      }
      return diff;
    };

    outer: for (const [count, keys] of script.runs) {
      for (let i = 0; i < count; i++) {
        rt.step(keys);
        if (rt.ended) break outer;
        if (rt.frame !== 2) continue;

        const p = rt.objects(OI_PLAYER_HITBOX)[0];
        const king = rt.getInstances(OI_KING_ROOM4)[0]!;
        if (!entered && p && p.x < 3 * ROOM_WIDTH) {
          if (king.inactive && king.active!.frameIndex === 0) sleptBeforeRoom4 = true;
        }
        if (!entered && p && p.x >= 3 * ROOM_WIDTH) {
          entered = true;
          firstPictureInactive = king.inactive;
        }
        if (entered) {
          const shot = rt.screenshot();
          const { sig, rgb } = captureRegion(shot);
          if (sigs.length === 0) {
            const prevVis = king.visible;
            king.visible = false;
            const hiddenRgb = captureRegion(rt.screenshot()).rgb;
            king.visible = prevVis;
            firstPictureDiffVsHidden = countRgbDiff(rgb, hiddenRgb);
          } else if (sigs.length === 1) {
            secondPictureInactive = king.inactive;
            secondPictureFrameIndex = king.active!.frameIndex;
            secondPictureImageHandle = king.getCurrentImage()!.handle;
            const prevVis = king.visible;
            king.visible = false;
            const hiddenRgb = captureRegion(rt.screenshot()).rgb;
            king.visible = prevVis;
            secondPictureDiffVsHidden = countRgbDiff(rgb, hiddenRgb);
          }
          sigs.push(sig);
          regionRgb.push(rgb);
          if (sigs.length >= 140) break outer;
        }
      }
    }

    expect(sleptBeforeRoom4).toBe(true);
    expect(entered).toBe(true);

    // First picture of Room 4 (camera-snap step): figure is still asleep and contributes 0 pixels.
    expect(firstPictureInactive).toBe(true);
    expect(firstPictureDiffVsHidden).toBe(0);

    // Second picture of Room 4 (wake step): figure wakes at frame 0 (img 75) and draws its pixels.
    expect(secondPictureInactive).toBe(false);
    expect(secondPictureFrameIndex).toBe(0);
    expect(secondPictureImageHandle).toBe(75);
    expect(secondPictureDiffVsHidden).toBeGreaterThanOrEqual(40);
    expect(countRgbDiff(regionRgb[0]!, regionRgb[1]!)).toBe(secondPictureDiffVsHidden);
    // And frame 0 holds for 4 steps (t=1..4) before advancing to frame 1 on t=5.
    expect(sigs[1]).toBe(sigs[2]);
    expect(sigs[1]).toBe(sigs[3]);
    expect(sigs[1]).toBe(sigs[4]);
    expect(sigs[5]).not.toBe(sigs[1]);

    // Find the first step at which the figure's picture holds steady for at least 40 steps (48-step img 70 hold).
    let heldStart = -1;
    for (let i = 0; i + 40 <= sigs.length; i++) {
      let allSame = true;
      for (let j = 1; j < 40; j++) {
        if (sigs[i + j] !== sigs[i]) {
          allSame = false;
          break;
        }
      }
      if (allSame) {
        heldStart = i;
        break;
      }
    }
    expect(heldStart).toBeGreaterThanOrEqual(18);
    expect(heldStart).toBeLessThanOrEqual(22);

    // Verify the held stretch lasts exactly 48 steps (12 frames of img 70 at 4 steps/frame).
    let heldLen = 1;
    while (heldStart + heldLen < sigs.length && sigs[heldStart + heldLen] === sigs[heldStart]) {
      heldLen++;
    }
    expect(heldLen).toBe(48);
  });
});
