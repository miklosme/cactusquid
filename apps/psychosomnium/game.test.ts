import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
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

function dismissMessages(t: ReturnType<typeof play>, maxSteps = 300) {
  for (let i = 0; i < maxSteps && t.all("messager").length > 0; i++) {
    if (i % 6 === 0) t.tap(VK_Z);
    else t.game.step();
  }
}

function runPlatformerBot(t: ReturnType<typeof play>, maxSteps: number) {
  const playerParent = pack.objects.findIndex((o) => o?.name === "player");
  const blockParent = pack.objects.findIndex((o) => o?.name === "block");
  const dangerParent = pack.objects.findIndex((o) => o?.name === "dangerous");
  const isChildOf = (objIdx: number, parentIdx: number) => {
    let cur = objIdx;
    while (cur >= 0) {
      if (cur === parentIdx) return true;
      cur = pack.objects[cur]?.parent ?? -100;
    }
    return false;
  };

  const roomsVisited = new Set<string>([t.room()]);
  let deaths = 0;
  let wasDying = false;
  let holdingUp = false;
  let wrappedRoom3 = false;
  let p2Active = false;

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    const dying = t.all("death").some((d) => Number(d.vars.on) !== 0);
    if (dying && !wasDying) deaths++;
    wasDying = dying;
    if (dying) {
      t.game.step();
      continue;
    }
    if (t.all("messager").length > 0) {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      if (s % 4 === 0) t.tap(VK_Z);
      else t.game.step();
      continue;
    }
    const players = t.game.room.all.filter(
      (i) => isChildOf(i.object, playerParent) && Number(i.vars.active) === 1,
    );
    const p = players[0];
    if (!p) {
      t.game.step();
      continue;
    }
    const pName = pack.objects[p.object]!.name;
    if (pName === "P2") p2Active = true;

    // room3's puzzle: walking off the left edge wraps to the right side across the impassable gap.
    if (r === "room3" && p.x > 400) wrappedRoom3 = true;
    const goLeft = r === "room3" && !wrappedRoom3;

    const blocks = t.game.room.all.filter((i) => isChildOf(i.object, blockParent));
    const dangers = t.game.room.all.filter((i) => isChildOf(i.object, dangerParent));
    const hasBlockAt = (cx: number, cy: number) =>
      blocks.some((b) => {
        const spr = pack.sprites[b.sprite_index];
        const w = (spr?.width ?? 32) * Math.abs(b.image_xscale);
        const h = (spr?.height ?? 32) * Math.abs(b.image_yscale);
        return cx >= b.x && cx <= b.x + w && cy >= b.y && cy <= b.y + h;
      });
    const hasDangerNear = (cx: number, cy: number) =>
      dangers.some(
        (d) => cx >= d.x - 10 && cx <= d.x + 42 && cy >= d.y - 10 && cy <= d.y + 42,
      );

    // room0's puzzle: P1 cannot cross the spike wall; dying hands control to P2 on the right side.
    const sacrifice = r === "room0" && pName === "P1";

    const dir = goLeft ? -1 : 1;
    const wallAhead = hasBlockAt(p.x + 18 * dir, p.y) || hasBlockAt(p.x + 18 * dir, p.y - 12);
    const floorAhead = hasBlockAt(p.x + 4 * dir, p.y + 20);
    const dangerAhead =
      !sacrifice && (hasDangerNear(p.x + 22 * dir, p.y) || hasDangerNear(p.x + 22 * dir, p.y + 12));
    const dangerAbove =
      hasDangerNear(p.x, p.y - 32) ||
      hasDangerNear(p.x + 16, p.y - 32) ||
      hasDangerNear(p.x, p.y - 56) ||
      hasDangerNear(p.x + 16, p.y - 56) ||
      hasDangerNear(p.x, p.y - 84) ||
      hasDangerNear(p.x + 16, p.y - 84) ||
      hasDangerNear(p.x, p.y - 112) ||
      hasDangerNear(p.x + 16, p.y - 112);
    const onGround =
      hasBlockAt(p.x, p.y + 18) || hasBlockAt(p.x - 10, p.y + 18) || hasBlockAt(p.x + 10, p.y + 18);

    const blockBelow =
      hasBlockAt(p.x, p.y + 28) ||
      hasBlockAt(p.x, p.y + 52) ||
      hasBlockAt(p.x, p.y + 76) ||
      hasBlockAt(p.x, p.y + 100);
    const safeHereBelow =
      !hasDangerNear(p.x, p.y + 16) && !hasDangerNear(p.x, p.y + 40) && !hasDangerNear(p.x, p.y + 64);
    const dangerRightBelow =
      hasDangerNear(p.x + 26, p.y + 16) ||
      hasDangerNear(p.x + 26, p.y + 40) ||
      hasDangerNear(p.x + 26, p.y + 64) ||
      hasDangerNear(p.x + 26, p.y + 88);
    const islandEndBelow =
      !hasBlockAt(p.x + 24, p.y + 28) &&
      !hasBlockAt(p.x + 24, p.y + 52) &&
      !hasBlockAt(p.x + 24, p.y + 76);
    const dropHere =
      !goLeft && !onGround && blockBelow && safeHereBelow && (dangerRightBelow || (p.vspeed > 0 && islandEndBelow));

    const fallingSpike = dangers.some(
      (d) => d.vspeed > 0 && d.y < p.y + 12 && d.x > p.x - 10 && d.x < p.x + 34,
    );

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    if (goLeft || fallingSpike) t.game.keyDown(VK_LEFT);
    else if (!dropHere) t.game.keyDown(VK_RIGHT);

    const anyCeilingSpike = dangers.some((d) => d.y < p.y - 16 && Math.abs(d.x - p.x) < 64);
    const safeDropAhead =
      anyCeilingSpike &&
      !floorAhead &&
      (hasBlockAt(p.x + 12 * dir, p.y + 52) || hasBlockAt(p.x + 12 * dir, p.y + 84)) &&
      !hasDangerNear(p.x + 12 * dir, p.y + 36);
    const wantUp =
      !goLeft &&
      !fallingSpike &&
      !sacrifice &&
      !dropHere &&
      ((onGround && (wallAhead || (!floorAhead && !safeDropAhead) || dangerAhead)) || (p.vspeed < 0 && !dangerAbove));
    if (wantUp && !holdingUp) {
      t.game.keyDown(VK_UP);
      holdingUp = true;
    } else if (!wantUp && holdingUp) {
      t.game.keyUp(VK_UP);
      holdingUp = false;
    }
    t.game.step();
  }
  t.game.keyUp(VK_LEFT);
  t.game.keyUp(VK_RIGHT);
  if (holdingUp) t.game.keyUp(VK_UP);
  return { roomsVisited, deaths, p2Active };
}

