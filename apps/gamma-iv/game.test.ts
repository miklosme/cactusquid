import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_SPACE = 32;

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

describe("Gamma IV", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on the title screen and transitions automatically to rmLevel1", () => {
    const t = play();
    expect(t.room()).toBe("rmTitle");
    expect(t.names()).toContain("objGamma");
    expect(t.game.windowSize()).toEqual([768, 768]);

    t.steps(350);
    expect(t.room()).toBe("rmLevel1");
    expect(t.all("objPlayer").length).toBe(4);
    expect(t.all("objPickUp").length).toBeGreaterThan(0);
  });

  test("Space turns all four players 90 degrees, and hitting the boundary restarts the room", () => {
    const t = play();
    t.steps(350);
    expect(t.room()).toBe("rmLevel1");

    const p0 = t.all("objPlayer")[0]!;
    const dir0 = p0.direction;
    t.tap(VK_SPACE);
    expect((p0.direction - dir0 + 360) % 360).toBe(270);

    // Let players fly into the boundary -> death -> debris -> room_restart() respawns 4 players.
    let sawDead = false;
    let respawned = false;
    for (let s = 0; s < 500; s++) {
      t.game.step();
      if (t.all("objPlayer").length === 0) sawDead = true;
      if (sawDead && t.all("objPlayer").length === 4) {
        respawned = true;
        break;
      }
    }
    expect(sawDead).toBe(true);
    expect(respawned).toBe(true);
    expect(t.room()).toBe("rmLevel1");
  });

  test("collecting all pickups in rmLevel1 advances to rmLevel2", () => {
    const t = play();
    let guard = 0;
    while (t.room() === "rmTitle" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("rmLevel1");
    // Players spawn at (384, 384) moving at speed 2; pickups are at (384 ± 128, 384 ± 128).
    // After 64 steps each player is aligned with a pickup; one Space turn (-90 deg) steers all 4 into all 4 pickups.
    t.steps(63);
    t.tap(VK_SPACE);
    guard = 0;
    while (t.room() === "rmLevel1" && guard++ < 400) t.game.step();
    expect(t.room()).toBe("rmLevel2");
  });

  test("room sweep: every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "rmTitle") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 45 === 0) t.tap(VK_SPACE);
        t.game.step();
        if (t.ended()) break;
      }
    }
  });

  test("long session: 20000 steps of scripted play without error", () => {
    const t = play(1);
    for (let s = 0; s < 20000; s++) {
      if (s % 67 === 0) t.tap(VK_SPACE);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
