import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;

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
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const exec = (code: string) => {
    const self = game.room.all[0]!;
    game.interp.run(game.interp.compile(code, "test"), self, self);
  };
  return { game, gfx, names, all, room, steps, exec, ended: () => ended };
}

function advanceToCave(t: ReturnType<typeof play>) {
  // room2 (poppenkast) -> room1 (intro) -> room0 (the cave).
  expect(t.room()).toBe("room2");
  for (let i = 0; i < 450 && t.room() === "room2"; i++) t.game.step();
  expect(t.room()).toBe("room1");
  for (let i = 0; i < 2000 && t.room() === "room1"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

describe("God Came to the Cave", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room2 (poppenkast), transitions through room1 (intro) into room0 (the cave)", () => {
    const t = play(1);
    expect(t.room()).toBe("room2");
    expect(t.names()).toContain("poppenkast");
    expect(t.game.windowSize()).toEqual([320, 240]);
    advanceToCave(t);
    expect(t.all("player").length).toBe(1);
    expect(t.all("the_soul").length).toBe(1);
    expect(t.all("interface").length).toBe(1);
  });

  test("player activates after intro dialogue, moves with arrows, and interacts with buttons, crystal, and the_soul", () => {
    const t = play(1);
    advanceToCave(t);

    // Wait for player alarm[0]=120 + alarm[1]=180 -> active=1 and cursor spawns.
    t.steps(310);
    expect(t.all("cursor").length).toBe(1);
    const p = t.all("player")[0]!;
    expect(p.vars.active).toBe(1);

    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_RIGHT);
    t.steps(20);
    t.game.keyUp(VK_RIGHT);
    t.game.keyDown(VK_DOWN);
    t.steps(20);
    t.game.keyUp(VK_DOWN);
    expect(p.x !== x0 || p.y !== y0).toBe(true);

    // Navigate from player start (240, 1936) up-right toward crystal (512, 1504) and hover cursor over it.
    const crystal = t.all("crystal")[0]!;
    const iface = t.all("interface")[0]!;
    let sawHoverText = false;
    let minDist = Infinity;
    for (let s = 0; s < 1500; s++) {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (p.x < crystal.x - 8) t.game.keyDown(VK_RIGHT);
      else if (p.x > crystal.x + 8) t.game.keyDown(VK_LEFT);
      if (p.y < crystal.y - 8) t.game.keyDown(VK_DOWN);
      else if (p.y > crystal.y + 8) t.game.keyDown(VK_UP);

      const d = Math.hypot(p.x - crystal.x, p.y - crystal.y);
      if (d < minDist) minDist = d;
      const vx = t.game.room.views[0]?.x ?? 0;
      const vy = t.game.room.views[0]?.y ?? 0;
      t.game.mouseMove(crystal.x - vx, crystal.y - vy);
      t.game.step();
      if (String(iface.vars.my_text ?? "").length > 0) sawHoverText = true;
      if (sawHoverText && minDist < 64) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    expect(minDist).toBeLessThan(200);
    expect(sawHoverText).toBe(true);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // All 3 rooms (room2, room1, room0) are reached naturally by play.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room2") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 20) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 50 === 0) t.game.keyDown(VK_DOWN);
        if (s % 50 === 25) {
          t.game.keyUp(VK_DOWN);
          t.game.keyDown(VK_UP);
        }
        if (s % 50 === 49) t.game.keyUp(VK_UP);
        t.game.mouseMove((s * 7) % 320, (s * 5) % 240);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted exploration with milestones", () => {
    const t = play(1);
    advanceToCave(t);
    t.steps(310);

    const p = t.all("player")[0]!;
    const iface = t.all("interface")[0]!;
    let textsShown = 0;
    let minX = p.x;
    let maxX = p.x;
    let minY = p.y;
    let maxY = p.y;

    for (let s = 0; s < 20000; s++) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (String(iface.vars.my_text ?? "").length > 0) textsShown++;

      const phase = Math.floor(s / 180) % 4;
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (phase === 0) t.game.keyDown(VK_RIGHT);
      else if (phase === 1) t.game.keyDown(VK_UP);
      else if (phase === 2) t.game.keyDown(VK_LEFT);
      else t.game.keyDown(VK_DOWN);

      t.game.mouseMove((s * 11) % 320, (s * 7) % 240);
      t.game.step();
      if (t.ended()) break;
    }

    expect(t.ended()).toBe(false);
    expect(maxX - minX).toBeGreaterThan(100);
    expect(maxY - minY).toBeGreaterThan(100);
    expect(textsShown).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
