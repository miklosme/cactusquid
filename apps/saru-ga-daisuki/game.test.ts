import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
const VK_X = 88;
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
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const one = (name: string): Instance | undefined => all(name)[0];
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number) => {
    game.keyDown(vk);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  const hold = (vk: number, n: number) => {
    game.keyDown(vk);
    steps(n);
    game.keyUp(vk);
  };
  const shoot = (dirVk: number) => {
    game.keyDown(VK_Z);
    game.keyDown(dirVk);
    steps(2);
    game.keyUp(dirVk);
    game.keyUp(VK_Z);
    for (let i = 0; i < 100; i++) {
      const p = one("player");
      const breaking = all("object6").some((b) => b.image_speed > 0);
      if (!p || (!one("throwing_star") && Number(p.vars.reload ?? 0) === 0 && !breaking)) break;
      game.step();
    }
    steps(2);
  };
  const hero = (): Instance | undefined => one("player") ?? one("ninja_player");
  const walkX = (tx: number, max = 500) => {
    const r0 = room();
    for (let i = 0; i < max && room() === r0; i++) {
      const p = hero();
      if (!p || Math.abs(p.x - tx) <= 2) break;
      const vk = p.x < tx ? VK_RIGHT : VK_LEFT;
      game.keyDown(vk);
      game.step();
      game.keyUp(vk);
    }
  };
  const climbY = (ty: number, max = 600) => {
    const r0 = room();
    for (let i = 0; i < max && room() === r0; i++) {
      const p = hero();
      if (!p || Math.abs(p.y - ty) <= 1) break;
      const vk = p.y > ty ? VK_UP : VK_DOWN;
      game.keyDown(vk);
      game.step();
      game.keyUp(vk);
    }
  };
  const waitArrows = (x1: number, x2: number, yMin = 300, yMax = 480, alarmMin = 25) => {
    for (let i = 0; i < 140; i++) {
      const badArrow = all("arrow").some((a) => a.x >= x1 && a.x <= x2 && a.y >= yMin && a.y <= yMax);
      const badShoot = all("arrow_shooter").some((s) => s.x >= x1 && s.x <= x2 && (s.alarm[0] ?? 99) < alarmMin);
      if (!badArrow && !badShoot) return;
      game.step();
    }
  };
  const jumpOver = (dirVk: number, sx: number, nSteps = 36, yMin = 320) => {
    waitArrows(sx - 35, sx + 35, yMin, 480, 28);
    game.keyDown(dirVk);
    tap(VK_X);
    steps(nSteps);
    game.keyUp(dirVk);
    steps(20);
  };
  const ninjaJump = (dirVk: number, holdDir: number, holdZ = false, delay = 0) => {
    if (holdZ) game.keyDown(VK_Z);
    if (delay === 0) game.keyDown(dirVk);
    game.keyDown(VK_X);
    game.step();
    game.keyUp(VK_X);
    if (delay > 0) {
      steps(delay);
      game.keyDown(dirVk);
    }
    steps(holdDir);
    game.keyUp(dirVk);
    for (let i = 0; i < 60; i++) {
      const p = one("ninja_player");
      if (!p || (p.gravity === 0 && p.vspeed === 0)) break;
      game.step();
    }
    if (holdZ) game.keyUp(VK_Z);
  };
  return {
    game,
    gfx,
    names,
    all,
    one,
    hero,
    room,
    tap,
    steps,
    hold,
    shoot,
    walkX,
    climbY,
    waitArrows,
    jumpOver,
    ninjaJump,
    ended: () => ended,
  };
}

function enterGame(t: ReturnType<typeof play>) {
  // load_music calls room_goto_next() in Create -> menu on first step.
  t.steps(2);
  expect(t.room()).toBe("menu");
  t.tap(VK_ENTER);
  expect(t.room()).toBe("the_start");
}

