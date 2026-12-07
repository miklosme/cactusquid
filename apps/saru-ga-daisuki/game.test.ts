import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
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
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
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
  const hold = (vk: number, n: number) => {
    game.keyDown(vk);
    steps(n);
    game.keyUp(vk);
  };
  const shoot = (dirVk: number) => {
    game.keyDown(VK_Z);
    game.keyDown(dirVk);
    steps(2);
    game.keyUp(dirVk);
    game.keyUp(VK_Z);
    steps(60);
  };
  const walkX = (tx: number, max = 400) => {
    for (let i = 0; i < max; i++) {
      const p = one("player");
      if (!p || Math.abs(p.x - tx) <= 2) break;
      const vk = p.x < tx ? VK_RIGHT : VK_LEFT;
      game.keyDown(vk);
      game.step();
      game.keyUp(vk);
    }
  };
  return { game, gfx, names, all, one, room, tap, steps, hold, shoot, walkX, ended: () => ended };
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

  test("clears the_start by input (breaks blocks, climbs ceiling, activates door button, crosses spikes) into second_room", () => {
    const t = play(1);
    enterGame(t);
    const p = () => t.one("player");
    expect(p()).toBeDefined();
    t.steps(20);

    // Break both ceiling blocks in the_start (x=64 and x=48, y=208).
    const breakablesBefore = t.all("object6").length;
    t.walkX(68);
    t.shoot(VK_UP);
    expect(t.all("object6").length).toBeLessThan(breakablesBefore);
    t.walkX(52);
    t.shoot(VK_UP);

    // Jump up into gap, grab right lip, climb onto top of box, jump left to left wall and climb to ceiling.
    t.walkX(64);
    t.tap(VK_X);
    t.steps(14);
    t.hold(VK_RIGHT, 10);
    t.hold(VK_UP, 60);
    t.hold(VK_RIGHT, 10);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(30);
    t.game.keyUp(VK_LEFT);
    t.hold(VK_UP, 170);

    // Walk right along ceiling to col 17 wall, climb down past it, land on upper platform, climb right wall and hit button.
    t.hold(VK_RIGHT, 120);
    for (let i = 0; i < 60; i++) {
      t.hold(VK_DOWN, 2);
      t.hold(VK_RIGHT, 1);
      if (p()!.x > 266) break;
    }
    t.hold(VK_RIGHT, 40);
    t.steps(30);
    t.hold(VK_RIGHT, 180);
    t.hold(VK_UP, 260);
    t.shoot(VK_LEFT);
    expect(t.one("button")?.image_index).toBe(1);

    // Climb down right wall to row 18, break through the 2-layer BBB barrier, drop down, then cross spikes along the y=304 ceiling.
    t.hold(VK_DOWN, 240);
    t.walkX(344);
    t.shoot(VK_DOWN);
    t.shoot(VK_DOWN);
    t.walkX(328);
    t.shoot(VK_DOWN);
    t.shoot(VK_DOWN);
    t.walkX(336);
    t.steps(50);

    t.walkX(344);
    t.tap(VK_X);
    t.steps(10);
    t.hold(VK_RIGHT, 30);
    t.hold(VK_UP, 60);
    t.hold(VK_RIGHT, 60);
    t.hold(VK_DOWN, 50);
    t.hold(VK_RIGHT, 100);

    expect(t.room()).toBe("second_room");
    expect(p()).toBeDefined();
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("touching spikes spawns die and restarts back to menu", () => {
    const t = play(1);
    enterGame(t);
    t.steps(20);
    t.walkX(68);
    t.shoot(VK_UP);
    t.walkX(52);
    t.shoot(VK_UP);
    t.walkX(64);
    t.tap(VK_X);
    t.steps(14);
    t.hold(VK_RIGHT, 10);
    t.hold(VK_UP, 60);

    t.game.keyDown(VK_RIGHT);
    let guard = 0;
    while (t.one("player") && guard++ < 400) t.game.step();
    t.game.keyUp(VK_RIGHT);
    expect(t.one("player")).toBeUndefined();
    expect(t.one("die")).toBeDefined();
    t.steps(160); // die animation_end -> get_kill.alarm[0]=100 -> game_restart -> menu
    expect(t.room()).toBe("menu");
  });

  test("room sweep (seeded state): covers all 12 rooms for 600 steps", () => {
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
