import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, normalizeProgramPath, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import definition from "./game.ts";

const VK_ENTER = 13;
const VK_LEFT = 37;
const VK_UP = 38;
const VK_RIGHT = 39;
const VK_DOWN = 40;
const VK_Z = 90;

const ROOT = resolve(import.meta.dir, "../..");
const launcherPack = buildPack(resolve(ROOT, "decompiled", definition.dump)).pack;

const protoEntry = definition.programs!.proto!;
const protoPack: GamePack = buildPack(resolve(ROOT, "decompiled", protoEntry.dump)).pack;
const protoKey = normalizeProgramPath(protoEntry.path);

class ProtoLaunchHost extends NullHost {
  child: Game | null = null;
  override executeProgram(prog: string, _arg: string, wait: boolean, onDone: () => void): boolean {
    if (normalizeProgramPath(prog) !== protoKey) return false;
    const child = new Game(protoPack, {
      gfx: new NullGfx(),
      music: new SilentMusic(protoPack.music),
      seed: 1,
      onEnd: () => {
        if (wait) onDone();
      },
    });
    child.start();
    this.child = child;
    return true;
  }
}

function tap(game: Game, vk: number, char?: string) {
  game.keyDown(vk, char);
  game.step();
  game.keyUp(vk);
}

describe("Cactus Arcade I — Protoganda: Strings (proto)", () => {
  test("launches proto from the Arcade I shelf and plays past its title into stage 1 by input", () => {
    const host = new ProtoLaunchHost();
    const launcher = new Game(launcherPack, {
      gfx: new NullGfx(),
      music: new SilentMusic(launcherPack.music),
      host,
      seed: 1,
    });
    launcher.start();

    // Find proto on the shelf (image_index 10 in Cactus Arcade I) and click it by real mouse input.
    for (let i = 0; i < 15; i++) launcher.step();
    const games = launcher.room.all.filter((i) => launcherPack.objects[i.object]?.name === "game");
    const protoItem = games.find((i) => i.image_index === 10);
    expect(protoItem).toBeDefined();

    for (let i = 0; i < 600; i++) {
      if (protoItem!.x >= 160 && protoItem!.x <= 864) break;
      launcher.mouseMove(protoItem!.x > 512 ? 950 : 60, 320);
      launcher.step();
    }
    expect(protoItem!.x).toBeGreaterThanOrEqual(160);
    expect(protoItem!.x).toBeLessThanOrEqual(864);

    launcher.mouseMove(protoItem!.x, protoItem!.y);
    launcher.step();
    launcher.mouseDown(1);
    launcher.step();
    launcher.mouseUp(1);
    for (let i = 0; i < 10 && !host.child; i++) launcher.step();

    expect(host.child).not.toBeNull();
    const g = host.child!;
    const room = () => protoPack.rooms[g.room.index]!.name;
    const all = (name: string) => g.room.all.filter((i) => protoPack.objects[i.object]!.name === name);

    // 1. Type name on room7 and press Enter.
    expect(room()).toBe("room7");
    for (const ch of "ARCADE") tap(g, ch.charCodeAt(0), ch);
    tap(g, VK_ENTER);
    for (let i = 0; i < 200 && room() === "room7"; i++) g.step();
    expect(room()).toBe("room0");

    // 2. Wait for title boss to stop (requires 1e-13 comparison epsilon) and reach size >= 1.
    for (let i = 0; i < 300; i++) {
      g.step();
      const boss = all("boss")[0];
      if (boss && Number(boss.vars.size ?? 0) >= 1) break;
    }
    expect(Number(all("boss")[0]?.vars.size ?? 0)).toBeGreaterThanOrEqual(1);

    // 3. Enter -> pauseroom (instructions) -> Enter -> room0 Strings intro -> Enter -> stage 1 play.
    tap(g, VK_ENTER);
    expect(room()).toBe("pauseroom");
    for (let i = 0; i < 20; i++) g.step();
    tap(g, VK_ENTER);
    for (let i = 0; i < 200 && room() === "pauseroom"; i++) g.step();
    expect(room()).toBe("room0");

    for (let i = 0; i < 120; i++) {
      g.step();
      const atm = all("atmosphere")[0];
      if (atm && Number(atm.vars.amount1 ?? 0) >= 1 && Number(atm.vars.amount2 ?? 0) >= 1 && atm.vars.timestart === 1) break;
    }
    tap(g, VK_ENTER);
    for (let i = 0; i < 200 && all("player").length === 0; i++) g.step();
    expect(all("player").length).toBe(1);
    expect(all("normal_enemy").length).toBe(1);

    // 4. Move, shoot, and score in stage 1.
    let maxScore = 0;
    for (let s = 0; s < 600; s++) {
      const pl = all("player")[0];
      const en = all("normal_enemy")[0];
      g.keyUp(VK_LEFT);
      g.keyUp(VK_RIGHT);
      g.keyUp(VK_UP);
      g.keyUp(VK_DOWN);
      if (pl && en) {
        if (pl.x < en.x - 3) g.keyDown(VK_RIGHT);
        else if (pl.x > en.x + 3) g.keyDown(VK_LEFT);
        if (pl.y > 160) g.keyDown(VK_UP);
      }
      g.keyDown(VK_Z);
      g.step();
      const sc = Number(g.globals.my_score ?? 0);
      if (sc > maxScore) maxScore = sc;
      if (maxScore > 0) break;
    }
    g.keyUp(VK_LEFT);
    g.keyUp(VK_RIGHT);
    g.keyUp(VK_UP);
    g.keyUp(VK_DOWN);
    g.keyUp(VK_Z);
    expect(maxScore).toBeGreaterThan(0);
  });
});
