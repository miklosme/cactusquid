import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_A = 65;
const VK_F = 70;
const VK_H = 72;
const VK_O = 79;
const VK_P = 80;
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

function goFromIntroToOptions(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("intro");
  // Wait for objTitle.dir to reach 90 so Enter/Z/A is accepted.
  t.steps(95);
  t.tap(VK_ENTER);
  // Wait for objTitle.dir to wind down from 90 to 0 (2 per step).
  t.steps(55);
  expect(t.room()).toBe("options");
}

describe("Ping Pong", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens via loadroom onto intro, and Escape triggers the bgm_Unload error box then ends", () => {
    const t = play();
    // loadroom creation code immediately calls room_goto_next() -> intro.
    expect(t.room()).toBe("intro");
    expect(t.names()).toContain("objTitle");
    expect(t.names()).toContain("objExit");
    expect(t.game.windowSize()).toEqual([1024, 240]);

    // Pressing Escape on intro calls bgm_Unload() with no song loaded, which opens an error box, then game_end().
    t.tap(VK_ESCAPE);
    expect(t.game.dialogs.isOpen).toBe(true);
    expect(t.game.dialogs.active?.kind).toBe("error");
    expect(t.ended()).toBe(false);
    t.tap(VK_ENTER);
    expect(t.game.dialogs.isOpen).toBe(false);
    expect(t.ended()).toBe(true);
  });

  test("single player: beat all four opponents to the DINO WINS ending and return to intro", () => {
    const t = play(1);
    goFromIntroToOptions(t);

    // SINGLE PLAYER -> NORMAL -> ORIGINAL -> gameplay
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);
    t.steps(2);
    expect(t.room()).toBe("gameplay");
    expect(t.all("objGameplay").length).toBe(1);
    expect(t.all("objLeftPlayer").length).toBe(1);
    expect(t.all("objEnemy1").length).toBe(1);

    // Serve with Z and verify ball is created.
    t.tap(VK_Z);
    expect(t.all("objBall").length).toBe(1);

    const opponentsSeen = new Set<number>();
    let finalScore1 = 0;
    let finalScore2 = 0;
    for (let s = 0; s < 50000; s++) {
      if (t.room() === "intro") break;
      const p = t.all("objLeftPlayer")[0];
      const ball = t.all("objBall")[0];
      const gp = t.all("objGameplay")[0];
      if (!p || !gp) break;
      for (let i = 1; i <= 4; i++) {
        if (t.all(`objEnemy${i}`).length > 0) opponentsSeen.add(i);
      }
      if (t.all("objEnemy4").length > 0) {
        finalScore1 = Number(gp.vars.score1 ?? 0);
        finalScore2 = Number(gp.vars.score2 ?? 0);
      }
      const sprServe = t.game.constants.get("sprLeftPlayerServe");
      if (p.sprite_index === sprServe) {
        t.tap(VK_Z);
      } else if (ball && ball.hspeed < 0 && ball.x <= p.x + 40 && ball.x >= p.x - 45 && ball.vars.safe === 1) {
        t.game.keyDown(VK_LEFT);
        t.tap(VK_Z);
        t.game.keyUp(VK_LEFT);
      } else {
        t.game.step();
      }
    }
    expect([...opponentsSeen].sort()).toEqual([1, 2, 3, 4]);
    expect(Number(t.game.globals.matches)).toBe(4);
    expect(finalScore1).toBe(11);
    expect(finalScore2).toBeLessThan(11);
    expect(t.room()).toBe("intro");
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("single player: losing a match triggers GAME OVER and returns to intro", () => {
    const t = play(1);
    goFromIntroToOptions(t);
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);
    t.steps(2);
    expect(t.room()).toBe("gameplay");

    let maxScore2 = 0;
    for (let s = 0; s < 12000; s++) {
      if (t.room() === "intro") break;
      const p = t.all("objLeftPlayer")[0];
      const gp = t.all("objGameplay")[0];
      if (gp) maxScore2 = Math.max(maxScore2, Number(gp.vars.score2 ?? 0));
      const sprServe = t.game.constants.get("sprLeftPlayerServe");
      if (p && p.sprite_index === sprServe) {
        t.tap(VK_Z);
      } else {
        t.game.step();
      }
    }
    expect(maxScore2).toBe(11);
    expect(t.room()).toBe("intro");
  });

  test("training and two-player modes reach practice, character select, and multiplayer naturally", () => {
    // Training mode -> practice
    const t1 = play(2);
    goFromIntroToOptions(t1);
    t1.tap(VK_DOWN);
    t1.tap(VK_DOWN);
    t1.tap(VK_ENTER);
    t1.steps(2);
    expect(t1.room()).toBe("practice");
    expect(t1.all("objPracticePlayer").length).toBe(1);
    expect(t1.all("objPracticeBot").length).toBe(1);
    t1.steps(200);
    t1.tap(VK_Z);
    t1.steps(50);
    // Escape from practice returns to intro.
    t1.tap(VK_ESCAPE);
    expect(t1.room()).toBe("intro");

    // Two-player mode -> character -> multiplayer
    const t2 = play(3);
    goFromIntroToOptions(t2);
    t2.tap(VK_DOWN);
    t2.tap(VK_ENTER); // TWO PLAYER
    t2.tap(VK_ENTER); // NORMAL speed
    t2.tap(VK_ENTER); // NORMAL controls
    t2.steps(2);
    expect(t2.room()).toBe("character");
    expect(t2.all("objSelectPlayer1").length).toBe(1);
    expect(t2.all("objSelectPlayer2").length).toBe(1);
    // Wait for character portraits to slide in (1200 / 24 = 50 steps).
    t2.steps(60);
    // P1 picks character 1 (H then A), P2 picks character 2 (Right, Right, P).
    t2.tap(VK_H);
    t2.tap(VK_A);
    t2.tap(VK_RIGHT);
    t2.tap(VK_RIGHT);
    t2.tap(VK_P);
    // Wait for slide out (draw_x winds down from 1024 to -48 at 24/step -> ~46 steps).
    t2.steps(60);
    expect(t2.room()).toBe("multiplayer");
    expect(t2.all("objMultiplayer").length).toBe(1);
    expect(t2.all("objMultiPlayerP1").length).toBe(1);
    expect(t2.all("objMultiPlayerP2").length).toBe(1);
    t2.tap(VK_A);
    t2.steps(100);
    t2.tap(VK_O);
    t2.steps(100);
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // All 7 rooms are reachable by play (loadroom -> intro -> options -> gameplay / practice / character -> multiplayer).
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "loadroom") {
        // loadroom immediately transitions to intro during start().
        expect(t.room()).toBe("intro");
        t.steps(600);
        continue;
      }
      if (roomName === "gameplay" || roomName === "practice" || roomName === "character" || roomName === "multiplayer") {
        // Rooms reached via options expect globals set by objOptions (and objSelectPlayer1/2 for multiplayer).
        t.exec("global.players = 0; global.hard = 0; global.mode = 0; global.controls = 0;");
      }
      if (roomName === "multiplayer") {
        t.exec("global.p1sprite = sprLeftPlayerHit; global.p2sprite = sprEnemy1Hit;");
      }
      if (roomName !== "intro") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 25 === 0) t.tap(VK_Z);
        if (s % 30 === 0) t.tap(VK_A);
        if (s % 35 === 0) t.tap(VK_P);
        if (s % 40 === 0) t.tap(VK_DOWN);
        if (s % 45 === 0) t.tap(VK_RIGHT);
        if (s % 60 === 0) t.tap(VK_H);
        if (s % 65 === 0) t.tap(VK_F);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted single-player play with milestones", () => {
    const t = play(7);
    goFromIntroToOptions(t);
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    t.tap(VK_ENTER);
    t.steps(2);
    expect(t.room()).toBe("gameplay");

    let maxMatches = 1;
    let totalWon = 0;
    let totalLost = 0;
    let gameOvers = 0;

    for (let s = 0; s < 20000; s++) {
      if (t.room() === "intro") {
        gameOvers++;
        goFromIntroToOptions(t);
        t.tap(VK_ENTER);
        t.tap(VK_ENTER);
        t.tap(VK_ENTER);
        t.steps(2);
        continue;
      }
      const p = t.all("objLeftPlayer")[0];
      const ball = t.all("objBall")[0];
      const sprServe = t.game.constants.get("sprLeftPlayerServe");
      if (p && p.sprite_index === sprServe) {
        t.tap(VK_Z);
      } else if (p && ball && ball.hspeed < 0 && ball.x <= p.x + 40 && ball.x >= p.x - 45 && ball.vars.safe === 1) {
        t.game.keyDown(VK_LEFT);
        t.tap(VK_Z);
        t.game.keyUp(VK_LEFT);
      } else {
        t.game.step();
      }
      const matches = Number(t.game.globals.matches ?? 0);
      if (matches > maxMatches) maxMatches = matches;
      totalWon = Math.max(totalWon, Number(t.game.globals.totalwon ?? 0) + Number(t.game.globals.wonballs ?? 0));
      totalLost = Math.max(totalLost, Number(t.game.globals.totallost ?? 0) + Number(t.game.globals.lostballs ?? 0));
    }

    expect(t.ended()).toBe(false);
    expect(totalWon).toBeGreaterThan(10);
    expect(maxMatches + gameOvers).toBeGreaterThan(1);
  }, { timeout: 30000 });
});
