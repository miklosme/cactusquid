import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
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
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, tap, steps, exec, ended: () => ended };
}

function wakeAndDismissIntro(t: ReturnType<typeof play>) {
  t.tap(VK_ENTER);
  // Wait for objWake alarm[0] (120 steps) and sprBedRise animation to spawn objPlayer.
  let guard = 0;
  while (t.all("objPlayer").length === 0 && guard++ < 300) t.game.step();
  // Dismiss the 5 intro messages with UP (reload is 10 steps).
  t.steps(12);
  for (let i = 0; i < 6 && t.all("objMessage").length > 0; i++) {
    t.tap(VK_UP);
    t.steps(2);
  }
}

describe("Stench Mechanics", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("TitleScreen");
    expect(t.names()).toContain("objTitle");
    expect(t.game.windowSize()).toEqual([1024, 480]);
  });

  test("Enter starts play, player wakes up, dismisses dialogue, walks and transitions rooms", () => {
    const t = play();
    wakeAndDismissIntro(t);
    expect(t.room()).toBe("x4y8");
    expect(t.all("objPlayer").length).toBe(1);
    expect(t.all("objMessage").length).toBe(0);

    const player = t.all("objPlayer")[0]!;
    const x0 = player.x;
    t.game.keyDown(VK_RIGHT);
    t.steps(20);
    t.game.keyUp(VK_RIGHT);
    expect(player.x).toBeGreaterThan(x0);

    // Explore (dismissing any triggered dialogue) until exiting x4y8 into an adjacent room.
    let guard = 0;
    while (t.room() === "x4y8" && guard++ < 4000) {
      if (t.all("objMessage").length > 0 && guard % 15 === 0) t.tap(VK_UP);
      if (guard % 200 === 0) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (guard % 200 === 100) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (guard % 70 === 0) t.game.keyDown(VK_UP);
      if (guard % 70 === 25) t.game.keyUp(VK_UP);
      if (guard % 110 === 0) t.game.keyDown(VK_DOWN);
      if (guard % 110 === 30) t.game.keyUp(VK_DOWN);
      t.game.step();
    }
    expect(t.room()).not.toBe("x4y8");
    expect(t.all("objPlayer").length).toBe(1);
  });

  test("entering the ending room and pressing Enter ends the game", () => {
    const t = play();
    t.exec("room_goto(ending);");
    t.steps(2);
    expect(t.room()).toBe("ending");
    expect(t.names()).toContain("objEnding");
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "ending") {
        t.exec("room_goto(ending);");
        t.steps(1);
      } else if (roomName !== "TitleScreen") {
        // Gameplay rooms expect globals from TitleScreen and the persistent objPlayer from x4y8.
        wakeAndDismissIntro(t);
        if (roomName !== "x4y8") {
          t.exec(`room_goto(${roomName});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 25 === 0) { t.game.keyDown(VK_UP); }
        if (s % 25 === 2) { t.game.keyUp(VK_UP); }
        if (s % 55 === 0) { t.game.keyDown(VK_DOWN); }
        if (s % 55 === 10) { t.game.keyUp(VK_DOWN); }
        if (s % 70 === 0) { t.game.keyDown(VK_Z); }
        if (s % 70 === 3) { t.game.keyUp(VK_Z); }
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted exploration without error", () => {
    const t = play(1);
    wakeAndDismissIntro(t);
    const visited = new Set<string>([t.room()]);
    for (let s = 0; s < 20000; s++) {
      if (t.all("objMessage").length > 0 && s % 15 === 0) {
        t.tap(VK_UP);
      }
      if (s % 200 === 0) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
      if (s % 200 === 100) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
      if (s % 70 === 0) t.game.keyDown(VK_UP);
      if (s % 70 === 25) t.game.keyUp(VK_UP);
      if (s % 110 === 0) t.game.keyDown(VK_DOWN);
      if (s % 110 === 30) t.game.keyUp(VK_DOWN);
      t.game.step();
      visited.add(t.room());
      if (t.ended()) break;
    }
    expect(visited.size).toBeGreaterThanOrEqual(2);
  });
});
