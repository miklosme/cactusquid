import { expect } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import {
  Game,
  MemoryStorage,
  normalizeProgramPath,
  NullGfx,
  NullHost,
  SilentMusic,
  type AudioPort,
  type GamePack,
  type Instance,
} from "@cactusquid/runner";
import definition from "./game.ts";

export const ROOT = resolve(import.meta.dir, "../..");
export const launcherPack = buildPack(resolve(ROOT, "decompiled", definition.dump)).pack;

export const childPacks = new Map<string, { id: string; pack: GamePack }>();
for (const [id, entry] of Object.entries(definition.programs!)) {
  const { pack } = buildPack(resolve(ROOT, "decompiled", entry.dump));
  childPacks.set(normalizeProgramPath(entry.path), { id, pack });
}

export const EXPECTED_ORDER = [
  "adnauseam2",
  "blockon",
  "evac",
  "gamma4",
  "krebswelte",
  "kryzta",
  "norrland",
  "pingpong",
  "precision",
  "protogandaii",
  "retro4",
  "silentchain",
  "spacefuck",
  "stallionsinamerica",
  "stenchmechanics",
  "thisisinfinity",
  "ultramission",
  "xoldiers",
] as const;

export class SpyAudio implements AudioPort {
  readonly played = new Map<number, number>();
  stopped = 0;
  play(id: number): void {
    this.played.set(id, (this.played.get(id) ?? 0) + 1);
  }
  stop(): void {
    this.stopped++;
  }
  stopAll(): void {
    this.stopped++;
  }
  isPlaying(): boolean {
    return false;
  }
  setVolume(): void {}
}

export class SpyGfx extends NullGfx {
  maxLineLength = 0;
  maxTriEdge = 0;
  lastClearColor = 0;
  readonly lineLengths: number[] = [];

  override frameBegin(): void {
    super.frameBegin();
    this.maxLineLength = 0;
    this.maxTriEdge = 0;
    this.lineLengths.length = 0;
  }

  override clear(color: number): void {
    super.clear(color);
    this.lastClearColor = color & 0xffffff;
  }

  override line(
    x0 = 0,
    y0 = 0,
    _c0 = 0,
    _a0 = 0,
    x1 = 0,
    y1 = 0,
    _c1 = 0,
    _a1 = 0,
  ): void {
    super.line();
    const len = Math.hypot(x1 - x0, y1 - y0);
    this.lineLengths.push(len);
    if (len > this.maxLineLength) this.maxLineLength = len;
  }

  override triangle(
    x0 = 0,
    y0 = 0,
    _c0 = 0,
    _a0 = 0,
    x1 = 0,
    y1 = 0,
    _c1 = 0,
    _a1 = 0,
    x2 = 0,
    y2 = 0,
    _c2 = 0,
    _a2 = 0,
  ): void {
    super.triangle();
    const edge = Math.max(
      Math.hypot(x1 - x0, y1 - y0),
      Math.hypot(x2 - x0, y2 - y0),
      Math.hypot(x2 - x1, y2 - y1),
    );
    if (edge > this.maxTriEdge) this.maxTriEdge = edge;
  }
}

export class SpyMusic extends SilentMusic {
  readonly loaded: string[] = [];
  readonly failedLoads: string[] = [];
  spectrumCalls = 0;
  spectrumProvider: (band: number) => number = () => 0;

  override load(filename: string): number {
    const h = super.load(filename);
    if (h > 0) this.loaded.push(filename);
    else this.failedLoads.push(filename);
    return h;
  }

  override getSpectrum(band: number): number {
    this.spectrumCalls++;
    return this.spectrumProvider(band);
  }
}

export interface LaunchedChild {
  id: string;
  prog: string;
  game: Game;
  gfx: SpyGfx;
  audio: SpyAudio;
  music: SpyMusic;
  storage: MemoryStorage;
  ended: boolean;
}

export class BundleHost extends NullHost {
  active: LaunchedChild | null = null;
  readonly history: string[] = [];
  seed = 1;
  readonly storage: MemoryStorage;

  constructor(storage = new MemoryStorage()) {
    super();
    this.storage = storage;
  }

  override executeProgram(prog: string, _arg: string, wait: boolean, onDone: () => void): boolean {
    const key = normalizeProgramPath(prog);
    const entry = childPacks.get(key);
    if (!entry) return false;
    const gfx = new SpyGfx();
    const audio = new SpyAudio();
    const music = new SpyMusic(entry.pack.music);
    const storage = this.storage;
    let ended = false;
    const child = new Game(entry.pack, {
      gfx,
      audio,
      music,
      storage,
      seed: this.seed,
      onEnd: () => {
        ended = true;
        if (this.active?.game === child) this.active.ended = true;
        if (wait) onDone();
      },
    });
    child.start();
    const record: LaunchedChild = { id: entry.id, prog, game: child, gfx, audio, music, storage, ended };
    this.active = record;
    this.history.push(entry.id);
    return true;
  }
}

