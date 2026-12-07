import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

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
  const click = (x: number, y: number) => {
    game.mouseMove(x, y);
    game.step();
    game.mouseDown(1);
    game.step();
    game.mouseUp(1);
    game.step();
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, click, steps, ended: () => ended };
}

function enterGameJam(t: ReturnType<typeof play>) {
  t.click(320, 240);
  let guard = 0;
  while (t.room() === "rmDenmark" && guard++ < 500) t.game.step();
}

describe("Nordic Game Jam: The Game", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(9);
  });

  test("it opens on the Danish flag title screen", () => {
    const t = play();
    expect(t.room()).toBe("rmDenmark");
    expect(t.one("sprDanishFlag")).toBeDefined();
    expect(t.one("objSurfacer")).toBeDefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("clicking the title enters rmGameJam and activities work", () => {
    const t = play();
    enterGameJam(t);
    expect(t.room()).toBe("rmGameJam");
    t.steps(15); // wait=10 on interactive objects

    // Register first
    const reg = t.one("objRegistration")!;
    t.click(reg.x + 10, reg.y + 8);
    expect(t.game.globals.reg).toBe(1);

    // Enter Auditorium -> rmCostikyan -> rmKeita -> back to rmGameJam with theme=1
    const aud = t.one("objAuditorium")!;
    t.click(aud.x + 10, aud.y + 10);
    expect(t.room()).toBe("rmCostikyan");
    let guard = 0;
    while (t.room() === "rmCostikyan" && guard++ < 2000) t.game.step();
    expect(t.room()).toBe("rmKeita");
    guard = 0;
    while (t.room() === "rmKeita" && guard++ < 5000) t.game.step();
    expect(t.room()).toBe("rmGameJam");
    expect(t.game.globals.theme).toBe(1);

    // Cafeteria -> rmMenu -> rmFood -> exit back to rmGameJam
    t.steps(15);
    const cafe = t.one("objCafeteria")!;
    t.click(cafe.x + 10, cafe.y + 10);
    expect(t.room()).toBe("rmMenu");
    t.steps(15);
    t.click(320, 240);
    expect(t.room()).toBe("rmFood");

    // Stack falling food at x=320 until the sandwich reaches the top and returns to rmGameJam
    t.game.mouseMove(320, 240);
    guard = 0;
    while (t.room() === "rmFood" && guard++ < 1500) t.game.step();
    expect(t.room()).toBe("rmGameJam");
    t.steps(15);
    const table = t.one("objTable")!;
    t.click(table.x + 10, table.y + 8);
    expect(t.room()).toBe("rmWorkingBeer");

    // Hold left click on objComputer to increase progress
    const comp = t.one("objComputer")!;
    const p0 = Number(t.game.globals.progress);
    t.game.mouseMove(comp.x + 16, comp.y + 16);
    t.game.mouseDown(1);
    t.steps(20);
    t.game.mouseUp(1);
    expect(Number(t.game.globals.progress)).toBeGreaterThan(p0);
  });

  test("finishing progress reaches rmEnd and ends the game", () => {
    const t = play();
    enterGameJam(t);
    t.steps(15);
    t.game.globals.theme = 1;
    t.game.globals.progress = 1;
    const table = t.one("objTable")!;
    t.click(table.x + 10, table.y + 8);
    expect(t.room()).toBe("rmWorkingBeer");
    const comp = t.one("objComputer")!;
    t.click(comp.x + 16, comp.y + 16);
    expect(t.room()).toBe("rmEnd");
    expect(t.ended()).toBe(true);
  });

  test("room sweep covers all 9 rooms for 600 steps", () => {
    for (let i = 0; i < pack.rooms.length; i++) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname !== "rmDenmark") {
        t.game.requestRoom(i);
        t.game.step();
      }
      expect(t.room()).toBe(rname);
      if (rname === "rmEnd") {
        // objEnd Create runs the ending sequence and calls game_end().
        expect(t.ended()).toBe(true);
        continue;
      }
      for (let s = 0; s < 600; s++) {
        t.game.mouseMove((s * 17) % 640, (s * 13) % 480);
        if (s % 40 === 0) t.game.mouseDown(1);
        if (s % 40 === 5) t.game.mouseUp(1);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    enterGameJam(t);
    t.steps(15);
    t.game.globals.theme = 1;
    const table = t.one("objTable")!;
    t.click(table.x + 10, table.y + 8);
    expect(t.room()).toBe("rmWorkingBeer");
    const comp = t.one("objComputer")!;
    t.game.mouseMove(comp.x + 16, comp.y + 16);
    for (let s = 0; s < 20000; s++) {
      // Alternate working on the computer (keeping progress < 0.99 so game doesn't end early) and moving mouse.
      if (s % 20 === 0 && Number(t.game.globals.progress) < 0.95) t.game.mouseDown(1);
      if (s % 20 === 10) t.game.mouseUp(1);
      t.game.step();
    }
    expect(Number(t.game.globals.progress)).toBeGreaterThan(0.1);
    expect(t.ended()).toBe(false);
  });
});
