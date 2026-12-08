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
  type GamePack,
  type Instance,
} from "@cactusquid/runner";
import definition from "./game.ts";

export const VK_ENTER = 13;
export const VK_ALT = 18;
export const VK_ESCAPE = 27;
export const VK_SPACE = 32;
export const VK_LEFT = 37;
export const VK_UP = 38;
export const VK_RIGHT = 39;
export const VK_DOWN = 40;
export const VK_A = 65;
export const VK_C = 67;
export const VK_D = 68;
export const VK_S = 83;
export const VK_W = 87;
export const VK_X = 88;
export const VK_Z = 90;
export const VK_F1 = 112;
export const VK_F2 = 113;
export const VK_F4 = 115;
export const MB_LEFT = 1;
export const MB_RIGHT = 2;

export const EXPECTED_ORDER = [
  "trash", "clean", "fract", "space", "gcttc", "illegal", "minubeat", "agency", "mondo",
  "msoids", "proto", "psycho", "retro", "seizure", "shotgun", "design", "xwung",
] as const;

const ROOT = resolve(import.meta.dir, "../..");
export const launcherPack = buildPack(resolve(ROOT, "decompiled", definition.dump)).pack;

export const childPacks = new Map<string, { id: string; pack: GamePack }>();
export const childPackById = new Map<string, GamePack>();
for (const [id, entry] of Object.entries(definition.programs!)) {
  const { pack } = buildPack(resolve(ROOT, "decompiled", entry.dump));
  childPacks.set(normalizeProgramPath(entry.path), { id, pack });
  childPackById.set(id, pack);
}

export class CountingGfx extends NullGfx {
  totalD3dDraws = 0;
  d3dActiveCalls = 0;
  d3dProjectionCalls = 0;
  override d3dSetActive(on: boolean): void {
    super.d3dSetActive(on);
    if (on) this.d3dActiveCalls++;
  }
  override d3dSetProjection(view: Float32Array, proj: Float32Array | null): void {
    super.d3dSetProjection(view, proj);
    this.d3dProjectionCalls++;
  }
  override d3dDraw(img: Parameters<NullGfx["d3dDraw"]>[0], prim: number, vertices: Float32Array): void {
    super.d3dDraw(img, prim, vertices);
    this.totalD3dDraws++;
  }
}

export class SpyMusic extends SilentMusic {
  readonly loaded: string[] = [];
  readonly failedLoads: string[] = [];

  override load(filename: string): number {
    const h = super.load(filename);
    if (h > 0) this.loaded.push(filename);
    else this.failedLoads.push(filename);
    return h;
  }
}

export function readStoredFile(storage: MemoryStorage, name: string): string | null {
  const needle = name.toLowerCase();
  for (const k of storage.keys()) {
    const base = k.split(/[\\/]/).pop()?.toLowerCase() ?? "";
    if (k.toLowerCase() === needle || base === needle) return storage.get(k) ?? null;
  }
  return null;
}

export interface LaunchedChild {
  id: string;
  prog: string;
  pack: GamePack;
  game: Game;
  gfx: CountingGfx;
  music: SpyMusic;
  storage: MemoryStorage;
  ended: boolean;
  room: () => string;
  names: () => string[];
  all: (name: string) => Instance[];
  one: (name: string) => Instance | undefined;
  tap: (vk: number, char?: string) => void;
  steps: (n: number) => void;
  click: (x: number, y: number, button?: number) => void;
  exec: (code: string) => void;
}

export class BundleHost extends NullHost {
  active: LaunchedChild | null = null;
  readonly history: string[] = [];
  nextChildSeed = 1;
  readonly storage: MemoryStorage;

  constructor(storage = new MemoryStorage()) {
    super();
    this.storage = storage;
  }

  override executeProgram(prog: string, _arg: string, wait: boolean, onDone: () => void): boolean {
    const key = normalizeProgramPath(prog);
    const entry = childPacks.get(key);
    if (!entry) return false;
    const gfx = new CountingGfx();
    const music = new SpyMusic(entry.pack.music);
    const storage = this.storage;
    let ended = false;
    const child = new Game(entry.pack, {
      gfx,
      music,
      storage,
      seed: this.nextChildSeed,
      onEnd: () => {
        ended = true;
        if (this.active?.game === child) this.active.ended = true;
        if (wait) onDone();
      },
    });
    child.start();
    const pack = entry.pack;
    const record: LaunchedChild = {
      id: entry.id,
      prog,
      pack,
      game: child,
      gfx,
      music,
      storage,
      ended,
      room: () => pack.rooms[child.room.index]!.name,
      names: () => child.room.all.map((i) => pack.objects[i.object]!.name),
      all: (name: string) => child.room.all.filter((i) => pack.objects[i.object]!.name === name),
      one: (name: string) => child.room.all.find((i) => pack.objects[i.object]!.name === name),
      tap: (vk: number, char?: string) => {
        child.keyDown(vk, char);
        child.step();
        child.keyUp(vk);
      },
      steps: (n: number) => {
        for (let i = 0; i < n && !child.ended; i++) child.step();
      },
      click: (x: number, y: number, button = MB_LEFT) => {
        child.mouseMove(x, y);
        child.mouseDown(button);
        child.step();
        child.mouseUp(button);
      },
      exec: (code: string) => {
        const self = child.room.all[0]!;
        child.interp.run(child.interp.compile(code, "test"), self, self);
      },
    };
    this.active = record;
    this.history.push(entry.id);
    return true;
  }
}

export function startLauncher(seed = 1, storage = new MemoryStorage()) {
  let launcherEnded = false;
  const gfx = new NullGfx();
  const host = new BundleHost(storage);
  const launcher = new Game(launcherPack, {
    gfx,
    host,
    storage,
    seed,
    onEnd: () => (launcherEnded = true),
  });
  launcher.start();
  for (let i = 0; i < 15; i++) launcher.step();
  return { launcher, gfx, host, storage, ended: () => launcherEnded };
}

/** Scrolls the Cactus Arcade I shelf with real mouse movement and clicks the target entry. */
export function selectAndLaunch(
  launcher: Game,
  gfx: NullGfx,
  host: BundleHost,
  id: (typeof EXPECTED_ORDER)[number],
  childSeed = 1,
): LaunchedChild {
  const index = EXPECTED_ORDER.indexOf(id);
  expect(index).toBeGreaterThanOrEqual(0);
  host.nextChildSeed = childSeed;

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

  gfx.refreshes = 0;
  launcher.mouseMove(Math.round(target!.x), Math.round(target!.y));
  launcher.step();
  launcher.mouseDown(1);
  launcher.step();
  launcher.mouseUp(1);

  expect(host.active).not.toBeNull();
  expect(host.active!.id).toBe(id);
  expect(launcher.waitingForProgram).toBe(true);
  expect(gfx.refreshes).toBeGreaterThanOrEqual(100);
  return host.active!;
}

/** Verifies the child ended and the launcher resumed cleanly with its 1500ms restart sleep. */
export function expectLauncherResumed(launcher: Game, gfx: NullGfx, host: BundleHost, child: LaunchedChild): void {
  expect(child.game.ended).toBe(true);
  expect(launcher.waitingForProgram).toBe(false);
  host.active = null;
  const waitBefore = gfx.waitedMs;
  launcher.step();
  expect(gfx.waitedMs - waitBefore).toBe(1500);
  expect(launcher.ended).toBe(false);
}
