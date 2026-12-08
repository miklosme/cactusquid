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

const STEP = 4;
const GW = 160;
const GH = 75;
const SOLID_DEST = new Set([
  "castle",
  "factory",
  "carfactory",
  "barracks",
  "tankleft",
  "tankright",
  "tankup",
  "tankdown",
]);
const SHOOTABLE = new Set([...SOLID_DEST, "car", "enemysoldier"]);

function getInstBBox(inst: { object: number; x: number; y: number }): [number, number, number, number] {
  const o = pack.objects[inst.object]!;
  const sIdx = o.mask >= 0 ? o.mask : o.sprite;
  const sp = pack.sprites[sIdx]!;
  const b = sp.bbox;
  return [
    inst.x + b.left - sp.originX,
    inst.y + b.top - sp.originY,
    inst.x + b.right - sp.originX,
    inst.y + b.bottom - sp.originY,
  ];
}

function planSquadPath(
  players: { x: number; y: number }[],
  castles: { object: number; x: number; y: number }[],
  blocks: { object: number; x: number; y: number }[],
  destructibles: { object: number; x: number; y: number }[],
) {
  const p0 = players[0]!;
  const exactOffsets = players.map((p) => [p.x - p0.x, p.y - p0.y] as const);
  const blockBoxes = blocks.map(getInstBBox);
  const destBoxes = destructibles.map(getInstBBox);
  const castleBoxes = castles.map(getInstBBox);

  const blockGrid = new Uint8Array(GW * GH);
  const destGrid = new Uint8Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) {
    const py = gy * STEP;
    for (let gx = 0; gx < GW; gx++) {
      const px = gx * STEP;
      if (px < 3 || px > 635 || py < 3 || py > 294) {
        blockGrid[gy * GW + gx] = 1;
        continue;
      }
      for (const [bx1, by1, bx2, by2] of blockBoxes) {
        if (px + 3 >= bx1 && px - 2 <= bx2 && py + 3 >= by1 && py - 2 <= by2) {
          blockGrid[gy * GW + gx] = 1;
          break;
        }
      }
      if (!blockGrid[gy * GW + gx]) {
        for (const [dx1, dy1, dx2, dy2] of destBoxes) {
          if (px + 3 >= dx1 && px - 2 <= dx2 && py + 3 >= dy1 && py - 2 <= dy2) {
            destGrid[gy * GW + gx] = 1;
            break;
          }
        }
      }
    }
  }
  const cellOffsets = exactOffsets.map(([ox, oy]) => [Math.round(ox / STEP), Math.round(oy / STEP)] as const);

  const isGoal = (ax: number, ay: number) => {
    for (const [ox, oy] of exactOffsets) {
      const px = ax + ox;
      const py = ay + oy;
      for (const [cx1, cy1, , cy2] of castleBoxes) {
        if (py >= cy1 + 1 && py <= cy2 - 1 && cx1 >= px + 14 && cx1 <= px + 110) {
          let blocked = false;
          for (const [bx1, by1, bx2, by2] of blockBoxes) {
            if (py >= by1 && py <= by2 && bx2 >= px + 8 && bx1 <= cx1) {
              blocked = true;
              break;
            }
          }
          if (!blocked) return true;
        }
      }
    }
    return false;
  };

  const sx = Math.max(0, Math.min(GW - 1, Math.round(p0.x / STEP)));
  const sy = Math.max(0, Math.min(GH - 1, Math.round(p0.y / STEP)));
  const dist = new Int32Array(GW * GH).fill(1e9);
  const prev = new Int32Array(GW * GH).fill(-1);
  const buckets: number[][] = [];
  const push = (d: number, idx: number) => {
    (buckets[d] ??= []).push(idx);
  };
  const sIdx = sy * GW + sx;
  dist[sIdx] = 0;
  prev[sIdx] = -2;
  push(0, sIdx);
  let goalIdx = -1;
  for (let d = 0; d < buckets.length; d++) {
    const b = buckets[d];
    if (!b) continue;
    while (b.length) {
      const cur = b.pop()!;
      if (dist[cur] !== d) continue;
      const gx = cur % GW;
      const gy = (cur / GW) | 0;
      if (isGoal(gx * STEP, gy * STEP)) {
        goalIdx = cur;
        break;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
        let hitBlock = false;
        let stepCost = 1;
        for (const [ox, oy] of cellOffsets) {
          const px = nx + ox;
          const py = ny + oy;
          if (px < 0 || px >= GW || py < 0 || py >= GH || blockGrid[py * GW + px]) {
            hitBlock = true;
            break;
          }
          if (destGrid[py * GW + px]) stepCost += dx === 1 ? 25 : 250;
        }
        if (hitBlock) continue;
        const nIdx = ny * GW + nx;
        const nd = d + stepCost;
        if (nd < dist[nIdx]!) {
          dist[nIdx] = nd;
          prev[nIdx] = cur;
          push(nd, nIdx);
        }
      }
    }
    if (goalIdx !== -1) break;
  }
  if (goalIdx === -1) return null;
  const path: [number, number][] = [];
  for (let c = goalIdx; c >= 0; c = prev[c]!) path.push([(c % GW) * STEP, ((c / GW) | 0) * STEP]);
  path.reverse();
  return { path, destGrid, cellOffsets };
}

