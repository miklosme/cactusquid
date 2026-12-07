import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, normalizeProgramPath, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const ROOT = resolve(import.meta.dir, "../..");
const launcherPack = buildPack(resolve(ROOT, "decompiled", definition.dump)).pack;

const childPacks = new Map<string, { id: string; pack: GamePack }>();
for (const [id, entry] of Object.entries(definition.programs!)) {
  const { pack } = buildPack(resolve(ROOT, "decompiled", entry.dump));
  childPacks.set(normalizeProgramPath(entry.path), { id, pack });
}

interface LaunchedChild {
  id: string;
  prog: string;
  game: Game;
  gfx: NullGfx;
  ended: boolean;
}

class BundleHost extends NullHost {
  active: LaunchedChild | null = null;
  readonly history: string[] = [];

  override executeProgram(prog: string, _arg: string, wait: boolean, onDone: () => void): boolean {
    const key = normalizeProgramPath(prog);
    const entry = childPacks.get(key);
    if (!entry) return false;
    const gfx = new NullGfx();
    let ended = false;
    const child = new Game(entry.pack, {
      gfx,
      music: new SilentMusic(entry.pack.music),
      seed: 1,
      onEnd: () => {
        ended = true;
        if (this.active?.game === child) this.active.ended = true;
        if (wait) onDone();
      },
    });
    child.start();
    const record: LaunchedChild = { id: entry.id, prog, game: child, gfx, ended };
    this.active = record;
    this.history.push(entry.id);
    return true;
  }
}

function tapKey(game: Game, vk: number, hold = 2, wait = 4): void {
  game.keyDown(vk);
  for (let i = 0; i < hold && !game.ended; i++) game.step();
  game.keyUp(vk);
  for (let i = 0; i < wait && !game.ended; i++) game.step();
}

/** Quits a launched Arcade I child game using that game's own exit input. */
function quitChild(child: LaunchedChild): void {
  const g = child.game;
  const tryEscape = () => {
    for (let k = 0; k < 2 && !g.ended; k++) {
      tapKey(g, 27, 2, 10);
      for (let i = 0; i < 160 && !g.ended; i++) {
        if (g.dialogs.isOpen) g.dialogs.dismiss();
        g.step();
      }
    }
  };
  tryEscape();
  if (g.ended) return;
  // Games starting on a name-entry/intro room (e.g. proto) need Enter to reach the main screen first.
  for (let attempt = 0; attempt < 4 && !g.ended; attempt++) {
    tapKey(g, 65, 2, 4); // 'a' for name entry if needed
    tapKey(g, 13, 2, 20);
    tryEscape();
  }
}

/** Scrolls the Cactus Arcade I shelf with real mouse movement and clicks the target entry. */
function selectAndLaunch(launcher: Game, host: BundleHost, index: number): LaunchedChild {
  const games = launcher.room.all.filter((i) => launcher.pack.objects[i.object]?.name === "game");
  const target = games.find((i) => i.image_index === index);
  expect(target).toBeDefined();

  // Wait for informer.reload cooldown if returning from a previous game.
  for (let i = 0; i < 90; i++) {
    launcher.mouseMove(512, 320);
    launcher.step();
    const informer = launcher.room.all.find((inst) => launcher.pack.objects[inst.object]?.name === "informer");
    if ((informer?.vars.reload as number) === 0) break;
  }

  // Scroll the shelf by moving the mouse toward the right/left edge until the thumbnail is on screen.
  for (let i = 0; i < 600; i++) {
    if (target!.x >= 160 && target!.x <= 864) break;
    launcher.mouseMove(target!.x > 512 ? 950 : 60, 320);
    launcher.step();
  }
  expect(target!.x).toBeGreaterThanOrEqual(160);
  expect(target!.x).toBeLessThanOrEqual(864);

  // Move pointer onto the thumbnail and left-click to launch it.
  launcher.mouseMove(Math.round(target!.x), Math.round(target!.y));
  launcher.step();
  launcher.mouseDown(1);
  launcher.step();
  launcher.mouseUp(1);

  expect(host.active).not.toBeNull();
  expect(launcher.waitingForProgram).toBe(true);
  return host.active!;
}

