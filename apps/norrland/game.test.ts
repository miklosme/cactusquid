import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack } from "@cactusquid/runner";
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
  const storage = new MemoryStorage();
  let ended = false;
  const game = new Game(pack, { gfx, storage, seed, onEnd: () => (ended = true) });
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
  const clearKeys = () => {
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_ENTER]) game.keyUp(vk);
  };
  return { game, gfx, storage, names, all, room, tap, steps, clearKeys, ended: () => ended };
}

type Harness = ReturnType<typeof play>;

/** Advances from rmStart -> rmTitleScreen -> rmHouse -> picks up all items -> rmCarGo -> rmForrest1. */
function playIntoForest(t: Harness, visited: Set<string>) {
  visited.add(t.room());
  // 1. Wait for objMoosehead intro in rmStart to finish and reach rmTitleScreen.
  let guard = 0;
  while (t.room() === "rmStart" && guard++ < 600) t.game.step();
  expect(t.room()).toBe("rmTitleScreen");
  visited.add(t.room());

  // 2. Press Enter on rmTitleScreen to enter rmHouse.
  t.tap(VK_ENTER);
  expect(t.room()).toBe("rmHouse");
  visited.add(t.room());

  // 3. In rmHouse, walk to each required item (objTrash, objRifle, objFishingRod) and pick it up with Z.
  const dismissMessage = () => {
    if (t.room() !== "rmMessage") return;
    visited.add("rmMessage");
    t.steps(12);
    t.tap(VK_ENTER);
    t.steps(2);
  };

  for (const targetName of ["objTrash", "objRifle", "objBeer", "objFishingRod"]) {
    let g = 0;
    while (t.all(targetName).length > 0 && g++ < 600) {
      dismissMessage();
      const player = t.all("objPlayerHouse")[0];
      const target = t.all(targetName)[0];
      if (!player || !target) break;
      t.clearKeys();
      if (Math.abs(player.x - target.x) <= 10) {
        t.tap(VK_Z);
        t.steps(2);
        dismissMessage();
      } else if (player.x < target.x) {
        t.game.keyDown(VK_RIGHT);
        t.game.step();
      } else {
        t.game.keyDown(VK_LEFT);
        t.game.step();
      }
    }
    t.clearKeys();
    dismissMessage();
    expect(t.all(targetName).length).toBe(0);
  }

  // Wait for "NATURE'S CALLING" message (~180 steps), dismiss it, then walk right out of rmHouse.
  guard = 0;
  while (t.room() === "rmHouse" && guard++ < 400) {
    t.game.step();
    if (t.room() === "rmMessage") {
      dismissMessage();
      break;
    }
  }
  expect(t.room()).toBe("rmHouse");

  t.game.keyDown(VK_RIGHT);
  guard = 0;
  while (t.room() === "rmHouse" && guard++ < 400) t.game.step();
  t.game.keyUp(VK_RIGHT);
  expect(t.room()).toBe("rmCarGo");
  visited.add(t.room());

  // Wait for rmCarGo driving animation to reach rmForrest1.
  guard = 0;
  while (t.room() === "rmCarGo" && guard++ < 400) t.game.step();
  expect(t.room()).toBe("rmForrest1");
  visited.add(t.room());
}

