import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_ESCAPE = 27;
const VK_SPACE = 32;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_C = 67;
const VK_V = 86;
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

function startStoryIntoRoom0(t: ReturnType<typeof play>) {
  // loadroom immediately advances to room1 (main menu).
  expect(t.room()).toBe("room1");
  // Enter twice: current 0->1, then my_select=0 starts story mode (fade_out -> institute_intro).
  t.tap(VK_ENTER);
  t.steps(2);
  t.tap(VK_ENTER);
  let guard = 0;
  while (t.room() === "room1" && guard++ < 150) t.game.step();
  expect(t.room()).toBe("institute_intro");

  // Skip the three intro cutscenes with Space -> meeting_grant -> the_hangar1 -> room0.
  for (const expected of ["meeting_grant", "the_hangar1", "room0"]) {
    t.steps(20);
    t.tap(VK_SPACE);
    guard = 0;
    while (t.room() !== expected && guard++ < 200) t.game.step();
    expect(t.room()).toBe(expected);
  }
}

function selectDifficultyFromMenu(t: ReturnType<typeof play>, difficulty: "easy" | "hard") {
  expect(t.room()).toBe("room1");
  // current 0 -> 1 (START GAME), my_select=0 -> 2 (DIFFICULTY) -> current 3 (my_select stays 2)
  t.tap(VK_ENTER);
  t.steps(2);
  t.tap(VK_DOWN);
  t.tap(VK_DOWN);
  t.tap(VK_ENTER);
  t.steps(2);
  expect(t.all("menu_obj")[0]?.vars.current).toBe(3);
  if (difficulty === "easy") {
    // my_select 2 -> 0 (EASY -> global.difficulty=1, returns to current=0 with my_select=0)
    t.tap(VK_UP);
    t.tap(VK_UP);
    t.tap(VK_ENTER);
    expect(t.game.globals.difficulty).toBe(1);
  } else {
    // my_select 2 -> 1 (HARD -> global.difficulty=0, returns to current=0 with my_select=1)
    t.tap(VK_UP);
    t.tap(VK_ENTER);
    expect(t.game.globals.difficulty).toBe(0);
    // Return cursor to my_select=0 (START GAME).
    t.tap(VK_UP);
  }
  t.steps(2);
  expect(t.all("menu_obj")[0]?.vars.current).toBe(0);
  expect(t.all("menu_obj")[0]?.vars.my_select).toBe(0);
}

function enterFreePlayFromMenu(
  t: ReturnType<typeof play>,
  mission: 0 | 1 | 2,
  ship: 0 | 1 | 2,
) {
  expect(t.room()).toBe("room1");
  // current 0 -> 1 (START GAME) -> down to FREE PLAY (my_select=1) -> current 2 (my_select stays 1)
  t.tap(VK_ENTER);
  t.steps(2);
  t.tap(VK_DOWN);
  t.tap(VK_ENTER);
  t.steps(2);
  expect(t.all("menu_obj")[0]?.vars.current).toBe(2);
  if (mission === 0) t.tap(VK_UP);
  else if (mission === 2) t.tap(VK_DOWN);
  t.tap(VK_ENTER);
  // character_select starts with reload=10, my_dir=180, choice=0.
  t.steps(15);
  expect(t.all("character_select").length).toBe(1);
  for (let i = 0; i < ship; i++) {
    t.tap(VK_RIGHT);
    t.steps(20); // my_dir animates 0 -> 180 at +10/step
  }
  expect(t.all("character_select")[0]?.vars.choice).toBe(ship);
  t.tap(VK_ENTER);
  let guard = 0;
  while (t.room() === "room1" && guard++ < 250) t.game.step();
  const expectedRoom = mission === 0 ? "room0" : mission === 1 ? "level2_room" : "room4";
  expect(t.room()).toBe(expectedRoom);
  expect(t.game.globals.story).toBe(0);
  expect(t.game.globals.choice).toBe(ship);
}

interface PlaythroughResult {
  roomsVisited: Set<string>;
  bossesSeen: Set<string>;
  bulletsSpawned: number;
  cutscene7Line19: string | null;
  egg: {
    sawTop: boolean;
    sawBottom: boolean;
    startHp: number;
    minHp: number;
    sawOpen: boolean;
    sawEnigma: boolean;
    sawEnigmaOpen: boolean;
    sawLevel1End: boolean;
  };
  shipStats: {
    sawRocketeerThrust: boolean;
    sawRocketeerSpread: boolean;
    sawRocketeerOrbit: boolean;
    sawRocketeerBomb: boolean;
    sawWomanGaimLatch: boolean;
    sawWomanWbullet: boolean;
    sawWomanLaser: boolean;
    sawWomanBomb: boolean;
  };
}

/**
 * Closed-loop combat & cutscene driver for Akuchizoku across all 3 ships (`player`, `rocketeer`, `woman`)
 * and all 3 missions (`room0`, `level2_room`, `room4`). Space is ONLY ever tapped inside cutscenes,
 * never inside combat rooms (so `eggboss_center`'s Space debug skip is never triggered).
 */
