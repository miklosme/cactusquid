import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, SilentMusic, type GamePack } from "@cactusquid/runner";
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

class RecordingMusic extends SilentMusic {
  readonly handles = new Map<number, string>();
  readonly loaded: { room: string; file: string }[] = [];
  readonly failedLoads: string[] = [];
  readonly played: { room: string; file: string; loop: boolean }[] = [];
  readonly stopped: { room: string; file: string }[] = [];
  currentRoom = () => "";

  override load(filename: string): number {
    const h = super.load(filename);
    if (h > 0) {
      this.handles.set(h, filename);
      this.loaded.push({ room: this.currentRoom(), file: filename });
    } else {
      this.failedLoads.push(filename);
    }
    return h;
  }

  override play(handle: number, loop: boolean): void {
    super.play(handle, loop);
    const file = this.handles.get(handle);
    if (file) this.played.push({ room: this.currentRoom(), file, loop });
  }

  override stop(handle: number): void {
    super.stop(handle);
    const file = this.handles.get(handle);
    if (file) this.stopped.push({ room: this.currentRoom(), file });
  }
}

function play(seed = 1) {
  const gfx = new NullGfx();
  const music = new RecordingMusic(pack.music);
  let ended = false;
  const game = new Game(pack, { gfx, music, seed, onEnd: () => (ended = true) });
  const room = () => pack.rooms[game.room.index]!.name;
  music.currentRoom = room;
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => pack.objects[i.object]!.name === name);
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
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
  return { game, gfx, music, names, all, room, tap, steps, exec, ended: () => ended };
}

function toMenu(t: ReturnType<typeof play>) {
  t.tap(88, "X");
  t.tap(79, "O");
  t.tap(76, "L");
  t.tap(VK_ENTER);
}

function toLevel1(t: ReturnType<typeof play>) {
  toMenu(t);
  t.tap(VK_ENTER); // rmMenu -> rmBriefing1
  let guard = 0;
  while (t.room() === "rmBriefing1" && guard++ < 20) {
    t.tap(VK_ENTER);
  }
}