/** Plays one step of whatever minigame/message/forest room is currently active, pushing rightward progress. */
function stepAutoPlay(t: Harness, tick: number, visited: Set<string>, opts?: { loseFight?: boolean }) {
  const r = t.room();
  visited.add(r);
  t.clearKeys();

  if (r === "rmMessage") {
    if (tick % 15 === 0) t.game.keyDown(VK_ENTER);
    t.game.step();
    return;
  }

  if (r === "rmForrest1") {
    t.game.keyDown(VK_RIGHT);
    // Periodically jump to get over steep terrain ledges
    if (tick % 35 === 0) t.game.keyDown(VK_UP);
    t.game.step();
    return;
  }

  if (r === "rmFight") {
    const punch = t.all("objPlayerPunch")[0];
    if (punch) {
      const dead = Number(punch.vars.dead ?? 0);
      const gameover = Number(punch.vars.gameover ?? 0);
      const dist = Number(punch.vars.distance ?? 1024);
      if (dead === 1 && gameover === 0) {
        t.game.keyDown(VK_Z); // select=0 -> CONTINUE -> game_load("checkpoint")
      } else if (!opts?.loseFight && dead === 0 && dist < 240 && dist > 60) {
        t.game.keyDown(VK_Z); // punch the enemy!
      }
    }
    t.game.step();
    return;
  }

  if (r === "rmBeer" || r === "rmPoop" || r === "rmStartFire" || r === "rmMosquito" || r === "rmPee") {
    if (tick % 2 === 0) t.game.keyDown(VK_Z);
    t.game.step();
    return;
  }

  if (r === "rmDance" || r === "rmChicken" || r === "rmCar" || r === "rmFishes" || r === "rmFeed") {
    if (tick % 4 === 0) t.game.keyDown(VK_Z);
    if (tick % 20 < 10) t.game.keyDown(VK_UP);
    else t.game.keyDown(VK_DOWN);
    t.game.step();
    return;
  }

  // Fallback for cutscenes / other minigames (rmFallAsleep, rmDrummer, rmDrummerAngry, etc.)
  if (tick % 10 === 0) t.game.keyDown(VK_Z);
  t.game.step();
}