function driveAkuchizoku(
  t: ReturnType<typeof play>,
  opts: {
    stopRoom: string;
    maxSteps?: number;
    skipCutscenes?: boolean;
  },
): PlaythroughResult {
  const objIdx = (name: string) => pack.objects.findIndex((o) => o?.name === name);
  const enemyParent = objIdx("enemy");
  const bossParent = objIdx("boss");
  const eshotParent = objIdx("enemy_shot");
  const skelParent = objIdx("skeleton");
  const bturretParent = objIdx("bturret");
  const playerObjParent = objIdx("player_obj");

  const parentCache = new Map<number, Set<number>>();
  const isChild = (o: number, p: number) => {
    if (p < 0) return false;
    let set = parentCache.get(o);
    if (!set) {
      set = new Set<number>();
      let cur = o;
      while (cur >= 0) {
        set.add(cur);
        cur = pack.objects[cur]?.parent ?? -100;
      }
      parentCache.set(o, set);
    }
    return set.has(p);
  };

  const getWorldBBox = (inst: {
    object: number;
    mask_index: number;
    sprite_index: number;
    x: number;
    y: number;
    image_xscale: number;
    image_yscale: number;
  }): [number, number, number, number] => {
    const o = pack.objects[inst.object]!;
    const sIdx =
      inst.mask_index >= 0
        ? inst.mask_index
        : inst.sprite_index >= 0
          ? inst.sprite_index
          : o.mask >= 0
            ? o.mask
            : o.sprite;
    const sp = pack.sprites[sIdx];
    if (!sp) return [inst.x - 8, inst.y - 8, inst.x + 8, inst.y + 8];
    const sx = inst.image_xscale || 1;
    const sy = inst.image_yscale || 1;
    const x1 = inst.x + (sp.bbox.left - sp.originX) * sx;
    const x2 = inst.x + (sp.bbox.right + 1 - sp.originX) * sx;
    const y1 = inst.y + (sp.bbox.top - sp.originY) * sy;
    const y2 = inst.y + (sp.bbox.bottom + 1 - sp.originY) * sy;
    return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
  };

  const moves9 = [[-4, -4], [-4, 0], [-4, 4], [0, -4], [0, 0], [0, 4], [4, -4], [4, 0], [4, 4]] as const;
  const moves5 = [[0, 0], [-4, 0], [4, 0], [0, -4], [0, 4]] as const;
  const cutscenes = new Set([
    "institute_intro",
    "meeting_grant",
    "the_hangar1",
    "hospital1",
    "the_hangar2",
    "hospital2",
    "the_hangar3",
  ]);
  const clearKeys = () => {
    for (const vk of [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X, VK_C, VK_V]) t.game.keyUp(vk);
  };

  let lastRoom = t.room();
  const prevPos = new Map<number, [number, number]>();
  const roomsVisited = new Set<string>([lastRoom]);
  const bossesSeen = new Set<string>();
  let bulletsSpawned = 0;
  let cutscene7Line19: string | null = null;
  const egg = {
    sawTop: false,
    sawBottom: false,
    startHp: -1,
    minHp: Infinity,
    sawOpen: false,
    sawEnigma: false,
    sawEnigmaOpen: false,
    sawLevel1End: false,
  };
  const shipStats = {
    sawRocketeerThrust: false,
    sawRocketeerSpread: false,
    sawRocketeerOrbit: false,
    sawRocketeerBomb: false,
    sawWomanGaimLatch: false,
    sawWomanWbullet: false,
    sawWomanLaser: false,
    sawWomanBomb: false,
  };

  const maxSteps = opts.maxSteps ?? 60_000;
  const skipCutscenes = opts.skipCutscenes ?? true;

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    if (r !== lastRoom) {
      lastRoom = r;
      prevPos.clear();
      clearKeys();
    }
    if (r === opts.stopRoom && s > 0) break;
    if (r === "room1") {
      t.game.step();
      continue;
    }
    if (r === "the_hangar3") {
      const c7 = t.all("cutscene7")[0];
      const lines = c7?.vars.line;
      if (Array.isArray(lines) && typeof lines[19] === "string") {
        cutscene7Line19 = lines[19];
      }
    }
    if (cutscenes.has(r)) {
      if (skipCutscenes && s % 15 === 0) t.tap(VK_SPACE);
      else t.game.step();
      continue;
    }

    // Track eggboss fight state by input (Space is never pressed outside cutscenes!).
    const eggCenter = t.all("eggboss_center")[0];
    if (eggCenter) {
      const hp = Number(eggCenter.vars.energie ?? 0);
      if (egg.startHp < 0) egg.startHp = hp;
      if (hp < egg.minHp) egg.minHp = hp;
      if (Number(eggCenter.vars.open ?? 0) === 1) egg.sawOpen = true;
    }
    if (t.all("eggboss_top").length > 0) egg.sawTop = true;
    if (t.all("eggboss_bottom").length > 0) egg.sawBottom = true;
    const eggEnigma = t.all("eggboss_enigma")[0];
    if (eggEnigma) {
      egg.sawEnigma = true;
      if (Number(eggEnigma.vars.open ?? 0) === 1) egg.sawEnigmaOpen = true;
    }
    if (t.all("level1_end").length > 0) egg.sawLevel1End = true;

    const curVel = new Map<number, [number, number]>();
    for (const inst of t.game.room.all) {
      const pp = prevPos.get(inst.id);
      curVel.set(inst.id, [inst.hspeed || (pp ? inst.x - pp[0] : 0), inst.vspeed || (pp ? inst.y - pp[1] : 0)]);
      prevPos.set(inst.id, [inst.x, inst.y]);
    }
    if (s % 250 === 0) {
      const ids = new Set(t.game.room.all.map((i) => i.id));
      for (const k of prevPos.keys()) if (!ids.has(k)) prevPos.delete(k);
    }

    const p = t.game.room.all.find((i) => i.isActive() && isChild(i.object, playerObjParent));
    if (!p || p.speed > 0) {
      clearKeys();
      t.game.step();
      continue;
    }
    const shipName = pack.objects[p.object]!.name;

    const rawHazards: {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      vx: number;
      vy: number;
      gx: number;
      gy: number;
      dist: number;
      big: boolean;
    }[] = [];
    const targets: {
      inst: (typeof t.game.room.all)[number];
      name: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      prio: number;
    }[] = [];
    let bearCharging = false;
    let bearTopY = 400;

    for (const inst of t.game.room.all) {
      const o = inst.object;
      const name = pack.objects[o]!.name;
      const isShot = isChild(o, eshotParent);
      const isSkel = isChild(o, skelParent);
      const isEnemy = isChild(o, enemyParent);
      const isBoss = isChild(o, bossParent);
      const isTurret = isChild(o, bturretParent);
      const isLvl2Boss = name.startsWith("lvl2_");
      if (isBoss) bossesSeen.add(name);
      if (isShot || isSkel || (isEnemy && Number(inst.vars.energie ?? 1) > 0)) {
        const [x1, y1, x2, y2] = getWorldBBox(inst);
        const [vx, vy] = curVel.get(inst.id) ?? [0, 0];
        const gr = inst.gravity || 0;
        const gRad = ((inst.gravity_direction || 270) * Math.PI) / 180;
        const dist = Math.hypot(
          Math.max(0, Math.max(p.x - x2, x1 - (p.x + 32))),
          Math.max(0, Math.max(p.y - y2, y1 - p.y)),
        );
        const big = x2 - x1 > 48 || y2 - y1 > 48;
        if (dist < 280 || big) {
          rawHazards.push({ x1, y1, x2, y2, vx, vy, gx: gr * Math.cos(gRad), gy: -gr * Math.sin(gRad), dist, big });
        }
        if (name === "twobears" && Number(inst.vars.phase) === 1) {
          bearCharging = true;
          bearTopY = y1;
        }
      }
      if ((isLvl2Boss || ((isEnemy || isBoss) && Number(inst.vars.energie ?? 0) > 0)) && inst.x > 30 && inst.x < 680) {
        const [x1, y1, x2, y2] = getWorldBBox(inst);
        if (x2 > p.x + 20) {
          targets.push({ inst, name, x1, y1, x2, y2, prio: isTurret ? 3 : isBoss || isLvl2Boss ? 2 : 1 });
        }
      }
    }

    rawHazards.sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0) || a.dist - b.dist);
    const hazards = rawHazards.slice(0, 22);
    const H = hazards.length;
    const hSteps = 14;
    const hBoxes = new Float32Array(H * hSteps * 4);
    for (let i = 0; i < H; i++) {
      const h = hazards[i]!;
      let x1 = h.x1;
      let y1 = h.y1;
      let x2 = h.x2;
      let y2 = h.y2;
      let vx = h.vx;
      let vy = h.vy;
      for (let k = 0; k < hSteps; k++) {
        vx += h.gx;
        vy += h.gy;
        x1 += vx;
        x2 += vx;
        y1 += vy;
        y2 += vy;
        const base = (i * hSteps + k) * 4;
        hBoxes[base] = x1;
        hBoxes[base + 1] = y1;
        hBoxes[base + 2] = x2;
        hBoxes[base + 3] = y2;
      }
    }

    targets.sort((a, b) => b.prio - a.prio || a.x1 - b.x1);
    const tgt = targets[0];
    const minX = 24;
    const maxX = 560;
    const minY = 20;
    const maxY = r === "room0" ? 392 : 444;
    const enigma = t.all("eggboss_enigma")[0];
    const rocket = t.all("pickuprocket").find((rk) => rk.x > 40 && rk.x < 460 && rk.y > 32 && rk.y < maxY - 16);

    let desiredX = 110;
    let desiredY = 200;
    if (enigma) {
      desiredX = enigma.x;
      desiredY = enigma.y;
    } else if (bearCharging) {
      desiredX = 96;
      desiredY = Math.max(minY + 16, bearTopY - 45);
    } else if (
      rocket &&
      ((shipName === "player" && Number(p.vars.missiles ?? 0) < 6) ||
        (shipName === "woman" && Number(p.vars.lasers ?? 0) < 6)) &&
      (!tgt || tgt.prio < 2 || (tgt.name === "eggboss_center" && Number(tgt.inst.vars.open) === 0))
    ) {
      desiredX = rocket.x;
      desiredY = rocket.y;
    } else if (tgt) {
      desiredY = Math.max(minY + 8, Math.min(maxY - 8, (tgt.y1 + tgt.y2) / 2));
      desiredX = Math.max(70, Math.min(160, tgt.x1 - 140));
    }

    // Use each ship's own world bbox offset around (p.x, p.y).
    const [pbx1, pby1, pbx2, pby2] = getWorldBBox(p);
    const pOffX1 = shipName === "player" ? 5 : pbx1 - p.x - 2;
    const pOffX2 = shipName === "player" ? 35 : pbx2 - p.x + 2;
    const pOffY1 = shipName === "player" ? -7 : pby1 - p.y - 2;
    const pOffY2 = shipName === "player" ? 7 : pby2 - p.y + 2;

    const topBorder = Math.min(minY + 36, desiredY - 8);
    const botBorder = Math.max(maxY - 36, desiredY + 8);
    const inv = Number(p.vars.invincible ?? 0);
    let bestDx = 0;
    let bestDy = 0;
    let bestScore = Infinity;

    for (const [dx1, dy1] of moves9) {
      const x1 = p.x + dx1;
      const y1 = p.y + dy1;
      if (x1 < minX || x1 > maxX || y1 < minY || y1 > maxY) continue;
      let stage1Cost = 0;
      let cx1 = p.x;
      let cy1 = p.y;
      if (inv <= 10) {
        for (let k = 0; k < 5; k++) {
          cx1 = Math.max(minX, Math.min(maxX, cx1 + dx1));
          cy1 = Math.max(minY, Math.min(maxY, cy1 + dy1));
          const px1 = cx1 + pOffX1;
          const px2 = cx1 + pOffX2;
          const py1 = cy1 + pOffY1;
          const py2 = cy1 + pOffY2;
          for (let i = 0; i < H; i++) {
            const b = (i * hSteps + k) * 4;
            const ox = Math.max(0, Math.max(px1 - hBoxes[b + 2]!, hBoxes[b]! - px2));
            const oy = Math.max(0, Math.max(py1 - hBoxes[b + 3]!, hBoxes[b + 1]! - py2));
            if (ox === 0 && oy === 0) stage1Cost += k <= 1 ? 1e9 : 2e7 / (k + 1);
            else {
              const d2 = ox * ox + oy * oy;
              if (d2 < 600) stage1Cost += 400 / (d2 + 8) / (k * 0.4 + 1);
            }
          }
        }
      } else {
        cx1 = Math.max(minX, Math.min(maxX, p.x + dx1 * 5));
        cy1 = Math.max(minY, Math.min(maxY, p.y + dy1 * 5));
      }

      let bestCont = Infinity;
      for (const [dx2, dy2] of moves5) {
        let cx = cx1;
        let cy = cy1;
        let cont = 0;
        if (inv <= 10) {
          for (let k = 5; k < hSteps; k++) {
            cx = Math.max(minX, Math.min(maxX, cx + dx2));
            cy = Math.max(minY, Math.min(maxY, cy + dy2));
            const px1 = cx + pOffX1;
            const px2 = cx + pOffX2;
            const py1 = cy + pOffY1;
            const py2 = cy + pOffY2;
            for (let i = 0; i < H; i++) {
              const b = (i * hSteps + k) * 4;
              const ox = Math.max(0, Math.max(px1 - hBoxes[b + 2]!, hBoxes[b]! - px2));
              const oy = Math.max(0, Math.max(py1 - hBoxes[b + 3]!, hBoxes[b + 1]! - py2));
              if (ox === 0 && oy === 0) cont += 5e6 / (k + 1);
              else {
                const d2 = ox * ox + oy * oy;
                if (d2 < 500) cont += 180 / (d2 + 8) / (k * 0.4 + 1);
              }
            }
          }
        } else {
          cx = Math.max(minX, Math.min(maxX, cx1 + dx2 * 9));
          cy = Math.max(minY, Math.min(maxY, cy1 + dy2 * 9));
        }
        if (cy < topBorder) cont += (topBorder - cy) * 4;
        if (cy > botBorder) cont += (cy - botBorder) * 4;
        if (cx < minX + 36) cont += (minX + 36 - cx) * 4;
        if (!enigma && cx > 420) cont += (cx - 420) * 3;
        if (cont < bestCont) bestCont = cont;
      }

      const total = stage1Cost + bestCont + Math.hypot((x1 - desiredX) * 0.45, y1 - desiredY) * 1.0;
      if (total < bestScore) {
        bestScore = total;
        bestDx = dx1;
        bestDy = dy1;
      }
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    if (bestDx < 0) t.game.keyDown(VK_LEFT);
    else if (bestDx > 0) t.game.keyDown(VK_RIGHT);
    if (bestDy < 0) t.game.keyDown(VK_UP);
    else if (bestDy > 0) t.game.keyDown(VK_DOWN);

    const aligned = !!tgt && p.y >= tgt.y1 - 8 && p.y <= tgt.y2 + 8;
    const isBossFight = !!tgt && tgt.prio >= 2;
    const bossVulnerable = !tgt || tgt.name !== "eggboss_center" || Number(tgt.inst.vars.open) === 1;
    const lvl2ArmorVulnerable =
      !tgt || !tgt.name.startsWith("lvl2_") || Number(tgt.inst.vars.reload ?? 0) > Number(tgt.inst.vars.limit ?? 0);

    if (shipName === "player") {
      const beforeB = t.all("bullet").length;
      if (
        aligned &&
        isBossFight &&
        bossVulnerable &&
        lvl2ArmorVulnerable &&
        Number(p.vars.bombs) > 0 &&
        Number(p.vars.rage) === 0 &&
        (tgt.name.startsWith("lvl2_") || Number(tgt.inst.vars.energie) >= 80)
      ) {
        t.game.keyUp(VK_Z);
        t.tap(VK_C);
      } else if (
        aligned &&
        isBossFight &&
        bossVulnerable &&
        lvl2ArmorVulnerable &&
        Number(p.vars.missiles) > 0 &&
        Number(p.vars.reload) === 0 &&
        Number(p.vars.rage) === 0
      ) {
        t.game.keyUp(VK_Z);
        t.tap(VK_X);
      } else {
        t.game.keyDown(VK_Z);
        t.game.step();
      }
      if (t.all("bullet").length > beforeB) bulletsSpawned++;
    } else if (shipName === "rocketeer") {
      const attack = Number(p.vars.attack ?? 0);
      const retract = Number(p.vars.retract ?? 0);
      const length = Number(p.vars.length ?? 0);
      const bombAttack = Number(p.vars.bombattack ?? 0);
      if (t.all("skeletonbullet").length > 0) shipStats.sawRocketeerSpread = true;
      if (t.all("skeletonsuper").length > 0) shipStats.sawRocketeerBomb = true;
      if (attack === 2 && retract === 0) shipStats.sawRocketeerOrbit = true;
      const beforeB = t.all("bullet").length;
      t.game.keyUp(VK_Z);
      t.game.keyUp(VK_X);
      t.game.keyUp(VK_C);
      t.game.keyUp(VK_V);
      if (!shipStats.sawRocketeerThrust && attack === 0 && length >= 96 && Number(p.vars.sreload ?? 0) === 0) {
        t.game.keyDown(VK_V);
        shipStats.sawRocketeerThrust = true;
        t.game.step();
      } else if (shipStats.sawRocketeerThrust && attack === 0 && retract === 0) {
        t.tap(VK_C); // 0 -> 1
      } else if (attack === 1 && !shipStats.sawRocketeerSpread && length >= 96) {
        t.game.keyDown(VK_V);
        t.game.step();
      } else if (attack === 1 && shipStats.sawRocketeerSpread && retract === 0) {
        t.tap(VK_C); // 1 -> 2 (orbiting bullet-shield + straight bullets!)
      } else if (
        attack === 2 &&
        retract === 0 &&
        aligned &&
        isBossFight &&
        bossVulnerable &&
        lvl2ArmorVulnerable &&
        Number(p.vars.bombs ?? 0) > 0 &&
        bombAttack === 0
      ) {
        t.game.keyDown(VK_X);
        t.game.step();
      } else if (attack === 2 && retract === 0) {
        t.game.keyDown(VK_V);
        t.game.step();
      } else {
        t.game.step();
      }
      if (t.all("bullet").length > beforeB) bulletsSpawned++;
    } else if (shipName === "woman") {
      const gaims = t.all("gaim");
      if (gaims.some((g) => Number(g.vars.target ?? -1) > 1)) shipStats.sawWomanGaimLatch = true;
      if (t.all("wbullet").length > 0) shipStats.sawWomanWbullet = true;
      if (t.all("laser").length > 0) shipStats.sawWomanLaser = true;
      if (t.all("bombbullet").length > 0) shipStats.sawWomanBomb = true;
      const beforeB = t.all("wbullet").length;
      t.game.keyUp(VK_Z);
      t.game.keyUp(VK_X);
      t.game.keyUp(VK_C);
      t.game.keyUp(VK_V);

      const readyGaim = gaims.some((g) => Number(g.vars.on ?? 0) === 0 && g.speed === 0);
      const staleGaim =
        tgt?.name === "eggboss_center" &&
        Number(tgt.inst.vars.open ?? 0) === 0 &&
        gaims.some((g) => Number(g.vars.find_enemy ?? 0) === 1);
      if (staleGaim) {
        t.tap(VK_X);
      } else if (readyGaim && aligned && bossVulnerable) {
        t.tap(VK_Z);
      } else if (
        aligned &&
        isBossFight &&
        bossVulnerable &&
        lvl2ArmorVulnerable &&
        Number(p.vars.lasers ?? 0) > 0 &&
        Number(p.vars.reload ?? 0) <= 45
      ) {
        t.game.keyDown(VK_C);
        t.game.step();
      } else if (
        aligned &&
        isBossFight &&
        bossVulnerable &&
        lvl2ArmorVulnerable &&
        Number(p.vars.bombs ?? 0) > 0 &&
        Number(p.vars.bomb_dir ?? 0) === 0
      ) {
        t.tap(VK_V);
      } else {
        t.game.step();
      }
      if (t.all("wbullet").length > beforeB) bulletsSpawned++;
    } else {
      t.game.step();
    }
  }
  clearKeys();
  return { roomsVisited, bossesSeen, bulletsSpawned, cutscene7Line19, egg, shipStats };
}

