import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, NullGfx, SilentMusic, type GamePack, type Instance } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_P = 80;
const VK_R = 82;
const VK_X = 88;
const VK_Z = 90;
const VK_F1 = 112;

let pack: GamePack;
beforeAll(() => {
  pack = buildPack(join(import.meta.dir, "../../decompiled", definition.dump)).pack;
});

function play(seed = 1) {
  const gfx = new NullGfx();
  let ended = false;
  const game = new Game(pack, {
    gfx,
    music: new SilentMusic(pack.music),
    seed,
    onEnd: () => (ended = true),
  });
  game.start();
  const names = () => game.room.all.map((i) => pack.objects[i.object]!.name);
  const all = (name: string) => game.room.all.filter((i) => i.isActive() && pack.objects[i.object]!.name === name);
  const room = () => pack.rooms[game.room.index]!.name;
  const tap = (vk: number, char?: string) => {
    game.keyDown(vk, char);
    game.step();
    game.keyUp(vk);
  };
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) game.step();
  };
  return { game, gfx, names, all, room, tap, steps, ended: () => ended };
}

function isBullet(inst: Instance): boolean {
  let oi = inst.object;
  while (oi >= 0) {
    if (pack.objects[oi]?.name === "bullet") return true;
    oi = pack.objects[oi]?.parent ?? -1;
  }
  return false;
}

/** Types a player name on room7, waits for the title boss in room0, and enters stage 1 play. */
function enterStage1(t: ReturnType<typeof play>, roomsSeen?: Set<string>) {
  const record = () => roomsSeen?.add(t.room());
  record();
  expect(t.room()).toBe("room7");
  for (const ch of "PROTO") {
    t.tap(ch.charCodeAt(0), ch);
  }
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
  record();
  expect(t.room()).toBe("room0");

  // Wait for the title boss to descend, decelerate to 0 (epsilon 1e-13), and expand to size >= 1.
  for (let i = 0; i < 300; i++) {
    t.game.step();
    const boss = t.all("boss")[0];
    if (boss && Number(boss.vars.size ?? 0) >= 1) break;
  }
  const boss = t.all("boss")[0];
  expect(boss).toBeDefined();
  expect(Number(boss!.vars.size ?? 0)).toBeGreaterThanOrEqual(1);

  // Press Enter on title: first start opens pauseroom (instructions).
  t.tap(VK_ENTER);
  record();
  expect(t.room()).toBe("pauseroom");
  expect(t.all("pause_obj").length).toBe(1);

  // Press Enter in pauseroom to return to room0 (Strings intro).
  t.steps(20);
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.room() === "pauseroom"; i++) t.game.step();
  record();
  expect(t.room()).toBe("room0");

  // Wait for the Strings intro fade (amount1 >= 1 && amount2 >= 1 && timestart === 1), then press Enter to spawn player + enemy.
  for (let i = 0; i < 120; i++) {
    t.game.step();
    const atm = t.all("atmosphere")[0];
    if (atm && Number(atm.vars.amount1 ?? 0) >= 1 && Number(atm.vars.amount2 ?? 0) >= 1 && atm.vars.timestart === 1) break;
  }
  t.tap(VK_ENTER);
  for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
  record();
  expect(t.all("player").length).toBe(1);
  expect(t.all("normal_enemy").length).toBe(1);
}

