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
const VK_X = 88;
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
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_X, VK_Z, VK_ENTER]) game.keyUp(vk);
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

  // 3. In rmHouse, walk to each required item (objTrash, objRifle, objBeer, objFishingRod) and pick it up with Z.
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

interface BotState {
  pornDir: 1 | -1;
  carTicks: number;
  fishHold: number;
  fishCastIndex: number;
  rouletteHold: number;
  danceMissDone: boolean;
  chickenDieDone: boolean;
  prevPlayerX: number;
  stuckForestTicks: number;
  questionWait: number;
  loseFirstFight: boolean;
  sawContinueRestore: boolean;
}

function makeBotState(loseFirstFight = false): BotState {
  return {
    pornDir: 1,
    carTicks: 0,
    fishHold: 0,
    fishCastIndex: 0,
    rouletteHold: 0,
    danceMissDone: false,
    chickenDieDone: false,
    prevPlayerX: NaN,
    stuckForestTicks: 0,
    questionWait: 0,
    loseFirstFight,
    sawContinueRestore: false,
  };
}

/** Plays one step of whichever Norrland room/minigame/dream is active, purely via keyboard input. */
function stepNorrland(t: Harness, tick: number, visited: Set<string>, st: BotState) {
  const r = t.room();
  visited.add(r);
  if (r !== "rmCar") st.carTicks = 0;

  if (r === "rmMessage") {
    t.clearKeys();
    const msg = t.all("objMessager")[0];
    if (msg && Number(msg.vars.start ?? 1) === 0) {
      t.tap(VK_ENTER);
    } else {
      t.game.step();
    }
    return;
  }

  if (r === "rmForrest1") {
    t.clearKeys();
    const p = t.all("objPlayer")[0];
    if (!p) {
      t.game.step();
      return;
    }
    const level = Number(t.game.globals.level ?? 1);
    const grounded = p.gravity === 0 && p.vspeed === 0;
    if (Math.abs(p.x - st.prevPlayerX) < 0.5) st.stuckForestTicks++;
    else st.stuckForestTicks = 0;
    st.prevPlayerX = p.x;

    const walkToward = (targetX: number, avoidJump = false) => {
      t.game.keyDown(p.x < targetX ? VK_RIGHT : VK_LEFT);
      if (!avoidJump && st.stuckForestTicks >= 4 && grounded) t.game.keyDown(VK_UP);
      t.game.step();
    };

    // 1. Level 3: shake objTwigTree (current_twig starts at 1) and pick up a fallen twig so Level 4 plays rmStartFire.
    if (level === 3 && Number(t.game.globals.twigs ?? 0) === 0) {
      const fallenTwig = t.all("objTwig").find((tw) => Number(tw.vars.on ?? 1) === 0 && tw.gravity === 0);
      if (fallenTwig) {
        if (Math.abs(p.x - fallenTwig.x) <= 24 && grounded) {
          t.tap(VK_DOWN);
          return;
        }
        walkToward(fallenTwig.x);
        return;
      }
      const fallingTwig = t.all("objTwig").find((tw) => tw.gravity > 0);
      if (fallingTwig) {
        t.game.step();
        return;
      }
      const tree = t.all("objTwigTree")[0];
      if (tree && Number(tree.vars.current_twig ?? 1) === 1) {
        if (Math.abs(p.x - tree.x) <= 24 && grounded) {
          t.tap(VK_DOWN);
          return;
        }
        walkToward(tree.x);
        return;
      }
    }

    // 2. Level 6 / Level 26 moose encounters: seek a live moose if needed, then press Down over its corpse.
    const enemyNames = new Set(["objMoose", "objWolf", "objBear", "objBearCub", "objDeer", "objRabbit"]);
    const deadEnemy = t.game.room.all.find(
      (i) => enemyNames.has(pack.objects[i.object]!.name) && Number(i.vars.dead) === 1 && Number(i.vars.meated) === 0,
    );
    if (deadEnemy && (level === 6 || level === 26)) {
      if (Math.abs(p.x - deadEnemy.x) <= 28 && grounded) {
        t.tap(VK_DOWN);
        return;
      }
      walkToward(deadEnemy.x);
      return;
    }
    if ((level === 6 && !visited.has("rmFight")) || (level === 26 && Number(t.game.globals.fucked ?? 0) === 0)) {
      const liveMoose = t.all("objMoose").find((m) => Number(m.vars.dead ?? 0) === 0);
      if (liveMoose) {
        walkToward(liveMoose.x);
        return;
      }
    }

    // 3. Level 13: pick up at least one mushroom so Level 23 plays rmFeed.
    if (level === 13 && Number(t.game.globals.mushrooms ?? 0) === 0) {
      const mush = t.all("objMushroom").sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (mush) {
        if (Math.abs(p.x - mush.x) <= 18 && grounded) {
          t.tap(VK_DOWN);
          return;
        }
        walkToward(mush.x);
        return;
      }
    }

    // 4. Level 18: climb objClimbTree (origin_x=0, width=32*9=288 -> trunk center at x+144) -> rmClimb.
    if (level === 18) {
      const climbTree = t.all("objClimbTree").find((ct) => Number(ct.vars.climbed ?? 0) === 0);
      if (climbTree) {
        const trunkX = climbTree.x + 144;
        if (Math.abs(p.x - trunkX) <= 32 && grounded) {
          t.tap(VK_DOWN);
          return;
        }
        walkToward(trunkX);
        return;
      }
    }

    // 5. Otherwise walk right; jump if stuck on a steep ledge (and never on top of objGoFishing).
    const nearFishing = t.all("objGoFishing").some((f) => Math.abs(f.x - p.x) < 40);
    walkToward(p.x + 1000, nearFishing);
    return;
  }

  if (r === "rmFight") {
    t.clearKeys();
    const punch = t.all("objPlayerPunch")[0];
    if (punch) {
      const dead = Number(punch.vars.dead ?? 0);
      const gameover = Number(punch.vars.gameover ?? 0);
      const dist = Number(punch.vars.distance ?? 1024);
      const wait = Number(punch.vars.wait ?? 0);
      const index = Number(punch.vars.index ?? 0);
      if (dead === 1 && gameover === 0) {
        st.loseFirstFight = false;
        st.sawContinueRestore = true;
        t.tap(VK_Z); // select=0 -> CONTINUE -> game_load("checkpoint")
        return;
      }
      if (!st.loseFirstFight && dead === 0 && wait === 0 && index === 0 && dist < 240 && dist > 80) {
        t.tap(VK_Z); // punch the enemy
        return;
      }
    }
    t.game.step();
    return;
  }

  if (r === "rmStartFire" || r === "rmBeer" || r === "rmPoop" || r === "rmRowBoat" || r === "rmFuck") {
    t.clearKeys();
    if (tick % 2 === 0) t.game.keyDown(VK_Z);
    t.game.step();
    return;
  }

  if (r === "rmPee") {
    t.clearKeys();
    t.game.keyDown(VK_Z);
    t.game.step();
    return;
  }

  if (r === "rmMosquito") {
    t.clearKeys();
    const mosq = t.all("objMosquitoBig")[0];
    if (mosq && mosq.speed > 0 && t.all("objSlap").length === 0) {
      t.tap(VK_Z);
      return;
    }
    t.game.step();
    return;
  }

  if (r === "rmDance") {
    t.clearKeys();
    const drummer = t.all("objDrummer")[0];
    if (drummer) {
      const sprName = pack.sprites[drummer.sprite_index]?.name;
      const idx = drummer.image_index;
      const done = Number(drummer.vars.done ?? 0);
      if (sprName === "sprDrummer") {
        // Deliberately miss once on first entry so rmDrummer is also visited by natural play.
        if (!st.danceMissDone && idx > 0.7 && idx < 1.8) {
          st.danceMissDone = true;
          t.tap(VK_Z);
          return;
        }
        if (st.danceMissDone && done === 0 && (idx > 2.05 || idx < 0.45)) {
          t.tap(VK_Z);
          return;
        }
      }
    }
    t.game.step();
    return;
  }

  if (r === "rmChicken") {
    t.clearKeys();
    const chicken = t.all("objChicken")[0];
    const fire = t.all("objFire")[0];
    if (chicken && fire) {
      if (!st.chickenDieDone) {
        // Fly out the top once so rmChickenDie is visited naturally, then rmChicken restarts.
        if (tick % 2 === 0) t.game.keyDown(VK_Z);
        t.game.step();
        return;
      }
      const amount = Number(fire.vars.amount ?? 1);
      if (amount >= 0.2 && chicken.y > 200 && chicken.vspeed > 0.4) {
        t.tap(VK_Z);
        return;
      }
    }
    t.game.step();
    return;
  }

  if (r === "rmChickenDie") {
    st.chickenDieDone = true;
    t.clearKeys();
    t.game.step();
    return;
  }

  if (r === "rmFeed") {
    t.clearKeys();
    const head = t.all("objHeadEat")[0];
    const food = t.all("objFood")[0];
    if (head && food) {
      if (head.y < food.y - 8) t.game.keyDown(VK_DOWN);
      else if (head.y > food.y + 8) t.game.keyDown(VK_UP);
    }
    t.game.step();
    return;
  }

  if (r === "rmFishes") {
    t.clearKeys();
    if (tick % 40 < 20) t.game.keyDown(VK_RIGHT);
    else t.game.keyDown(VK_LEFT);
    t.game.step();
    return;
  }

  if (r === "rmPorn") {
    t.clearKeys();
    const mast = t.all("objMasturbate")[0];
    if (mast && Number(mast.vars.over ?? 0) === 0) {
      const myY = Number(mast.vars.my_y ?? 0);
      if (myY >= 70) st.pornDir = -1;
      else if (myY <= -70) st.pornDir = 1;
      t.game.keyDown(st.pornDir > 0 ? VK_DOWN : VK_UP);
    }
    t.game.step();
    return;
  }

  if (r === "rmCar") {
    t.clearKeys();
    st.carTicks++;
    const car = t.all("objCar")[0];
    const houses = t.all("objHouse");
    if (car && houses.length > 0) {
      const upcoming = houses
        .filter((h) => h.x > car.x - 40)
        .sort((a, b) => a.x - b.x)[0];
      if (upcoming) {
        if (st.carTicks < 140) {
          // Dodge houses initially to exercise driving.
          if (Math.abs(car.y - upcoming.y) < 90) {
            t.game.keyDown(car.y > 240 ? VK_UP : VK_DOWN);
          }
        } else {
          // Steer into a house so the dream finishes through rmCarCrash.
          if (car.y < upcoming.y - 6) t.game.keyDown(VK_DOWN);
          else if (car.y > upcoming.y + 6) t.game.keyDown(VK_UP);
        }
      }
    }
    t.game.step();
    return;
  }

  if (r === "rmClimb") {
    t.clearKeys();
    t.game.keyDown(VK_UP);
    t.game.step();
    return;
  }

  if (r === "rmBeatYourself") {
    t.clearKeys();
    const beat = t.all("objBeatYourself")[0];
    if (beat && Number(beat.vars.start ?? 0) === 0 && pack.sprites[beat.sprite_index]?.name === "sprBeatYourself") {
      t.tap(VK_Z);
      return;
    }
    t.game.step();
    return;
  }

  if (r === "rmFishing") {
    const hook = t.all("objHook")[0];
    const targets = [35, 55, 75, 95, 115];
    const holdTarget = targets[st.fishCastIndex % targets.length]!;
    if (st.fishHold > 0) {
      if (st.fishHold < holdTarget) {
        t.game.keyDown(VK_Z);
        st.fishHold++;
        t.game.step();
      } else {
        t.game.keyUp(VK_Z);
        st.fishHold = 0;
        st.fishCastIndex++;
        t.game.step();
      }
      return;
    }
    t.clearKeys();
    if (!hook || hook.speed === 0) {
      st.fishHold = 1;
      t.game.keyDown(VK_Z);
    }
    t.game.step();
    return;
  }

  if (r === "rmRoulette") {
    const roll = t.all("objRouletteRoll")[0];
    const roulette = t.all("objRoulette")[0];
    if (st.rouletteHold > 0) {
      if (st.rouletteHold < 4) {
        t.game.keyDown(VK_Z);
        st.rouletteHold++;
      } else {
        t.game.keyUp(VK_Z);
        st.rouletteHold = 0;
      }
      t.game.step();
      return;
    }
    t.clearKeys();
    if (roll || (roulette && Number(roulette.vars.wait ?? 0) === 0)) {
      st.rouletteHold = 1;
      t.game.keyDown(VK_Z);
    }
    t.game.step();
    return;
  }

  if (r === "rmStabHead") {
    t.clearKeys();
    const knife = t.all("objKnife")[0];
    if (knife && Number(knife.vars.done ?? 0) === 0) {
      t.tap(VK_LEFT);
      return;
    }
    t.game.step();
    return;
  }

  if (r === "rmQuestions") {
    t.clearKeys();
    const face = t.all("objAngerFace")[0];
    if (face && Number(face.vars.my_y ?? 0) <= 0) {
      if (st.questionWait > 0) {
        st.questionWait--;
        t.game.step();
        return;
      }
      const q = Number(face.vars.my_question ?? 0);
      if (q < 9) {
        t.game.keyType(89, "y");
        t.game.keyType(69, "e");
        t.game.keyType(83, "s");
        t.tap(VK_ENTER);
        st.questionWait = 12;
        return;
      }
      if (q === 9) {
        t.tap(VK_ENTER);
        st.questionWait = 12;
        return;
      }
    }
    t.game.step();
    return;
  }

  // Passive cutscene rooms (rmFallAsleep, rmDrummer, rmDrummerAngry, rmChickenFinish, rmCarCrash, rmEnd, etc.)
  t.clearKeys();
  t.game.step();
}

