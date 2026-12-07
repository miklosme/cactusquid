import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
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

function dismissMessages(t: ReturnType<typeof play>, maxSteps = 300) {
  for (let i = 0; i < maxSteps && t.all("messager").length > 0; i++) {
    if (i % 6 === 0) t.tap(VK_Z);
    else t.game.step();
  }
}

function runPlatformerBot(t: ReturnType<typeof play>, maxSteps: number) {
  const playerParent = pack.objects.findIndex((o) => o?.name === "player");
  const blockParent = pack.objects.findIndex((o) => o?.name === "block");
  const dangerParent = pack.objects.findIndex((o) => o?.name === "dangerous");
  const isChildOf = (objIdx: number, parentIdx: number) => {
    let cur = objIdx;
    while (cur >= 0) {
      if (cur === parentIdx) return true;
      cur = pack.objects[cur]?.parent ?? -100;
    }
    return false;
  };

  const instBBox = (inst: (typeof t.game.room.all)[number]) => {
    const si = inst.mask_index >= 0 ? inst.mask_index : inst.sprite_index;
    const s = pack.sprites[si];
    if (!s) return null;
    const x1 = inst.x + (s.bbox.left - s.originX) * inst.image_xscale;
    const x2 = inst.x + (s.bbox.right - s.originX) * inst.image_xscale;
    const y1 = inst.y + (s.bbox.top - s.originY) * inst.image_yscale;
    const y2 = inst.y + (s.bbox.bottom - s.originY) * inst.image_yscale;
    return {
      left: Math.min(x1, x2),
      right: Math.max(x1, x2),
      top: Math.min(y1, y2),
      bottom: Math.max(y1, y2),
    };
  };

  // Weighted Dijkstra on a 4px grid for P4 (McBee) flying rooms so the path stays on corridor centerlines.
  const planBeePath = (): [number, number][] => {
    const STEP = 4;
    const W = 640 / STEP;
    const H = 480 / STEP;
    const blocked = new Uint8Array(W * H);
    const obs = t.game.room.all.filter(
      (i) => isChildOf(i.object, blockParent) || isChildOf(i.object, dangerParent),
    );
    const bboxes: { block: boolean; left: number; right: number; top: number; bottom: number }[] = [];
    for (const o of obs) {
      const bb = instBBox(o);
      if (bb) bboxes.push({ block: isChildOf(o.object, blockParent), ...bb });
    }
    for (let cy = 0; cy < H; cy++) {
      const py = cy * STEP + STEP / 2;
      if (py < 20 || py > 460) {
        for (let cx = 0; cx < W; cx++) blocked[cy * W + cx] = 1;
        continue;
      }
      for (let cx = 0; cx < W; cx++) {
        const px = cx * STEP + STEP / 2;
        for (const b of bboxes) {
          const mx = b.block ? 13 : 10;
          const my = b.block ? 16 : 11;
          if (px + mx >= b.left && px - mx <= b.right && py + my >= b.top && py - my <= b.bottom) {
            blocked[cy * W + cx] = 1;
            break;
          }
        }
      }
    }
    const clear = new Int16Array(W * H).fill(100);
    const cq: number[] = [];
    for (let i = 0; i < W * H; i++) {
      if (blocked[i]) {
        clear[i] = 0;
        cq.push(i);
      }
    }
    for (let ch = 0; ch < cq.length; ch++) {
      const cur = cq[ch]!;
      const cx = cur % W;
      const cy = (cur - cx) / W;
      const nd = clear[cur]! + 1;
      if (nd > 10) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const ni = ny * W + nx;
        if (nd < clear[ni]!) {
          clear[ni] = nd;
          cq.push(ni);
        }
      }
    }
    const p4 = t.all("P4")[0];
    if (!p4) return [];
    const sx = Math.max(0, Math.min(W - 1, Math.floor(p4.x / STEP)));
    const sy = Math.max(0, Math.min(H - 1, Math.floor(p4.y / STEP)));
    const curRoom = t.room();
    const isGoal = (cx: number, cy: number) => {
      if (curRoom === "room17") {
        // Trigger P5 (Gunman) at (544, 400): requires dist < 160 and 384 < P4.y < 416 (P5.gml:480).
        const px = cx * STEP + 2;
        const py = cy * STEP + 2;
        return px >= 390 && px <= 404 && py >= 392 && py <= 404;
      }
      return cx === W - 1;
    };
    const dist = new Int32Array(W * H).fill(1e9);
    const prev = new Int32Array(W * H).fill(-1);
    const start = sy * W + sx;
    dist[start] = 0;
    const buckets: number[][] = [];
    const push = (d: number, node: number) => {
      (buckets[d] ??= []).push(node);
    };
    push(0, start);
    let goal = -1;
    for (let d = 0; d < buckets.length && goal === -1; d++) {
      const b = buckets[d];
      if (!b) continue;
      for (let bi = 0; bi < b.length; bi++) {
        const cur = b[bi]!;
        if (d > dist[cur]!) continue;
        const cx = cur % W;
        const cy = (cur - cx) / W;
        if (isGoal(cx, cy)) {
          goal = cur;
          break;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
          const ni = ny * W + nx;
          if (blocked[ni]) continue;
          const cl = clear[ni]!;
          const stepCost = cl >= 6 ? 1 : cl >= 4 ? 2 : cl >= 3 ? 4 : cl === 2 ? 12 : 40;
          const nd = d + stepCost;
          if (nd < dist[ni]!) {
            dist[ni] = nd;
            prev[ni] = cur;
            push(nd, ni);
          }
        }
      }
    }
    if (goal === -1) return [];
    const pts: [number, number][] = [];
    for (let c = goal; c !== -1; c = prev[c]!) {
      pts.push([(c % W) * STEP + STEP / 2, Math.floor(c / W) * STEP + STEP / 2]);
    }
    pts.reverse();
    if (curRoom !== "room17") pts.push([650, pts[pts.length - 1]![1]]);
    return pts;
  };

  const roomsVisited = new Set<string>([t.room()]);
  const charsControlled = new Set<string>();
  let deaths = 0;
  let wasDying = false;
  let holdingUp = false;
  let wrappedRoom3 = false;
  let lastRoom = t.room();
  let room14Stage = 0;
  let room19Stage = 0;
  let beePath: [number, number][] = [];

  for (let s = 0; s < maxSteps && !t.ended(); s++) {
    const r = t.room();
    roomsVisited.add(r);
    if (r !== lastRoom) {
      lastRoom = r;
      room14Stage = 0;
      room19Stage = 0;
      beePath = [];
      if (holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
    }
    const dying = t.all("death").some((d) => Number(d.vars.on) !== 0);
    if (dying && !wasDying) deaths++;
    wasDying = dying;

    if (t.all("messager").length > 0) {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      // Wait for death particles to finish before dismissing dialogue (death.gml checks !instance_exists(messager) while P5.active=0).
      if (t.all("death").length === 0 && s % 4 === 0) t.tap(VK_Z);
      else t.game.step();
      continue;
    }
    if (dying) {
      t.game.step();
      continue;
    }

    const players = t.game.room.all.filter(
      (i) => isChildOf(i.object, playerParent) && Number(i.vars.active) === 1,
    );
    const p = players[0];
    if (!p) {
      t.game.step();
      continue;
    }
    const pName = pack.objects[p.object]!.name;
    charsControlled.add(pName);

    // P4 (McBee) flies through room13 -> room16 -> room15 -> room17 along the centerline Dijkstra path.
    if (pName === "P4") {
      if (beePath.length === 0) beePath = planBeePath();
      while (beePath.length > 1 && Math.hypot(beePath[0]![0] - p.x, beePath[0]![1] - p.y) < 10) {
        beePath.shift();
      }
      const [wx, wy] = beePath[0] ?? [650, p.y];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (Math.abs(p.y - wy) < 8 || Math.abs(wx - p.x) < 8) {
        if (wx > p.x + 2) t.game.keyDown(VK_RIGHT);
        else if (wx < p.x - 2) t.game.keyDown(VK_LEFT);
      }
      const vAfter = Math.max(-4, p.vspeed - 2);
      const apexAfter = vAfter < 0 ? p.y - (vAfter * vAfter) / 0.2 : p.y;
      const wantClimb = wy < p.y - 4 && apexAfter >= wy - 5;
      const wantHover = p.y >= wy - 1 && p.vspeed >= 0.9;
      const wantCatch = p.y > wy + 5 && p.vspeed >= 0;
      if (wantClimb || wantHover || wantCatch) t.tap(VK_UP);
      else t.game.step();
      continue;
    }

    const blocks = t.game.room.all.filter((i) => isChildOf(i.object, blockParent));
    const dangers = t.game.room.all.filter((i) => isChildOf(i.object, dangerParent));
    const hasBlockAt = (cx: number, cy: number) =>
      blocks.some((b) => {
        const spr = pack.sprites[b.sprite_index];
        const w = (spr?.width ?? 32) * Math.abs(b.image_xscale);
        const h = (spr?.height ?? 32) * Math.abs(b.image_yscale);
        return cx >= b.x && cx <= b.x + w && cy >= b.y && cy <= b.y + h;
      });
    const hasDangerNear = (cx: number, cy: number) =>
      dangers.some(
        (d) => cx >= d.x - 10 && cx <= d.x + 42 && cy >= d.y - 10 && cy <= d.y + 42,
      );

    const halfH = pName === "P3" ? 24 : 16;
    const onGround =
      hasBlockAt(p.x, p.y + halfH + 2) ||
      hasBlockAt(p.x - 10, p.y + halfH + 2) ||
      hasBlockAt(p.x + 10, p.y + halfH + 2);

    // room7: run straight through so falling spikes land behind P2, jumping cleanly over the central step.
    if (r === "room7") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyDown(VK_RIGHT);
      const wantUp = (onGround && ((p.x >= 210 && p.x <= 228) || (p.x >= 310 && p.x <= 345))) || p.vspeed < 0;
      if (wantUp && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!wantUp && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room9: full jump across the 128px central pit.
    if (r === "room9") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyDown(VK_RIGHT);
      const wantUp = (onGround && p.x >= 278 && p.x <= 296) || p.vspeed < 0;
      if (wantUp && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!wantUp && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room11: jump onto saver ledge, onto the pillar, and over the three spikes.
    if (r === "room11") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyDown(VK_RIGHT);
      const floorAhead = hasBlockAt(p.x + 2, p.y + halfH + 4);
      const wallAhead = hasBlockAt(p.x + 20, p.y) || hasBlockAt(p.x + 20, p.y - 12);
      const wantUp = (onGround && (wallAhead || !floorAhead)) || p.vspeed < 0;
      if (wantUp && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!wantUp && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room10 (after P2 dies on the spike and hands off to P3): P3 jumps over the single spike.
    if (r === "room10" && pName === "P3") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyDown(VK_RIGHT);
      const wantUp = (onGround && p.x >= 435 && p.x <= 460 && p.y > 200) || p.vspeed < 0;
      if (wantUp && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!wantUp && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room12: P3 punches through all three bunnies with Z (P3.gml:277,318).
    if (r === "room12" && pName === "P3") {
      const bunnies = t.all("bunny");
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      if (holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      const bAhead = bunnies.find((b) => b.x > p.x && b.x - p.x < 70);
      if (bAhead && onGround && Math.abs(p.hspeed) < 0.1) {
        t.game.keyDown(VK_RIGHT);
        t.tap(VK_Z);
        t.game.keyUp(VK_RIGHT);
      } else {
        t.game.keyDown(VK_RIGHT);
        t.game.step();
      }
      continue;
    }

    // room14: P3 climbs the four-step zig-zag tower and clears the five floor spikes.
    if (r === "room14" && pName === "P3") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      let goDir = 1;
      let jump = false;
      if (room14Stage === 0) {
        goDir = p.x < 224 ? 1 : 0;
        if (onGround && p.x >= 180 && p.x <= 260 && p.y > 250) room14Stage = 1;
      } else if (room14Stage === 1) {
        goDir = p.x < 300 ? 1 : 0;
        if ((onGround && p.x >= 236 && p.y > 240) || p.vspeed < 0) jump = true;
        if (onGround && p.y < 185 && p.x >= 280 && p.x <= 325) room14Stage = 2;
      } else if (room14Stage === 2) {
        goDir = p.x > 208 ? -1 : 0;
        if ((onGround && p.x <= 294 && p.y > 150) || p.vspeed < 0) jump = true;
        if (onGround && p.y < 120 && p.x >= 184 && p.x <= 230) room14Stage = 3;
      } else if (room14Stage === 3) {
        goDir = p.x < 336 ? 1 : 0;
        if ((onGround && p.x >= 216 && p.y < 120 && p.y > 80) || p.vspeed < 0) jump = true;
        if (onGround && p.y < 55 && p.x >= 312 && p.x <= 360) room14Stage = 4;
      } else {
        goDir = 1;
        if ((onGround && p.y < 60 && p.x >= 342) || p.vspeed < 0) jump = true;
      }
      if (goDir > 0) t.game.keyDown(VK_RIGHT);
      else if (goDir < 0) t.game.keyDown(VK_LEFT);
      if (jump && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!jump && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room19: P5 climbs the left stairs, jumps over the castle archway crown, drops onto the right stairs, and enters room18.
    if (r === "room19" && pName === "P5") {
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      let goDir = 1;
      let jump = false;
      if (room19Stage === 0) {
        const wallAhead = hasBlockAt(p.x + 18, p.y) || hasBlockAt(p.x + 18, p.y - 10);
        jump = (onGround && wallAhead) || p.vspeed < 0;
        if (onGround && p.vspeed === 0 && p.x >= 192 && p.x <= 225 && p.y <= 278) room19Stage = 1;
      } else if (room19Stage === 1) {
        goDir = p.x > 136 ? -1 : 0;
        if ((onGround && p.vspeed === 0 && p.x <= 208 && p.y > 260) || p.vspeed < 0) jump = true;
        if (onGround && p.vspeed === 0 && p.y <= 216) room19Stage = 2;
      } else if (room19Stage === 2) {
        goDir = 1;
        if ((onGround && p.vspeed === 0 && p.x >= 146 && p.y > 190) || p.vspeed < 0) jump = true;
        if (onGround && p.vspeed === 0 && p.y <= 152) room19Stage = 3;
      } else if (room19Stage === 3) {
        const wallAhead = hasBlockAt(p.x + 18, p.y) || hasBlockAt(p.x + 18, p.y - 10);
        if (p.y < 160) {
          goDir = 1;
          jump = (onGround && p.vspeed === 0 && wallAhead) || p.vspeed < 0;
        } else if (p.y < 250) {
          goDir = p.x > 460 ? -1 : 0;
        } else {
          room19Stage = 4;
          goDir = 1;
        }
      } else {
        goDir = 1;
      }
      if (goDir > 0) t.game.keyDown(VK_RIGHT);
      else if (goDir < 0) t.game.keyDown(VK_LEFT);
      if (jump && !holdingUp) {
        t.game.keyDown(VK_UP);
        holdingUp = true;
      } else if (!jump && holdingUp) {
        t.game.keyUp(VK_UP);
        holdingUp = false;
      }
      t.game.step();
      continue;
    }

    // room3's puzzle: walking off the left edge wraps to the right side across the impassable gap.
    if (r === "room3" && p.x > 400) wrappedRoom3 = true;
    const goLeft = r === "room3" && !wrappedRoom3;

    // room0 (P1->P2) and room10 (P2->P3): dying hands control to the next character.
    const sacrifice = (r === "room0" && pName === "P1") || (r === "room10" && pName === "P2");

    const dir = goLeft ? -1 : 1;
    const wallAhead = hasBlockAt(p.x + 18 * dir, p.y) || hasBlockAt(p.x + 18 * dir, p.y - 12);
    const floorAhead = hasBlockAt(p.x + 4 * dir, p.y + halfH + 4);
    const dangerAhead =
      !sacrifice && (hasDangerNear(p.x + 22 * dir, p.y) || hasDangerNear(p.x + 22 * dir, p.y + 12));
    const dangerAbove =
      hasDangerNear(p.x, p.y - 32) ||
      hasDangerNear(p.x + 16, p.y - 32) ||
      hasDangerNear(p.x, p.y - 56) ||
      hasDangerNear(p.x + 16, p.y - 56) ||
      hasDangerNear(p.x, p.y - 84) ||
      hasDangerNear(p.x + 16, p.y - 84) ||
      hasDangerNear(p.x, p.y - 112) ||
      hasDangerNear(p.x + 16, p.y - 112);

    const blockBelow =
      hasBlockAt(p.x, p.y + 28) ||
      hasBlockAt(p.x, p.y + 52) ||
      hasBlockAt(p.x, p.y + 76) ||
      hasBlockAt(p.x, p.y + 100);
    const safeHereBelow =
      !hasDangerNear(p.x, p.y + 16) && !hasDangerNear(p.x, p.y + 40) && !hasDangerNear(p.x, p.y + 64);
    const dangerRightBelow =
      hasDangerNear(p.x + 26, p.y + 16) ||
      hasDangerNear(p.x + 26, p.y + 40) ||
      hasDangerNear(p.x + 26, p.y + 64) ||
      hasDangerNear(p.x + 26, p.y + 88);
    const islandEndBelow =
      !hasBlockAt(p.x + 24, p.y + 28) &&
      !hasBlockAt(p.x + 24, p.y + 52) &&
      !hasBlockAt(p.x + 24, p.y + 76);
    const dropHere =
      !goLeft && !onGround && blockBelow && safeHereBelow && (dangerRightBelow || (p.vspeed > 0 && islandEndBelow));

    const fallingSpike = dangers.some(
      (d) => d.vspeed > 0 && d.y < p.y + 12 && d.x > p.x - 10 && d.x < p.x + 34,
    );

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    if (goLeft || fallingSpike) t.game.keyDown(VK_LEFT);
    else if (!dropHere) t.game.keyDown(VK_RIGHT);

    const anyCeilingSpike = dangers.some((d) => d.y < p.y - 16 && Math.abs(d.x - p.x) < 64);
    const safeDropAhead =
      anyCeilingSpike &&
      !floorAhead &&
      (hasBlockAt(p.x + 12 * dir, p.y + 52) || hasBlockAt(p.x + 12 * dir, p.y + 84)) &&
      !hasDangerNear(p.x + 12 * dir, p.y + 36);
    const wantUp =
      !goLeft &&
      !fallingSpike &&
      !sacrifice &&
      !dropHere &&
      ((onGround && (wallAhead || (!floorAhead && !safeDropAhead) || dangerAhead)) || (p.vspeed < 0 && !dangerAbove));
    if (wantUp && !holdingUp) {
      t.game.keyDown(VK_UP);
      holdingUp = true;
    } else if (!wantUp && holdingUp) {
      t.game.keyUp(VK_UP);
      holdingUp = false;
    }
    t.game.step();
  }
  t.game.keyUp(VK_LEFT);
  t.game.keyUp(VK_RIGHT);
  if (holdingUp) t.game.keyUp(VK_UP);
  return { roomsVisited, charsControlled, deaths, p2Active: charsControlled.has("P2") };
}

describe("Psychosomnium", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("it opens on room22 (title splash) and Enter advances into room1", () => {
    const t = play(1);
    expect(t.room()).toBe("room22");
    expect(t.names()).toContain("object28");
    expect(t.game.windowSize()).toEqual([640, 480]);
    t.tap(VK_ENTER);
    // object28 sets alarm[0]=120 before room_goto_next(); pump sets alarm[0]=60 before spawning P1.
    t.steps(125);
    expect(t.room()).toBe("room1");
    expect(t.all("pump").length).toBe(1);
    t.steps(80);
    expect(t.all("P1").length).toBe(1);
  });

  test("plays all 23 rooms by input through every character handoff (P1->P2->P3->P4->P5->castle) to room20 (THE END)", () => {
    const t = play(1);
    expect(t.room()).toBe("room22");
    t.tap(VK_ENTER);
    t.steps(210);
    expect(t.room()).toBe("room1");

    const p = t.all("P1")[0]!;
    dismissMessages(t);
    const x0 = p.x;
    const y0 = p.y;

    // Jump with Up.
    t.game.keyDown(VK_UP);
    t.steps(5);
    t.game.keyUp(VK_UP);
    expect(p.y).toBeLessThan(y0);
    t.steps(30);

    // Walk right and confirm horizontal movement directly.
    t.game.keyDown(VK_RIGHT);
    t.steps(10);
    t.game.keyUp(VK_RIGHT);
    expect(p.x).toBeGreaterThan(x0);

    // Play every room from room1 through room18 (castle reveal) into room20 (THE END).
    const res = runPlatformerBot(t, 7000);
    expect(res.deaths).toBeGreaterThanOrEqual(3);
    for (const ch of ["P1", "P2", "P3", "P4", "P5"]) {
      expect(res.charsControlled.has(ch)).toBe(true);
    }
    for (const r of [
      "room1",
      "room2",
      "room0",
      "room3",
      "room4",
      "room5",
      "room21",
      "room6",
      "room8",
      "room7",
      "room9",
      "room11",
      "room10",
      "room12",
      "room14",
      "room13",
      "room16",
      "room15",
      "room17",
      "room19",
      "room18",
      "room20",
    ]) {
      expect(res.roomsVisited.has(r)).toBe(true);
    }
    expect(t.room()).toBe("room20");
    expect(t.all("object27").length).toBe(1);
    expect(t.game.ignoredErrorCount).toBe(0);
  });

  test("room sweep (seeded state): every room plays 600 steps without error", () => {
    // Reached by play: room22, room1, room2, room0, room3 (and more depending on script).
    // Remaining rooms swept with room_goto after room1 initializes global.saveroom and bgm.
    for (const roomIdx of pack.roomOrder) {
      const roomName = pack.rooms[roomIdx]!.name;
      const t = play(1);
      if (roomName !== "room22") {
        // Initialize bgm and globals by entering room1 first, then jump to target room.
        t.tap(VK_ENTER);
        t.steps(125);
        expect(t.room()).toBe("room1");
        if (roomName !== "room1") {
          t.exec(`room_goto(${roomIdx});`);
          t.steps(1);
        }
      }
      expect(t.room()).toBe(roomName);
      for (let s = 0; s < 600; s++) {
        if (s % 15 === 0) t.tap(VK_Z);
        if (s % 40 === 0) t.game.keyDown(VK_RIGHT);
        if (s % 40 === 25) {
          t.game.keyUp(VK_RIGHT);
          t.game.keyDown(VK_LEFT);
        }
        if (s % 40 === 39) t.game.keyUp(VK_LEFT);
        if (s % 30 === 0) t.game.keyDown(VK_UP);
        if (s % 30 === 12) t.game.keyUp(VK_UP);
        t.game.step();
        if (t.ended()) break;
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 20000 steps of scripted exploration with milestones", () => {
    const t = play(3);
    t.tap(VK_ENTER);
    t.steps(125);
    expect(t.room()).toBe("room1");

    const res = runPlatformerBot(t, 20000);

    expect(t.ended()).toBe(false);
    expect(res.p2Active).toBe(true);
    expect(res.roomsVisited.size).toBeGreaterThanOrEqual(10);
    expect(res.deaths).toBeGreaterThan(0);
  }, { timeout: 60000 });
});