/** Plays xOLDIERS through all 10 campaign missions into rmCredits by keyboard input alone. */
function runCampaignBot(t: ReturnType<typeof play>, maxSteps: number) {
  const roomsVisited = new Set<string>([t.room()]);
  const levelsCleared = new Set<string>();
  let maxScore = 0;
  let lastRoom = t.room();
  let plan: ReturnType<typeof planSquadPath> = null;
  let prevCastles = -1;
  let prevPlayers = -1;
  let replanAt = 0;
  let holdingX = false;
  let proneTicks = 0;
  let proneCooldown = 0;
  let lastPx = -1;
  let lastPy = -1;
  let stallTicks = 0;
  let backoffTicks = 0;

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    if (r !== lastRoom) {
      lastRoom = r;
      plan = null;
      prevCastles = -1;
      prevPlayers = -1;
      replanAt = 0;
      stallTicks = 0;
      backoffTicks = 0;
      if (holdingX) {
        t.game.keyUp(VK_X);
        holdingX = false;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
    }
    if (r === "rmCredits") break;
    if (r === "rmMenu" || r.toLowerCase().includes("briefing")) {
      t.tap(VK_ENTER);
      continue;
    }

    const players = t.all("player");
    const castles = t.all("castle");
    if (castles.length === 0 && players.length > 0) {
      levelsCleared.add(r);
      if (holdingX) {
        t.game.keyUp(VK_X);
        holdingX = false;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
      t.tap(VK_ENTER);
      continue;
    }
    if (players.length === 0) {
      if (holdingX) {
        t.game.keyUp(VK_X);
        holdingX = false;
      }
      t.tap(VK_ENTER);
      continue;
    }

    const ctrl = t.all("controller")[0];
    const sc = Number(t.game.globals.gamescore ?? 0) + Number(ctrl?.vars.levelscore ?? 0);
    if (sc > maxScore) maxScore = sc;

    // 1. Prone (X) makes all soldiers immune to enemybullet and enemybullet2 on exact hitbox intersection.
    let bulletDanger = false;
    for (const eb of t.game.room.all) {
      const n = pack.objects[eb.object]!.name;
      if (n === "enemybullet") {
        for (const pl of players) {
          if (eb.y >= pl.y - 2 && eb.y <= pl.y + 3) {
            for (let k = 0; k <= 2; k++) {
              const bx = eb.x + eb.hspeed * k;
              if (bx + 3 >= pl.x - 2 && bx - 3 <= pl.x + 3) {
                bulletDanger = true;
                break;
              }
            }
          }
          if (bulletDanger) break;
        }
      } else if (n === "enemybullet2") {
        for (const pl of players) {
          if (eb.x >= pl.x - 2 && eb.x <= pl.x + 3) {
            for (let k = 0; k <= 2; k++) {
              const by = eb.y + eb.vspeed * k;
              if (by + 3 >= pl.y - 2 && by - 3 <= pl.y + 3) {
                bulletDanger = true;
                break;
              }
            }
          }
          if (bulletDanger) break;
        }
      }
      if (bulletDanger) break;
    }

    // 2. Cars kill even prone soldiers; step vertically out of an approaching car's lane.
    let carDodgeDir = 0;
    for (const c of t.all("car")) {
      for (const pl of players) {
        if (c.x > pl.x - 10 && c.x - pl.x < 36 && c.y + 7 >= pl.y - 2 && c.y + 3 <= pl.y + 3) {
          carDodgeDir = pl.y < c.y + 5 ? -1 : 1;
          break;
        }
      }
      if (carDodgeDir) break;
    }

    if (proneCooldown > 0) proneCooldown--;
    if (!bulletDanger) proneTicks = 0;
    if (bulletDanger && !carDodgeDir && proneCooldown === 0) {
      proneTicks++;
      if (proneTicks >= 80) {
        proneCooldown = 15;
        proneTicks = 0;
      }
      if (!holdingX) {
        t.game.keyDown(VK_X);
        holdingX = true;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
      t.game.step();
      continue;
    } else if (holdingX) {
      t.game.keyUp(VK_X);
      holdingX = false;
    }

    const blocks = t.all("block");
    const destructibles = t.game.room.all.filter((i) => SOLID_DEST.has(pack.objects[i.object]!.name));
    const p0 = players[0]!;
    if (p0.x === lastPx && p0.y === lastPy) stallTicks++;
    else {
      lastPx = p0.x;
      lastPy = p0.y;
      stallTicks = 0;
    }

    if (
      (!plan && s >= replanAt) ||
      (plan && plan.path.length === 0 && s >= replanAt) ||
      castles.length !== prevCastles ||
      players.length !== prevPlayers ||
      s >= replanAt
    ) {
      prevCastles = castles.length;
      prevPlayers = players.length;
      replanAt = s + 100;
      plan = planSquadPath(players, castles, blocks, destructibles);
    }

    const path = plan?.path ?? [];
    while (path.length > 1 && Math.abs(path[0]![0] - p0.x) <= 1 && Math.abs(path[0]![1] - p0.y) <= 1) path.shift();

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);

    const blockBoxes = blocks.map(getInstBBox);
    let wantShoot = false;
    let shootingSolidAhead = false;
    for (const pl of players) {
      for (const tgt of t.game.room.all) {
        const n = pack.objects[tgt.object]!.name;
        if (!SHOOTABLE.has(n)) continue;
        const [x1, y1, , y2] = getInstBBox(tgt);
        if (pl.y >= y1 && pl.y <= y2 && x1 >= pl.x + 6 && x1 <= pl.x + 114) {
          let blocked = false;
          for (const [bx1, by1, bx2, by2] of blockBoxes) {
            if (pl.y >= by1 && pl.y <= by2 && bx2 >= pl.x + 6 && bx1 <= x1) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            wantShoot = true;
            if (SOLID_DEST.has(n) && x1 <= pl.x + 110 && x1 >= pl.x + 10) shootingSolidAhead = true;
          }
        }
      }
    }

    // Hold standoff distance (~110px, outside 66px enemy bullet range) while breaching a solid destructible ahead.
    let holdRightForBreach = false;
    if (shootingSolidAhead && plan && path.length > 0 && path[0]![0] > p0.x) {
      for (const [wx, wy] of path.slice(0, 30)) {
        if (wx <= p0.x) break;
        const gx = Math.round(wx / STEP);
        const gy = Math.round(wy / STEP);
        for (const [ox, oy] of plan.cellOffsets) {
          const px = gx + ox;
          const py = gy + oy;
          if (px >= 0 && px < GW && py >= 0 && py < GH && plan.destGrid[py * GW + px]) {
            holdRightForBreach = true;
            break;
          }
        }
        if (holdRightForBreach) break;
      }
    }

    if (stallTicks > 60 && path.length > 1 && !holdRightForBreach && backoffTicks === 0) {
      backoffTicks = 30;
      stallTicks = 0;
    }

    if (carDodgeDir !== 0) {
      if (carDodgeDir < 0) t.game.keyDown(VK_UP);
      else t.game.keyDown(VK_DOWN);
    } else if (backoffTicks > 0) {
      backoffTicks--;
      t.game.keyDown(VK_LEFT);
    } else if (path.length > 0) {
      const [tx, ty] = path[0]!;
      if (p0.x < tx && !holdRightForBreach) t.game.keyDown(VK_RIGHT);
      else if (p0.x > tx) t.game.keyDown(VK_LEFT);
      if (p0.y < ty) t.game.keyDown(VK_DOWN);
      else if (p0.y > ty) t.game.keyDown(VK_UP);
    }

    if (wantShoot) t.game.keyDown(VK_Z);
    else t.game.keyUp(VK_Z);
    t.game.step();
  }
  if (holdingX) t.game.keyUp(VK_X);
  t.game.keyUp(VK_LEFT);
  t.game.keyUp(VK_RIGHT);
  t.game.keyUp(VK_UP);
  t.game.keyUp(VK_DOWN);
  t.game.keyUp(VK_Z);
  return { roomsVisited, levelsCleared, maxScore };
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

  test("Quit ends the game, Custom Level reaches rmLevelEditor, and Start Game clears all 10 campaign missions into rmCredits by input", () => {
    const tQuit = play();
    toMenu(tQuit);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_DOWN);
    tQuit.tap(VK_ENTER);
    expect(tQuit.ended()).toBe(true);

    const tEd = play();
    toMenu(tEd);
    tEd.tap(VK_DOWN);
    tEd.tap(VK_ENTER); // Custom Level submenu
    tEd.tap(VK_ENTER); // New Level -> rmLevelEditor
    expect(tEd.room()).toBe("rmLevelEditor");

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

    // In original player.gml:47-55, keyboard C begins with `exit`, and controller.gml:123 gates grenades on reload=0;
    // holding X lays the soldier prone (sprPlayerLay) and releasing restores sprPlayer.
    t.tap(VK_C);
    expect(t.all("grenade").length).toBe(0);
    t.game.keyDown(VK_X);
    t.steps(3);
    expect(p0.sprite_index).toBe(Number(t.game.constants.get("sprPlayerLay")));
    t.game.keyUp(VK_X);
    t.steps(1);
    expect(p0.sprite_index).toBe(Number(t.game.constants.get("sprPlayer")));

    // Clear all 10 campaign missions: rmLevel1 -> rmLevel2 -> heavytraffic -> multiplechoice ->
    // rmLevel3 -> lineoffire -> spiral -> breakthrough -> laststand -> finalcity -> rmCredits.
    const res = runCampaignBot(t, 28000);

    for (const lvl of [
      "rmLevel1",
      "rmLevel2",
      "heavytraffic",
      "multiplechoice",
      "rmLevel3",
      "lineoffire",
      "spiral",
      "breakthrough",
      "laststand",
      "finalcity",
    ]) {
      expect(res.levelsCleared.has(lvl)).toBe(true);
    }
    for (const r of [
      "rmLevel1",
      "rmBriefing2",
      "rmLevel2",
      "BriefingTraffic",
      "heavytraffic",
      "BriefingChoice",
      "multiplechoice",
      "rmBriefing3",
      "rmLevel3",
      "BriefingUnderfire",
      "lineoffire",
      "BriefingSpiral",
      "spiral",
      "Briefingbreakthrough",
      "breakthrough",
      "BriefingLaststand",
      "laststand",
      "BriefingFinal",
      "finalcity",
      "rmCredits",
    ]) {
      expect(res.roomsVisited.has(r)).toBe(true);
    }
    expect(t.room()).toBe("rmCredits");
    expect(t.all("credits").length).toBe(1);
    expect(t.all("objHead").length).toBe(1);
    expect(t.all("objCheering").length).toBe(3);
    expect(Number(t.game.globals.gamescore)).toBeGreaterThan(50000);
    expect(res.maxScore).toBeGreaterThan(50000);
    expect(t.music.played).toContainEqual({ room: "rmLevel1", file: "curt_cool_-_violence.mod", loop: true });
    expect(t.music.played).toContainEqual({ room: "rmBriefing2", file: "flies_in_my_eyes.mod", loop: true });
    expect(t.music.played).toContainEqual({ room: "finalcity", file: "curt_cool_-_fusion.mod", loop: true });
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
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
