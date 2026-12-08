import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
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
  const one = (name: string): Instance | undefined => all(name)[0];
  const ted = (): Instance | undefined => one("tedfuzz");
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const releaseMove = () => {
    game.keyUp(VK_UP);
    game.keyUp(VK_DOWN);
    game.keyUp(VK_LEFT);
    game.keyUp(VK_RIGHT);
    game.keyUp(VK_Z);
  };
  return { game, gfx, names, all, one, ted, room, tap, steps, releaseMove, ended: () => ended };
}

function gmAngle(x1: number, y1: number, x2: number, y2: number): number {
  return ((Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI + 360) % 360;
}

function angleDiff(target: number, current: number): number {
  return (((target - current) % 360) + 540) % 360 - 180;
}

/**
 * Steers Ted toward `(tx, ty)` using only arrow keys.
 * Returns the remaining angular error in degrees.
 */
function steerToward(
  t: ReturnType<typeof play>,
  ted: Instance,
  tx: number,
  ty: number,
  walk: boolean,
): number {
  const want = gmAngle(ted.x, ted.y, tx, ty);
  const diff = angleDiff(want, ted.direction);
  if (diff > 3) {
    t.game.keyDown(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
  } else if (diff < -3) {
    t.game.keyDown(VK_RIGHT);
    t.game.keyUp(VK_LEFT);
  } else {
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
  }
  if (walk && Math.abs(diff) < 35) {
    t.game.keyDown(VK_UP);
  } else {
    t.game.keyUp(VK_UP);
  }
  t.game.keyUp(VK_DOWN);
  return diff;
}

/** Picks a target outside the nearest safe room edge so Ted wraps into a new jungle room. */
function chooseSafeExitTarget(t: ReturnType<typeof play>, ted: Instance): [number, number] {
  const hazards = [...t.all("fire2"), ...t.all("bee"), ...t.all("dino"), ...t.all("Giant_Jed")];
  const candidates: [number, number][] = [
    [-40, ted.y],
    [680, ted.y],
    [ted.x, -40],
    [ted.x, 520],
    [-40, 60],
    [680, 60],
    [-40, 420],
    [680, 420],
  ];
  let best = candidates[0]!;
  let bestScore = -Infinity;
  for (const [cx, cy] of candidates) {
    const d = Math.hypot(cx - ted.x, cy - ted.y);
    let score = -d;
    for (const h of hazards) {
      // Sample 6 points along the segment from Ted to the exit candidate.
      for (let k = 1; k <= 6; k++) {
        const px = ted.x + ((cx - ted.x) * k) / 6;
        const py = ted.y + ((cy - ted.y) * k) / 6;
        const hd = Math.hypot(px - h.x, py - h.y);
        if (hd < 90) score -= (90 - hd) * 40;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = [cx, cy];
    }
  }
  return best;
}

/** Moves Ted off the nearest safe room edge (backing up with Down if facing away) to wrap rooms. */
function exitRoomSafely(t: ReturnType<typeof play>, ted: Instance) {
  const [ex, ey] = chooseSafeExitTarget(t, ted);
  const want = gmAngle(ted.x, ted.y, ex, ey);
  const diff = angleDiff(want, ted.direction);
  if (Math.abs(diff) > 135) {
    // Already facing away from the nearest edge: step backward with Down without turning around.
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyDown(VK_DOWN);
  } else {
    steerToward(t, ted, ex, ey, true);
  }
}

/** Minimum distance from point `(px, py)` to segment `(x1, y1)-(x2, y2)`. */
function segDist(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const u = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy));
}

describe("Ted's Wet Adventure", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.objects.length).toBe(27);
    expect(pack.sprites.length).toBe(27);
    expect(pack.atlas.length).toBe(1);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("room1");
    expect(t.names()).toEqual(expect.arrayContaining(["title", "by_cactus", "rain", "grass"]));
    expect(t.ted()).toBeUndefined();
    expect(t.gfx.quads).toBeGreaterThan(3);
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts the game, and Ted speaks before he can walk", () => {
    const t = play();
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");
    const ted = t.ted()!;
    expect(ted.vars.message).toBe("Ted: Where's the my#bananas?");
    const start = ted.x;

    t.game.keyDown(VK_UP);
    t.steps(100);
    expect(ted.x).toBe(start);
    // The message lasts 180 steps; after it Ted walks 3 pixels a step in the direction he faces.
    t.steps(100);
    expect(ted.vars.active).toBe(1);
    t.steps(10);
    const x = ted.x;
    t.steps(10);
    expect(ted.x - x).toBe(30);
    expect(ted.y).toBe(ted.ystart);
  });

  test("walking off the edge wraps Ted around into a new jungle", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(181);
    t.game.keyDown(VK_UP);
    const ted = t.ted()!;
    let guard = 0;
    while (ted.vars.rooms === 0 && guard++ < 1000) t.game.step();
    expect(ted.vars.rooms).toBe(1);
    expect(t.room()).toBe("room0");
    // Ted is persistent and the room is too: he must come through the restart exactly once.
    expect(t.all("tedfuzz")).toEqual([ted]);
    expect(ted.x).toBeLessThan(100);
    expect(t.all("rain").length).toBe(1);
  });

  test("Escape restarts from the game and quits from the title", () => {
    const t = play();
    t.tap(VK_ENTER);
    t.steps(30);
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("room1");
    expect(t.ted()).toBeUndefined();
    expect(t.ended()).toBe(false);
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);
    expect(t.game.ended).toBe(true);
  });

  test("plays the full story by input through all encounters, Giant Jed boss fight, and ending credits", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    expect(t.room()).toBe("room0");

    const progressMilestones = new Set<number>([0]);
    const seenObjects = new Set<string>();
    const seenMessages = new Set<string>();
    let sawDeadSprite = false;
    let sawEndText = false;

    const corners: [number, number][] = [
      [110, 110],
      [530, 110],
      [530, 370],
      [110, 370],
    ];

    for (let step = 0; step < 60000; step++) {
      const ted = t.ted();
      if (!ted) break;

      const prog = Number(ted.vars.progress ?? 0);
      progressMilestones.add(prog);
      const msg = String(ted.vars.message ?? "");
      if (msg) seenMessages.add(msg);
      for (const n of t.names()) seenObjects.add(n);

      if (t.one("end_text")) {
        sawEndText = true;
        if (ted.sprite_index === 21) sawDeadSprite = true;
        t.releaseMove();
        break;
      }

      // While Ted is talking or dying (active === 0), wait without moving.
      if (Number(ted.vars.active) === 0 || Number(ted.vars.dead) > 0) {
        t.releaseMove();
        t.game.step();
        continue;
      }

      const nuts = Number(ted.vars.nuts ?? 0);
      const jed = t.one("Giant_Jed");
      const froogle = t.one("Froogle");
      const lake = t.one("lake");
      const tarry = t.one("Tarry");
      const disk = t.one("bootdisk");
      const note = t.one("note");
      const ped = t.one("Ped");
      const zed = t.one("Zed");
      const fire2s = t.all("fire2");
      const bees = t.all("bee");
      const dinos = t.all("dino");
      const looseNuts = t.all("coconut").filter((c) => c.speed === 0);
      const ghostBananas = t.all("ghost_banana");

      // Priority 1: Boss fight with Giant Jed (needs 11 coconuts to destroy him).
      if (jed) {
        const needed = Number(jed.vars.energie ?? 10) + 1;
        if (nuts < needed) {
          // Not enough coconuts yet — leave the room safely and farm more coconuts.
          exitRoomSafely(t, ted);
          t.game.step();
          continue;
        }
        const dist = Math.hypot(jed.x - ted.x, jed.y - ted.y);
        if (dist < 175) {
          // Kite to a safe corner that never cuts across Giant Jed.
          let bestCorner = corners[0]!;
          let bestScore = -Infinity;
          for (const c of corners) {
            const dJed = Math.hypot(c[0] - jed.x, c[1] - jed.y);
            const clear = segDist(ted.x, ted.y, c[0], c[1], jed.x, jed.y);
            const score = dJed + (clear < 140 ? (clear - 140) * 10 : 0) - Math.hypot(c[0] - ted.x, c[1] - ted.y) * 0.3;
            if (score > bestScore) {
              bestScore = score;
              bestCorner = c;
            }
          }
          steerToward(t, ted, bestCorner[0], bestCorner[1], true);
          t.game.step();
          continue;
        }
        // Safe distance: turn to face Giant Jed and fire coconuts (11 hits defeat him).
        const diff = steerToward(t, ted, jed.x, jed.y, false);
        if (Math.abs(diff) <= 5 && step % 3 === 0) {
          t.game.keyDown(VK_Z);
          t.game.step();
          t.game.keyUp(VK_Z);
        } else {
          t.game.step();
        }
        continue;
      }

      // Priority 2: Froogle encounter (after touching lake, wait at (320, 420) for Froogle to arrive).
      if (froogle) {
        const d = Math.hypot(320 - ted.x, 420 - ted.y);
        if (d > 14) {
          steerToward(t, ted, 320, 420, true);
        } else {
          t.releaseMove();
        }
        t.game.step();
        continue;
      }

      // Priority 3: Story NPCs/items in the current room.
      const storyTarget =
        (prog === 0 && tarry) ||
        (prog === 1 && disk && disk.image_index === 0 ? disk : undefined) ||
        (prog === 2 && tarry) ||
        (prog === 3 && note) ||
        (prog === 4 && ped) ||
        (prog === 5 && zed) ||
        (prog === 6 && lake && Number(lake.vars.hit) === 0 ? lake : undefined);

      if (storyTarget) {
        const d = Math.hypot(storyTarget.x - ted.x, storyTarget.y - ted.y);
        if (d > 12) {
          steerToward(t, ted, storyTarget.x, storyTarget.y, true);
        } else {
          t.releaseMove();
        }
        t.game.step();
        continue;
      }

      // Priority 4: Avoid fire2/bee/dino rooms immediately by exiting safely.
      if (fire2s.length > 0 || bees.length > 0 || dinos.length > 0) {
        exitRoomSafely(t, ted);
        t.game.step();
        continue;
      }

      // Priority 6: Touch a ghost_banana once so its dialogue encounter is exercised.
      if (Number(ted.vars.bananad) === 0 && ghostBananas.length > 0) {
        const gb = ghostBananas[0]!;
        steerToward(t, ted, gb.x, gb.y, true);
        t.game.step();
        continue;
      }

      // Priority 7: Collect loose coconuts whenever we have fewer than 20 nuts (need 11 for Giant Jed + spares).
      if (nuts < 20 && looseNuts.length > 0) {
        const nearest = looseNuts
          .filter((c) => c.x > 25 && c.x < 615 && c.y > 25 && c.y < 455)
          .sort((a, b) => Math.hypot(a.x - ted.x, a.y - ted.y) - Math.hypot(b.x - ted.x, b.y - ted.y))[0];
        if (nearest) {
          steerToward(t, ted, nearest.x, nearest.y, true);
          t.game.step();
          continue;
        }
      }

      // Default: Walk off the nearest safe room edge to advance rooms and roll the next encounter.
      exitRoomSafely(t, ted);
      t.game.step();
    }

    // Assert every story milestone (progress 0 -> 8), boss defeat, and dead Ted + end_text spawn!
    for (let p = 0; p <= 8; p++) expect(progressMilestones.has(p)).toBe(true);
    for (const obj of [
      "Tarry",
      "bootdisk",
      "note",
      "Ped",
      "Zed",
      "lake",
      "Froogle",
      "Giant_Jed",
      "Ped_head",
      "Zed_head",
      "coconut",
      "flower",
      "ghost_banana",
      "blood",
      "fire",
      "end_text",
    ]) {
      expect(seenObjects.has(obj)).toBe(true);
    }
    expect(seenMessages.has("Ted: It's a ghost banana!#Waaaah!")).toBe(true);
    expect(seenMessages.has("Tedfuzz: Take that!#You dang dirty ape!!")).toBe(true);
    expect(sawDeadSprite).toBe(true);
    expect(sawEndText).toBe(true);

    // Let the ending credits scroll all the way from y=480 to y=-2080 (0.25 px/step -> 10,240 steps),
    // after which end_text destroys tedfuzz and rain draws sprite25 (Game Over / The End).
    const endText = t.one("end_text")!;
    expect(endText).toBeDefined();
    expect(endText.y).toBeCloseTo(480, 0);
    t.steps(10260);
    expect(endText.y).toBeLessThanOrEqual(-2080);
    expect(t.ted()).toBeUndefined();
    expect(t.one("rain")).toBeDefined();
    expect(t.gfx.quads).toBeGreaterThan(0);

    // Pressing Escape restarts back to the title screen cleanly.
    t.tap(VK_ESCAPE);
    expect(t.room()).toBe("room1");
    expect(t.ended()).toBe(false);
  }, 30000);

  test("hostile jungle encounters kill Ted on contact and coconuts kill bees and dinos", () => {
    // Walk through jungle rooms past progress=2 until we encounter fire2 (burn death),
    // bee (kill with coconut + contact death), and dino (kill with coconut + contact death).
    const verifyHazardDeath = (targetObj: "fire2" | "bee" | "dino", seed: number) => {
      const t = play(seed);
      t.tap(VK_ENTER);
      let metTarget = false;
      for (let step = 0; step < 30000; step++) {
        const ted = t.ted();
        if (!ted) break;
        if (Number(ted.vars.active) === 0) {
          t.releaseMove();
          t.game.step();
          continue;
        }
        const prog = Number(ted.vars.progress ?? 0);
        // Reach progress=2 (where hostiles start spawning) via Tarry -> bootdisk.
        if (prog === 0 && t.one("Tarry")) {
          const tarry = t.one("Tarry")!;
          if (Math.hypot(tarry.x - ted.x, tarry.y - ted.y) > 12) steerToward(t, ted, tarry.x, tarry.y, true);
          else t.releaseMove();
          t.game.step();
          continue;
        }
        if (prog === 1 && t.one("bootdisk") && t.one("bootdisk")!.image_index === 0) {
          const bd = t.one("bootdisk")!;
          steerToward(t, ted, bd.x, bd.y, true);
          t.game.step();
          continue;
        }
        const target = t.one(targetObj);
        if (prog >= 2 && target) {
          metTarget = true;
          if (Math.hypot(target.x - ted.x, target.y - ted.y) > 10) {
            steerToward(t, ted, target.x, target.y, true);
          } else {
            t.releaseMove();
          }
          t.game.step();
          continue;
        }
        // Avoid other lethal hazards while searching for targetObj.
        const [ex, ey] = chooseSafeExitTarget(t, ted);
        steerToward(t, ted, ex, ey, true);
        t.game.step();
      }
      expect(metTarget).toBe(true);
      expect(t.ted()).toBeUndefined();
      expect(t.all("blood").length).toBeGreaterThan(0);
    };

    const verifyCoconutKill = (targetObj: "bee" | "dino", seed: number) => {
      const t = play(seed);
      t.tap(VK_ENTER);
      let killed = false;
      for (let step = 0; step < 30000; step++) {
        const ted = t.ted();
        if (!ted) break;
        if (Number(ted.vars.active) === 0) {
          t.releaseMove();
          t.game.step();
          continue;
        }
        const prog = Number(ted.vars.progress ?? 0);
        const nuts = Number(ted.vars.nuts ?? 0);
        // Reach progress=2 (where hostiles spawn) via Tarry -> bootdisk.
        if (prog === 0 && t.one("Tarry")) {
          const tarry = t.one("Tarry")!;
          if (Math.hypot(tarry.x - ted.x, tarry.y - ted.y) > 12) steerToward(t, ted, tarry.x, tarry.y, true);
          else t.releaseMove();
          t.game.step();
          continue;
        }
        if (prog === 1 && t.one("bootdisk") && t.one("bootdisk")!.image_index === 0) {
          const bd = t.one("bootdisk")!;
          steerToward(t, ted, bd.x, bd.y, true);
          t.game.step();
          continue;
        }
        // Collect at least 3 coconuts before shooting hostiles.
        const loose = t.all("coconut").filter((c) => c.speed === 0 && c.x > 25 && c.x < 615 && c.y > 25 && c.y < 455);
        if (nuts < 3 && loose.length > 0 && t.all("fire2").length === 0 && t.all("bee").length === 0 && t.all("dino").length === 0) {
          steerToward(t, ted, loose[0]!.x, loose[0]!.y, true);
          t.game.step();
          continue;
        }
        const targets = t.all(targetObj);
        if (prog >= 2 && nuts > 0 && targets.length > 0 && t.all("fire2").length === 0) {
          const foe = targets[0]!;
          const beforeCount = targets.length;
          const diff = steerToward(t, ted, foe.x, foe.y, false);
          if (Math.abs(diff) <= 5 && step % 5 === 0) {
            t.game.keyDown(VK_Z);
            t.game.step();
            t.game.keyUp(VK_Z);
          } else {
            t.game.step();
          }
          if (t.all(targetObj).length < beforeCount && t.all("blood").length > 0) {
            killed = true;
            break;
          }
          continue;
        }
        exitRoomSafely(t, ted);
        t.game.step();
      }
      expect(killed).toBe(true);
      expect(t.ted()).toBeDefined();
    };

    verifyCoconutKill("bee", 5);
    verifyCoconutKill("dino", 6);
    verifyHazardDeath("fire2", 2);
    verifyHazardDeath("bee", 3);
    verifyHazardDeath("dino", 4);
  }, 30000);

  test("long sessions run without hitting anything the runner lacks", () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const t = play(seed);
      t.tap(VK_ENTER);
      t.game.keyDown(VK_UP);
      for (let step = 0; step < 20000; step++) {
        if (step % 97 === 0) t.game.keyDown(VK_Z);
        if (step % 97 === 3) t.game.keyUp(VK_Z);
        if (step % 211 === 0) t.game.keyDown(VK_LEFT);
        if (step % 211 === 20) t.game.keyUp(VK_LEFT);
        t.game.step();
        if (step % 10 === 0) for (const name of t.names()) seen.add(name);
      }
    }
    for (const name of ["Tarry", "bootdisk", "hostile", "coconut", "flower", "ghost_banana", "blood"]) {
      expect(seen).toContain(name);
    }
  });

  test("the same seed gives the same game", () => {
    const snapshot = (seed: number) => {
      const t = play(seed);
      t.tap(VK_ENTER);
      t.game.keyDown(VK_UP);
      t.steps(1500);
      return t.game.room.all.map((i) => `${i.object}:${i.x.toFixed(3)},${i.y.toFixed(3)}`).join(" ");
    };
    expect(snapshot(7)).toBe(snapshot(7));
    expect(snapshot(7)).not.toBe(snapshot(8));
  });
});