export function roomName(game: Game): string {
  return game.pack.rooms[game.room.index]?.name ?? "";
}

export function instancesOf(game: Game, objName: string): Instance[] {
  return game.room.all.filter((i) => game.pack.objects[i.object]?.name === objName);
}

export function stepN(game: Game, n: number): void {
  for (let i = 0; i < n && !game.ended; i++) {
    if (game.dialogs.isOpen) game.dialogs.dismiss();
    game.step();
  }
}

export function tapKey(game: Game, vk: number, hold = 2, wait = 4, ch?: string): void {
  game.keyDown(vk, ch);
  for (let i = 0; i < hold && !game.ended; i++) {
    if (game.dialogs.isOpen) game.dialogs.dismiss();
    game.step();
  }
  game.keyUp(vk);
  for (let i = 0; i < wait && !game.ended; i++) {
    if (game.dialogs.isOpen) game.dialogs.dismiss();
    game.step();
  }
}

export function typeText(game: Game, text: string): void {
  for (const ch of text) {
    const vk = ch.toUpperCase().charCodeAt(0);
    game.keyDown(vk, ch);
    game.step();
    game.keyUp(vk);
    game.step();
  }
}

export function clickAt(game: Game, x: number, y: number, button = 1): void {
  game.mouseMove(x, y);
  game.mouseDown(button);
  game.step();
  game.mouseUp(button);
  game.step();
}

export function selectorOf(launcher: Game): Instance {
  return launcher.room.all.find((i) => launcher.pack.objects[i.object]?.name === "objSelector")!;
}

export function waitReady(launcher: Game): void {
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

export function rotateTo(launcher: Game, targetIndex: number): void {
  waitReady(launcher);
  while ((selectorOf(launcher).vars.index as number) !== targetIndex) {
    const cur = selectorOf(launcher).vars.index as number;
    tapKey(launcher, targetIndex > cur ? 39 : 37, 1, 2);
    waitReady(launcher);
  }
}

export function startLauncher(seed = 1, storage = new MemoryStorage()): { launcher: Game; host: BundleHost; gfx: NullGfx; storage: MemoryStorage } {
  const gfx = new NullGfx();
  const host = new BundleHost(storage);
  host.seed = seed;
  const launcher = new Game(launcherPack, { gfx, host, storage, seed });
  launcher.start();
  waitReady(launcher);
  return { launcher, host, gfx, storage };
}

export function launchChild(launcher: Game, host: BundleHost, id: (typeof EXPECTED_ORDER)[number]): LaunchedChild {
  const idx = EXPECTED_ORDER.indexOf(id);
  expect(idx).toBeGreaterThanOrEqual(0);
  rotateTo(launcher, idx);
  expect(selectorOf(launcher).vars.index).toBe(idx);
  waitReady(launcher);
  tapKey(launcher, 13, 1, 2);
  for (let i = 0; i < 40 && !host.active; i++) launcher.step();
  expect(host.active).not.toBeNull();
  expect(host.active!.id).toBe(id);
  expect(launcher.waitingForProgram).toBe(true);
  return host.active!;
}

export function assertReturnedToLauncher(launcher: Game, host: BundleHost, id: (typeof EXPECTED_ORDER)[number]): void {
  const idx = EXPECTED_ORDER.indexOf(id);
  expect(host.active?.game.ended).toBe(true);
  expect(launcher.waitingForProgram).toBe(false);
  host.active = null;
  expect(selectorOf(launcher).vars.index).toBe(idx);
  waitReady(launcher);
  expect(selectorOf(launcher).vars.close_y).toBeLessThanOrEqual(0);
  expect(launcher.ended).toBe(false);
}

/** Reads a stored file by basename (case-insensitive) from a child's MemoryStorage. */
export function readStoredFile(storage: MemoryStorage, name: string): string | null {
  const lower = name.toLowerCase();
  const key = storage.keys().find((k) => {
    const norm = k.replace(/\\/g, "/").toLowerCase();
    return norm === lower || norm.endsWith(`/${lower}`);
  });
  return key !== undefined ? storage.get(key) : null;
}

/** Releases all commonly used keys so no key leaks between phases. */
export function releaseAllKeys(game: Game): void {
  for (const vk of [13, 16, 17, 27, 32, 37, 38, 39, 40, 65, 67, 68, 82, 83, 87, 88, 90]) {
    game.keyUp(vk);
  }
  game.mouseUp(1);
  game.mouseUp(2);
}

/** Launches a standalone child pack directly (used for seeded room sweeps). */
export function makeDirectChild(id: string, seed = 1) {
  const entry = [...childPacks.values()].find((c) => c.id === id)!;
  const gfx = new SpyGfx();
  const audio = new SpyAudio();
  const music = new SpyMusic(entry.pack.music);
  const storage = new MemoryStorage();
  const game = new Game(entry.pack, { gfx, audio, music, storage, seed });
  game.start();
  return { game, pack: entry.pack, gfx, audio, music, storage };
}