describe("xOLDIERS", () => {
  test("the pack carries the whole game including the 3 extracted music modules", () => {
    expect(pack.unsupported).toEqual([]);
    const musicKeys = (pack.music ?? []).map((m) => m.name.toLowerCase()).sort();
    expect(musicKeys).toEqual([
      "curt_cool_-_fusion.mod",
      "curt_cool_-_violence.mod",
      "flies_in_my_eyes.mod",
    ]);
  });

  test("it opens on the name entry screen, loads the 3 modules on rmMenu, and switches music for gameplay", () => {
    const t = play();
    expect(t.room()).toBe("rmInit");
    expect(t.names()).toContain("entername");
    expect(t.game.windowSize()).toEqual([1280, 640]);
    toMenu(t);
    expect(t.room()).toBe("rmMenu");
    expect(t.game.dialogs.isOpen).toBe(false);
    expect(t.game.globals.name).toBe("XOL");
    expect(t.music.failedLoads).toEqual([]);
    expect(t.music.loaded).toEqual([
      { room: "rmMenu", file: "flies_in_my_eyes.mod" },
      { room: "rmMenu", file: "curt_cool_-_violence.mod" },
      { room: "rmMenu", file: "curt_cool_-_fusion.mod" },
    ]);
    expect(t.music.played).toEqual([
      { room: "rmMenu", file: "curt_cool_-_violence.mod", loop: true },
    ]);

    // Advancing through rmBriefing1 stops the menu theme and starts the battle theme for rmLevel1.
    t.tap(VK_ENTER);
    expect(t.room()).toBe("rmBriefing1");
    let guard = 0;
    while (t.room() === "rmBriefing1" && guard++ < 20) t.tap(VK_ENTER);
    expect(t.room()).toBe("rmLevel1");
    expect(t.music.stopped).toContainEqual({ room: "rmBriefing1", file: "curt_cool_-_violence.mod" });
    expect(t.music.played).toContainEqual({ room: "rmBriefing1", file: "flies_in_my_eyes.mod", loop: true });
  });

  test("Quit ends the game, and Start Game clears rmLevel1, rmLevel2, and heavytraffic into multiplechoice by play", () => {
    const tQuit = play();
    toMenu(tQuit);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_ENTER);
    expect(tQuit.ended()).toBe(true);

    const t = play(1);
    toLevel1(t);
    expect(t.room()).toBe("rmLevel1");
    expect(t.all("player").length).toBeGreaterThan(0);
    expect(t.all("castle").length).toBeGreaterThan(0);

    const p0 = t.all("player")[0]!;
    const x0 = p0.x;
    t.game.keyDown(VK_RIGHT);
    t.game.keyDown(VK_Z);
    t.steps(15);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_Z);
    expect(p0.x).toBeGreaterThan(x0);
    expect(t.names()).toContain("bullet");

    // In original player.gml:47-55, keyboard C begins with `exit`, so C spawns no grenade;
    // holding X lays the soldier prone (sprPlayerLay) and releasing restores sprPlayer.
    t.tap(VK_C);
    expect(t.all("grenade").length).toBe(0);
    t.game.keyDown(VK_X);
    t.steps(3);
    expect(p0.sprite_index).toBe(Number(t.game.constants.get("sprPlayerLay")));
    t.game.keyUp(VK_X);
    t.steps(1);
    expect(p0.sprite_index).toBe(Number(t.game.constants.get("sprPlayer")));

    // Clear rmLevel1 -> rmBriefing2 -> rmLevel2 -> BriefingTraffic -> heavytraffic -> BriefingChoice -> multiplechoice.
    let maxScore = 0;
    let level1Cleared = false;
    let level2Cleared = false;
    let heavyTrafficCleared = false;
    const roomsVisited = new Set<string>([t.room()]);
    for (let s = 0; s < 16000 && !t.ended(); s++) {
      const r = t.room();
      roomsVisited.add(r);
      if (r === "rmMenu" || r.toLowerCase().includes("briefing")) {
        t.tap(VK_ENTER);
        continue;
      }
      const castles = t.all("castle");
      const players = t.all("player");
      if (castles.length === 0 && players.length > 0) {
        if (r === "rmLevel1") level1Cleared = true;
        if (r === "rmLevel2") level2Cleared = true;
        if (r === "heavytraffic") heavyTrafficCleared = true;
        t.tap(VK_ENTER);
        continue;
      }
      if (players.length === 0) {
        t.tap(VK_ENTER);
        continue;
      }
      const ctrl = t.all("controller")[0];
      const sc = Number(t.game.globals.gamescore ?? 0) + Number(ctrl?.vars.levelscore ?? 0);
      if (sc > maxScore) maxScore = sc;

      const pl = players[0]!;
      const target = castles[0]!;
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (r === "heavytraffic") {
        // Flank north of the tank wall (y=84) to x=384, slip through y=132 past carfactory (x=432), then shoot castle centers (y+8).
        const destX = pl.x < 384 && pl.y > 100 ? pl.x : target.x - 90;
        const destY = pl.x < 384 ? 84 : target.y + 8;
        if (pl.x < destX - 6) t.game.keyDown(VK_RIGHT);
        else if (pl.x > destX + 6) t.game.keyDown(VK_LEFT);
        if (pl.y < destY - 3) t.game.keyDown(VK_DOWN);
        else if (pl.y > destY + 3) t.game.keyDown(VK_UP);
      } else {
        const closeEnemy = t.all("enemy").find((e) => Math.hypot(e.x - pl.x, e.y - pl.y) < 120 && e.x > pl.x - 10);
        const tgt = closeEnemy ?? target;
        const desiredX = tgt.x - 75;
        if (pl.x < desiredX - 10) t.game.keyDown(VK_RIGHT);
        else if (pl.x > desiredX + 10) t.game.keyDown(VK_LEFT);
        if (pl.y < tgt.y - 6) t.game.keyDown(VK_DOWN);
        else if (pl.y > tgt.y + 6) t.game.keyDown(VK_UP);
      }
      if (s % 6 < 3) t.game.keyDown(VK_Z);
      else t.game.keyUp(VK_Z);
      t.game.step();
      if (roomsVisited.has("multiplechoice")) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(level1Cleared).toBe(true);
    expect(level2Cleared).toBe(true);
    expect(heavyTrafficCleared).toBe(true);
    expect(roomsVisited.has("rmBriefing2")).toBe(true);
    expect(roomsVisited.has("rmLevel2")).toBe(true);
    expect(roomsVisited.has("BriefingTraffic")).toBe(true);
    expect(roomsVisited.has("heavytraffic")).toBe(true);
    expect(roomsVisited.has("BriefingChoice")).toBe(true);
    expect(roomsVisited.has("multiplechoice")).toBe(true);
    expect(Number(t.game.globals.gamescore)).toBeGreaterThan(0);
    expect(maxScore).toBeGreaterThan(5000);
    expect(t.music.played).toContainEqual({ room: "rmLevel1", file: "curt_cool_-_violence.mod", loop: true });
    expect(t.music.played).toContainEqual({ room: "rmBriefing2", file: "flies_in_my_eyes.mod", loop: true });
  });

  test("room sweep: every room plays 600 steps without error", () => {
    // Reached by play: rmInit, rmMenu, rmBriefing1, rmLevel1 (and later briefings/levels).
    // Remaining rooms swept with room_goto after rmInit/rmMenu setup.
    const redirectToMenu = new Set([
      "rmHighscores",
      "rmLevelSelect",
      "rmLevelLocal",
      "rmLevelLoad",
      "rmCustomBriefing",
      "rmCustomLevel",
    ]);
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName === "rmMenu") {
        toMenu(t);
      } else if (roomName !== "rmInit") {
        toMenu(t);
        t.exec('global.mission = "DESTROY THE BASE!";');
        if (roomName === "rmCustomBriefing") {
          t.exec('global.offline = 1; global.my_level = "test"; global.levelstring = "CUSTOM|DESTROY IT|03216002";');
        } else if (roomName === "rmCustomLevel") {
          t.exec('global.offline = 1; global.my_level = "test"; global.levelstring = "03216002";');
        }
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      const expected = redirectToMenu.has(roomName) ? [roomName, "rmMenu"] : [roomName];
      expect(expected).toContain(t.room());
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) t.game.keyDown(VK_LEFT);
        if (s % 40 === 20) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 39) t.game.keyUp(VK_RIGHT);
        if (s % 50 === 0) t.game.keyDown(VK_UP);
        if (s % 50 === 25) { t.game.keyUp(VK_UP); t.game.keyDown(VK_DOWN); }
        if (s % 50 === 49) t.game.keyUp(VK_DOWN);
        if (s % 25 === 0) t.game.keyDown(VK_Z);
        if (s % 25 === 10) t.game.keyUp(VK_Z);
        if (s % 80 === 0) t.tap(VK_C);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(1);
    toLevel1(t);
    let maxScore = 0;
    let soldierDrops = 0;
    let prevSoldiers = t.all("player").length;
    const roomsVisited = new Set<string>([t.room()]);

    for (let s = 0; s < 20000; s++) {
      const r = t.room();
      roomsVisited.add(r);
      if (r === "rmMenu" || r.toLowerCase().includes("briefing") || t.all("castle").length === 0 || t.all("player").length === 0) {
        if (s % 10 === 0) t.tap(VK_ENTER);
        else t.game.step();
        continue;
      }
      const ctrl = t.all("controller")[0];
      const sc = Number(t.game.globals.gamescore ?? 0) + Number(ctrl?.vars.levelscore ?? 0);
      if (sc > maxScore) maxScore = sc;
      const curSoldiers = t.all("player").length;
      if (curSoldiers < prevSoldiers) soldierDrops++;
      prevSoldiers = curSoldiers;

      const pl = t.all("player")[0];
      const target = t.all("enemy")[0] ?? t.all("castle")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (pl && target) {
        const dist = Math.hypot(pl.x - target.x, pl.y - target.y);
        if (dist > 110) {
          if (pl.x < target.x - 20) t.game.keyDown(VK_RIGHT);
          else if (pl.x > target.x + 20) t.game.keyDown(VK_LEFT);
        } else if (dist < 60) {
          if (pl.x < target.x) t.game.keyDown(VK_LEFT);
          else t.game.keyDown(VK_RIGHT);
        }
        if (pl.y < target.y - 6) t.game.keyDown(VK_DOWN);
        else if (pl.y > target.y + 6) t.game.keyDown(VK_UP);
      }
      if (s % 6 < 3) t.game.keyDown(VK_Z);
      else t.game.keyUp(VK_Z);
      if (s % 45 === 0) t.tap(VK_C);
      else if (s % 150 === 0) { t.game.keyDown(VK_X); t.game.step(); t.game.keyUp(VK_X); }
      else t.game.step();
      if (t.ended()) break;
    }
    expect(t.ended()).toBe(false);
    expect(maxScore).toBeGreaterThan(5000);
    expect(roomsVisited.has("rmLevel1")).toBe(true);
    expect(roomsVisited.has("rmLevel2")).toBe(true);
    expect(roomsVisited.has("heavytraffic")).toBe(true);
    expect(soldierDrops).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
