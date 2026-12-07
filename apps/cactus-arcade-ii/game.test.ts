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

/** Quits a launched Arcade II child game using that game's own exit input. */
function quitChild(child: LaunchedChild): void {
  const g = child.game;
  const tryEscape = () => {
    for (let k = 0; k < 2 && !g.ended; k++) {
      tapKey(g, 27, 2, 10);
      for (let i = 0; i < 120 && !g.ended; i++) {
        if (g.dialogs.isOpen) g.dialogs.dismiss();
        g.step();
      }
    }
  };
  // Try Escape twice first (handles escCloseGame, direct Escape, blockon's objFrame shrink,
  // and pingpong's bgm_Unload error dialog).
  tryEscape();
  if (g.ended) return;
  // xoldiers: Escape moved menu selection to QUIT (select=3), so Enter exits.
  tapKey(g, 13, 2, 10);
  for (let i = 0; i < 60 && !g.ended; i++) {
    if (g.dialogs.isOpen) g.dialogs.dismiss();
    g.step();
  }
  if (g.ended) return;
  // Games starting on a name-entry screen (e.g. retro4, xoldiers) need a character + Enter to reach gameplay/menu,
  // then Escape (and Enter for xoldiers' QUIT menu item).
  for (let attempt = 0; attempt < 3 && !g.ended; attempt++) {
    g.keyDown(65, "a");
    g.step();
    g.keyUp(65);
    g.step();
    tapKey(g, 13, 2, 20);
    tryEscape();
    if (g.ended) return;
    tapKey(g, 13, 2, 20);
  }
}

function selectorOf(launcher: Game) {
  return launcher.room.all.find((i) => launcher.pack.objects[i.object]?.name === "objSelector")!;
}

function waitReady(launcher: Game): void {
  for (let i = 0; i < 300; i++) {
    const sel = selectorOf(launcher);
    if (
      (sel.vars.wait as number) === 0 &&
      (sel.vars.rot as number) === 0 &&
      (sel.vars.game_y1 as number) >= 1 &&
      (sel.vars.game_y2 as number) >= 1 &&
      (sel.vars.close_y as number) <= 0
    ) {
      return;
    }
    launcher.step();
  }
}

function rotateTo(launcher: Game, targetIndex: number): void {
  waitReady(launcher);
  while ((selectorOf(launcher).vars.index as number) !== targetIndex) {
    const cur = selectorOf(launcher).vars.index as number;
    tapKey(launcher, targetIndex > cur ? 39 : 37, 1, 2);
    waitReady(launcher);
  }
}

function launchSelected(launcher: Game, host: BundleHost): LaunchedChild {
  waitReady(launcher);
  tapKey(launcher, 13, 1, 2);
  // Black bars close (close_y goes 0 -> 1.1 at 0.05/step = 23 steps), then execute_program runs.
  for (let i = 0; i < 40 && !host.active; i++) launcher.step();
  expect(host.active).not.toBeNull();
  expect(launcher.waitingForProgram).toBe(true);
  return host.active!;
}

const EXPECTED_ORDER = [
  "adnauseam2", "blockon", "evac", "gamma4", "krebswelte", "kryzta",
  "norrland", "pingpong", "precision", "protogandaii", "retro4", "silentchain",
  "spacefuck", "stallionsinamerica", "stenchmechanics", "thisisinfinity", "ultramission", "xoldiers",
];

describe("cactus-arcade-ii bundle", () => {
  test("launcher and all 18 child packs build cleanly and filter bundle music per child", () => {
    expect(launcherPack.unsupported).toEqual([]);
    expect(launcherPack.music).toEqual([]);
    expect(childPacks.size).toBe(18);
    for (const { pack } of childPacks.values()) {
      expect(pack.unsupported).toEqual([]);
    }
    // Children only list the music files they actually reference, not all 29 bundle tracks.
    expect(childPacks.get("games/evac.exe")!.pack.music!.map((m) => m.file)).toEqual(["modnarse.mod"]);
    expect(childPacks.get("games/retro4.exe")!.pack.music!.map((m) => m.file)).toEqual(["0some.it"]);
    expect(childPacks.get("games/gamma4.exe")!.pack.music).toEqual([]);
    expect(childPacks.get("games/norrland.exe")!.pack.music).toEqual([]);
  });

  test("each of the 18 entries launches by real input, plays 600 steps, quits, and returns to launcher", () => {
    const gfx = new NullGfx();
    const host = new BundleHost();
    const launcher = new Game(launcherPack, { gfx, host, seed: 1 });
    launcher.start();
    waitReady(launcher);

    for (let idx = 0; idx < EXPECTED_ORDER.length; idx++) {
      const expectedId = EXPECTED_ORDER[idx]!;
      rotateTo(launcher, idx);
      expect(selectorOf(launcher).vars.index).toBe(idx);

      const child = launchSelected(launcher, host);
      expect(child.id).toBe(expectedId);

      // Play the launched child game for 600 steps.
      for (let s = 0; s < 600; s++) {
        if (child.game.dialogs.isOpen) child.game.dialogs.dismiss();
        child.game.step();
      }
      expect(child.game.ended).toBe(false);
      expect(child.gfx.frames + child.gfx.refreshes).toBeGreaterThan(0);

      // Quit the child game the way that game quits.
      quitChild(child);
      expect(child.game.ended, `expected ${expectedId} to quit`).toBe(true);
      expect(launcher.waitingForProgram).toBe(false);
      host.active = null;

      // Launcher resumes at the same index and opens its black bars back up.
      expect(selectorOf(launcher).vars.index).toBe(idx);
      waitReady(launcher);
      expect(selectorOf(launcher).vars.close_y).toBeLessThanOrEqual(0);
      expect(launcher.ended).toBe(false);
    }

    expect(host.history).toEqual(EXPECTED_ORDER);
  }, 60_000);

  test("long session through bundle-exclusive games and Alt+F4 exits the launcher", () => {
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
    waitReady(launcher);

    // Play the 5 Arcade II exclusives: blockon (1), kryzta (5), precision (8), retro4 (10), silentchain (11).
    for (const idx of [1, 5, 8, 10, 11]) {
      rotateTo(launcher, idx);
      const child = launchSelected(launcher, host);
      for (let s = 0; s < 1500; s++) {
        if (s % 50 === 0) child.game.keyDown(39);
        if (s % 50 === 15) child.game.keyUp(39);
        if (child.game.dialogs.isOpen) child.game.dialogs.dismiss();
        child.game.step();
      }
      expect(child.game.ended).toBe(false);
      quitChild(child);
      expect(child.game.ended).toBe(true);
      expect(launcher.waitingForProgram).toBe(false);
      host.active = null;
      waitReady(launcher);
    }

    // Alt+F4 closes the bars and exits the launcher itself.
    launcher.keyDown(18); // vk_alt
    launcher.keyDown(115); // vk_f4
    launcher.step();
    launcher.keyUp(115);
    launcher.keyUp(18);
    for (let i = 0; i < 40 && !launcher.ended; i++) launcher.step();
    expect(launcherEnded).toBe(true);
    expect(launcher.ended).toBe(true);
  }, 60_000);
});
