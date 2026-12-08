import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MmfRuntime, RecordingAudioPort } from "@cactusquid/mmf";
import { createDungeonRuntime, createHeadless, loadDungeonGameData } from "./headless.ts";

const VK_RETURN = 13;
const VK_SHIFT = 16;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_RIGHT = 39;
const VK_A = 65;
const VK_E = 69;
const VK_Q = 81;
const VK_R = 82;
const VK_T = 84;
const VK_Z = 90;

const OI_PLAYER_HITBOX = 9; // Active 2
const OI_CHECKPOINT = 11; // Active 3

function pixelAt(buf: { width: number; data: Uint8Array }, x: number, y: number): [number, number, number, number] {
  const o = (y * buf.width + x) * 4;
  return [buf.data[o]!, buf.data[o + 1]!, buf.data[o + 2]!, buf.data[o + 3]!];
}

function enterGameFrame(rt: { step(keys: readonly number[]): void; readonly frame: number }): void {
  rt.step([]);
  rt.step([VK_RETURN]); // Frame 0 -> Frame 1
  rt.step([]);
  rt.step([VK_RETURN]); // Frame 1 -> Frame 2
  expect(rt.frame).toBe(2);
}

describe("Dungeon v2.00 headless port", () => {
  test("title screen renders at 320x240 with scanlines, music_0, and 640x480 window resize", () => {
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });
    expect(rt.frame).toBe(0);
    expect(rt.ended).toBe(false);

    // Step 1: StartOfFrame plays music_0 (handle 7) on ch 32, resizes window to 640x480, starts lightning flash
    rt.step([]);
    expect(rt.windowWidth).toBe(640);
    expect(rt.windowHeight).toBe(480);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 7 && c.channel === 32 && c.loops === 0)).toBe(true);

    // After 30 steps, the initial 25-step lightning flash is over -> green background with Subtract scanlines
    for (let i = 0; i < 30; i++) rt.step([]);
    const shot = rt.screenshot();
    expect(shot.width).toBe(320);
    expect(shot.height).toBe(240);
    expect(pixelAt(shot, 0, 0)).toEqual([0, 147, 0, 255]);
    expect(pixelAt(shot, 0, 1)).toEqual([0, 117, 0, 255]);
  });

  test("Return advances title -> 25-step flash -> game frame with SamplesOverFrames audio", () => {
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });
    rt.step([]);
    audio.calls.length = 0;

    rt.step([VK_RETURN]);
    expect(rt.frame).toBe(1);
    // SamplesOverFrames is enabled: music_0 is NOT stopped on frame transition
    expect(audio.calls.some((c) => c.kind === "stopAll")).toBe(false);
    // Frame 1's first pass already ran on entry (gameover_0 + die played, Alt A incremented to 1)
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 4 && c.channel === 1)).toBe(true);

    audio.calls.length = 0;
    let flashSteps = 0;
    while (rt.frame === 1 && flashSteps < 50) {
      rt.step([]);
      flashSteps++;
    }
    // Frame 1 shows 25 flash pictures (Alt A 1..25); on step 25 Alt A >= 25 triggers NextFrame
    // and immediately initializes Frame 2 (StartOfFrame starts music_2 handle 8 on ch 32).
    expect(flashSteps).toBe(25);
    expect(rt.frame).toBe(2);
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 8 && c.channel === 32 && c.loops === 0)).toBe(true);
  });

  test("player lands on Room 1 floor, walks right with footsteps, jumps with Z, and enters Room 2", () => {
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });
    enterGameFrame(rt);

    // Let player fall from spawn (62, 47) onto Room 1 floor
    for (let i = 0; i < 30; i++) rt.step([]);
    const landed = rt.objects(OI_PLAYER_HITBOX)[0]!;
    expect(landed).toEqual({ x: 62, y: 111 });

    // Jump with Z under Room 1's open entry shaft: jump SFX (handle 0 on ch 1), Y decreases into air, then lands at 111
    audio.calls.length = 0;
    rt.step([VK_Z]);
    let minY = landed.y;
    for (let i = 0; i < 40; i++) {
      rt.step([]);
      const p = rt.objects(OI_PLAYER_HITBOX)[0]!;
      if (p.y < minY) minY = p.y;
    }
    expect(audio.calls.some((c) => c.kind === "play" && c.handle === 0 && c.channel === 1)).toBe(true);
    expect(minY).toBe(95); // H=-8, D=2 -> 16px arc from floor y=111 to peak y=95
    expect(rt.objects(OI_PLAYER_HITBOX)[0]!.y).toBe(111);

    // Walk right through Room 1's low corridor: X increases and footsteps (handles 1/2 on ch 2) play
    audio.calls.length = 0;
    for (let i = 0; i < 20; i++) rt.step([VK_RIGHT]);
    const walked = rt.objects(OI_PLAYER_HITBOX)[0]!;
    expect(walked.x).toBeGreaterThan(landed.x + 40);
    expect(walked.y).toBe(111);
    expect(audio.calls.some((c) => c.kind === "play" && (c.handle === 1 || c.handle === 2) && c.channel === 2)).toBe(true);

    // Continue walking right into Room 2 (x >= 320): camera snaps to 320
    for (let i = 0; i < 100 && rt.scrollX < 320; i++) rt.step([VK_RIGHT]);
    expect(rt.scrollX).toBe(320);
    expect(rt.objects(OI_PLAYER_HITBOX)[0]!.x).toBeGreaterThanOrEqual(320);
  });

  test("falling into Room 3 pit triggers 100-step death sequence and checkpoint respawn repeatedly", () => {
    const audio = new RecordingAudioPort();
    const rt = createDungeonRuntime({ seed: 1, audio });
    enterGameFrame(rt);
    for (let i = 0; i < 30; i++) rt.step([]);

    const checkpoint = rt.objects(OI_CHECKPOINT)[0]!;
    expect(checkpoint).toEqual({ x: 62, y: 111 });

    // Walk right continuously into the Room 3 pit twice to confirm NotAlways re-arms
    const durations: number[] = [];
    let deathStep = -1;
    let sawBlack = false;
    for (let s = 0; s < 800; s++) {
      rt.step([VK_RIGHT]);
      const p = rt.objects(OI_PLAYER_HITBOX)[0]!;
      const bg = rt.currentBackgroundColor;
      if (deathStep === -1 && p.y > 304) {
        deathStep = s;
        sawBlack = false;
      } else if (deathStep !== -1) {
        if (bg[0] === 0 && bg[1] === 0 && bg[2] === 0) sawBlack = true;
        if (p.x === checkpoint.x && p.y === checkpoint.y) {
          expect(sawBlack).toBe(true);
          expect(rt.currentBackgroundColor).toEqual([0, 147, 0]);
          durations.push(s - deathStep);
          deathStep = -1;
          if (durations.length === 2) break;
        }
      }
    }
    expect(durations).toEqual([100, 100]);
    expect(audio.calls.filter((c) => c.kind === "play" && c.handle === 3 && c.channel === 3).length).toBeGreaterThanOrEqual(2);
  });

  test("hidden Counter stays hidden during normal play and only reveals on Shift+A+R+T", () => {
    const h = createHeadless({ seed: 1 });
    enterGameFrame(h);
    for (let i = 0; i < 30; i++) h.step([]);

    // Pressing E/Q while Counter is hidden does not change top-left bar pixels
    const beforeNormal = h.screenshot();
    h.step([VK_E]);
    h.step([]);
    h.step([VK_Q]);
    h.step([]);
    const afterNormal = h.screenshot();

    const topLeftChanged = (a: { width: number; data: Uint8Array }, b: { width: number; data: Uint8Array }) => {
      let diff = 0;
      for (let y = 0; y < 26; y++) {
        for (let x = 0; x < 30; x++) {
          const pa = pixelAt(a, x, y);
          const pb = pixelAt(b, x, y);
          if (pa[0] !== pb[0] || pa[1] !== pb[1] || pa[2] !== pb[2]) diff++;
        }
      }
      return diff;
    };
    expect(topLeftChanged(beforeNormal, afterNormal)).toBe(0);

    // Holding Shift+A+R+T reveals the Counter in the top-left corner, and E changes its digit
    h.step([VK_SHIFT, VK_A, VK_R, VK_T]);
    h.step([]);
    const afterReveal = h.screenshot();
    expect(topLeftChanged(afterNormal, afterReveal)).toBeGreaterThan(50);

    h.step([VK_E]);
    h.step([]);
    const afterInc = h.screenshot();
    expect(topLeftChanged(afterReveal, afterInc)).toBeGreaterThan(20);
  });

  test("Escape handling in every frame (0 ends, 1 ignores, 2 restarts to 0, 3 ends)", () => {
    // Frame 0: Escape -> EndApplication
    const h0 = createHeadless({ seed: 1 });
    h0.step([]);
    h0.step([VK_ESCAPE]);
    expect(h0.ended).toBe(true);

    // Frame 1: no Escape event -> stays in Frame 1
    const h1 = createHeadless({ seed: 1 });
    h1.step([]);
    h1.step([VK_RETURN]);
    expect(h1.frame).toBe(1);
    h1.step([VK_ESCAPE]);
    expect(h1.frame).toBe(1);
    expect(h1.ended).toBe(false);

    // Frame 2: Escape -> RestartApplication -> back to Frame 0
    const h2 = createHeadless({ seed: 1 });
    enterGameFrame(h2);
    h2.step([]);
    h2.step([VK_ESCAPE]);
    expect(h2.frame).toBe(0);
    expect(h2.ended).toBe(false);

    // Frame 3 (Ending): Escape ends; Return (NextFrame past last frame) also ends
    const full = loadDungeonGameData();
    const endingOnly = { ...full, frames: [full.frames[3]!] };
    const rEsc = new MmfRuntime(endingOnly, { seed: 1 });
    rEsc.step([]);
    expect(rEsc.ended).toBe(false);
    rEsc.step([VK_ESCAPE]);
    expect(rEsc.ended).toBe(true);

    const rRet = new MmfRuntime(endingOnly, { seed: 1 });
    rRet.step([]);
    rRet.step([VK_RETURN]);
    expect(rRet.ended).toBe(true);
  });

  test("20,000-step varied-input session runs cleanly without error", () => {
    const h = createHeadless({ seed: 42 });
    enterGameFrame(h);

    const inputs: readonly (readonly number[])[] = [
      [VK_RIGHT],
      [VK_RIGHT, VK_Z],
      [VK_RIGHT],
      [],
      [VK_LEFT],
      [VK_LEFT, VK_Z],
      [VK_RIGHT],
      [VK_Z],
    ];
    for (let step = 0; step < 20_000; step++) {
      const keys = inputs[Math.floor(step / 17) % inputs.length]!;
      h.step(keys);
    }

    expect(h.ended).toBe(false);
    expect(h.frame).toBe(2);
    expect(h.objects(OI_PLAYER_HITBOX).length).toBe(1);
    const shot = h.screenshot();
    expect(shot.width).toBe(320);
    expect(shot.height).toBe(240);
  });

  test("recorded playthrough completes title, flash, all 29 rooms, dagger, and ending in order", () => {
    const script = JSON.parse(readFileSync(resolve(import.meta.dir, "playthrough.json"), "utf8")) as {
      seed: number;
      runs: [number, number[]][];
    };
    const h = createHeadless({ seed: script.seed });

    const expectedUnits = [
      "title",
      "flash",
      ...Array.from({ length: 29 }, (_, i) => `room-${String(i + 1).padStart(2, "0")}`),
      "dagger",
      "ending",
    ];
    const seenOrder: string[] = [];
    const seenRooms = new Set<number>();

    let frame = h.frame;
    let steps = 0;

    outer: for (const [count, keys] of script.runs) {
      for (let i = 0; i < count; i++) {
        h.step(keys);
        steps++;
        if (h.frame !== frame || h.ended) {
          const left = frame;
          if (left === 0 && h.frame === 1) seenOrder.push("title");
          if (left === 1 && h.frame === 2) seenOrder.push("flash");
          if (left === 2 && h.frame === 3) seenOrder.push("dagger");
          if (left === 3 && h.ended) seenOrder.push("ending");
          frame = h.frame;
          if (h.ended) break outer;
        }
        if (frame === 2) {
          const player = h.objects(OI_PLAYER_HITBOX)[0];
          if (player) {
            const room = Math.floor(player.x / 320) + 1;
            if (room >= 1 && room <= 29 && !seenRooms.has(room)) {
              seenRooms.add(room);
              seenOrder.push(`room-${String(room).padStart(2, "0")}`);
            }
          }
        }
      }
    }

    expect(seenOrder).toEqual(expectedUnits);
    expect(steps).toBe(4303);
    expect(h.frame).toBe(3);
    expect(h.ended).toBe(true);
  });
});
