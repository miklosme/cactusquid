import { describe, expect, test } from "bun:test";
import { fixtureGame, global } from "./fixture.ts";
import type { PackSprite } from "./pack.ts";

function boxSprite(name: string, w: number, h: number): PackSprite {
  const bytes = new Uint8Array(Math.ceil((w * h) / 8)).fill(0xff);
  return {
    name,
    width: w,
    height: h,
    originX: 0,
    originY: 0,
    precise: false,
    bbox: { left: 0, right: w - 1, top: 0, bottom: h - 1 },
    frames: [],
    masks: [btoa(String.fromCharCode(...bytes))],
  };
}

describe("GM 6/7 collision order (BuildCollisionPairs + HandleCollisions)", () => {
  test("parent target with two one-way descendants visits targets in object-index ascending order even when creation order differs", () => {
    // Object order: bullet(0), enemy(1), bottom(2), top(3).
    // Creation order: top(3) first, bottom(2) second (mirrors Akuchizoku eggboss).
    // GM 6/7 BuildCollisionPairs emits (0, 2) before (0, 3), so bottom runs first.
    const g = fixtureGame({
      sprites: [boxSprite("spr", 16, 16)],
      objects: {
        bullet: {
          sprite: 0,
          events: {
            create: `global.log = "";`,
            "collision:enemy": `
              global.log += other.tag + ";";
              instance_destroy();
            `,
          },
        },
        enemy: { sprite: 0 },
        bottom: {
          parent: "enemy",
          sprite: 0,
          events: { create: `tag = "bottom";` },
        },
        top: {
          parent: "enemy",
          sprite: 0,
          events: { create: `tag = "top";` },
        },
      },
      rooms: {
        r: {
          instances: [
            ["top", 0, 0],
            ["bottom", 0, 0],
            ["bullet", 0, 0],
          ],
        },
      },
    });
    g.step();
    expect(global(g, "log")).toBe("bottom;");
  });

  test("bidirectional pair with an intervening sibling descendant runs both (A, B) and (B, A) (Mondo Agency tower_level mechanism)", () => {
    // Object order: player(0), heightchanger(1), sw(2), tower(3).
    // Creation order: tower first, sw second (both children of heightchanger).
    // player has collision:heightchanger; sw ALSO has collision:player; tower has no collision event.
    // GM 6/7 BuildCollisionPairs emits: (0, 2), (0, 3), (2, 0).
    // Both events of a pair run together immediately:
    //   (0, 2): player sets zground=sw.z2 (1004), sw lowers sw.z2 & player.z by 0.1 (to 1003.9)
    //   (0, 3): player sets zground=tower.z2 (1000) because z != zground
    //   (2, 0): sw sees player.z != zground (no-op), then player restores zground=sw.z2 (1003.9)!
    // Without (2, 0), player.zground would remain 1000 and the switch could never be depressed.
    const g = fixtureGame({
      sprites: [boxSprite("spr", 16, 16)],
      objects: {
        player: {
          sprite: 0,
          events: {
            create: `
              z = 1004;
              zground = -100000;
              zspeed = 0;
              global.log = "";
            `,
            step: `zground = -100000;`,
            "collision:heightchanger": `
              global.log += "p:" + other.tag + ";";
              if (z + zspeed >= other.z2 - 1) {
                if (z = zground) exit;
                zground = other.z2;
              }
            `,
            draw: `
              if (z > zground) zspeed -= 0.1;
              if (z + zspeed <= zground) { zspeed = 0; z = zground; }
              z += zspeed;
            `,
          },
        },
        heightchanger: { sprite: 0 },
        sw: {
          parent: "heightchanger",
          sprite: 0,
          events: {
            create: `tag = "sw"; z1 = 1000; z2 = 1004; done = 0;`,
            "collision:player": `
              global.log += "s:p;";
              if (player.z = player.zground and player.zground = z2) {
                if (z2 > z1 + 2) {
                  z2 -= 0.1;
                  player.z -= 0.1;
                } else {
                  done = 1;
                }
              }
            `,
          },
        },
        tower: {
          parent: "heightchanger",
          sprite: 0,
          events: { create: `tag = "tower"; z1 = -1000; z2 = 1000;` },
        },
      },
      rooms: {
        r: {
          instances: [
            ["tower", 0, 0],
            ["sw", 0, 0],
            ["player", 0, 0],
          ],
        },
      },
    });
    g.step();
    // Exact dispatch sequence on step 1: (player, sw) -> (player, tower) -> (sw, player).
    expect(global(g, "log")).toBe("p:sw;s:p;p:tower;s:p;p:sw;");
    // Continue stepping: switch depresses smoothly 0.1 per step to z1 + 2 = 1002 and sets done = 1.
    for (let i = 0; i < 25; i++) g.step();
    const sw = g.room.all.find((inst) => g.pack.objects[inst.object]?.name === "sw")!;
    const pl = g.room.all.find((inst) => g.pack.objects[inst.object]?.name === "player")!;
    expect(Number(sw.vars.done)).toBe(1);
    expect(Number(sw.vars.z2)).toBeCloseTo(1002, 5);
    expect(Number(pl.vars.z)).toBeCloseTo(1002, 5);
  });

  test("one-way pair (A, B) with A > B keeps A as outer loop in creation order instead of mirroring to B", () => {
    // Object order: target(0), collider(1). Only collider defines collision:target.
    // Under GM 6/7, pair is (1, 0): outer iterates collider in creation order, inner iterates target.
    // Under GM 8 mirroring, target would be outer, flipping the pair visit order.
    const g = fixtureGame({
      sprites: [boxSprite("spr", 16, 16)],
      objects: {
        init: { events: { create: `global.tc = 0; global.cc = 0; global.log = "";` } },
        target: {
          sprite: 0,
          events: { create: `global.tc += 1; tag = "t" + string(global.tc);` },
        },
        collider: {
          sprite: 0,
          events: {
            create: `global.cc += 1; tag = "c" + string(global.cc);`,
            "collision:target": `global.log += tag + "-" + other.tag + ";";`,
          },
        },
      },
      rooms: {
        r: {
          instances: [
            ["init", 0, 0],
            ["target", 0, 0],
            ["target", 20, 0],
            // c1 overlaps t2 (at x=20); c2 overlaps t1 (at x=0)
            ["collider", 20, 0],
            ["collider", 0, 0],
          ],
        },
      },
    });
    g.step();
    // c1 is created before c2, so c1-t2 fires before c2-t1.
    expect(global(g, "log")).toBe("c1-t2;c2-t1;");
  });

  test("outer loop iterates (obj1, obj2) pairs before moving to the next target object", () => {
    // Two instances of A collide with B and C. GM 6/7 runs all A vs B before any A vs C.
    const g = fixtureGame({
      sprites: [boxSprite("spr", 16, 16)],
      objects: {
        init: { events: { create: `global.ac = 0; global.log = "";` } },
        a: {
          sprite: 0,
          events: {
            create: `global.ac += 1; tag = "a" + string(global.ac);`,
            "collision:b": `global.log += tag + ":b;";`,
            "collision:c": `global.log += tag + ":c;";`,
          },
        },
        b: { sprite: 0 },
        c: { sprite: 0 },
      },
      rooms: {
        r: {
          instances: [
            ["init", 0, 0],
            ["a", 0, 0],
            ["a", 0, 0],
            ["b", 0, 0],
            ["c", 0, 0],
          ],
        },
      },
    });
    g.step();
    expect(global(g, "log")).toBe("a1:b;a2:b;a1:c;a2:c;");
  });

  test("solid handling rolls back before events, applies speeds after, and re-checks overlap; destroyed source skips remaining targets", () => {
    const g = fixtureGame({
      sprites: [boxSprite("spr", 10, 10)],
      objects: {
        mover: {
          sprite: 0,
          events: {
            create: `hspeed = 5; global.hits = 0; global.seen_x = -1;`,
            "collision:wall": `
              global.hits += 1;
              global.seen_x = x;
            `,
          },
        },
        wall: { sprite: 0, solid: true },
        fragile: {
          sprite: 0,
          events: {
            create: `global.fragile_hits = 0;`,
            "collision:pin": `
              global.fragile_hits += 1;
              instance_destroy();
            `,
          },
        },
        pin: { sprite: 0 },
      },
      rooms: {
        r: {
          instances: [
            ["mover", 0, 0],
            ["wall", 16, 0], // step 1: mover [5..14] misses [16..25]; step 2: mover [10..19] hits [16..25]
            ["fragile", 100, 0],
            ["pin", 100, 0],
            ["pin", 100, 0],
          ],
        },
      },
    });
    // Step 1: mover 0 -> 5 (no overlap with wall at 12); fragile hits only first pin and destroys itself.
    g.step();
    expect(global(g, "fragile_hits")).toBe(1);
    expect(global(g, "hits")).toBe(0);
    // Step 2: mover 5 -> 10 (still no overlap: [10..19] vs [12..21] -> OVERLAPS!).
    // Solid rollback puts mover back at xprevious=5 before event, then applySpeeds tries 5+5=10,
    // still overlaps wall, so moves back to xprevious=5.
    g.step();
    const mover = g.room.all.find((inst) => g.pack.objects[inst.object]?.name === "mover")!;
    expect(global(g, "hits")).toBe(1);
    expect(global(g, "seen_x")).toBe(5);
    expect(mover.x).toBe(5);
  });

  test("same-object collision skips self and runs for both (a, b) and (b, a)", () => {
    const g = fixtureGame({
      sprites: [boxSprite("spr", 16, 16)],
      objects: {
        init: { events: { create: `global.oc = 0; global.log = "";` } },
        orb: {
          sprite: 0,
          events: {
            create: `global.oc += 1; tag = "o" + string(global.oc);`,
            "collision:orb": `global.log += tag + ">" + other.tag + ";";`,
          },
        },
      },
      rooms: {
        r: {
          instances: [
            ["init", 0, 0],
            ["orb", 0, 0],
            ["orb", 0, 0],
          ],
        },
      },
    });
    g.step();
    // Pair (o1, o2) runs o1>o2 then o2>o1; pair (o2, o1) runs o2>o1 then o1>o2.
    expect(global(g, "log")).toBe("o1>o2;o2>o1;o2>o1;o1>o2;");
  });
});