describe("Norrland", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("rifle firing and manual X + Up/Left/Right/Down bolt reload work by input", () => {
    const t = play(1);
    const visited = new Set<string>();
    playIntoForest(t, visited);
    t.steps(3);
    expect(Number(t.game.globals.ammo)).toBe(4);

    // Fire one shot: press then release Z.
    t.game.keyDown(VK_Z);
    t.steps(3);
    t.game.keyUp(VK_Z);
    t.steps(2);
    expect(Number(t.game.globals.ammo)).toBe(3);

    // Reload with X held: Up (0->2), Left (2->4, sets back=1), Right (4->2), Down (2->0, ammo=4).
    t.game.keyDown(VK_X);
    t.steps(10);
    t.tap(VK_UP);
    t.steps(12);
    t.tap(VK_LEFT);
    t.steps(12);
    t.tap(VK_RIGHT);
    t.steps(12);
    t.tap(VK_DOWN);
    t.steps(12);
    t.game.keyUp(VK_X);
    expect(Number(t.game.globals.ammo)).toBe(4);
  });

  test("natural playthrough by input visits every minigame and dream and reaches rmEnd", () => {
    const t = play(1);
    const visited = new Set<string>();
    const st = makeBotState(true);

    expect(t.room()).toBe("rmStart");
    expect(t.names()).toContain("objMoosehead");
    expect(t.game.windowSize()).toEqual([1024, 480]);

    playIntoForest(t, visited);

    // Entering rmForrest1 arms alarm[0]=1 on objPlayer, which calls game_save("checkpoint").
    t.steps(3);
    expect(t.game.files.fileExists("checkpoint")).toBe(true);
    expect(Number(t.game.globals.level)).toBe(1);

    let caughtFish = false;
    let tick = 0;
    while (t.room() !== "rmEnd" && tick < 45_000 && !t.ended()) {
      stepNorrland(t, tick++, visited, st);
      if (Number(t.game.globals.fishes ?? 0) > 0) caughtFish = true;
    }
    t.clearKeys();
    visited.add(t.room());
    expect(t.room()).toBe("rmEnd");
    expect(t.all("objEnd").length).toBe(1);
    expect(Number(t.game.globals.level)).toBe(28);
    expect(st.sawContinueRestore).toBe(true);
    expect(caughtFish).toBe(true);
    expect(t.ended()).toBe(false);

    // Every single room in the pack (all 33 rooms, every minigame, dream, and ending) was reached by input.
    const allPackRooms = pack.roomOrder.map((i) => pack.rooms[i]!.name);
    expect(visited).toEqual(new Set(allPackRooms));

    // Run rmEnd for 300 steps to verify the ending loops cleanly without error.
    t.steps(300);
    expect(t.room()).toBe("rmEnd");
    expect(t.ended()).toBe(false);
  }, 60000);

  test("room sweep (seeded): every room in the pack runs 600 steps of mixed input without error", () => {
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
});
