import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_X = 88;
const VK_Z = 90;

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

function enterGame(t: ReturnType<typeof play>) {
  // load_music calls room_goto_next() in Create -> menu on first step.
  t.steps(2);
  expect(t.room()).toBe("menu");
  t.tap(VK_ENTER);
  expect(t.room()).toBe("the_start");
}

describe("Saru ga Daisuki", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.roomOrder.length).toBe(12);
  });

  test("it loads music and opens on the menu screen", () => {
    const t = play();
    t.steps(2);
    expect(t.room()).toBe("menu");
    expect(t.one("object34")).toBeDefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts play, movement, jump (X), throwing star (Z), and room transition work", () => {
    const t = play();
    enterGame(t);
    const p = t.one("player")!;
    expect(p).toBeDefined();

    // Let player settle on ground.
    t.steps(20);
    const x0 = p.x;
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Jump with X (player grabs the ceiling), then drop off with Down.
    t.tap(VK_X);
    expect(p.vspeed).toBeLessThan(0);
    t.steps(40);
    t.game.keyDown(40); // VK_DOWN detaches from roof
    t.steps(5);
    t.game.keyUp(40);
    t.steps(25);

    // Throw stars UP (Z + Up) to break both ceiling blocks (object6 at x=48 and x=64).
    const breakablesBefore = t.all("object6").length;
    t.game.keyDown(VK_Z);
    t.game.keyDown(VK_UP);
    t.steps(2);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_Z);
    expect(t.all("throwing_star").length).toBeGreaterThan(0);
    t.steps(60); // destroys object6 at (64,208)
    expect(t.all("object6").length).toBeLessThan(breakablesBefore);

    // Move left under (48,208) and break it too.
    t.game.keyDown(VK_LEFT);
    t.steps(10);
    t.game.keyUp(VK_LEFT);
    t.game.keyDown(VK_Z);
    t.game.keyDown(VK_UP);
    t.steps(2);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_Z);
    t.steps(60); // destroys object6 at (48,208)

    // Center under the 32px opening (x=64), jump into the gap, grab the right lip, climb onto the roof, and walk right onto spikes.
    t.game.keyDown(VK_RIGHT);
    t.steps(6);
    t.game.keyUp(VK_RIGHT);
    t.tap(VK_X);
    t.steps(14);
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    t.game.keyDown(VK_UP);
    t.steps(50);
    t.game.keyUp(VK_UP);
    t.game.keyDown(VK_RIGHT);
    let guard = 0;
    while (t.one("player") && guard++ < 400) t.game.step();
    t.game.keyUp(VK_RIGHT);
    expect(t.one("player")).toBeUndefined();
    expect(t.one("die")).toBeDefined();
    t.steps(160); // die animation_end -> get_kill.alarm[0]=100 -> game_restart -> menu
    expect(t.room()).toBe("menu");
  });

  test("outro runs and restarts back to menu", () => {
    const t = play();
    enterGame(t);
    t.game.globals.flowers = 1;
    t.game.globals.bug = 0;
    const outroIdx = pack.rooms.findIndex((r) => r?.name === "outro");
    t.game.requestRoom(outroIdx);
    t.game.step();
    expect(t.room()).toBe("outro");
    t.steps(500); // alarm[1]=480 calls game_restart() -> load_music -> menu
    expect(t.room()).toBe("menu");
  });

  test("room sweep covers all 12 rooms for 600 steps", () => {
    // Rooms after the_start expect persistent `player` and `get_kill`;
    // `end_room` (which transitions to `outro`) and `outro` expect `global.flowers` and `global.bug`.
    for (const i of pack.roomOrder) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname === "load_music" || rname === "menu") {
        // load_music calls room_goto_next() in object35 Create during start(), landing on menu.
        t.steps(2);
        expect(t.room()).toBe("menu");
      } else {
        enterGame(t);
        if (rname === "end_room" || rname === "outro") {
          t.game.globals.flowers = 0;
          t.game.globals.bug = 0;
        }
        if (rname !== "the_start") {
          t.game.requestRoom(i);
          t.game.step();
        }
        expect(t.room()).toBe(rname);
      }
      for (let s = 0; s < 600; s++) {
        if (s % 50 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 50 === 20) t.game.keyUp(VK_RIGHT);
        if (s % 50 === 25) t.game.keyDown(VK_LEFT);
        if (s % 50 === 45) t.game.keyUp(VK_LEFT);
        if (s % 70 === 0) t.game.keyDown(VK_X);
        if (s % 70 === 3) t.game.keyUp(VK_X);
        if (s % 90 === 0) t.game.keyDown(VK_UP);
        if (s % 90 === 10) t.game.keyUp(VK_UP);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    enterGame(t);
    for (let s = 0; s < 20000; s++) {
      if (t.room() === "menu") t.tap(VK_ENTER);
      if (s % 80 === 0) t.game.keyDown(VK_RIGHT);
      if (s % 80 === 35) t.game.keyUp(VK_RIGHT);
      if (s % 80 === 40) t.game.keyDown(VK_LEFT);
      if (s % 80 === 75) t.game.keyUp(VK_LEFT);
      if (s % 45 === 0) t.game.keyDown(VK_X);
      if (s % 45 === 3) t.game.keyUp(VK_X);
      if (s % 110 === 0) {
        t.game.keyDown(VK_Z);
        t.game.keyDown(VK_RIGHT);
      }
      if (s % 110 === 3) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_Z);
      }
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