describe("Akuchizoku", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("menu navigation: Credits, Difficulty (Easy/Hard/Back), End Game, and Escape quit", () => {
    const t = play(1);
    expect(t.room()).toBe("room1");
    expect(t.all("menu_obj").length).toBe(1);
    expect(t.game.globals.difficulty).toBe(0); // Hard is default (loadobj.gml:18)

    // Credits (current 0, my_select=2 -> current 4 -> Enter returns to current 0).
    t.tap(VK_DOWN);
    t.tap(VK_DOWN);
    t.tap(VK_ENTER);
    expect(t.all("menu_obj")[0]?.vars.current).toBe(4);
    t.tap(VK_ENTER);
    expect(t.all("menu_obj")[0]?.vars.current).toBe(0);
    t.tap(VK_UP);
    t.tap(VK_UP);

    // Difficulty submenu: EASY sets global.difficulty=1, HARD restores 0, BACK leaves it unchanged.
    selectDifficultyFromMenu(t, "easy");
    expect(t.game.globals.difficulty).toBe(1);
    selectDifficultyFromMenu(t, "hard");
    expect(t.game.globals.difficulty).toBe(0);

    // BACK inside Difficulty (current 3, my_select=2 -> Enter returns to current 0 without changing difficulty).
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_DOWN);
    t.tap(VK_DOWN);
    t.tap(VK_ENTER);
    expect(t.all("menu_obj")[0]?.vars.current).toBe(3);
    t.tap(VK_ENTER);
    expect(t.all("menu_obj")[0]?.vars.current).toBe(0);
    expect(t.game.globals.difficulty).toBe(0);

    // Escape on root menu quits.
    t.tap(VK_ESCAPE);
    expect(t.ended()).toBe(true);

    // END GAME (current 0, my_select=1 -> Enter) also quits.
    const t2 = play(1);
    t2.tap(VK_DOWN);
    t2.tap(VK_ENTER);
    expect(t2.ended()).toBe(true);
  });

  test("story mode advances through intro cutscenes into room0 where movement, shooting, missiles, rage bomb and crashing work", () => {
    const t = play(1);
    startStoryIntoRoom0(t);

    // Wait for player_create / hatch to spawn player and finish launch deceleration.
    let guard = 0;
    while ((t.all("player").length === 0 || t.all("player")[0]!.speed > 0) && guard++ < 600) {
      t.game.step();
    }
    const p = t.all("player")[0]!;
    expect(p).toBeDefined();
    expect(p.speed).toBe(0);

    // Z fires bullet.
    t.game.keyDown(VK_Z);
    t.game.step();
    t.game.keyUp(VK_Z);
    expect(t.all("bullet").length).toBeGreaterThanOrEqual(1);

    // Wait for reload to reach 0, then X fires missile.
    t.steps(15);
    const m0 = Number(p.vars.missiles);
    t.game.keyDown(VK_X);
    t.game.step();
    t.game.keyUp(VK_X);
    expect(Number(p.vars.missiles)).toBe(m0 - 1);
    expect(t.all("missile").length).toBeGreaterThanOrEqual(1);

    // Movement controls.
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    t.game.keyDown(VK_UP);
    t.steps(10);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);

    // C activates rage bomb.
    const b0 = Number(p.vars.bombs);
    t.tap(VK_C);
    expect(Number(p.vars.bombs)).toBe(b0 - 1);
    expect(Number(p.vars.rage)).toBeGreaterThan(0);

    // Flying down past y=416 crashes the player (losing a life in player_create.life).
    const pc = t.all("player_create")[0]!;
    const life0 = Number(pc.vars.life);
    t.game.keyDown(VK_DOWN);
    guard = 0;
    while (t.all("player").length > 0 && guard++ < 200) t.game.step();
    t.game.keyUp(VK_DOWN);
    expect(t.all("player").length).toBe(0);
    // Player respawns and player_create.life decrements.
    t.steps(120);
    expect(Number(pc.vars.life)).toBeLessThan(life0);
  });

  test("Free Play by input with player (choice 0): clears M2 (level2_room) and returns to room1 menu", () => {
    const t = play(1);
    selectDifficultyFromMenu(t, "easy");
    enterFreePlayFromMenu(t, 1, 0);
    const res = driveAkuchizoku(t, { stopRoom: "room1", maxSteps: 20_000 });
    expect(t.ended()).toBe(false);
    expect(t.room()).toBe("room1");
    expect(t.game.globals.completed).toBe(-1); // reset by room1 menu_obj Create after fade_out returned to room1
    expect(res.bossesSeen.has("lvl2_enemy1")).toBe(true);
    expect(res.bossesSeen.has("lvl2_crab")).toBe(true);
    expect(res.bossesSeen.has("lvl2_barracuda")).toBe(true);
    expect(res.bossesSeen.has("lvl2_squid")).toBe(true);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 45_000 });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "loadroom" && roomName !== "room1") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName === "loadroom" ? "room1" : roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 40 === 0) { t.game.keyUp(VK_LEFT); t.game.keyDown(VK_RIGHT); }
        if (s % 40 === 20) { t.game.keyUp(VK_RIGHT); t.game.keyDown(VK_LEFT); }
        if (s % 50 === 0) { t.game.keyUp(VK_DOWN); t.game.keyDown(VK_UP); }
        if (s % 50 === 25) { t.game.keyUp(VK_UP); t.game.keyDown(VK_DOWN); }
        if (s % 10 === 0) t.game.keyDown(VK_Z);
        if (s % 10 === 5) t.game.keyUp(VK_Z);
        if (s % 75 === 0) t.tap(VK_X);
        if (s % 180 === 0) t.tap(VK_C);
        t.game.step();
        if (t.ended()) break;
      }
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      t.game.keyUp(VK_Z);
    }
  }, { timeout: 60000 });

  test("full Hard-mode (default) story playthrough by input: clears room0, level2_room, and room4 (all 21 bosses) and egg boss fight into room9 (END OF DEMO)", () => {
    const t = play(1);
    // Start Hard-mode (default global.difficulty=0) story from room1.
    expect(t.room()).toBe("room1");
    expect(t.game.globals.difficulty).toBe(0);
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);

    const res = driveAkuchizoku(t, { stopRoom: "room9", maxSteps: 60_000 });

    expect(t.ended()).toBe(false);
    expect(res.bulletsSpawned).toBeGreaterThan(200);
    for (const rm of [
      "room1",
      "institute_intro",
      "meeting_grant",
      "the_hangar1",
      "room0",
      "hospital1",
      "the_hangar2",
      "level2_room",
      "hospital2",
      "the_hangar3",
      "room4",
      "room9",
    ]) {
      expect(res.roomsVisited.has(rm)).toBe(true);
    }
    expect(res.cutscene7Line19).toBe("There's two#guardians and five#heavy units.");
    for (const boss of [
      "giant",
      "beeboss",
      "beakboss",
      "twobears",
      "neckboss",
      "hoverhead",
      "eggboss_center",
      "lvl2_enemy1",
      "lvl2_crab",
      "lvl2_barracuda",
      "lvl2_enemy3",
      "lvl2_plane",
      "lvl2_enemy2",
      "lvl2_squid",
      "circlelv1",
      "squarelv1",
      "boss1_lvl3",
      "boss2_lvl3",
      "boss3_lvl3",
      "boss4_lvl3",
      "boss5_lvl3",
    ]) {
      expect(res.bossesSeen.has(boss)).toBe(true);
    }
    // Assert egg boss fight outcome by input (Space is never pressed outside cutscenes).
    expect(res.egg.sawTop).toBe(true);
    expect(res.egg.sawBottom).toBe(true);
    expect(res.egg.startHp).toBe(400);
    expect(res.egg.sawOpen).toBe(true);
    expect(res.egg.minHp).toBeLessThanOrEqual(0);
    expect(res.egg.sawEnigma).toBe(true);
    expect(res.egg.sawEnigmaOpen).toBe(true);
    expect(res.egg.sawLevel1End).toBe(true);

    expect(t.room()).toBe("room9");
    expect(t.all("endofdemo").length).toBe(1);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60_000 });

  test("full Easy-mode story playthrough by input: selects DIFFICULTY -> EASY from menu, clears the 12-boss Easy route and egg boss fight into room9 (END OF DEMO)", () => {
    const t = play(1);
    selectDifficultyFromMenu(t, "easy");
    // Enter Story Mode on Easy (global.difficulty=1).
    t.tap(VK_ENTER);
    t.steps(2);
    t.tap(VK_ENTER);

    const res = driveAkuchizoku(t, { stopRoom: "room9", maxSteps: 45_000 });

    expect(t.ended()).toBe(false);
    expect(t.game.globals.difficulty).toBe(1);
    expect(res.cutscene7Line19).toBe("There's two#guardians and two#heavy units.");
    for (const rm of [
      "room1",
      "institute_intro",
      "meeting_grant",
      "the_hangar1",
      "room0",
      "hospital1",
      "the_hangar2",
      "level2_room",
      "hospital2",
      "the_hangar3",
      "room4",
      "room9",
    ]) {
      expect(res.roomsVisited.has(rm)).toBe(true);
    }
    for (const boss of [
      "giant",
      "beeboss",
      "beakboss",
      "eggboss_center",
      "lvl2_enemy1",
      "lvl2_crab",
      "lvl2_barracuda",
      "lvl2_squid",
      "circlelv1",
      "squarelv1",
      "boss1_lvl3",
      "boss2_lvl3",
    ]) {
      expect(res.bossesSeen.has(boss)).toBe(true);
    }
    // Verify Easy difficulty skips the Hard-only mid/late bosses.
    for (const hardOnly of [
      "twobears",
      "neckboss",
      "hoverhead",
      "lvl2_enemy3",
      "lvl2_plane",
      "lvl2_enemy2",
      "boss3_lvl3",
      "boss4_lvl3",
      "boss5_lvl3",
    ]) {
      expect(res.bossesSeen.has(hardOnly)).toBe(false);
    }
    // Egg boss fight outcome by input on Easy as well.
    expect(res.egg.sawTop).toBe(true);
    expect(res.egg.sawBottom).toBe(true);
    expect(res.egg.startHp).toBe(400);
    expect(res.egg.sawOpen).toBe(true);
    expect(res.egg.minHp).toBeLessThanOrEqual(0);
    expect(res.egg.sawEnigma).toBe(true);
    expect(res.egg.sawEnigmaOpen).toBe(true);
    expect(res.egg.sawLevel1End).toBe(true);

    expect(t.room()).toBe("room9");
    expect(t.all("endofdemo").length).toBe(1);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60_000 });

  test("Free Play by input with rocketeer (choice 1): clears M1 (room0), M2 (level2_room), and M3 (room4) to their ends", () => {
    // M1: 1966 (room0) -> clears through eggboss_center -> eggboss_enigma -> level1_end -> hospital1 (level1_end.gml:29).
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 0, 1);
      const res = driveAkuchizoku(t, { stopRoom: "hospital1", maxSteps: 25_000, skipCutscenes: false });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("hospital1");
      expect(res.shipStats.sawRocketeerThrust).toBe(true);
      expect(res.shipStats.sawRocketeerSpread).toBe(true);
      expect(res.shipStats.sawRocketeerOrbit).toBe(true);
      expect(res.shipStats.sawRocketeerBomb).toBe(true);
      expect(res.egg.minHp).toBeLessThanOrEqual(0);
      expect(res.egg.sawEnigma).toBe(true);
      expect(res.egg.sawLevel1End).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
    // M2: 2007 (level2_room) -> clears through lvl2_squid -> fade_out returns cleanly to room1 menu.
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 1, 1);
      const res = driveAkuchizoku(t, { stopRoom: "room1", maxSteps: 25_000 });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("room1");
      expect(res.bossesSeen.has("lvl2_squid")).toBe(true);
      expect(res.shipStats.sawRocketeerOrbit).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
    // M3: 3001 (room4) -> clears through boss2_lvl3 -> fade_out returns cleanly to room1 menu.
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 2, 1);
      const res = driveAkuchizoku(t, { stopRoom: "room1", maxSteps: 25_000 });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("room1");
      expect(res.bossesSeen.has("circlelv1")).toBe(true);
      expect(res.bossesSeen.has("squarelv1")).toBe(true);
      expect(res.bossesSeen.has("boss1_lvl3")).toBe(true);
      expect(res.bossesSeen.has("boss2_lvl3")).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
  }, { timeout: 60_000 });

  test("Free Play by input with woman (choice 2): clears M1 (room0), M2 (level2_room), and M3 (room4) to their ends", () => {
    // M1: 1966 (room0) -> clears through eggboss_center -> eggboss_enigma -> level1_end -> hospital1.
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 0, 2);
      const res = driveAkuchizoku(t, { stopRoom: "hospital1", maxSteps: 25_000, skipCutscenes: false });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("hospital1");
      expect(res.shipStats.sawWomanGaimLatch).toBe(true);
      expect(res.shipStats.sawWomanWbullet).toBe(true);
      expect(res.shipStats.sawWomanLaser).toBe(true);
      expect(res.shipStats.sawWomanBomb).toBe(true);
      expect(res.egg.minHp).toBeLessThanOrEqual(0);
      expect(res.egg.sawEnigma).toBe(true);
      expect(res.egg.sawLevel1End).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
    // M2: 2007 (level2_room) -> clears through lvl2_squid -> fade_out returns cleanly to room1 menu.
    // Exercises wbullet's collision with piece (kind=7 code action with applies_to=-2 / OTHER).
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 1, 2);
      const res = driveAkuchizoku(t, { stopRoom: "room1", maxSteps: 25_000 });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("room1");
      expect(res.bossesSeen.has("lvl2_enemy1")).toBe(true);
      expect(res.bossesSeen.has("lvl2_crab")).toBe(true);
      expect(res.bossesSeen.has("lvl2_barracuda")).toBe(true);
      expect(res.bossesSeen.has("lvl2_squid")).toBe(true);
      expect(res.shipStats.sawWomanGaimLatch).toBe(true);
      expect(res.shipStats.sawWomanWbullet).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
    // M3: 3001 (room4) -> clears through boss2_lvl3 -> fade_out returns cleanly to room1 menu.
    {
      const t = play(1);
      selectDifficultyFromMenu(t, "easy");
      enterFreePlayFromMenu(t, 2, 2);
      const res = driveAkuchizoku(t, { stopRoom: "room1", maxSteps: 25_000 });
      expect(t.ended()).toBe(false);
      expect(t.room()).toBe("room1");
      expect(res.bossesSeen.has("circlelv1")).toBe(true);
      expect(res.bossesSeen.has("squarelv1")).toBe(true);
      expect(res.bossesSeen.has("boss1_lvl3")).toBe(true);
      expect(res.bossesSeen.has("boss2_lvl3")).toBe(true);
      expect(t.game.ignoredErrorCount).toBe(0);
    }
  }, { timeout: 60_000 });

  test("eggboss collision order (seeded state): bullet hits eggboss_bottom (#121) before eggboss_top (#122) despite top being created first", () => {
    // In eggboss_center Create: `top = instance_create(x, y, eggboss_top)` (#122) runs before
    // `bottom = instance_create(x, y, eggboss_bottom)` (#121), so top has the lower instance id.
    // Neither shell defines a collision event; bullet (#4) has `collision with enemy` (#8), which
    // destroys the bullet and decrements `other.energie` when > 0. Under GM 7.0 BuildCollisionPairs
    // (0x53bf80, verified in akuchizoku.exe), pairs are ordered by ascending (obj1, obj2), so
    // (bullet=4, eggboss_bottom=121) runs before (bullet=4, eggboss_top=122).
    const t = play(1);
    const topIdx = pack.objects.findIndex((o) => o?.name === "eggboss_top");
    const botIdx = pack.objects.findIndex((o) => o?.name === "eggboss_bottom");
    expect(botIdx).toBeLessThan(topIdx);

    const room0Idx = pack.rooms.findIndex((r) => r?.name === "room0");
    t.exec(`room_goto(${room0Idx});`);
    t.steps(1);
    t.exec(`
      var c;
      c = instance_create(320, 200, eggboss_center);
      c.top.x = 320; c.top.y = 200; c.top.energie = 10;
      c.bottom.x = 320; c.bottom.y = 200; c.bottom.energie = 10;
      with (c) instance_destroy();
      var b;
      b = instance_create(320, 222, bullet);
      b.speed = 0;
    `);
    const top = t.all("eggboss_top")[0]!;
    const bot = t.all("eggboss_bottom")[0]!;
    const bullet = t.all("bullet")[0]!;
    expect(top.id).toBeLessThan(bot.id);
    // Both shells overlap the bullet at their y=222 seam (row 18 of 32x32 sprites scaled 8x).
    expect(t.game.overlaps(bullet, top)).toBe(true);
    expect(t.game.overlaps(bullet, bot)).toBe(true);

    t.steps(1);

    expect(t.all("bullet").length).toBe(0);
    expect(Number(bot.vars.energie)).toBe(9);
    expect(Number(top.vars.energie)).toBe(10);
  });
});
