import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_F1 = 112;
const VK_F2 = 113;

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

function enterFirstPlayRoom(t: ReturnType<typeof play>) {
  expect(t.room()).toBe("room17");
  t.tap(VK_ENTER);
  // intro fades alpha from 1 to 0 at 0.01/step (~101 steps) -> room4.
  for (let i = 0; i < 120 && t.room() === "room17"; i++) t.game.step();
  expect(t.room()).toBe("room4");
  // poppenkast alarm[0]=450 -> room0.
  for (let i = 0; i < 470 && t.room() === "room4"; i++) t.game.step();
  expect(t.room()).toBe("room0");
}

const CELL = 16;
const GW = 50;
const GH = 36;

function bfsPath(
  sx: number,
  sy: number,
  goalFn: (gx: number, gy: number) => boolean,
  isBlocked: (cx: number, cy: number) => boolean,
): [number, number][] | null {
  const startX = Math.max(0, Math.min(GW - 1, Math.floor(sx / CELL)));
  const startY = Math.max(0, Math.min(GH - 1, Math.floor(sy / CELL)));
  const q: [number, number][] = [[startX, startY]];
  const prev = new Int32Array(GW * GH).fill(-1);
  prev[startY * GW + startX] = -2;
  let goalIdx = -1;
  while (q.length) {
    const [gx, gy] = q.shift()!;
    if (goalFn(gx, gy)) {
      goalIdx = gy * GW + gx;
      break;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = gx + dx;
      const ny = gy + dy;
      if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
      const idx = ny * GW + nx;
      if (prev[idx] !== -1) continue;
      if (isBlocked(nx * CELL + 8, ny * CELL + 8)) continue;
      prev[idx] = gy * GW + gx;
      q.push([nx, ny]);
    }
  }
  if (goalIdx === -1) return null;
  const path: [number, number][] = [];
  for (let c = goalIdx; c >= 0; c = prev[c]!) {
    path.push([(c % GW) * CELL + 8, Math.floor(c / GW) * CELL + 8]);
  }
  path.reverse();
  return path;
}