describe("Protoganda: Strings", () => {
  test("the pack carries the whole game", () => {
    expect(pack.unsupported).toEqual([]);
  });

  test("opens on room7 (name prompt), accepts typed name, and reaches room0 title with descending boss", () => {
    const t = play(1);
    expect(t.room()).toBe("room7");
    expect(t.names()).toContain("profile_create");

    // Type a name and submit with Enter.
    for (const ch of "CACTUS") {
      t.tap(ch.charCodeAt(0), ch);
    }
    t.tap(VK_ENTER);
    expect(t.game.globals.name).toBe("CACTUS");

    // Profile screen fades out and transitions to room0.
    for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
    expect(t.room()).toBe("room0");
    expect(t.all("gameplay").length).toBe(1);
    expect(t.all("atmosphere").length).toBe(1);
    expect(t.all("boss").length).toBe(1);

    // Title boss descends, decelerates to 0 (requires 1e-13 comparison epsilon), and fades in title.
    let reachedReady = false;
    for (let i = 0; i < 300; i++) {
      t.game.step();
      const boss = t.all("boss")[0];
      const atm = t.all("atmosphere")[0];
      if (boss && Number(boss.vars.size ?? 0) >= 1 && atm && Number(atm.vars.alpha ?? 0) > 0.5) {
        reachedReady = true;
        break;
      }
    }
    expect(reachedReady).toBe(true);

    // Open options menu with F1, toggle an option, and close with F1.
    t.tap(VK_F1);
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(1);
    const prevIkaruga = t.game.globals.ikaruga;
    t.tap(VK_ENTER);
    expect(t.game.globals.ikaruga).not.toBe(prevIkaruga);
    t.tap(VK_ENTER); // restore
    t.tap(VK_F1);
    expect(t.all("atmosphere")[0]!.vars.menu).toBe(0);
  });

  test("scripted player starts stage 1, moves, shoots, scores, defeats enemy units, pauses, and loses", () => {
    const t = play(1);
    enterStage1(t);

    // Verify movement with arrow keys.
    const p = t.all("player")[0]!;
    const x0 = p.x;
    const y0 = p.y;
    t.game.keyDown(VK_LEFT);
    t.game.keyDown(VK_UP);
    t.steps(12);
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_UP);
    expect(p.x).toBeLessThan(x0);
    expect(p.y).toBeLessThan(y0);

    // Verify shooting with Z spawns pbullet.
    t.game.keyDown(VK_Z);
    t.steps(6);
    expect(t.all("pbullet").length).toBeGreaterThan(0);
    t.game.keyUp(VK_Z);

    // Aim under normal_enemy and shoot with Z until we score and defeat at least one enemy unit.
    let maxScore = 0;
    let maxLevel = 0;
    for (let s = 0; s < 1800; s++) {
      const pl = t.all("player")[0];
      const en = t.all("normal_enemy")[0];
      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);
      if (pl && en) {
        if (pl.x < en.x - 3) t.game.keyDown(VK_RIGHT);
        else if (pl.x > en.x + 3) t.game.keyDown(VK_LEFT);
        const targetY = Math.min(190, Math.max(120, en.y + 80));
        if (pl.y < targetY - 6) t.game.keyDown(VK_DOWN);
        else if (pl.y > targetY + 6) t.game.keyDown(VK_UP);
      }
      t.game.keyDown(VK_Z);
      t.game.step();
      const sc = Number(t.game.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      const gp = t.all("gameplay")[0];
      const lvl = Number(gp?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
      if (maxScore > 0 && maxLevel >= 1) break;
    }
    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(maxScore).toBeGreaterThan(0);
    expect(maxLevel).toBeGreaterThanOrEqual(1);

    // Pause mid-play with P -> pauseroom -> resume with P -> room0.
    // Make sure player is alive before pressing P (player owns the P keypress handler).
    for (let i = 0; i < 200 && t.all("player").length === 0; i++) t.game.step();
    expect(t.all("player").length).toBe(1);
    t.tap(VK_P);
    expect(t.room()).toBe("pauseroom");
    t.steps(15);
    t.tap(VK_P);
    for (let i = 0; i < 200 && t.room() === "pauseroom"; i++) t.game.step();
    expect(t.room()).toBe("room0");
    t.steps(2);

    // Trigger losing (R expires the timer to 0, destroying the player and running the restart/highscore flow).
    expect(t.all("player").length).toBe(1);
    t.tap(VK_R);
    let sawPlayerDestroyed = false;
    let sawRestarted = false;
    for (let i = 0; i < 400; i++) {
      if (t.all("player").length === 0) sawPlayerDestroyed = true;
      t.game.step();
      if (t.all("player").length === 0) sawPlayerDestroyed = true;
      if (sawPlayerDestroyed && t.all("player").length > 0) {
        sawRestarted = true;
        break;
      }
    }
    expect(sawPlayerDestroyed).toBe(true);
    expect(sawRestarted).toBe(true);
    expect(t.ended()).toBe(false);
  });

  test("room sweep (seeded state): every playable room plays 600 steps without error", () => {
    // room6 is an unreachable dev room containing gameplay_light instead of gameplay (normal_enemy reads gameplay.level).
    for (let idx = 0; idx < pack.rooms.length; idx++) {
      const r = pack.rooms[idx];
      if (!r || r.name === "room6") continue;
      const t = play(1);
      // Reach room0 naturally first so globals (bwoff, overlay, music, sprite, names, etc.) are initialized.
      for (const ch of "A") t.tap(ch.charCodeAt(0), ch);
      t.tap(VK_ENTER);
      for (let i = 0; i < 200 && t.room() === "room7"; i++) t.game.step();
      t.game.requestRoom(idx);
      t.game.step();
      const keys = [VK_LEFT, VK_RIGHT, VK_UP, VK_DOWN, VK_Z, VK_X];
      for (let s = 0; s < 600 && !t.ended(); s++) {
        const k = keys[s % keys.length]!;
        if (s % 20 === 0) t.game.keyDown(k);
        if (s % 20 === 10) t.game.keyUp(k);
        t.game.step();
      }
      expect(t.ended()).toBe(false);
    }
  });

  test("long session: 12000 steps of bullet-dodging play clears past stage 10 with real kills and deaths", () => {
    const t = play(1);
    const roomsSeen = new Set<string>();
    enterStage1(t, roomsSeen);

    let maxScore = 0;
    let maxLevel = 0;
    let kills = 0;
    let deaths = 0;
    let hadPlayer = true;
    let lastEnemyId = -1;

    for (let s = 0; s < 12000 && !t.ended(); s++) {
      roomsSeen.add(t.room());
      const pl = t.all("player")[0];
      const en = t.all("normal_enemy")[0];
      if (hadPlayer && !pl) deaths++;
      hadPlayer = !!pl;
      if (en && en.id !== lastEnemyId) {
        if (lastEnemyId !== -1 && pl) kills++;
        lastEnemyId = en.id;
      }

      t.game.keyUp(VK_LEFT);
      t.game.keyUp(VK_RIGHT);
      t.game.keyUp(VK_UP);
      t.game.keyUp(VK_DOWN);

      if (pl && en) {
        let vx = (en.x - pl.x) * 0.2;
        let vy = (Math.min(185, Math.max(135, en.y + 85)) - pl.y) * 0.2;
        for (const inst of t.game.room.all) {
          if (!inst.isActive() || !isBullet(inst)) continue;
          const dx = pl.x - inst.x;
          const dy = pl.y - inst.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 36 * 36 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const w = (36 - d) * 1.5;
            vx += (dx / d) * w;
            vy += (dy / d) * w;
          }
        }
        if (pl.x < 24) vx += 10;
        if (pl.x > 296) vx -= 10;
        if (pl.y < 110) vy += 10;
        if (pl.y > 192) vy -= 10;
        if (vx > 0.5) t.game.keyDown(VK_RIGHT);
        else if (vx < -0.5) t.game.keyDown(VK_LEFT);
        if (vy > 0.5) t.game.keyDown(VK_DOWN);
        else if (vy < -0.5) t.game.keyDown(VK_UP);
        t.game.keyDown(VK_Z);
      } else {
        t.game.keyUp(VK_Z);
      }

      t.game.step();
      const sc = Number(t.game.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      const gp = t.all("gameplay")[0];
      const lvl = Number(gp?.vars.level ?? 0);
      if (lvl > maxLevel) maxLevel = lvl;
    }

    t.game.keyUp(VK_LEFT);
    t.game.keyUp(VK_RIGHT);
    t.game.keyUp(VK_UP);
    t.game.keyUp(VK_DOWN);
    t.game.keyUp(VK_Z);

    expect(t.ended()).toBe(false);
    expect(roomsSeen.has("room7")).toBe(true);
    expect(roomsSeen.has("room0")).toBe(true);
    expect(roomsSeen.has("pauseroom")).toBe(true);
    expect(maxScore).toBeGreaterThan(5000);
    expect(maxLevel).toBeGreaterThanOrEqual(10);
    expect(kills).toBeGreaterThanOrEqual(10);
    expect(deaths).toBeGreaterThan(0);
    expect(t.game.ignoredErrorCount).toBe(0);
  }, { timeout: 30_000 });
});