describe("Saru ga Daisuki", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.roomOrder.length).toBe(12);
  });

  test("it loads music and opens on the menu screen", () => {
    const t = play();
    t.steps(2);
    expect(t.room()).toBe("menu");
    expect(t.one("object34")).toBeDefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("plays from menu through every room to end_room and outro ending by input alone", () => {
    const t = play(1);
    enterGame(t);
    const p = () => t.one("player");
    expect(p()).toBeDefined();
    t.steps(20);

    const visited = new Set<string>([t.room()]);
    const visit = () => visited.add(t.room());

    // 1. the_start: break ceiling blocks, climb ceiling, hit door button, break barrier, cross spikes -> second_room.
    const breakablesBefore = t.all("object6").length;
    t.walkX(68);
    t.shoot(VK_UP);
    expect(t.all("object6").length).toBeLessThan(breakablesBefore);
    t.walkX(52);
    t.shoot(VK_UP);

    t.walkX(64);
    t.tap(VK_X);
    t.steps(14);
    t.hold(VK_RIGHT, 10);
    t.hold(VK_UP, 60);
    t.hold(VK_RIGHT, 10);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(30);
    t.game.keyUp(VK_LEFT);
    t.hold(VK_UP, 170);

    t.hold(VK_RIGHT, 120);
    for (let i = 0; i < 60; i++) {
      t.hold(VK_DOWN, 2);
      t.hold(VK_RIGHT, 1);
      if (p()!.x > 266) break;
    }
    t.hold(VK_RIGHT, 40);
    t.steps(30);
    t.hold(VK_RIGHT, 180);
    t.hold(VK_UP, 260);
    t.shoot(VK_LEFT);
    expect(t.one("button")?.image_index).toBe(1);

    t.hold(VK_DOWN, 240);
    t.walkX(344);
    t.shoot(VK_DOWN);
    t.shoot(VK_DOWN);
    t.walkX(328);
    t.shoot(VK_DOWN);
    t.shoot(VK_DOWN);
    t.walkX(336);
    t.steps(50);

    t.walkX(344);
    t.tap(VK_X);
    t.steps(10);
    t.hold(VK_RIGHT, 30);
    t.hold(VK_UP, 60);
    t.hold(VK_RIGHT, 60);
    t.hold(VK_DOWN, 50);
    t.hold(VK_RIGHT, 100);
    expect(t.room()).toBe("second_room");
    visit();

    // 2. second_room: climb over spikes, break wall, jump 3 arrow shooters, break into button room, open door -> the_ninja.
    t.steps(20);
    t.walkX(44);
    t.tap(VK_X);
    t.steps(25);
    t.walkX(150);
    t.walkX(140);
    t.shoot(VK_UP);
    t.walkX(150);
    t.shoot(VK_UP);
    t.walkX(150);
    t.climbY(254);
    t.shoot(VK_RIGHT);
    t.shoot(VK_RIGHT);
    t.climbY(238);
    t.shoot(VK_RIGHT);
    t.shoot(VK_RIGHT);
    t.climbY(222);
    t.shoot(VK_RIGHT);
    t.shoot(VK_RIGHT);
    t.climbY(232);
    t.walkX(220);
    t.steps(60);
    t.walkX(308);
    t.jumpOver(VK_RIGHT, 336);
    t.walkX(404);
    t.jumpOver(VK_RIGHT, 432);
    t.walkX(500);
    t.jumpOver(VK_RIGHT, 528);
    t.hold(VK_RIGHT, 25);
    t.climbY(290);
    t.shoot(VK_UP);
    t.hold(VK_UP, 5);
    t.walkX(580);
    t.shoot(VK_UP);
    t.steps(40);
    t.hold(VK_RIGHT, 25);
    t.climbY(236);
    t.walkX(392);
    t.shoot(VK_UP);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(40);
    t.hold(VK_RIGHT, 115);
    t.climbY(416);
    t.walkX(560);
    t.jumpOver(VK_LEFT, 528);
    t.walkX(464);
    t.jumpOver(VK_LEFT, 432);
    t.walkX(368);
    t.jumpOver(VK_LEFT, 336);
    t.hold(VK_LEFT, 90);
    t.climbY(232);
    t.hold(VK_LEFT, 90);
    t.climbY(32);
    t.hold(VK_UP, 5);
    t.hold(VK_RIGHT, 70);
    t.climbY(115);
    t.walkX(700);
    expect(t.room()).toBe("the_ninja");
    visit();

    // 3. the_ninja: cross ceiling, hit button to open both doors, free ninja, switch with C -> flower_garden.
    t.walkX(20);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(25);
    t.game.keyUp(VK_RIGHT);
    t.climbY(32);
    t.hold(VK_UP, 5);
    t.hold(VK_RIGHT, 300);
    t.climbY(180);
    t.hold(VK_LEFT, 60);
    t.climbY(240);
    t.steps(10);
    t.walkX(234);
    t.waitArrows(160, 220, 200, 440, 22);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(48);
    t.game.keyUp(VK_LEFT);
    t.steps(20);
    t.walkX(72);
    t.shoot(VK_UP);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(45);
    t.walkX(152);
    t.waitArrows(160, 220, 200, 440, 22);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(48);
    t.game.keyUp(VK_RIGHT);
    t.steps(20);
    t.walkX(564);
    t.steps(80);
    t.walkX(464);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(25);
    t.game.keyUp(VK_LEFT);
    t.climbY(380);
    t.shoot(VK_LEFT);
    t.shoot(VK_LEFT);
    t.climbY(364);
    t.shoot(VK_LEFT);
    t.shoot(VK_LEFT);
    t.climbY(348);
    t.shoot(VK_LEFT);
    t.shoot(VK_LEFT);
    t.climbY(360);
    t.walkX(336);
    t.steps(15);
    t.tap(VK_C);
    t.steps(5);
    expect(t.one("ninja_player")).toBeDefined();
    t.walkX(700);
    expect(t.room()).toBe("flower_garden");
    visit();

    // 4. flower_garden (as ninja): climb platforms, pick up water_bearer, put out fire, return to the_ninja.
    t.walkX(68);
    t.ninjaJump(VK_RIGHT, 58);
    t.walkX(320);
    t.ninjaJump(VK_RIGHT, 12);
    t.walkX(352);
    t.ninjaJump(VK_RIGHT, 12);
    t.walkX(352);
    t.ninjaJump(VK_LEFT, 42);
    t.walkX(212);
    t.ninjaJump(VK_RIGHT, 28);
    t.walkX(292);
    t.ninjaJump(VK_LEFT, 10, false, 20);
    t.walkX(244);
    t.ninjaJump(VK_LEFT, 28, false, 24);
    t.walkX(80);
    t.steps(5);
    expect(t.one("water_bearer")?.vars.on).toBe(1);
    t.walkX(170);
    t.steps(45);
    t.walkX(236);
    t.steps(60);
    for (let pass = 0; pass < 6 && t.all("object15").length > 0 && t.hero(); pass++) {
      t.walkX(232);
      t.ninjaJump(VK_LEFT, 44, true);
      if (t.all("object15").length === 0) break;
      t.walkX(52);
      t.ninjaJump(VK_RIGHT, 44, true);
    }
    expect(t.all("object15").length).toBe(0);
    t.walkX(-10);
    expect(t.room()).toBe("the_ninja");

    // 5. the_ninja (as ninja): put out floor fire with water_bearer, switch back to monkey -> flower_garden -> final_room (left).
    for (let pass = 0; pass < 5 && t.all("object15").length > 0 && t.hero(); pass++) {
      t.walkX(226);
      t.waitArrows(160, 220, 320, 480, 25);
      t.ninjaJump(VK_LEFT, 46, true);
      if (t.all("object15").length === 0) break;
      t.walkX(44);
      t.waitArrows(160, 220, 320, 480, 25);
      t.ninjaJump(VK_RIGHT, 46, true);
    }
    expect(t.all("object15").length).toBe(0);
    if (t.hero() && t.hero()!.x < 180) {
      t.walkX(148);
      t.waitArrows(160, 220, 320, 480, 25);
      t.ninjaJump(VK_RIGHT, 24);
    }
    t.walkX(464);
    t.ninjaJump(VK_LEFT, 28);
    t.walkX(336);
    t.steps(5);
    t.tap(VK_C);
    t.steps(5);
    expect(p()).toBeDefined();
    t.walkX(700);
    expect(t.room()).toBe("flower_garden");

    // 6. flower_garden (as monkey): climb right wall, break top-right blocks -> final_room (left half).
    t.walkX(278);
    t.climbY(384);
    t.hold(VK_RIGHT, 20);
    t.climbY(352);
    t.hold(VK_RIGHT, 20);
    t.climbY(320);
    t.walkX(374);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(35);
    t.game.keyUp(VK_RIGHT);
    t.climbY(112);
    t.walkX(504);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(50);
    t.game.keyUp(VK_RIGHT);
    t.steps(10);
    t.hold(VK_RIGHT, 25);
    t.climbY(104);
    t.shoot(VK_RIGHT);
    t.climbY(88);
    t.shoot(VK_RIGHT);
    t.climbY(72);
    t.shoot(VK_RIGHT);
    t.climbY(80);
    t.walkX(700);
    expect(t.room()).toBe("final_room");
    visit();

    // 7. final_room (left): hit button (176,384) to unlock the right-side door, return to the_ninja and break floor -> below.
    t.walkX(44);
    t.steps(35);
    t.walkX(80);
    t.steps(18);
    t.hold(VK_LEFT, 25);
    t.steps(25);
    t.walkX(80);
    t.steps(18);
    t.hold(VK_LEFT, 25);
    t.steps(25);
    t.walkX(54);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(22);
    t.game.keyUp(VK_RIGHT);
    t.steps(12);
    t.hold(VK_RIGHT, 18);
    t.steps(15);
    t.walkX(114);
    t.steps(12);
    t.hold(VK_RIGHT, 6);
    t.climbY(382);
    t.shoot(VK_RIGHT);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(40);
    t.hold(VK_UP, 50);
    t.walkX(132);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(22);
    t.game.keyUp(VK_LEFT);
    t.steps(12);
    t.hold(VK_LEFT, 22);
    t.steps(15);
    t.hold(VK_LEFT, 15);
    t.climbY(288);
    t.hold(VK_UP, 5);
    t.hold(VK_RIGHT, 22);
    t.climbY(240);
    t.hold(VK_LEFT, 25);
    t.climbY(192);
    t.hold(VK_UP, 5);
    t.hold(VK_RIGHT, 22);
    t.climbY(144);
    t.hold(VK_LEFT, 25);
    t.climbY(80);
    t.walkX(-10);
    expect(t.room()).toBe("flower_garden");

    t.walkX(620);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(22);
    t.game.keyUp(VK_LEFT);
    t.climbY(32);
    t.hold(VK_UP, 5);
    t.walkX(410);
    t.tap(VK_DOWN);
    t.steps(80);
    t.hold(VK_LEFT, 15);
    t.climbY(320);
    t.walkX(-10);
    expect(t.room()).toBe("the_ninja");

    t.walkX(226);
    t.waitArrows(160, 220, 340, 480, 42);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(48);
    t.game.keyUp(VK_LEFT);
    t.steps(20);
    t.walkX(116);
    t.shoot(VK_DOWN);
    t.walkX(100);
    t.shoot(VK_DOWN);
    t.walkX(84);
    t.shoot(VK_DOWN);
    t.walkX(96);
    t.steps(45);
    expect(t.room()).toBe("below");
    visit();

    // 8. below: hit button (256,144), cross ceiling past 3 arrow shooters, jump to float platform -> the_bug_room.
    t.steps(20);
    t.walkX(180);
    t.steps(25);
    t.walkX(428);
    t.steps(25);
    t.hold(VK_LEFT, 12);
    t.steps(40);
    t.walkX(388);
    for (let i = 0; i < 100; i++) {
      const s = t.all("arrow_shooter").find((inst) => inst.x === 360)!;
      if ((s.alarm[0] ?? 0) >= 24 && (s.alarm[0] ?? 0) <= 32) break;
      t.game.step();
    }
    t.hold(VK_LEFT, 29);
    t.steps(45);
    t.walkX(328);
    t.jumpOver(VK_LEFT, 296, 32);
    t.walkX(264);
    t.jumpOver(VK_LEFT, 232, 32);
    t.hold(VK_LEFT, 35);
    t.climbY(144);
    t.hold(VK_UP, 5);
    t.shoot(VK_RIGHT);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(40);
    for (const sx of [232, 296, 360]) {
      for (let i = 0; i < 100; i++) {
        const s = t.all("arrow_shooter").find((inst) => inst.x === sx)!;
        const bad = t.all("arrow").some((a) => a.y < 240);
        if (!bad && (s.alarm[0] ?? 0) >= 48) break;
        t.game.step();
      }
      t.walkX(sx === 360 ? 400 : sx + 32);
    }
    t.tap(VK_DOWN);
    t.steps(55);
    t.walkX(406);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(35);
    t.game.keyUp(VK_RIGHT);
    t.climbY(176);
    t.steps(10);
    t.walkX(570);
    t.steps(35);
    t.walkX(700);
    expect(t.room()).toBe("the_bug_room");
    visit();

    // 9. the_bug_room: spare big_bug, hit ceiling button, break top-right blocks -> get_up (top), hit button, return and take bottom door.
    const waitCeil = (sx: number) => {
      for (let i = 0; i < 120; i++) {
        if (!t.all("arrow").some((a) => Math.abs(a.x - sx) < 30 && a.y < 320)) return;
        t.game.step();
      }
    };
    t.walkX(36);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(3);
    t.game.keyUp(VK_RIGHT);
    t.steps(15);
    t.hold(VK_LEFT, 5);
    t.climbY(32);
    t.hold(VK_UP, 5);
    t.walkX(98);
    t.tap(VK_DOWN);
    t.steps(10);
    t.hold(VK_RIGHT, 45);
    t.climbY(160);
    t.walkX(342);
    waitCeil(384);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(35);
    t.game.keyUp(VK_RIGHT);
    t.steps(20);
    t.walkX(438);
    waitCeil(480);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(35);
    t.game.keyUp(VK_RIGHT);
    t.steps(20);
    t.walkX(534);
    waitCeil(576);
    t.game.keyDown(VK_RIGHT);
    t.tap(VK_X);
    t.steps(35);
    t.game.keyUp(VK_RIGHT);
    t.climbY(32);
    t.hold(VK_UP, 5);
    waitCeil(576);
    t.walkX(528);
    waitCeil(480);
    t.walkX(432);
    waitCeil(384);
    t.walkX(340);
    t.shoot(VK_LEFT);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(40);
    waitCeil(384);
    t.walkX(432);
    waitCeil(480);
    t.walkX(528);
    waitCeil(576);
    t.hold(VK_RIGHT, 40);
    t.climbY(104);
    t.shoot(VK_RIGHT);
    t.climbY(88);
    t.shoot(VK_RIGHT);
    t.climbY(72);
    t.shoot(VK_RIGHT);
    t.climbY(80);
    t.walkX(700);
    expect(t.room()).toBe("get_up");
    visit();

    t.hold(VK_RIGHT, 25);
    t.climbY(276);
    t.hold(VK_RIGHT, 12);
    t.climbY(286);
    t.shoot(VK_RIGHT);
    expect(t.one("button")?.image_index).toBe(1);
    t.steps(40);
    t.hold(VK_LEFT, 15);
    t.climbY(80);
    t.walkX(-10);
    expect(t.room()).toBe("the_bug_room");

    t.walkX(620);
    t.game.keyDown(VK_LEFT);
    t.tap(VK_X);
    t.steps(22);
    t.game.keyUp(VK_LEFT);
    t.climbY(32);
    t.hold(VK_UP, 5);
    waitCeil(576);
    t.walkX(528);
    waitCeil(480);
    t.walkX(432);
    waitCeil(384);
    t.walkX(364);
    t.tap(VK_DOWN);
    t.steps(80);
    t.walkX(358);
    t.jumpOver(VK_RIGHT, 384);
    t.walkX(454);
    t.jumpOver(VK_RIGHT, 480);
    t.walkX(550);
    t.jumpOver(VK_RIGHT, 576);
    t.climbY(416);
    t.walkX(700);
    expect(t.room()).toBe("get_up");

    // 10. get_up (bottom) -> climb chimney into final_room (right) -> break exit -> end_room -> outro -> game_restart -> menu.
    t.walkX(502);
    t.climbY(-10);
    expect(t.room()).toBe("final_room");

    t.climbY(416);
    t.hold(VK_RIGHT, 55);
    t.climbY(384);
    t.hold(VK_UP, 5);
    t.walkX(370);
    t.hold(VK_LEFT, 35);
    t.climbY(288);
    t.hold(VK_UP, 5);
    t.walkX(364);
    t.tap(VK_DOWN);
    t.steps(15);
    t.hold(VK_RIGHT, 22);
    t.steps(20);
    t.walkX(428);
    t.tap(VK_X);
    t.steps(18);
    t.hold(VK_LEFT, 4);
    t.climbY(240);
    t.hold(VK_LEFT, 55);
    t.climbY(32);
    t.hold(VK_UP, 5);
    t.hold(VK_RIGHT, 150);
    t.climbY(168);
    t.shoot(VK_RIGHT);
    t.climbY(152);
    t.shoot(VK_RIGHT);
    t.climbY(136);
    t.shoot(VK_RIGHT);
    t.climbY(144);
    t.walkX(700);

    expect(t.room()).toBe("end_room");
    visit();
    expect(t.one("player_end")).toBeDefined();
    expect(t.one("doctor")).toBeDefined();

    let sawGf = false;
    let sawGf2 = false;
    for (let s = 0; s < 260 && t.room() === "end_room"; s++) {
      t.game.step();
      if (t.one("gf_m")) sawGf = true;
      if (t.one("gf2_m")) sawGf2 = true;
    }
    expect(sawGf).toBe(true);
    expect(sawGf2).toBe(true);
    expect(t.room()).toBe("outro");
    visit();
    expect(t.one("outro_obj")).toBeDefined();
    expect(Number(t.game.globals.bug)).toBe(0);

    // outro_obj alarm[1]=480 calls game_restart() -> menu.
    for (let s = 0; s < 520 && t.room() === "outro"; s++) t.game.step();
    expect(t.room()).toBe("menu");

    for (const r of [
      "the_start",
      "second_room",
      "the_ninja",
      "flower_garden",
      "final_room",
      "below",
      "the_bug_room",
      "get_up",
      "end_room",
      "outro",
    ]) {
      expect(visited.has(r)).toBe(true);
    }
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("touching spikes spawns die and restarts back to menu", () => {
    const t = play(1);
    enterGame(t);
    t.steps(20);
    t.walkX(68);
    t.shoot(VK_UP);
    t.walkX(52);
    t.shoot(VK_UP);
    t.walkX(64);
    t.tap(VK_X);
    t.steps(14);
    t.hold(VK_RIGHT, 10);
    t.hold(VK_UP, 60);

    t.game.keyDown(VK_RIGHT);
    let guard = 0;
    while (t.one("player") && guard++ < 400) t.game.step();
    t.game.keyUp(VK_RIGHT);
    expect(t.one("player")).toBeUndefined();
    expect(t.one("die")).toBeDefined();
    t.steps(160); // die animation_end -> get_kill.alarm[0]=100 -> game_restart -> menu
    expect(t.room()).toBe("menu");
  });

  test("room sweep (seeded state): covers all 12 rooms for 600 steps", () => {
    // Rooms after the_start expect persistent `player` and `get_kill`;
    // `end_room` (which transitions to `outro`) and `outro` expect `global.flowers` and `global.bug`.
    for (const i of pack.roomOrder) {
      const rname = pack.rooms[i]!.name;
      const t = play(1);
      if (rname === "load_music" || rname === "menu") {
        // load_music calls room_goto_next() in object35 Create during start(), landing on menu.
        t.steps(2);
        expect(t.room()).toBe("menu");
      } else {
        enterGame(t);
        if (rname === "end_room" || rname === "outro") {
          t.game.globals.flowers = 0;
          t.game.globals.bug = 0;
        }
        if (rname !== "the_start") {
          t.game.requestRoom(i);
          t.game.step();
        }
        expect(t.room()).toBe(rname);
      }
      for (let s = 0; s < 600; s++) {
        if (s % 50 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 50 === 20) t.game.keyUp(VK_RIGHT);
        if (s % 50 === 25) t.game.keyDown(VK_LEFT);
        if (s % 50 === 45) t.game.keyUp(VK_LEFT);
        if (s % 70 === 0) t.game.keyDown(VK_X);
        if (s % 70 === 3) t.game.keyUp(VK_X);
        if (s % 90 === 0) t.game.keyDown(VK_UP);
        if (s % 90 === 10) t.game.keyUp(VK_UP);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    enterGame(t);
    for (let s = 0; s < 20000; s++) {
      if (t.room() === "menu") t.tap(VK_ENTER);
      if (s % 80 === 0) t.game.keyDown(VK_RIGHT);
      if (s % 80 === 35) t.game.keyUp(VK_RIGHT);
      if (s % 80 === 40) t.game.keyDown(VK_LEFT);
      if (s % 80 === 75) t.game.keyUp(VK_LEFT);
      if (s % 45 === 0) t.game.keyDown(VK_X);
      if (s % 45 === 3) t.game.keyUp(VK_X);
      if (s % 110 === 0) {
        t.game.keyDown(VK_Z);
        t.game.keyDown(VK_RIGHT);
      }
      if (s % 110 === 3) {
        t.game.keyUp(VK_RIGHT);
        t.game.keyUp(VK_Z);
      }
      t.game.step();
    }
    expect(t.ended()).toBe(false);
  });
});