/** Plays Illegal Communication from room0 all the way through room18 (outro, "<THE END>") by mouse input alone. */
function runNavigator(t: ReturnType<typeof play>, maxSteps: number, stopAtOutro = true) {
  const roomsVisited = new Set<string>([t.room()]);
  let path: [number, number][] = [];
  let lastRoom = t.room();
  let replanTick = 0;
  let gotArmed = false;
  let gotPowerTank = false;
  let solvedRoom6Barrier = false;
  let solvedRoom8Password = false;
  let reachedWalker = false;
  let gotBoard = false;
  let clearedBreakout = false;
  let defeatedFinalBoss = false;
  let deaths = 0;
  let respawns = 0;
  let wasAlive = t.all("player").length > 0;
  let aimSteps = 0;
  let r11Stage = 0;
  let r12Plat = 0;
  let r12WaitTazer = true;
  let r15GlideDir = 1;
  let r15PrevActive = false;
  const nName = (i: { object: number }) => pack.objects[i.object]!.name;

  const steerOrb = (p: { x: number; y: number; hspeed: number; vspeed: number }, tx: number, ty: number, maxSp = 3.5) => {
    const dx = tx - p.x;
    const dy = ty - p.y;
    const dist = Math.hypot(dx, dy) || 1;
    const sp = Math.min(maxSp, dist * 0.18);
    const dvx = (dx / dist) * sp - p.hspeed;
    const dvy = (dy / dist) * sp - p.vspeed;
    const sens = Number(t.game.globals.sensitivity ?? 10);
    t.game.mouseMove(
      320 + Math.max(-20, Math.min(20, dvx * sens)),
      240 + Math.max(-20, Math.min(20, dvy * sens)),
    );
  };

  const brakeOrb = (p: { hspeed: number; vspeed: number }) => {
    const sens = Number(t.game.globals.sensitivity ?? 10);
    t.game.mouseMove(
      320 + Math.max(-20, Math.min(20, -p.hspeed * sens)),
      240 + Math.max(-20, Math.min(20, -p.vspeed * sens)),
    );
  };

  const steerWalker = (
    w: { x: number; gravity: number; vars: Record<string, unknown> },
    targetX: number,
    wantJump: boolean,
    maxSp = 8,
  ) => {
    const mySpeed = Number(w.vars.my_speed ?? 0);
    const dx = targetX - w.x;
    const desired = Math.max(-maxSp, Math.min(maxSp, dx * 0.35));
    const dSp = desired - mySpeed;
    const scale = w.gravity === 0 ? 40 : 80;
    t.game.mouseUp(2);
    t.game.mouseMove(320 + Math.max(-20, Math.min(20, dSp * scale)), 240);
    if (wantJump) t.game.mouseDown(1);
    else t.game.mouseUp(1);
  };

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    if (r !== lastRoom) {
      lastRoom = r;
      path = [];
      replanTick = 0;
      aimSteps = 0;
      r11Stage = 0;
      r12Plat = 0;
      r12WaitTazer = true;
      r15PrevActive = false;
      t.game.mouseUp(1);
      t.game.mouseUp(2);
    }

    if (r === "room18") {
      defeatedFinalBoss = true;
      t.game.mouseUp(1);
      t.game.mouseUp(2);
      t.game.mouseMove(320, 240);
      t.game.step();
      if (stopAtOutro) break;
      continue;
    }

    const p = t.all("player")[0];
    const w = t.all("walker")[0];
    const alive = !!p || !!w;
    if (wasAlive && !alive) deaths++;
    if (!wasAlive && alive) respawns++;
    wasAlive = alive;

    // Walker mode (room9 -> room10 -> room11 -> room12 -> room13 -> room14 -> room16).
    if (w && Number(p?.vars.active ?? 0) === 0) {
      reachedWalker = true;
      const onGround = w.gravity === 0;
      const mySpeed = Number(w.vars.my_speed ?? 0);
      const board = t.all("board")[0];
      if (board && Number(board.vars.start) === 2) gotBoard = true;

      if (r === "room9" || r === "room10") {
        steerWalker(w, 880, false, 7);
      } else if (r === "room11") {
        const tz = t.all("tazer")[0];
        const tzTime = Number(tz?.vars.time ?? 200);
        if (onGround && w.y < 230 && w.x > 610) r11Stage = 3;
        else if (onGround && w.y < 320 && w.x > 360 && w.x < 500) {
          if (r11Stage < 1) r11Stage = 1;
        } else if (onGround && w.y > 400) r11Stage = 0;

        if (r11Stage === 0) {
          const wantJump = onGround && w.x >= 132 && mySpeed >= 6.5;
          steerWalker(w, onGround ? 880 : 410, wantJump, onGround ? 7.5 : 6);
        } else if (r11Stage === 1) {
          steerWalker(w, 394, false, 2);
          if (onGround && w.x <= 406 && tzTime >= 145) r11Stage = 2;
        } else if (r11Stage === 2) {
          const wantJump = onGround && w.x >= 472 && mySpeed >= 4.5;
          steerWalker(w, 880, wantJump, 8);
        } else {
          steerWalker(w, 880, false, 7);
        }
      } else if (r === "room12") {
        if (!gotBoard) {
          if (onGround && w.y < 230) {
            if (w.x > 655) r12Plat = 3;
            else if (w.x > 465) r12Plat = 2;
            else if (w.x > 240) r12Plat = 1;
            else r12Plat = 0;
          }
          if (r12Plat === 0) {
            steerWalker(w, onGround ? 150 : 280, onGround && w.x >= 115 && mySpeed >= 2.8, onGround ? 3.5 : 4.5);
          } else if (r12Plat === 1) {
            steerWalker(w, onGround ? 340 : 505, onGround && w.x >= 312 && mySpeed >= 3.8, onGround ? 4.5 : 5);
          } else if (r12Plat === 2) {
            steerWalker(w, onGround ? 560 : 715, onGround && w.x >= 535 && mySpeed >= 3.2, onGround ? 3.8 : 4.5);
          } else {
            steerWalker(w, 880, false, 6);
          }
        } else if (w.y < 300) {
          steerWalker(w, 600, false, 5);
        } else {
          const tz = t.all("tazer")[0];
          const tzTime = Number(tz?.vars.time ?? 200);
          if (w.x < 455) {
            steerWalker(w, 465, false, 6);
          } else if (r12WaitTazer && w.x < 510) {
            if (tzTime >= 135) {
              r12WaitTazer = false;
              steerWalker(w, 880, false, 8);
            } else {
              steerWalker(w, 468, false, 2);
            }
          } else {
            steerWalker(w, 880, false, 8);
          }
        }
      } else if (r === "room13") {
        if (!gotBoard) {
          steerWalker(w, 688, onGround && Math.abs(w.x - 688) < 28, 4.5);
        } else if (w.y < 300) {
          steerWalker(w, -80, false, 6);
        } else {
          const bullets = t.all("enemy_bullet");
          const isSafe = (tx: number) => {
            for (const b of bullets) {
              for (let k = 1; k <= 22; k++) {
                const bx = b.x + b.hspeed * k;
                const by = b.y + b.vspeed * k;
                if (by > w.y - 68 && by < w.y + 48 && Math.abs(bx - tx) < 42) return false;
              }
            }
            return true;
          };
          let targetX = 880;
          if (!isSafe(Math.min(780, w.x + 28))) {
            targetX = isSafe(w.x) ? w.x : isSafe(Math.max(40, w.x - 45)) ? Math.max(40, w.x - 45) : Math.min(780, w.x + 65);
          }
          steerWalker(w, targetX, false, 7.5);
        }
      } else if (r === "room14") {
        const gens = t.all("generator");
        const ball = t.all("ball")[0];
        const water = t.all("water")[0];
        if (gens.length === 0) {
          clearedBreakout = true;
          const door = t.all("locked_walk_door")[0];
          const doorOpen = !door || !door.visible;
          const waterGone = !water || water.y > 570;
          if (doorOpen && waterGone) steerWalker(w, 880, false, 7);
          else steerWalker(w, 400, false, 3);
        } else if (ball) {
          let tx = ball.x;
          if (ball.vspeed > 0.3 && ball.y > 200) {
            let bx = ball.x;
            let by = ball.y;
            let vx = ball.hspeed;
            const vy = ball.vspeed;
            const paddleY = w.y - 52;
            for (let k = 0; k < 220 && by < paddleY; k++) {
              bx += vx;
              by += vy;
              if (bx < 44) {
                bx = 88 - bx;
                vx = Math.abs(vx);
              }
              if (bx > 756) {
                bx = 1512 - bx;
                vx = -Math.abs(vx);
              }
            }
            const gTarget = gens[Math.floor(s / 120) % gens.length]!;
            const aimDeg = (Math.atan2(by - (gTarget.y + 16), gTarget.x + 16 - bx) * 180) / Math.PI;
            const desiredPd = (aimDeg - 90) / 2 + 90;
            const rad = (desiredPd * Math.PI) / 180;
            let offset = 0;
            if (Math.sin(rad) > 0.25 && bx > 85 && bx < 715) {
              offset = Math.max(-14, Math.min(14, (53 / Math.tan(rad))));
            }
            tx = Math.max(58, Math.min(742, bx - offset));
          } else {
            tx = Math.max(70, Math.min(730, ball.x));
          }
          steerWalker(w, tx, false, 8);
        } else {
          steerWalker(w, 400, false, 4);
        }
      } else if (r === "room16") {
        steerWalker(w, 420, false, 5);
      } else {
        steerWalker(w, 880, false, 6);
      }

      t.game.step();
      if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
      continue;
    }

    if (!p || Number(p.vars.r) < 16 || Number(p.vars.active ?? 1) === 0) {
      t.game.mouseUp(1);
      t.game.mouseUp(2);
      t.game.mouseMove(320, 240);
      t.game.step();
      continue;
    }

    const armed = Number(p.vars.armed) > 0;
    const limit = Number(p.vars.limit) > 0;
    if (armed) gotArmed = true;
    if (limit) gotPowerTank = true;
    const wantBacktrack = armed && !limit && r !== "room0";
    const barrierInst = t.all("barrier")[0];
    if (r === "room6" && barrierInst && !barrierInst.visible) solvedRoom6Barrier = true;
    const barrierSolid = !!barrierInst && !barrierInst.visible;

    // room15: Final Boss (eye x2 + mouth + move_tazer -> 360-step fade -> room18 outro).
    // move_tazer only patrols x=224..576 along the ceiling/floor ledges, and tazer_hor sit at y=112 and y=432,
    // so holding x=155 and y in [155, 390] triggers boss_start (x>120) while staying completely clear of all tazers.
    if (r === "room15") {
      const eyes = t.all("eye");
      const mouth = t.all("mouth")[0];
      const letters = t.all("shoot_letter");
      const mouthActive =
        !!mouth && Number(mouth.vars.start) === 1 && mouth.image_xscale >= 0.9 && String(mouth.vars.shoot_text ?? "") !== "";
      if (mouthActive && !r15PrevActive) r15GlideDir = p.y > 270 ? -1 : 1;
      r15PrevActive = mouthActive;

      const safeX = 155;
      const target = eyes[0] ?? mouth;
      if (!target) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        steerOrb(p, safeX, 272, 3.0);
        t.game.step();
        continue;
      }

      const introPhase = !!mouth && (Number(mouth.vars.start) === 0 || mouth.image_xscale < 0.9);
      const wakeSoon =
        eyes.length > 0 &&
        !mouthActive &&
        !!mouth &&
        Number(mouth.vars.start) === 1 &&
        mouth.alarm[0]! > 0 &&
        mouth.alarm[0]! < 75;
      if (eyes.length > 0 && (mouthActive || letters.length > 0)) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        const desiredY = r15GlideDir > 0 ? 388 : 156;
        const vx = Math.max(-2.5, Math.min(2.5, (safeX - p.x) * 0.15));
        const vy = Math.abs(desiredY - p.y) > 4 ? Math.sign(desiredY - p.y) * 0.9 : 0;
        const sens = Number(t.game.globals.sensitivity ?? 10);
        t.game.mouseMove(
          320 + Math.max(-20, Math.min(20, (vx - p.hspeed) * sens)),
          240 + Math.max(-20, Math.min(20, (vy - p.vspeed) * sens)),
        );
        t.game.step();
        continue;
      }
      if (introPhase || wakeSoon) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        const prepY = p.x < 80 ? 272 : introPhase ? 160 : p.y > 272 ? 384 : 160;
        steerOrb(p, safeX, prepY, 3.2);
        t.game.step();
        continue;
      }

      // Check letter threats (blind mouth sweeping phase or stray letters).
      let dodgeY: number | null = null;
      let threatY = 0;
      let threatMinD = 999;
      for (const l of letters) {
        for (let k = 1; k <= 35; k++) {
          const lx = l.x + l.hspeed * k;
          const ly = l.y + l.vspeed * k;
          const d = Math.hypot(lx - p.x, ly - p.y);
          if (d < 55 && d < threatMinD) {
            threatMinD = d;
            threatY = ly;
          }
        }
      }
      if (threatMinD < 55) {
        const upOk = p.y > 180 && threatY >= p.y - 10;
        const downOk = p.y < 365 && threatY <= p.y + 10;
        if (upOk && !downOk) dodgeY = 160;
        else if (downOk && !upOk) dodgeY = 385;
        else dodgeY = threatY >= p.y ? Math.max(160, p.y - 80) : Math.min(385, p.y + 80);
      }

      const needMoveX = Math.abs(p.x - safeX) > 15;
      const needMoveY = dodgeY !== null || p.y < 155 || p.y > 390;
      if (needMoveX || needMoveY) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        const ty = dodgeY !== null ? dodgeY : p.y < 155 ? 190 : p.y > 390 ? 355 : p.y;
        steerOrb(p, safeX, ty, 3.2);
      } else if (Math.hypot(p.hspeed, p.vspeed) > 0.35) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        brakeOrb(p);
      } else {
        t.game.mouseDown(2);
        t.game.mouseMove(target.x, target.y);
        aimSteps++;
        if (aimSteps >= 2 && s % 2 === 0) t.game.mouseDown(1);
        else t.game.mouseUp(1);
      }
      t.game.step();
      continue;
    }

    // room8: password clock puzzle (shoot password object when c_number matches each of the 4 digits).
    const pw = t.all("password")[0];
    const numWall = t.all("number_wall")[0];
    if (r === "room8" && pw && numWall && numWall.visible) {
      const hoverX = 310;
      const hoverY = 288;
      const dist = Math.hypot(hoverX - p.x, hoverY - p.y);
      if (dist > 14) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        steerOrb(p, hoverX, hoverY, 3.2);
      } else if (Math.hypot(p.hspeed, p.vspeed) > 0.3) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        brakeOrb(p);
      } else {
        t.game.mouseDown(2);
        t.game.mouseMove(pw.x, pw.y);
        aimSteps++;
        const digitIdx = Number(pw.vars.number ?? 0);
        const digits = [pw.vars.first_n, pw.vars.second_n, pw.vars.third_n, pw.vars.fourth_n].map(Number);
        const targetDigit = digits[digitIdx] ?? 0;
        const cNum = Number(pw.vars.c_number ?? -1);
        const canFire =
          aimSteps >= 3 &&
          Number(p.vars.reload ?? 0) === 0 &&
          cNum === targetDigit &&
          pw.alarm[0]! > 20 &&
          t.all("bullet").length === 0;
        if (canFire) t.game.mouseDown(1);
        else t.game.mouseUp(1);
      }
      t.game.step();
      continue;
    }
    if (r === "room8" && !pw) solvedRoom8Password = true;

    const solidWalls = t.game.room.all.filter((i) => {
      const n = nName(i);
      if (n === "wall") return true;
      if (n === "armed_door" && i.visible && !armed) return true;
      if (n === "number_wall" && !!pw) return true;
      if (n === "barrier_door" && barrierSolid) return true;
      if (n === "object22" || n === "turret" || n === "turret2") return true;
      return false;
    });

    const lineHitsWall = (x1: number, y1: number, x2: number, y2: number) => {
      const stepsN = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
      for (let k = 1; k < stepsN; k++) {
        const px = x1 + ((x2 - x1) * k) / stepsN;
        const py = y1 + ((y2 - y1) * k) / stepsN;
        for (const sw of solidWalls) {
          const spr = pack.sprites[sw.sprite_index];
          const ww = (spr?.width ?? 32) * Math.abs(sw.image_xscale);
          const wh = (spr?.height ?? 32) * Math.abs(sw.image_yscale);
          const ox = (spr?.originX ?? 0) * Math.abs(sw.image_xscale);
          const oy = (spr?.originY ?? 0) * Math.abs(sw.image_yscale);
          if (px >= sw.x - ox - 8 && px <= sw.x - ox + ww + 8 && py >= sw.y - oy - 8 && py <= sw.y - oy + wh + 8) {
            return true;
          }
        }
      }
      return false;
    };

    const makeBlocker = (ignoreShootDoors: boolean) => {
      const walls = t.game.room.all.filter((i) => {
        const n = nName(i);
        if (n === "wall") return true;
        if (n === "armed_door" && i.visible && !armed) return true;
        if (n === "shoot_door" && i.visible && !ignoreShootDoors) return true;
        if (n === "number_wall" && !!pw) return true;
        if (n === "barrier_door" && barrierSolid) return true;
        if (n === "object22" || n === "turret" || n === "turret2") return true;
        return false;
      });
      const barriers = t.all("barrier").filter((b) => b.visible && Number(b.vars.on) !== 0);
      return (cx: number, cy: number) => {
        for (const sw of walls) {
          const spr = pack.sprites[sw.sprite_index];
          const ww = (spr?.width ?? 32) * Math.abs(sw.image_xscale);
          const wh = (spr?.height ?? 32) * Math.abs(sw.image_yscale);
          const ox = (spr?.originX ?? 0) * Math.abs(sw.image_xscale);
          const oy = (spr?.originY ?? 0) * Math.abs(sw.image_yscale);
          if (
            cx >= sw.x - ox - 16 &&
            cx <= sw.x - ox + ww + 16 &&
            cy >= sw.y - oy - 16 &&
            cy <= sw.y - oy + wh + 16
          ) {
            return true;
          }
        }
        for (const b of barriers) {
          const bx = b.x + 16;
          const by1 = b.y;
          const by2 = Number(b.vars.my_y ?? b.y) + 30;
          if (Math.abs(cx - bx) <= 20 && cy >= by1 - 16 && cy <= by2 + 16) return true;
        }
        return false;
      };
    };
    const isBlocked = makeBlocker(false);

    const o22 = t.all("object22")[0];
    const obj6 = t.all("object6")[0];
    const saveSt = t.all("savestation")[0];
    const needSave =
      !!saveSt &&
      (r === "room6" || r === "room9" || r === "room16") &&
      armed &&
      limit &&
      Number(obj6?.vars.savedroom) !== t.game.room.index;

    // room6 puzzle: shoot spinning turret object22 at 90/0 deg so its counter-shots hit button1/2/3.
    if (r === "room6" && !needSave && o22 && barrierInst && armed && limit) {
      const needBarrierOff = p.x < 340 && barrierInst.visible;
      const needBarrierOn = p.x >= 360 && !barrierInst.visible;
      if (needBarrierOff || needBarrierOn) {
        t.game.mouseUp(2);
        const hoverX = needBarrierOff ? 240 : 440;
        const dodging = t
          .all("enemy_bullet")
          .some(
            (b) =>
              b.x > 0 &&
              b.x < 800 &&
              b.y > 0 &&
              b.y < 576 &&
              Math.abs(b.y - 288) < 40 &&
              Math.abs(b.x - hoverX) < 300,
          );
        const hoverY = dodging ? 225 : 288;
        const dx = hoverX - p.x;
        const dy = hoverY - p.y;
        const dist = Math.hypot(dx, dy);
        let dvx: number;
        let dvy: number;
        if (dist > 8) {
          const sp = Math.min(3.5, dist * 0.2);
          dvx = (dx / dist) * sp - p.hspeed;
          dvy = (dy / dist) * sp - p.vspeed;
        } else {
          dvx = 0.6 - p.hspeed;
          dvy = 0 - p.vspeed;
        }
        const sens = Number(t.game.globals.sensitivity ?? 10);
        t.game.mouseMove(
          320 + Math.max(-20, Math.min(20, dvx * sens)),
          240 + Math.max(-20, Math.min(20, dvy * sens)),
        );
        const d180 = ((o22.direction % 180) + 180) % 180;
        const travel = Math.abs(o22.x - p.x) / 12.6;
        const futureDir = (d180 + travel) % 180;
        const b1 = t.all("button1")[0];
        const b2 = t.all("button2")[0];
        const b3 = t.all("button3")[0];
        const wantVert = needBarrierOff ? Number(b1?.vars.on) === 1 || Number(b3?.vars.on) === 1 : true;
        const wantHoriz = needBarrierOff ? Number(b2?.vars.on) === 1 : false;
        const shootVert = wantVert && Math.abs(futureDir - 90) < 2;
        const shootHoriz = wantHoriz && (futureDir < 2 || futureDir > 178);
        if (!dodging && dist <= 12 && Number(o22.vars.reload) === 0 && (shootVert || shootHoriz)) {
          t.game.mouseDown(1);
        } else {
          t.game.mouseUp(1);
        }
        t.game.step();
        continue;
      }
    }

    const obj9 = t.all("object9").find((x) => x.visible);
    const pt = t.all("powertank").find((x) => x.visible);
    const walkerObj = t.all("walker")[0];

    if (path.length === 0 || s >= replanTick) {
      replanTick = s + 20;
      path = [];
      if (obj9 && !armed) {
        path =
          bfsPath(p.x, p.y, (gx, gy) => Math.hypot(gx * CELL + 8 - obj9.x, gy * CELL + 8 - obj9.y) < 16, isBlocked) ??
          [];
      } else if (pt && armed && !limit) {
        path =
          bfsPath(p.x, p.y, (gx, gy) => Math.hypot(gx * CELL + 8 - pt.x, gy * CELL + 8 - pt.y) < 16, isBlocked) ?? [];
      } else if (wantBacktrack) {
        path = bfsPath(p.x, p.y, (gx, gy) => gx === 0 || gy === 0, isBlocked) ?? [];
      } else if (needSave && saveSt) {
        path =
          bfsPath(
            p.x,
            p.y,
            (gx, gy) => Math.hypot(gx * CELL + 8 - saveSt.x, gy * CELL + 8 - saveSt.y) < 16,
            isBlocked,
          ) ?? [];
      } else if (r === "room6" && p.x < 360 && barrierInst && !barrierInst.visible) {
        path = bfsPath(p.x, p.y, (gx, gy) => gx >= 26 && gy >= 16 && gy <= 20, isBlocked) ?? [];
      } else if (r === "room9" && walkerObj && !needSave) {
        path =
          bfsPath(
            p.x,
            p.y,
            (gx, gy) => Math.hypot(gx * CELL + 8 - walkerObj.x, gy * CELL + 8 - walkerObj.y) < 20,
            isBlocked,
          ) ?? [];
      } else {
        path = bfsPath(p.x, p.y, (gx, gy) => gx === GW - 1 || gy === GH - 1, isBlocked) ?? [];
        if (path.length === 0 && armed && limit) {
          path = bfsPath(p.x, p.y, (gx, gy) => gx === GW - 1 || gy === GH - 1, makeBlocker(true)) ?? [];
        }
      }
    }

    while (path.length > 1 && Math.hypot(path[0]![0] - p.x, path[0]![1] - p.y) < 18) path.shift();
    let tx = path[0]?.[0] ?? (wantBacktrack ? -20 : 810);
    let ty = path[0]?.[1] ?? p.y;
    if (path.length === 1) {
      if (obj9 && !armed && Math.hypot(obj9.x - tx, obj9.y - ty) < 32) {
        tx = obj9.x;
        ty = obj9.y;
      } else if (pt && armed && !limit && Math.hypot(pt.x - tx, pt.y - ty) < 32) {
        tx = pt.x;
        ty = pt.y;
      } else if (needSave && saveSt && Math.hypot(saveSt.x - tx, saveSt.y - ty) < 32) {
        tx = saveSt.x;
        ty = saveSt.y;
      } else if (r === "room9" && walkerObj && !needSave && Math.hypot(walkerObj.x - tx, walkerObj.y - ty) < 40) {
        tx = walkerObj.x;
        ty = walkerObj.y;
      } else if (tx >= 780) tx = 820;
      else if (ty >= 560) ty = 596;
      else if (wantBacktrack && tx <= 20) tx = -20;
      else if (wantBacktrack && ty <= 20) ty = -20;
    }

    // Shoot visible shoot_doors blocking the path ahead using RMB aiming (after braking to a stop).
    let doorTarget: { x: number; y: number } | null = null;
    if (armed && limit && path.length > 0) {
      const look = path.slice(0, 7);
      let bestDist = Infinity;
      for (const d of t.all("shoot_door")) {
        if (!d.visible) continue;
        const dcx = d.x + 16;
        const dcy = d.y + 16;
        const distP = Math.hypot(dcx - p.x, dcy - p.y);
        if (distP > 150 || distP >= bestDist) continue;
        if (!look.some(([wx, wy]) => Math.hypot(wx - dcx, wy - dcy) < 40)) continue;
        if (lineHitsWall(p.x, p.y, dcx, dcy)) continue;
        bestDist = distP;
        doorTarget = { x: dcx, y: dcy };
      }
    }

    if (doorTarget) {
      if (Math.hypot(p.hspeed, p.vspeed) > 0.35) {
        aimSteps = 0;
        t.game.mouseUp(1);
        t.game.mouseUp(2);
        brakeOrb(p);
      } else {
        t.game.mouseDown(2);
        t.game.mouseMove(doorTarget.x, doorTarget.y);
        aimSteps++;
        if (aimSteps >= 2 && s % 3 === 0) t.game.mouseDown(1);
        else t.game.mouseUp(1);
      }
      t.game.step();
      continue;
    }

    aimSteps = 0;
    t.game.mouseUp(1);
    t.game.mouseUp(2);

    const waitTazer =
      t
        .all("tazer")
        .some(
          (tz) =>
            Number(tz.vars.time) < 130 &&
            Math.abs(tz.x - tx) < 44 &&
            Math.abs(tz.x - p.x) < 64 &&
            Math.abs(tz.x - p.x) > 22,
        ) ||
      t
        .all("tazer_hor")
        .some(
          (tz) =>
            Number(tz.vars.time) < 130 &&
            Math.abs(tz.y - ty) < 44 &&
            Math.abs(tz.y - p.y) < 64 &&
            Math.abs(tz.y - p.y) > 22,
        );

    if (waitTazer) {
      brakeOrb(p);
    } else {
      steerOrb(p, tx, ty, r === "room7" ? 3.2 : 3.5);
    }
    t.game.step();
    if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
  }
  t.game.mouseUp(1);
  t.game.mouseUp(2);
  return {
    roomsVisited,
    gotArmed,
    gotPowerTank,
    solvedRoom6Barrier,
    solvedRoom8Password,
    reachedWalker,
    gotBoard,
    clearedBreakout,
    defeatedFinalBoss,
    deaths,
    respawns,
  };
}

