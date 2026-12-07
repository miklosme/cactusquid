import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import { expectLauncherResumed, selectAndLaunch, startLauncher } from "../cactus-arcade/harness.ts";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_RIGHT = 39;
const VK_D = 68;
const VK_F5 = 116;
const VK_F6 = 117;
const VK_F9 = 120;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function assertBmp24(bytes: Uint8Array | null, expectedW: number, expectedH: number): void {
  expect(bytes).not.toBeNull();
  const b = bytes!;
  expect(b[0]).toBe(0x42); // 'B'
  expect(b[1]).toBe(0x4d); // 'M'
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  expect(view.getUint32(2, true)).toBe(b.byteLength);
  expect(view.getInt32(18, true)).toBe(expectedW);
  expect(view.getInt32(22, true)).toBe(expectedH);
  expect(view.getUint16(28, true)).toBe(24);
}

describe("The Design global GM hotkeys (F5/F6 save-load, F9 screenshot)", () => {
  test("standalone: move, F5 save, move, F6 restores exact ship positions; F9 writes BMPs", () => {
    expect(pack.settings.f5SaveF6Load).toBe(true);
    expect(pack.settings.f9Screenshot).toBe(true);
    expect(pack.settings.gameId).toBe(417121);

    const storage = new MemoryStorage();
    const game = new Game(pack, { gfx: new NullGfx(), storage, seed: 1 });
    game.start();

    const one = (name: string): Instance | undefined =>
      game.room.all.find((i) => pack.objects[i.object]?.name === name);
    const tap = (vk: number) => {
      game.keyDown(vk);
      game.step();
      game.keyUp(vk);
    };

    // Start gameplay.
    tap(VK_ENTER);
    expect(one("p1")).toBeDefined();
    expect(one("p2")).toBeDefined();

    // Move both ships to a known position away from spawn.
    const startX1 = one("p1")!.x;
    const startX2 = one("p2")!.x;
    game.keyDown(VK_RIGHT);
    game.keyDown(VK_D);
    for (let i = 0; i < 12; i++) game.step();
    game.keyUp(VK_RIGHT);
    game.keyUp(VK_D);
    const savedX1 = one("p1")!.x;
    const savedY1 = one("p1")!.y;
    const savedX2 = one("p2")!.x;
    const savedY2 = one("p2")!.y;
    expect(savedX1).toBeGreaterThan(startX1);
    expect(savedX2).toBeGreaterThan(startX2);

    // Press F5 -> creates _save417121.sav.
    tap(VK_F5);
    expect(game.files.fileExists("_save417121.sav")).toBe(true);

    // Move both ships further right.
    game.keyDown(VK_RIGHT);
    game.keyDown(VK_D);
    for (let i = 0; i < 15; i++) game.step();
    game.keyUp(VK_RIGHT);
    game.keyUp(VK_D);
    expect(one("p1")!.x).toBeGreaterThan(savedX1 + 20);
    expect(one("p2")!.x).toBeGreaterThan(savedX2 + 20);

    // Press F6 -> restores exact positions saved at F5!
    tap(VK_F6);
    expect(one("p1")!.x).toBe(savedX1);
    expect(one("p1")!.y).toBe(savedY1);
    expect(one("p2")!.x).toBe(savedX2);
    expect(one("p2")!.y).toBe(savedY2);

    // Press F9 twice -> creates screenshot100.bmp and screenshot101.bmp without opening dialogs.
    tap(VK_F9);
    tap(VK_F9);
    expect(game.dialogs.isOpen).toBe(false);
    assertBmp24(game.files.readBytes("screenshot100.bmp"), 640, 480);
    assertBmp24(game.files.readBytes("screenshot101.bmp"), 640, 480);
  });

  test("Cactus Arcade child (design): move, F5, move, F6 restores positions; F9 writes BMP; Esc returns to launcher", () => {
    const { launcher, gfx, host } = startLauncher(1);
    const child = selectAndLaunch(launcher, gfx, host, "design", 1);

    expect(child.pack.settings.f5SaveF6Load).toBe(true);
    expect(child.pack.settings.f9Screenshot).toBe(true);
    expect(child.pack.settings.gameId).toBe(417121);

    // Start gameplay inside the launched child.
    child.tap(VK_ENTER);
    expect(child.one("p1")).toBeDefined();
    expect(child.one("p2")).toBeDefined();

    // Move ships right.
    const startX1 = child.one("p1")!.x;
    child.game.keyDown(VK_RIGHT);
    child.game.keyDown(VK_D);
    child.steps(12);
    child.game.keyUp(VK_RIGHT);
    child.game.keyUp(VK_D);
    const savedX1 = child.one("p1")!.x;
    const savedX2 = child.one("p2")!.x;
    expect(savedX1).toBeGreaterThan(startX1);

    // F5 saves to _save417121.sav.
    child.tap(VK_F5);
    expect(child.game.files.fileExists("_save417121.sav")).toBe(true);

    // Move further right.
    child.game.keyDown(VK_RIGHT);
    child.game.keyDown(VK_D);
    child.steps(15);
    child.game.keyUp(VK_RIGHT);
    child.game.keyUp(VK_D);
    expect(child.one("p1")!.x).toBeGreaterThan(savedX1 + 20);

    // F6 restores the saved coordinates.
    child.tap(VK_F6);
    expect(child.one("p1")!.x).toBe(savedX1);
    expect(child.one("p2")!.x).toBe(savedX2);

    // F9 writes a valid 640x480 BMP.
    child.tap(VK_F9);
    expect(child.game.dialogs.isOpen).toBe(false);
    assertBmp24(child.game.files.readBytes("screenshot100.bmp"), 640, 480);

    // Escape ends the child and returns cleanly to the Cactus Arcade launcher.
    child.tap(VK_ESCAPE);
    expectLauncherResumed(launcher, gfx, host, child);
  });
});
