import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_BACKSPACE = 8;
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
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const typeLine = (text: string) => {
    for (const ch of text) {
      const vk = ch === " " ? 32 : ch.toUpperCase().charCodeAt(0);
      tap(vk, ch);
    }
    tap(VK_ENTER);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, one, room, tap, typeLine, steps, ended: () => ended };
}

function enterStartRoom(t: ReturnType<typeof play>) {
  // Wait through poppen splash (145 steps) into intro.
  let guard = 0;
  while (t.room() === "poppen" && guard++ < 250) t.game.step();
  expect(t.room()).toBe("intro");
  // Advance through 11 intro slides (0..10) into start_room.
  for (let i = 0; i < 11; i++) t.tap(VK_ENTER);
  expect(t.room()).toBe("start_room");
  // Dismiss opening message bubble.
  t.tap(VK_ENTER);
}

describe("Decontrologic", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(10);
  });

  test("it opens on the poppen splash and advances to intro and start_room", () => {
    const t = play();
    expect(t.room()).toBe("poppen");
    enterStartRoom(t);
    expect(t.one("you")).toBeDefined();
    expect(t.one("message")).toBeUndefined();
  });

  test("full puzzle playthrough by input visits all 10 rooms, reaches endroom, and calls game_end", () => {
    const t = play(1);
    const visited = new Set<string>([t.room()]);
    const step = () => {
      t.game.step();
      visited.add(t.room());
    };
    const dismiss = () => {
      let g = 0;
      while (t.one("message") && g++ < 20) {
        t.tap(VK_ENTER);
        for (let i = 0; i < 2; i++) step();
      }
    };
    const walkRoom = (dir: number, target: string) => {
      t.game.keyDown(dir);
      let g = 0;
      while (t.room() !== target && g++ < 2000) {
        if (t.one("message")) {
          t.game.keyUp(dir);
          dismiss();
          t.game.keyDown(dir);
        }
        step();
      }
      t.game.keyUp(dir);
      for (let i = 0; i < 2; i++) step();
      expect(t.room()).toBe(target);
    };
    const walkTo = (x: number) => {
      let g = 0;
      while (Math.abs(t.one("you")!.x - x) > 2 && g++ < 1000) {
        dismiss();
        const dir = t.one("you")!.x < x ? VK_RIGHT : VK_LEFT;
        t.game.keyDown(dir);
        step();
        t.game.keyUp(dir);
      }
    };
    const use = () => {
      t.tap(VK_UP);
      for (let i = 0; i < 3; i++) step();
    };

    // Splash -> intro -> start_room
    let guard = 0;
    while (t.room() === "poppen" && guard++ < 250) step();
    expect(t.room()).toBe("intro");
    for (let i = 0; i < 11; i++) {
      t.tap(VK_ENTER);
      visited.add(t.room());
    }
    expect(t.room()).toBe("start_room");
    dismiss();

    // Walk left to button_room and push the power button
    walkRoom(VK_LEFT, "phone_room");
    walkRoom(VK_LEFT, "the_crack");
    walkRoom(VK_LEFT, "button_room");
    const button = t.one("button")!;
    walkTo(button.x + 8);
    use();
    dismiss();
    expect(t.game.globals.pushed_button).toBe(1);

    // Return to start_room and open the now-powered computer terminal
    walkRoom(VK_RIGHT, "the_crack");
    walkRoom(VK_RIGHT, "phone_room");
    walkRoom(VK_RIGHT, "start_room");
    const comp = t.one("computer_on")!;
    expect(comp).toBeDefined();
    walkTo(comp.x + 8);
    use();
    expect(t.room()).toBe("computer_screen");

    // Boot, calibrate, arm, and pilot the robot
    for (const cmd of ["turn robot on", "load calibration file", "calibrate robot", "arm robot", "use robot"]) {
      t.typeLine(cmd);
      visited.add(t.room());
    }
    expect(t.room()).toBe("robot_room");
    const robot = () => t.one("robot")!;
    expect(robot()).toBeDefined();

    const moveRobot = (vk: number, n: number) => {
      t.game.keyDown(vk);
      t.steps(n);
      t.game.keyUp(vk);
      step();
    };
    const shootAt = (tx: number, done: () => boolean) => {
      let targetX = tx;
      for (let attempt = 0; attempt < 40 && !done(); attempt++) {
        const dx = targetX - robot().x;
        if (Math.abs(dx) > 1) {
          moveRobot(dx > 0 ? VK_RIGHT : VK_LEFT, Math.max(1, Math.round(Math.abs(dx) / 2)));
        }
        moveRobot(VK_DOWN, 2 + attempt);
        t.tap(VK_Z);
        t.steps(80);
        if (!done()) targetX += (attempt % 2 ? -1 : 1) * (attempt + 1) * 2;
      }
    };

    shootAt(64, () => t.game.globals.crack_open === 1);
    expect(t.game.globals.crack_open).toBe(1);
    shootAt(128, () => t.game.globals.vent_open === 1);
    expect(t.game.globals.vent_open).toBe(1);

    // Leave robot_room -> computer_screen -> exit terminal back to start_room
    t.tap(VK_ENTER);
    t.steps(5);
    expect(t.room()).toBe("computer_screen");
    for (let i = 0; i < 40; i++) t.tap(VK_BACKSPACE);
    t.typeLine("exit");
    t.steps(3);
    dismiss();
    expect(t.room()).toBe("start_room");

    // Walk to the_crack, crawl through open_crack into beyond_crack, unclog the vent, and return
    walkRoom(VK_LEFT, "phone_room");
    walkRoom(VK_LEFT, "the_crack");
    const openCrack = t.one("open_crack")!;
    expect(openCrack).toBeDefined();
    walkTo(openCrack.x + 8);
    use();
    expect(t.room()).toBe("beyond_crack");

    const otherVent = t.one("other_vent")!;
    walkTo(otherVent.x + 8);
    use();
    dismiss();
    t.steps(5);
    expect(t.game.globals.clogg).toBe(1);

    const openCrackBack = t.one("open_crack")!;
    walkTo(openCrackBack.x + 8);
    use();
    dismiss();
    expect(t.room()).toBe("the_crack");

    // Walk to phone_room and take real_exit to endroom, then press Enter to finish the game
    walkRoom(VK_RIGHT, "phone_room");
    const realExit = t.one("real_exit")!;
    expect(realExit).toBeDefined();
    walkTo(realExit.x + 8);
    use();
    t.steps(5);
    visited.add(t.room());
    expect(t.room()).toBe("endroom");

    t.tap(VK_ENTER);
    expect(t.ended()).toBe(false);
    t.tap(VK_ENTER);
    expect(t.ended()).toBe(true);
    expect(visited.size).toBe(10);
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep (seeded state): covers all 10 rooms for 600 steps", () => {
    // Rooms that depend on globals initialized by `you` in start_room:
    // button_room, the_crack, phone_room, beyond_crack, robot_room, computer_screen.
    for (let i = 0; i < pack.rooms.length; i++) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname !== "poppen" && rname !== "intro" && rname !== "endroom") {
        enterStartRoom(t);
        if (rname === "the_crack") t.one("you")!.x = 315; // entering from phone_room on the right
        if (rname === "beyond_crack") {
          // Normally reached after using the robot in robot_room to blast open the crack.
          t.game.globals.crack_open = 1;
          t.game.globals.robot_x = 160;
          t.game.globals.robot_index = 1;
        }
        if (rname === "robot_room") t.game.globals.robot_arm = 1; // initialized by computer_screen
        if (rname !== "start_room") {
          t.game.requestRoom(i);
          t.game.step();
        }
      } else if (rname !== "poppen") {
        t.game.requestRoom(i);
        t.game.step();
      }
      expect(t.room()).toBe(rname);
      for (let s = 0; s < 600; s++) {
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 15) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 45) t.game.keyUp(VK_RIGHT);
        if (s % 120 === 0 && rname !== "endroom") t.tap(VK_UP);
        if (s % 120 === 10 && rname !== "endroom") t.tap(VK_Z);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    enterStartRoom(t);
    for (let s = 0; s < 20000; s++) {
      if (t.one("message")) t.tap(VK_ENTER);
      if (s % 100 === 0) t.game.keyDown(VK_LEFT);
      if (s % 100 === 40) t.game.keyUp(VK_LEFT);
      if (s % 100 === 50) t.game.keyDown(VK_RIGHT);
      if (s % 100 === 90) t.game.keyUp(VK_RIGHT);
      if (s % 150 === 0) t.tap(VK_UP);
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