describe("Illegal Communication", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room17 (intro), and F1/F2 reach perception (room20) and calibration (room19)", () => {
    const t1 = play(1);
    expect(t1.room()).toBe("room17");
    expect(t1.names()).toContain("intro");
    expect(t1.game.windowSize()).toEqual([800, 576]);
    t1.tap(VK_F1);
    for (let i = 0; i < 120 && t1.room() === "room17"; i++) t1.game.step();
    expect(t1.room()).toBe("room20");
    expect(t1.names()).toContain("color_adjust");

    const t2 = play(1);
    t2.tap(VK_F2);
    for (let i = 0; i < 120 && t2.room() === "room17"; i++) t2.game.step();
    expect(t2.room()).toBe("room19");
    expect(t2.names()).toContain("calibration");
  });

  test("Enter advances through poppenkast (room4) into room0, mouse steers orb, wall collision kills and respawns", () => {
    const t = play(1);
    enterFirstPlayRoom(t);

    // Wait for savestation/creator to spawn player orb and grow to r=16.
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    t.steps(40);

    const p = t.all("player")[0]!;
    const x0 = p.x;
    // Steer right via relative mouse movement from (320, 240).
    for (let i = 0; i < 12; i++) {
      t.game.mouseMove(336, 240);
      t.game.step();
    }
    expect(p.x).toBeGreaterThan(x0);

    // Keep steering into a wall to verify player dies and respawns at savestation.
    let died = false;
    for (let i = 0; i < 250; i++) {
      t.game.mouseMove(340, 240);
      t.game.step();
      if (t.all("player").length === 0) {
        died = true;
        break;
      }
    }
    expect(died).toBe(true);

    // Wait for respawn.
    for (let i = 0; i < 250 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
  });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    // Reached by play: all 21 rooms (room17/room20/room19 via intro keys; room4..room18 via full playthrough).
    // Remaining per-room 600-step fuzz sweep uses room_goto after room0 initializes object6/FMOD/globals.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room17" && roomName !== "room4" && roomName !== "room19" && roomName !== "room20") {
        enterFirstPlayRoom(t);
        // Wait for persistent player orb to spawn in room0 before jumping to later rooms.
        for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
        if (roomName !== "room0") {
          // password_generator in an earlier room sets object6.number before password rooms.
          t.exec(`object6.number = "1234"; room_goto(${roomIdx});`);
          t.steps(1);
        }
      } else if (roomName !== "room17") {
        t.exec(`room_goto(${roomIdx});`);
        t.steps(1);
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        // Gentle mouse motion and clicks; avoid driving off room_last which calls game_end().
        const dx = Math.sin(s * 0.1) * 12;
        const dy = Math.cos(s * 0.1) * 12;
        t.game.mouseMove(320 + dx, 240 + dy);
        if (s % 40 === 0) t.game.mouseDown(1);
        if (s % 40 === 10) t.game.mouseUp(1);
        if (s % 90 === 0) t.game.mouseDown(2);
        if (s % 90 === 15) t.game.mouseUp(2);
        t.game.step();
        if (t.game.dialogs.isOpen) t.game.dialogs.dismiss();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("full playthrough by input: room17 through room15 final boss to room18 (outro, <THE END>)", () => {
    const t = play(1);
    enterFirstPlayRoom(t);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);

    const res = runNavigator(t, 28000, true);
    expect(t.ended()).toBe(false);
    expect(res.gotArmed).toBe(true);
    expect(res.gotPowerTank).toBe(true);
    expect(res.solvedRoom6Barrier).toBe(true);
    expect(res.solvedRoom8Password).toBe(true);
    expect(res.reachedWalker).toBe(true);
    expect(res.gotBoard).toBe(true);
    expect(res.clearedBreakout).toBe(true);
    expect(res.defeatedFinalBoss).toBe(true);
    for (const r of [
      "room0",
      "room2",
      "room1",
      "room6",
      "room3",
      "room5",
      "room7",
      "room8",
      "room9",
      "room10",
      "room11",
      "room12",
      "room13",
      "room14",
      "room16",
      "room15",
      "room18",
    ]) {
      expect(res.roomsVisited.has(r)).toBe(true);
    }
    expect(t.room()).toBe("room18");
    expect(t.all("outro").length).toBe(1);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });

  test("long session: 20000 steps of scripted play with milestones", () => {
    const t = play(4);
    enterFirstPlayRoom(t);
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);

    const res = runNavigator(t, 28000, false);

    expect(t.ended()).toBe(false);
    expect(res.gotArmed).toBe(true);
    expect(res.gotPowerTank).toBe(true);
    expect(res.solvedRoom6Barrier).toBe(true);
    expect(res.solvedRoom8Password).toBe(true);
    expect(res.reachedWalker).toBe(true);
    expect(res.gotBoard).toBe(true);
    expect(res.clearedBreakout).toBe(true);
    expect(res.defeatedFinalBoss).toBe(true);
    expect(t.room()).toBe("room18");
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 60000 });
});