const EXPECTED_ORDER = [
  "trash", "clean", "fract", "space", "gcttc", "illegal", "minubeat", "agency", "mondo",
  "msoids", "proto", "psycho", "retro", "seizure", "shotgun", "design", "xwung",
];

describe("cactus-arcade bundle", () => {
  test("launcher and all 17 child packs build cleanly", () => {
    expect(launcherPack.unsupported).toEqual([]);
    expect(childPacks.size).toBe(17);
    for (const { pack } of childPacks.values()) {
      expect(pack.unsupported).toEqual([]);
    }
  });

  test("each of the 17 entries launches by real input, plays 600 steps, quits, and returns to launcher", () => {
    const gfx = new NullGfx();
    const host = new BundleHost();
    const launcher = new Game(launcherPack, { gfx, host, seed: 1 });
    launcher.start();
    for (let i = 0; i < 15; i++) launcher.step();

    for (let idx = 0; idx < EXPECTED_ORDER.length; idx++) {
      const expectedId = EXPECTED_ORDER[idx]!;
      const child = selectAndLaunch(launcher, host, idx);
      expect(child.id).toBe(expectedId);
      // Launcher's 100-frame fade ran before handing off.
      expect(gfx.refreshes).toBeGreaterThanOrEqual(100);
      gfx.refreshes = 0;

      // Play the launched child game for 600 steps.
      for (let s = 0; s < 600; s++) {
        if (child.game.dialogs.isOpen) child.game.dialogs.dismiss();
        child.game.step();
      }
      expect(child.game.ended).toBe(false);
      expect(child.gfx.frames).toBeGreaterThan(0);

      // Quit the child game the way that game quits.
      quitChild(child);
      expect(child.game.ended, `expected ${expectedId} to quit`).toBe(true);
      expect(launcher.waitingForProgram).toBe(false);
      host.active = null;

      // Launcher resumes cleanly and runs informer.restart (sleep 1500) on the next step.
      const waitBefore = gfx.waitedMs;
      launcher.step();
      expect(gfx.waitedMs - waitBefore).toBe(1500);
      expect(launcher.ended).toBe(false);
    }

    expect(host.history).toEqual(EXPECTED_ORDER);
  }, 60_000);

  test("long session across several games and Alt+F4 exits the launcher", () => {
    let launcherEnded = false;
    const gfx = new NullGfx();
    const host = new BundleHost();
    const launcher = new Game(launcherPack, {
      gfx,
      host,
      seed: 2,
      onEnd: () => (launcherEnded = true),
    });
    launcher.start();
    for (let i = 0; i < 20; i++) launcher.step();

    // Launch and play 4 different games (including bundle-exclusive retro) for 2000 steps each.
    for (const idx of [0, 12, 15, 16]) {
      const child = selectAndLaunch(launcher, host, idx);
      for (let s = 0; s < 2000; s++) {
        if (s % 40 === 0) child.game.keyDown(39);
        if (s % 40 === 15) child.game.keyUp(39);
        if (child.game.dialogs.isOpen) child.game.dialogs.dismiss();
        child.game.step();
      }
      expect(child.game.ended).toBe(false);
      quitChild(child);
      expect(child.game.ended).toBe(true);
      expect(launcher.waitingForProgram).toBe(false);
      host.active = null;
      for (let s = 0; s < 30; s++) launcher.step();
    }

    // Alt+F4 exits the launcher itself.
    launcher.keyDown(18); // vk_alt
    launcher.keyDown(115); // vk_f4
    launcher.step();
    launcher.keyUp(115);
    launcher.keyUp(18);
    expect(launcherEnded).toBe(true);
    expect(launcher.ended).toBe(true);
  }, 60_000);
});
