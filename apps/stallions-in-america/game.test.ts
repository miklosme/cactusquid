import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_RIGHT = 39;
const VK_A = 65;
const VK_D = 68;
const VK_W = 87;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new NullGfx();
  let ended = false;
  const game = new Game(pack, { gfx, seed, onEnd: () => (ended = true) });
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, tap, steps, ended: () => ended };
}

function startGameplay(t: ReturnType<typeof play>) {
  t.tap(VK_ENTER); // menu -> intro
  expect(t.room()).toBe("intro");
  t.tap(VK_ENTER); // pick Cody -> alarm[0]=90 -> gameplay
  let guard = 0;
  while (t.room() === "intro" && guard++ < 120) t.game.step();
  expect(t.room()).toBe("gameplay");
  // Wait for parachute egg to land and spawn objCody.
  guard = 0;
  while (!t.one("objCody") && guard++ < 300) t.game.step();
}

describe("Stallions in America", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.roomOrder.length).toBe(4);
  });

  test("it opens on the menu screen and difficulty toggle / Escape quit work", () => {
    const t = play();
    expect(t.room()).toBe("menu");
    expect(t.one("objTitle")).toBeDefined();
    expect(t.game.globals.difficulty).toBe(3);
    t.tap(VK_RIGHT);
    expect(t.game.globals.difficulty).toBe(1);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
  });

  test("entering gameplay, A/D/W movement, mouse shooting, and Escape back to menu", () => {
    const t = play();
    startGameplay(t);
    const cody = t.one("objCody")!;
    expect(cody).toBeDefined();

    const x0 = cody.x;
    t.game.keyDown(VK_D);
    t.steps(10);
    t.game.keyUp(VK_D);
    expect(cody.x).toBeGreaterThan(x0);

    const ammo0 = Number(t.game.globals.ammo);
    t.game.mouseMove(cody.x + 150, cody.y);
    t.game.mouseDown(1);
    t.steps(6);
    t.game.mouseUp(1);
    expect(Number(t.game.globals.ammo)).toBeLessThan(ammo0);

    t.tap(VK_W);
    t.steps(5);

    // Escape in gameplay returns to menu without ending the game.
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("menu");
    expect(t.ended()).toBe(false);
  });

  test("losing health destroys the player", () => {
    const t = play(1);
    startGameplay(t);
    const cody = t.one("objCody")!;
    expect(cody).toBeDefined();
    // Stand still until enemies drain energie and destroy objCody.
    let guard = 0;
    while (t.one("objCody") && guard++ < 4000) t.game.step();
    expect(t.one("objCody")).toBeUndefined();
  });

  test("room sweep covers all 4 rooms for 600 steps", () => {
    for (const i of pack.roomOrder) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname === "intro") {
        t.tap(VK_ENTER);
      } else if (rname === "gameplay") {
        startGameplay(t);
      } else if (rname === "theend") {
        t.game.requestRoom(i);
        t.game.step();
      }
      expect(t.room()).toBe(rname);
      for (let s = 0; s < 600; s++) {
        t.game.mouseMove(320 + Math.cos(s * 0.1) * 150, 240);
        if (s % 20 === 0 && rname === "gameplay") t.game.mouseDown(1);
        if (s % 20 === 5 && rname === "gameplay") t.game.mouseUp(1);
        if (s % 60 === 0) t.game.keyDown(VK_D);
        if (s % 60 === 20) t.game.keyUp(VK_D);
        if (s % 60 === 30) t.game.keyDown(VK_A);
        if (s % 60 === 50) t.game.keyUp(VK_A);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    startGameplay(t);
    for (let s = 0; s < 20000; s++) {
      if (t.room() === "menu") {
        t.tap(VK_ENTER);
      } else if (t.room() === "intro") {
        t.tap(VK_ENTER);
      } else if (t.room() === "gameplay" && !t.one("objCody") && !t.one("objPlayerEgg")) {
        // Restart mission via menu if player died
        t.tap(VK_ESCAPE);
      }
      t.game.mouseMove(320 + Math.cos(s * 0.08) * 200, 200 + Math.sin(s * 0.08) * 100);
      if (s % 12 === 0 && t.room() === "gameplay") t.game.mouseDown(1);
      if (s % 12 === 4 && t.room() === "gameplay") t.game.mouseUp(1);
      if (s % 80 === 0) t.game.keyDown(VK_D);
      if (s % 80 === 25) t.game.keyUp(VK_D);
      if (s % 80 === 40) t.game.keyDown(VK_A);
      if (s % 80 === 65) t.game.keyUp(VK_A);
      if (s % 90 === 0) t.tap(VK_W);
      t.game.step();
      if (s % 25 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("objCody")).toBe(true);
    expect(t.ended()).toBe(false);
  }, 30000);
});