describe("Psychosomnium", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room22 (title splash) and Enter advances into room1", () => {
    const t = play(1);
    expect(t.room()).toBe("room22");
    expect(t.names()).toContain("object28");
    expect(t.game.windowSize()).toEqual([640, 480]);
    t.tap(VK_ENTER);
    // object28 sets alarm[0]=120 before room_goto_next(); pump sets alarm[0]=60 before spawning P1.
    t.steps(125);
    expect(t.room()).toBe("room1");
    expect(t.all("pump").length).toBe(1);
    t.steps(80);
    expect(t.all("P1").length).toBe(1);
  });

  test("scripted player jumps, hands control to P2 in room0, wraps room3, and plays through room7", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    t.steps(210);
    expect(t.room()).toBe("room1");

    const p = t.all("P1")[0]!;
    dismissMessages(t);
    const x0 = p.x;
    const y0 = p.y;

    // Jump with Up.
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    t.steps(30);

    // Walk right and confirm horizontal movement directly.
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Play through room1 -> room2 -> room0 (P1->P2) -> room3 (wrap) -> room4 -> room5 -> room21 -> room6 -> room8 -> room7.
    const res = runPlatformerBot(t, 6000);
    expect(res.p2Active).toBe(true);
    expect(res.deaths).toBeGreaterThan(0);
    for (const r of [
      "room1",
      "room2",
      "room0",
      "room3",
      "room4",
      "room5",
      "room21",
      "room6",
      "room8",
      "room7",
    ]) {
      expect(res.roomsVisited.has(r)).toBe(true);
    }
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: room22, room1, room2, room0, room3 (and more depending on script).
    // Remaining rooms swept with room_goto after room1 initializes global.saveroom and bgm.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room22") {
        // Initialize bgm and globals by entering room1 first, then jump to target room.
        t.tap(VK_ENTER);
        t.steps(125);
        expect(t.room()).toBe("room1");
        if (roomName !== "room1") {
          t.exec(`room_goto(${roomIdx});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 15 === 0) t.tap(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 25) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 12) t.game.keyUp(VK_UP);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted exploration with milestones", () => {
    const t = play(3);
    t.tap(VK_ENTER);
    t.steps(125);
    expect(t.room()).toBe("room1");

    const res = runPlatformerBot(t, 20000);

    expect(t.ended()).toBe(false);
    expect(res.p2Active).toBe(true);
    expect(res.roomsVisited.size).toBeGreaterThanOrEqual(10);
    expect(res.deaths).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