describe("Norrland", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("natural playthrough: intro -> title -> house -> forest checkpoint -> minigames -> death & Continue restore -> win fight -> level 7+", () => {
    const t = play(1);
    const visited = new Set<string>();

    expect(t.room()).toBe("rmStart");
    expect(t.names()).toContain("objMoosehead");
    expect(t.game.windowSize()).toEqual([1024, 480]);

    playIntoForest(t, visited);

    // Entering rmForrest1 arms alarm[0]=1 on objPlayer, which calls game_save("checkpoint").
    t.steps(3);
    expect(t.game.files.fileExists("checkpoint")).toBe(true);
    expect(Number(t.game.globals.level)).toBe(1);

    // Firing the rifle with Z (press then release) decrements global.ammo.
    const ammoBefore = Number(t.game.globals.ammo);
    expect(ammoBefore).toBeGreaterThan(0);
    t.game.keyDown(VK_Z);
    t.steps(3);
    t.game.keyUp(VK_Z);
    t.steps(2);
    expect(Number(t.game.globals.ammo)).toBe(ammoBefore - 1);

    // Play forward through levels 1 -> 6, hitting rmMosquito, rmFallAsleep/rmDance, rmBeer, and rmFight (moose)!
    let enteredFight = false;
    let tick = 0;
    while (!enteredFight && tick < 9000) {
      stepAutoPlay(t, tick++, visited, { loseFight: true });
      if (t.room() === "rmFight") enteredFight = true;
    }
    expect(enteredFight).toBe(true);
    expect(Number(t.game.globals.level)).toBe(6);
    expect(visited.has("rmMosquito")).toBe(true);
    expect(visited.has("rmFallAsleep")).toBe(true);
    expect(visited.has("rmDance")).toBe(true);
    expect(visited.has("rmBeer")).toBe(true);

    // Lose the fight deliberately and wait for GAME OVER, then press Z on CONTINUE to invoke game_load("checkpoint")!
    let sawGameOver = false;
    for (let i = 0; i < 300 && t.room() === "rmFight"; i++) {
      const punch = t.all("objPlayerPunch")[0];
      if (punch && Number(punch.vars.dead) === 1 && Number(punch.vars.gameover) === 0) {
        sawGameOver = true;
        t.tap(VK_Z); // CONTINUE -> game_load("checkpoint")
        break;
      }
      t.game.step();
    }
    expect(sawGameOver).toBe(true);
    // game_load("checkpoint") restored rmForrest1 at level 6 with objPlayer back near the start of the level!
    expect(t.room()).toBe("rmForrest1");
    expect(Number(t.game.globals.level)).toBe(6);
    expect(t.all("objPlayer").length).toBe(1);

    // Now play forward again, win the moose fight, and advance past level 6 into level 7 (rmPoop) and level 8!
    let wonFight = false;
    for (let i = 0; i < 6000 && Number(t.game.globals.level) < 8; i++) {
      if (t.room() === "rmFight") {
        const punch = t.all("objPlayerPunch")[0];
        if (punch && Number(punch.vars.punched) === 2) wonFight = true;
      }
      stepAutoPlay(t, tick++, visited, { loseFight: false });
    }
    expect(wonFight).toBe(true);
    expect(Number(t.game.globals.level)).toBeGreaterThanOrEqual(8);
    expect(visited.has("rmPoop")).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("room sweep: every room in the pack runs 600 steps of mixed input without error", () => {
    // Rooms reached by natural play above:
    //   rmStart, rmTitleScreen, rmHouse, rmMessage, rmCarGo, rmForrest1, rmMosquito,
    //   rmFallAsleep, rmDance, rmDrummer, rmDrummerAngry, rmBeer, rmFight, rmPoop.
    // Remaining rooms swept below with initialized globals from rmTitleScreen/rmStart:
    //   rmQuestions, rmPee, rmPorn, rmRowBoat, rmStartFire, rmFishing, rmFeed, rmClimb,
    //   rmBeatYourself, rmCarCrash, rmFishes, rmChicken, rmChickenDie, rmChickenFinish,
    //   rmRoulette, rmCar, rmStabHead, rmFuck, rmEnd.
    for (const roomIdx of pack.roomOrder) {
      const rdef = pack.rooms[roomIdx]!;
      const t = play(1);
      // Seed the globals set by rmStart / rmTitleScreen creation code so isolated rooms have valid state.
      t.game.globals.time = 0;
      t.game.globals.text = "TEST";
      t.game.globals.subtext = "TEST";
      t.game.globals.my_room = pack.rooms.findIndex((r) => r?.name === "rmForrest1");
      t.game.globals.last_y = 416;
      t.game.globals.meat = 4;
      t.game.globals.mushrooms = 5;
      t.game.globals.twigs = 2;
      t.game.globals.fishes = 3;
      t.game.globals.ammo = 4;
      t.game.globals.level = 1;
      t.game.globals.day = 0;
      t.game.globals.fucked = 0;
      t.game.globals.tries = 2;
      t.game.globals.wait = 3;
      t.game.globals.enemy = pack.sprites.findIndex((s) => s?.name === "sprMooseAttack");

      t.game.requestRoom(roomIdx);
      t.game.step();
      expect(t.room()).toBe(rdef.name);

      for (let i = 0; i < 600 && !t.ended(); i++) {
        if (i % 60 === 0) t.game.keyDown(VK_RIGHT);
        if (i % 60 === 30) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
        if (i % 60 === 59) t.game.keyUp(VK_LEFT);
        if (i % 17 === 0) t.game.keyDown(VK_Z);
        if (i % 17 === 3) t.game.keyUp(VK_Z);
        if (i % 29 === 0) t.game.keyDown(VK_UP);
        if (i % 29 === 4) t.game.keyUp(VK_UP);
        if (i % 43 === 0) t.game.keyDown(VK_ENTER);
        if (i % 43 === 2) t.game.keyUp(VK_ENTER);
        t.game.step();
      }
      t.clearKeys();
    }
  });

  test("long session: 20,000+ steps of scripted play reaches multiple levels and minigames without error", () => {
    const t = play(3);
    const visited = new Set<string>();
    playIntoForest(t, visited);

    let maxLevel = 1;
    let totalSteps = 0;
    while (totalSteps < 20_000 && !t.ended()) {
      stepAutoPlay(t, totalSteps, visited, { loseFight: false });
      const lvl = Number(t.game.globals.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      totalSteps++;
    }

    expect(totalSteps).toBe(20_000);
    expect(t.ended()).toBe(false);
    expect(maxLevel).toBeGreaterThanOrEqual(8);
    expect(visited.size).toBeGreaterThanOrEqual(10);
    expect(t.game.files.fileExists("checkpoint")).toBe(true);
  });
});
