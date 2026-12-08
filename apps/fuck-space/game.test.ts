import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, MemoryStorage, NullGfx, type GamePack, type Instance } from "@cactusquid/runner";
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
  return { game, gfx, storage, names, all, one, room, tap, steps, ended: () => ended };
}

describe("Fuck Space!", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
    expect(pack.rooms.length).toBe(1);
  });

  test("it opens on the title screen", () => {
    const t = play();
    expect(t.room()).toBe("room0");
    expect(t.one("game_play")).toBeDefined();
    expect(t.one("game_play")!.vars.show_title).toBe(1);
    expect(t.one("player")).toBeUndefined();
    expect(t.game.windowSize()).toEqual([640, 480]);
  });

  test("Enter starts play, movement and Z shooting work", () => {
    const t = play();
    t.tap(VK_ENTER);
    const gp = t.one("game_play")!;
    expect(gp.vars.show_title).toBe(0);
    const p = t.one("player")!;
    expect(p).toBeDefined();

    const x0 = p.x;
    t.game.keyDown(VK_LEFT);
    t.steps(5);
    t.game.keyUp(VK_LEFT);
    expect(p.x).toBeLessThan(x0);

    t.steps(15); // reload=10 on create
    t.tap(VK_Z);
    expect(t.all("bullet").length).toBeGreaterThan(0);
  });

  test("losing lives and returning to title", () => {
    const t = play(1);
    t.tap(VK_ENTER);
    const gp = t.one("game_play")!;
    expect(gp.vars.tries).toBe(3);

    // Play without dodging until player dies once (with score = 0)
    let guard = 0;
    while (t.one("player") && guard++ < 3000) t.game.step();
    expect(t.one("player")).toBeUndefined();

    // Press Enter to continue with one fewer life
    t.tap(VK_ENTER);
    expect(t.one("player")).toBeDefined();
    expect(gp.vars.tries).toBe(2);

    // Exhaust remaining lives
    for (let life = 0; life < 3; life++) {
      guard = 0;
      while (t.one("player") && guard++ < 3000) t.game.step();
      if (life < 2) t.tap(VK_ENTER);
    }
    expect(gp.vars.tries).toBe(0);
    t.steps(110); // alarm[0]=100 restores title
    expect(gp.vars.show_title).toBe(1);
  });

  test("room sweep covers every room for 600 steps", () => {
    for (let r = 0; r < pack.rooms.length; r++) {
      const t = play(1);
      t.tap(VK_ENTER);
      for (let s = 0; s < 600; s++) {
        if (s % 10 === 0) t.game.keyDown(VK_Z);
        if (s % 10 === 5) t.game.keyUp(VK_Z);
        if (s % 60 === 0) t.game.keyDown(VK_LEFT);
        if (s % 60 === 20) t.game.keyUp(VK_LEFT);
        if (s % 60 === 30) t.game.keyDown(VK_RIGHT);
        if (s % 60 === 50) t.game.keyUp(VK_RIGHT);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session runs 20000 steps without error", () => {
    const t = play(1);
    const seen = new Set<string>();
    t.tap(VK_ENTER);
    for (let s = 0; s < 20000; s++) {
      if (!t.one("player")) t.tap(VK_ENTER);
      if (s % 10 === 0) t.game.keyDown(VK_Z);
      if (s % 10 === 6) t.game.keyUp(VK_Z);
      if (s % 80 === 0) t.game.keyDown(VK_LEFT);
      if (s % 80 === 30) t.game.keyUp(VK_LEFT);
      if (s % 80 === 40) t.game.keyDown(VK_RIGHT);
      if (s % 80 === 70) t.game.keyUp(VK_RIGHT);
      if (s % 120 === 0) t.game.keyDown(VK_UP);
      if (s % 120 === 15) t.game.keyUp(VK_UP);
      if (s % 120 === 60) t.game.keyDown(VK_DOWN);
      if (s % 120 === 75) t.game.keyUp(VK_DOWN);
      t.game.step();
      if (s % 20 === 0) for (const n of t.names()) seen.add(n);
    }
    expect(seen.has("player")).toBe(true);
    expect(seen.has("bullet")).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("full playthrough by input alone: waves 10..160 and boss1..boss7 to victory screen", () => {
    const t = play(7);
    const objNames = pack.objects.map((o) => o?.name ?? "");
    const objByName = new Map(pack.objects.map((o, i) => [o?.name ?? "", i]));
    const enemyIdx = objByName.get("enemy")!;
    const bossIdx = objByName.get("boss")!;
    const isDesc = (obj: number, anc: number) => {
      let c = obj;
      while (c >= 0) {
        if (c === anc) return true;
        c = pack.objects[c]?.parent ?? -100;
      }
      return false;
    };
    const isEnemyObj = pack.objects.map((_, i) => isDesc(i, enemyIdx));
    const isBossObj = pack.objects.map((_, i) => isDesc(i, bossIdx));

    const spriteBbox = pack.sprites.map((s) =>
      !s
        ? { l: -4, r: 4, t: -4, b: 4 }
        : {
            l: s.bbox.left - s.originX,
            r: s.bbox.right - s.originX + 1,
            t: s.bbox.top - s.originY,
            b: s.bbox.bottom - s.originY + 1,
          },
    );
    const pSpr = spriteBbox[pack.objects[objByName.get("player")!]!.sprite]!;
    const pL = pSpr.l * 8;
    const pR = pSpr.r * 8;
    const pT = pSpr.t * 8;
    const pB = pSpr.b * 8;
    const ebSpr = spriteBbox[pack.objects[objByName.get("enemy_bullet")!]!.sprite]!;
    const ebhSpr = spriteBbox[pack.objects[objByName.get("enemy_bullet_hor")!]!.sprite]!;
    const ebaSpr = spriteBbox[pack.objects[objByName.get("enemy_bullet_all_dir")!]!.sprite]!;
    const moves: readonly (readonly [number, number])[] = [
      [0, 0],
      [-8, 0],
      [8, 0],
      [0, -8],
      [0, 8],
      [-8, -8],
      [8, -8],
      [-8, 8],
      [8, 8],
    ];

    t.tap(VK_ENTER);

    const bossesSeen: string[] = [];
    let powerupsCollected = 0;
    let prevGun = 0;
    let prevBombs = 0;
    let won = false;

    for (let step = 0; step < 50000; step++) {
      const gp = t.one("game_play")!;
      const p = t.one("player");
      if (!p) {
        if (Number(gp.vars.tries) <= 0) break;
        const unsafeSpawn = t.game.room.all.some(
          (i) =>
            (isBossObj[i.object] && Math.abs(i.x - 320) < 220 && Math.abs(i.y - 320) < 220) ||
            (isEnemyObj[i.object] && Math.abs(i.x - 320) < 64 && Math.abs(i.y - 320) < 64),
        );
        if (unsafeSpawn && gp.alarm[0] !== 1) {
          t.game.step();
          continue;
        }
        t.tap(VK_ENTER);
        continue;
      }

      const gun = Number(p.vars.gun ?? 0);
      const bombs = Number(p.vars.bombs ?? 0);
      if (gun > prevGun || bombs > prevBombs) powerupsCollected++;
      prevGun = gun;
      prevBombs = bombs;

      const wave = Number(gp.vars.wave);
      const bosses = t.game.room.all.filter((i) => isBossObj[i.object]);
      for (const b of bosses) {
        const bn = objNames[b.object]!;
        if (!bossesSeen.includes(bn)) bossesSeen.push(bn);
      }
      if (wave === 160 && bosses.length === 0 && !p.visible) {
        won = true;
        break;
      }

      const activeBoss = bosses.find((b) => b.image_speed === 0);
      const bName = activeBoss ? objNames[activeBoss.object]! : "";
      const isBoss6 = bName === "boss6";
      const isBoss7 = bName === "boss7";
      const isBoss567 = bName === "boss5" || isBoss6 || isBoss7;
      const H = isBoss6 ? 26 : isBoss567 ? 16 : 10;
      const splitT = isBoss6 ? 10 : isBoss567 ? 6 : 4;

      const hazards: { xs: number[]; ys: number[]; l: number; r: number; t: number; b: number; pad: number; grow?: number[] }[] = [];
      for (const inst of t.game.room.all) {
        if (!isEnemyObj[inst.object]) continue;
        const name = objNames[inst.object]!;
        const sprIdx = inst.sprite_index;
        if (name !== "enemy_bullet_all_dir" && Math.floor(inst.image_index) !== 0 && pack.sprites[sprIdx]?.name !== "sprite19") {
          continue;
        }
        const sb = spriteBbox[sprIdx] ?? { l: -4, r: 4, t: -4, b: 4 };
        const l = sb.l * inst.image_xscale;
        const r = sb.r * inst.image_xscale;
        const top = sb.t * inst.image_yscale;
        const bot = sb.b * inst.image_yscale;
        const xs = new Array<number>(H + 1);
        const ys = new Array<number>(H + 1);
        let grow: number[] | undefined;
        let x = inst.x;
        let y = inst.y;
        const vx = inst.hspeed;
        let vy = inst.vspeed;
        let dir = Number(inst.vars.my_dir ?? 0);
        let startY = Number(inst.vars.start_y ?? 0);
        const startX = Number(inst.vars.start_x ?? x);
        let start = Number(inst.vars.start ?? 0);
        const mx = Number(inst.vars.my_x ?? 0);
        const my = Number(inst.vars.my_y ?? 0);
        const shoot = Number(inst.vars.shoot ?? 0);
        const targetX = Number(inst.vars.target_x ?? x);
        xs[0] = x;
        ys[0] = y;
        let reached = false;
        for (let k = 1; k <= H; k++) {
          if (name === "brainy") {
            x = startX + 96 * Math.cos((dir * Math.PI) / 180);
            if (inst.image_speed === 0) dir += 2;
            y += vy;
          } else if (name === "shootbird") {
            x = startX + 96 * Math.cos((dir * Math.PI) / 180);
            if (inst.image_speed === 0) dir += vy * 2;
            y += vy;
          } else if (name === "jellyfish") {
            if (y > -50 && inst.image_speed === 0) y -= 2;
          } else if (name === "crab_fighter") {
            if (inst.image_speed === 0) {
              if (x < targetX - 4) x += 8;
              else if (x > targetX + 5) x -= 8;
              else vy = 8;
            }
            y += vy;
          } else if (name === "snake") {
            if (inst.image_speed === 0) {
              if (x < p.x) x += 2;
              else if (x > p.x) x -= 2;
            }
            y += vy;
          } else if (name === "boss1" || name === "boss2") {
            if (y < 160) y += 4;
            x = startX + 96 * Math.cos((dir * Math.PI) / 180);
            if (inst.image_speed === 0) dir += 4;
          } else if (name === "boss3") {
            if (startY < 200) startY += 4;
            if (inst.image_speed === 0) dir += 2;
            x = 320 + 192 * Math.cos((dir * Math.PI) / 180);
            y = startY - 120 * Math.sin((dir * Math.PI) / 180);
          } else if (name === "boss4") {
            if (startY < 200) startY += 4;
            if (inst.image_speed === 0) dir += 2;
            x = 320 + 224 * Math.cos((dir * Math.PI) / 180);
            y = startY - 192 * Math.sin((dir * Math.PI) / 180);
          } else if (name === "boss5") {
            if (start === 0) {
              if (y < 160) y += 4;
              else start = 1;
            } else if (start === 1 && shoot === 0 && inst.image_speed === 0) {
              const dx = mx - x;
              const dy = my - y;
              const d = Math.hypot(dx, dy);
              if (d > 8) {
                x += (dx / d) * 4;
                y += (dy / d) * 4;
              }
            }
          } else if (name === "boss6") {
            if (start === 0) {
              if (y < 160) y += 4;
              else start = 1;
            }
            x += vx;
            y += vy;
            if (x > 800) x -= 960;
            if (x < -160) x += 960;
            if (y < -160) y += 800;
            if (y > 640) y -= 800;
          } else if (name === "boss7") {
            if (start === 0) {
              if (y < 160) y += 4;
              else start = 1;
            } else if (start === 1 && inst.image_speed === 0) {
              const dx = mx - x;
              const dy = my - y;
              const d = Math.hypot(dx, dy);
              if (!reached && d > 8) {
                x += (dx / d) * 8;
                y += (dy / d) * 8;
              } else {
                if (!reached) {
                  reached = true;
                  grow = new Array<number>(H + 1).fill(0);
                }
                grow![k] = Math.min(80, (grow![k - 1] ?? 0) + 6);
              }
            }
          } else {
            x += vx;
            y += vy;
          }
          xs[k] = x;
          ys[k] = y;
        }
        hazards.push({ xs, ys, l, r, t: top, b: bot, pad: name === "boss7" ? 18 : name === "boss5" || name === "boss6" ? 16 : 10, grow });

        if (name === "boss6" && inst.image_speed === 0 && inst.speed > 0) {
          const a0 = inst.alarm[0] ?? -1;
          if (a0 >= 1 && a0 <= H) {
            for (const delta of [-45, 45]) {
              const rad = ((inst.direction + delta) * Math.PI) / 180;
              const bvx = 16 * Math.cos(rad);
              const bvy = -16 * Math.sin(rad);
              const bxs = new Array<number>(H + 1).fill(-9999);
              const bys = new Array<number>(H + 1).fill(-9999);
              let bx = xs[a0 - 1]!;
              let by = ys[a0 - 1]!;
              for (let k = a0; k <= H; k++) {
                bx += bvx;
                by += bvy;
                if (bx > 800) bx -= 960;
                if (bx < -160) bx += 960;
                if (by < -160) by += 800;
                if (by > 640) by -= 800;
                bxs[k] = bx;
                bys[k] = by;
              }
              hazards.push({ xs: bxs, ys: bys, l, r, t: top, b: bot, pad: 14 });
            }
          }
        } else if (name === "boss7" && inst.image_speed === 0) {
          const rel = Number(inst.vars.reload ?? 0);
          const bl = ebaSpr.l * 8;
          const br = ebaSpr.r * 8;
          const bt = ebaSpr.t * 8;
          const bb = ebaSpr.b * 8;
          for (let fireT = rel + 1; fireT <= H; fireT += 26) {
            for (const ang of [250, 265, 275, 290]) {
              const bvx = 12 * Math.cos((ang * Math.PI) / 180);
              const bvy = -12 * Math.sin((ang * Math.PI) / 180);
              const bxs = new Array<number>(H + 1).fill(-9999);
              const bys = new Array<number>(H + 1).fill(-9999);
              for (let k = fireT; k <= H; k++) {
                bxs[k] = xs[fireT]! + bvx * (k - fireT);
                bys[k] = ys[fireT]! + 112 + bvy * (k - fireT);
              }
              hazards.push({ xs: bxs, ys: bys, l: bl, r: br, t: bt, b: bb, pad: 12 });
            }
          }
        } else if (name === "boss5" && inst.image_speed === 0 && shoot === 1) {
          const gr = Number(inst.vars.gunreload ?? 0);
          let md = dir;
          const bl = ebaSpr.l * 8;
          const br = ebaSpr.r * 8;
          const bt = ebaSpr.t * 8;
          const bb = ebaSpr.b * 8;
          for (let fireT = gr + 1; fireT <= H && md <= 360; fireT += 7) {
            const rad = ((md + 270) * Math.PI) / 180;
            const bx0 = xs[fireT]! + 120 * Math.cos(rad);
            const by0 = ys[fireT]! - 120 * Math.sin(rad);
            const bvx = 12 * Math.cos(rad);
            const bvy = -12 * Math.sin(rad);
            const bxs = new Array<number>(H + 1).fill(-9999);
            const bys = new Array<number>(H + 1).fill(-9999);
            for (let k = fireT; k <= H; k++) {
              bxs[k] = bx0 + bvx * (k - fireT);
              bys[k] = by0 + bvy * (k - fireT);
            }
            hazards.push({ xs: bxs, ys: bys, l: bl, r: br, t: bt, b: bb, pad: 10 });
            md += 30;
          }
        } else if ((name === "boss1" || name === "boss2" || name === "boss4") && inst.image_speed === 0) {
          const rel = Number(inst.vars.reload ?? 0);
          if (rel + 1 <= H) {
            const fireT = rel + 1;
            const bl = ebSpr.l * 8;
            const br = ebSpr.r * 8;
            const bt = ebSpr.t * 8;
            const bb = ebSpr.b * 8;
            const offsets = name === "boss1" ? [-96, 96] : name === "boss2" ? [-48, -24, 24, 48] : [-56, 48];
            const yOff = name === "boss4" ? 64 : 128;
            for (const ox of offsets) {
              const bxs = new Array<number>(H + 1).fill(-9999);
              const bys = new Array<number>(H + 1).fill(-9999);
              for (let k = fireT; k <= H; k++) {
                bxs[k] = xs[fireT]! + ox;
                bys[k] = ys[fireT]! + yOff + 16 * (k - fireT);
              }
              hazards.push({ xs: bxs, ys: bys, l: bl, r: br, t: bt, b: bb, pad: 10 });
            }
            if (name === "boss4") {
              const hl = ebhSpr.l * 8;
              const hr = ebhSpr.r * 8;
              const ht = ebhSpr.t * 8;
              const hb = ebhSpr.b * 8;
              for (const [ox, hvx] of [
                [-128, -16],
                [128, 16],
              ] as const) {
                const bxs = new Array<number>(H + 1).fill(-9999);
                const bys = new Array<number>(H + 1).fill(-9999);
                for (let k = fireT; k <= H; k++) {
                  bxs[k] = xs[fireT]! + ox + hvx * (k - fireT);
                  bys[k] = ys[fireT]! - 32;
                }
                hazards.push({ xs: bxs, ys: bys, l: hl, r: hr, t: ht, b: hb, pad: 10 });
              }
            }
          }
        } else if (name === "shootbird" && inst.image_speed === 0) {
          const rel = Number(inst.vars.reload ?? 0);
          if (rel + 1 <= H) {
            const fireT = rel + 1;
            const bl = ebSpr.l * 8;
            const br = ebSpr.r * 8;
            const bt = ebSpr.t * 8;
            const bb = ebSpr.b * 8;
            const bxs = new Array<number>(H + 1).fill(-9999);
            const bys = new Array<number>(H + 1).fill(-9999);
            for (let k = fireT; k <= H; k++) {
              bxs[k] = xs[fireT]!;
              bys[k] = ys[fireT]! + 64 + 16 * (k - fireT);
            }
            hazards.push({ xs: bxs, ys: bys, l: bl - 8, r: br, t: bt, b: bb, pad: 10 });
          }
        } else if (name === "shooter" && inst.image_speed === 0) {
          const a0 = inst.alarm[0] ?? -1;
          if (a0 >= 1 && a0 <= H) {
            const bl = ebaSpr.l * 8;
            const br = ebaSpr.r * 8;
            const bt = ebaSpr.t * 8;
            const bb = ebaSpr.b * 8;
            for (const ang of [45, 135, 225, 315]) {
              const bvx = 12 * Math.cos((ang * Math.PI) / 180);
              const bvy = -12 * Math.sin((ang * Math.PI) / 180);
              const bxs = new Array<number>(H + 1).fill(-9999);
              const bys = new Array<number>(H + 1).fill(-9999);
              for (let k = a0; k <= H; k++) {
                bxs[k] = xs[a0]! + bvx * (k - a0);
                bys[k] = ys[a0]! + bvy * (k - a0);
              }
              hazards.push({ xs: bxs, ys: bys, l: bl, r: br, t: bt, b: bb, pad: 10 });
            }
          }
        }
      }

      let goalX = 320;
      let goalY = 368;
      const pu = t.game.room.all.find((i) => objNames[i.object] === "powerup" && i.y <= 464 && i.x >= 0 && i.x <= 640);
      if (pu) {
        goalX = Math.max(32, Math.min(608, pu.x));
        goalY = Math.max(40, Math.min(440, pu.y));
      } else if (activeBoss) {
        const bx = activeBoss.x;
        const by = activeBoss.y;
        if (bName === "boss1" || bName === "boss2") {
          goalX = bx;
          goalY = 408;
        } else if (bName === "boss3" || bName === "boss4") {
          const ang = ((Number(activeBoss.vars.my_dir) + 230) * Math.PI) / 180;
          goalX = Math.max(40, Math.min(600, 320 + 270 * Math.cos(ang)));
          goalY = Math.max(44, Math.min(436, 240 - 196 * Math.sin(ang)));
        } else if (isBoss6 && activeBoss.speed === 0) {
          goalX = 320;
          goalY = 400;
        } else if (isBoss7) {
          const mx = Number(activeBoss.vars.my_x ?? 0);
          const my = Number(activeBoss.vars.my_y ?? 0);
          const rel = Number(activeBoss.vars.reload ?? 0);
          if (by < 200 && my < 240) {
            const side = bx < 320 ? 1 : -1;
            const off = rel <= 10 ? side * 88 : 0;
            goalX = Math.max(112, Math.min(528, bx + off));
            goalY = 376;
          } else {
            goalX = (bx + mx) * 0.5 > 320 ? 128 : 512;
            goalY = my < 180 ? 376 : 88;
          }
        } else if (isBoss567) {
          const bpx: number[] = [];
          const bpy: number[] = [];
          let tx = bx;
          let ty = by;
          const mx = Number(activeBoss.vars.my_x ?? 0);
          const my = Number(activeBoss.vars.my_y ?? 0);
          const sh = Number(activeBoss.vars.shoot ?? 0);
          const halfW = isBoss6 ? 184 : 152;
          const halfH = isBoss6 ? 192 : 164;
          for (let k = 0; k <= 28; k++) {
            bpx.push(tx);
            bpy.push(ty);
            if (isBoss6) {
              tx += activeBoss.hspeed;
              ty += activeBoss.vspeed;
              if (tx > 800) tx -= 960;
              if (tx < -160) tx += 960;
              if (ty < -160) ty += 800;
              if (ty > 640) ty -= 800;
            } else if (bName === "boss5" && sh === 0) {
              const dx = mx - tx;
              const dy = my - ty;
              const d = Math.hypot(dx, dy);
              if (d > 8) {
                tx += (dx / d) * 4;
                ty += (dy / d) * 4;
              }
            }
          }
          const cands: [number, number][] = [];
          const xsGrid = isBoss6 ? [144, 320, 496] : [96, 232, 408, 544];
          const ysGrid = isBoss6 ? [128, 240, 360] : [88, 232, 376];
          for (const ax of xsGrid) for (const ay of ysGrid) cands.push([ax, ay]);
          if (bName === "boss5") cands.push([Math.max(96, Math.min(544, bx)), 384]);
          let bestAnchorScore = -1e18;
          for (const [ax, ay] of cands) {
            let minGap = 1e9;
            for (let k = 0; k <= 28; k++) {
              const g = Math.max(Math.abs(ax - bpx[k]!) - halfW, Math.abs(ay - bpy[k]!) - halfH);
              if (g < minGap) minGap = g;
            }
            let aSc = isBoss6
              ? Math.min(minGap, 96) * 8 - Math.hypot(ax - p.x, ay - p.y) * 0.35
              : Math.min(minGap, 28) * 15 - Math.hypot(ax - p.x, ay - p.y) * 0.25;
            if (ay > by + 110) {
              if (isBoss6) {
                if (Math.abs(ax - bx) < 180) aSc += 100;
              } else if (Math.abs(ax - bx) < 90) {
                aSc += 320;
              } else if (Math.abs(ax - bx) < 180) {
                aSc += 140;
              }
            }
            if (aSc > bestAnchorScore) {
              bestAnchorScore = aSc;
              goalX = ax;
              goalY = ay;
            }
          }
        }
      } else {
        const snake = t.game.room.all.find(
          (i) => objNames[i.object] === "snake" && i.y > 160 && i.y < 420 && Math.abs(i.x - p.x) < 120,
        );
        if (snake) {
          goalX = snake.x < 320 ? 540 : 100;
          goalY = 368;
        }
      }

      let bestScore = -1e18;
      let bestM1 = 0;
      for (let i1 = 0; i1 < moves.length; i1++) {
        const [dx1, dy1] = moves[i1]!;
        let x = p.x;
        let y = p.y;
        let hitT1 = 999;
        let minClear1 = 1e9;
        for (let k = 1; k <= splitT; k++) {
          x = Math.max(24, Math.min(616, x + dx1));
          y = Math.max(32, Math.min(448, y + dy1));
          for (let h = 0; h < hazards.length; h++) {
            const hz = hazards[h]!;
            const g = hz.grow ? hz.grow[k]! : 0;
            const gap = Math.max(
              Math.max(x + pL - (hz.xs[k]! + hz.r + g), hz.xs[k]! + hz.l - g - (x + pR)),
              Math.max(y + pT - (hz.ys[k]! + hz.b + g), hz.ys[k]! + hz.t - g - (y + pB)),
            );
            if (gap < hz.pad && hitT1 === 999) hitT1 = k;
            if (gap < minClear1) minClear1 = gap;
          }
          if (hitT1 !== 999) break;
        }
        if (hitT1 !== 999) {
          const sc = -1e9 + hitT1 * 1e6 + minClear1 * 100;
          if (sc > bestScore) {
            bestScore = sc;
            bestM1 = i1;
          }
          continue;
        }
        for (let i2 = 0; i2 < moves.length; i2++) {
          const [dx2, dy2] = moves[i2]!;
          let x2 = x;
          let y2 = y;
          let hitT2 = 999;
          let minClear = minClear1;
          for (let k = splitT + 1; k <= H; k++) {
            x2 = Math.max(24, Math.min(616, x2 + dx2));
            y2 = Math.max(32, Math.min(448, y2 + dy2));
            for (let h = 0; h < hazards.length; h++) {
              const hz = hazards[h]!;
              const g = hz.grow ? hz.grow[k]! : 0;
              const gap = Math.max(
                Math.max(x2 + pL - (hz.xs[k]! + hz.r + g), hz.xs[k]! + hz.l - g - (x2 + pR)),
                Math.max(y2 + pT - (hz.ys[k]! + hz.b + g), hz.ys[k]! + hz.t - g - (y2 + pB)),
              );
              if (gap < hz.pad && hitT2 === 999) hitT2 = k;
              if (gap < minClear) minClear = gap;
            }
            if (hitT2 !== 999) break;
          }
          let sc =
            hitT2 !== 999
              ? -1e9 + hitT2 * 1e6 + minClear * 100
              : -Math.hypot(x2 - goalX, y2 - goalY) + Math.min(minClear, 48) * 1.5;
          if (hitT2 === 999) {
            if (!activeBoss && !pu) {
              if (y2 < 88) sc -= (88 - y2) * 4;
              const byLim = wave > 120 ? 392 : 408;
              const byW = wave > 120 ? 8 : 4;
              if (y2 > byLim) sc -= (y2 - byLim) * byW;
              if (x2 < 64) sc -= (64 - x2) * 4;
              if (x2 > 576) sc -= (x2 - 576) * 4;
            } else if (isBoss7) {
              if (x2 < 88) sc -= (88 - x2) * 10;
              if (x2 > 552) sc -= (x2 - 552) * 10;
              if (y2 > 392) sc -= (y2 - 392) * 10;
              if (y2 < 72) sc -= (72 - y2) * 10;
            } else if (isBoss567) {
              if (y2 > 396) sc -= (y2 - 396) * 5;
              if (y2 < 64) sc -= (64 - y2) * 4;
              if (x2 < 64) sc -= (64 - x2) * 5;
              if (x2 > 576) sc -= (x2 - 576) * 5;
            }
          }
          if (sc > bestScore) {
            bestScore = sc;
            bestM1 = i1;
          }
        }
      }

      const [dx, dy] = moves[bestM1]!;
      if (dx < 0) t.game.keyDown(VK_LEFT);
      else t.game.keyUp(VK_LEFT);
      if (dx > 0) t.game.keyDown(VK_RIGHT);
      else t.game.keyUp(VK_RIGHT);
      if (dy < 0) t.game.keyDown(VK_UP);
      else t.game.keyUp(VK_UP);
      if (dy > 0) t.game.keyDown(VK_DOWN);
      else t.game.keyUp(VK_DOWN);
      t.game.keyDown(VK_Z);
      t.game.step();
    }

    expect(won).toBe(true);
    expect(bossesSeen).toEqual(["boss1", "boss2", "boss3", "boss4", "boss5", "boss6", "boss7"]);
    expect(powerupsCollected).toBeGreaterThanOrEqual(3);

    const gp = t.one("game_play")!;
    const player = t.one("player")!;
    const fly = t.one("fly")!;
    expect(gp.vars.wave).toBe(160);
    expect(t.game.room.all.some((i) => isBossObj[i.object])).toBe(false);
    expect(player.visible).toBe(false);
    expect(Number(player.vars.reload)).toBeGreaterThan(900);
    expect(fly).toBeDefined();
    expect(fly.vspeed).toBe(-32);
    expect(Number(gp.vars.my_score)).toBeGreaterThan(0);

    // Victory fly ascends offscreen while victory screen continues running cleanly.
    t.steps(25);
    expect(fly.y).toBeLessThan(0);
    expect(gp.vars.wave).toBe(160);

    // Highscore was written to hs_info.dat and reloads cleanly in a fresh session.
    const hsKey = t.storage.keys().find((k) => k.toLowerCase().endsWith("hs_info.dat"));
    expect(hsKey).toBeDefined();
    const savedHs = Number(t.storage.get(hsKey!)?.trim());
    expect(savedHs).toBeGreaterThan(0);
    const reload = new Game(pack, { gfx: new NullGfx(), storage: t.storage, seed: 1 });
    reload.start();
    const reloadedGp = reload.room.all.find((i) => objNames[i.object] === "game_play")!;
    expect(Number(reloadedGp.vars.highscore)).toBe(savedHs);

    expect(t.game.ignoredErrorCount).toBe(0);
    expect(t.ended()).toBe(false);
  }, 45_000);
});
