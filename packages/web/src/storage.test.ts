import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, normalizeProgramPath, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import { FileSystem } from "../../runner/src/files.ts";
import arcade1Def from "../../../apps/cactus-arcade/game.ts";
import arcade2Def from "../../../apps/cactus-arcade-ii/game.ts";
import { BrowserStorage, storageKeyFor } from "./storage.ts";

const ROOT = resolve(import.meta.dir, "../../..");
const FA_DIRECTORY = 16;

/** Minimal `Storage` implementation backed by a Map, with optional write/delete fault injection. */
class FakeStorage implements Storage {
  readonly data = new Map<string, string>();
  failSet = false;
  failRemove = false;

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  key(index: number): string | null {
    if (index < 0 || index >= this.data.size) return null;
    return [...this.data.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    if (this.failRemove) throw new Error("storage remove failed");
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.failSet) throw new Error("QuotaExceededError");
    this.data.set(key, value);
  }
}

function round7Key(parentKey: string, childPack: string, fileKey: string): string {
  return `cactusquid:child:${encodeURIComponent(parentKey)}:${encodeURIComponent(childPack)}:${fileKey}`;
}

describe("BrowserStorage bundle sharing and isolation", () => {
  test("launcher and children in one bundle share one namespace while separate bundles and standalones stay isolated", () => {
    const raw = new FakeStorage();
    const arcade1Id = "/games/cactus-arcade/";
    const arcade2Id = "/games/cactus-arcade-ii/";
    const standaloneTrashId = "/games/burn-the-trash/";
    const standaloneDesignId = "/games/the-design/";

    const arcade1Launcher = new BrowserStorage(arcade1Id, raw);
    const arcade1ChildA = new BrowserStorage(arcade1Id, raw);
    const arcade1ChildB = new BrowserStorage(arcade1Id, raw);
    const arcade2Child = new BrowserStorage(arcade2Id, raw);
    const standaloneTrash = new BrowserStorage(standaloneTrashId, raw);
    const standaloneDesign = new BrowserStorage(standaloneDesignId, raw);

    arcade1ChildA.set("C:\\game\\profile", "ARCADE1_PLAYER");
    arcade1ChildA.set("C:\\game\\highscore", "420");
    arcade2Child.set("C:\\game\\profile", "ARCADE2_PLAYER");
    standaloneTrash.set("C:\\game\\profile", "SOLO_TRASH");
    standaloneDesign.set("C:\\game\\_save417121.sav", "SOLO_DESIGN");

    // Sibling child and launcher in Arcade I see the exact same files as plain names under C:\game.
    expect(arcade1ChildB.get("C:\\game\\profile")).toBe("ARCADE1_PLAYER");
    expect(arcade1ChildB.get("C:\\game\\highscore")).toBe("420");
    expect(arcade1Launcher.keys().sort()).toEqual(["C:\\game\\highscore", "C:\\game\\profile"]);

    const fs = new FileSystem(arcade1Launcher);
    expect(fs.listStoredFiles()).toEqual(["C:\\game\\highscore", "C:\\game\\profile"]);
    expect(fs.fileExists("profile")).toBe(true);
    expect(fs.fileExists("highscore")).toBe(true);
    expect(fs.dirExists("programs")).toBe(false);
    const found: string[] = [];
    for (let f = fs.findFirst("*", 0); f; f = fs.findNext()) found.push(f);
    expect(found).toEqual(["highscore", "profile"]);

    // Arcade II and standalone apps remain completely separate.
    expect(arcade2Child.keys()).toEqual(["C:\\game\\profile"]);
    expect(arcade2Child.get("C:\\game\\profile")).toBe("ARCADE2_PLAYER");
    expect(arcade2Child.get("C:\\game\\highscore")).toBeNull();
    expect(standaloneTrash.keys()).toEqual(["C:\\game\\profile"]);
    expect(standaloneTrash.get("C:\\game\\profile")).toBe("SOLO_TRASH");
    expect(standaloneDesign.keys()).toEqual(["C:\\game\\_save417121.sav"]);
    expect(standaloneDesign.get("C:\\game\\_save417121.sav")).toBe("SOLO_DESIGN");
  });

  test("migrates round 7 per-child saves (including deduplicated packs and nested grandchildren) into the bundle namespace", () => {
    const raw = new FakeStorage();
    const arcade1 = "/games/cactus-arcade/";
    const arcade2 = "/games/cactus-arcade-ii/";
    const standaloneDesign = "/games/the-design/";

    const childTrashKey = round7Key(arcade1, "programs/trash/", "C:\\game\\profile");
    const childDesignKey = round7Key(arcade1, "../the-design/", "C:\\game\\_save417121.sav");
    const grandchildParent = `cactusquid:child:${encodeURIComponent(arcade1)}:${encodeURIComponent("programs/trash/")}`;
    const grandchildKey = round7Key(grandchildParent, "programs/sub/", "C:\\game\\deep.dat");
    const otherBundleKey = round7Key(arcade2, "programs/adnauseam2/", "C:\\game\\profile");
    const standaloneKey = `cactusquid:fs:${standaloneDesign}:C:\\game\\_save417121.sav`;

    raw.setItem(childTrashKey, "R7_BURNER");
    raw.setItem(childDesignKey, "R7_BUNDLE_DESIGN");
    raw.setItem(grandchildKey, "R7_DEEP");
    raw.setItem(otherBundleKey, "R7_ARCADE2");
    raw.setItem(standaloneKey, "SOLO_DESIGN");

    const bundle1 = new BrowserStorage(arcade1, raw);
    expect(bundle1.keys().sort()).toEqual(["C:\\game\\_save417121.sav", "C:\\game\\deep.dat", "C:\\game\\profile"]);
    expect(bundle1.get("C:\\game\\profile")).toBe("R7_BURNER");
    expect(bundle1.get("C:\\game\\_save417121.sav")).toBe("R7_BUNDLE_DESIGN");
    expect(bundle1.get("C:\\game\\deep.dat")).toBe("R7_DEEP");

    // Old round 7 keys for bundle 1 were cleaned up.
    expect(raw.getItem(childTrashKey)).toBeNull();
    expect(raw.getItem(childDesignKey)).toBeNull();
    expect(raw.getItem(grandchildKey)).toBeNull();

    // Other bundle's round 7 keys and standalone saves were left untouched.
    expect(raw.getItem(otherBundleKey)).toBe("R7_ARCADE2");
    expect(raw.getItem(standaloneKey)).toBe("SOLO_DESIGN");

    // Opening Arcade II migrates its own round 7 save independently.
    const bundle2 = new BrowserStorage(arcade2, raw);
    expect(bundle2.keys()).toEqual(["C:\\game\\profile"]);
    expect(bundle2.get("C:\\game\\profile")).toBe("R7_ARCADE2");
    expect(raw.getItem(otherBundleKey)).toBeNull();
  });

  test("migrates pre-round-7 suffix saves into the bundle namespace without leaking bogus directories", () => {
    const raw = new FakeStorage();
    const arcade2 = "/games/cactus-arcade-ii/";
    const arcade1 = "/games/cactus-arcade/";

    const oldAdnProfile = `cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`;
    const oldAdnTimes = `cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\times`;
    const oldGrandchild = `cactusquid:fs:${arcade2}:programs/adnauseam2/:programs/sub/:C:\\game\\deep`;
    const oldDesignSave = `cactusquid:fs:${arcade1}:../the-design/:C:\\game\\_save417121.sav`;
    const existingShot = `cactusquid:fs:${arcade2}:C:\\game\\screenshot100.bmp`;

    raw.setItem(oldAdnProfile, "OLD_NAME");
    raw.setItem(oldAdnTimes, "4200");
    raw.setItem(oldGrandchild, "OLD_DEEP");
    raw.setItem(oldDesignSave, "OLD_DESIGN_SAVE");
    raw.setItem(existingShot, "BM_PARENT");

    const bundle2 = new BrowserStorage(arcade2, raw);
    expect(bundle2.keys().sort()).toEqual([
      "C:\\game\\deep",
      "C:\\game\\profile",
      "C:\\game\\screenshot100.bmp",
      "C:\\game\\times",
    ]);
    expect(bundle2.get("C:\\game\\profile")).toBe("OLD_NAME");
    expect(bundle2.get("C:\\game\\times")).toBe("4200");
    expect(bundle2.get("C:\\game\\deep")).toBe("OLD_DEEP");
    expect(bundle2.get("C:\\game\\screenshot100.bmp")).toBe("BM_PARENT");
    expect(bundle2.get("programs/adnauseam2/:C:\\game\\profile")).toBeNull();

    // Old suffix keys were removed.
    expect(raw.getItem(oldAdnProfile)).toBeNull();
    expect(raw.getItem(oldAdnTimes)).toBeNull();
    expect(raw.getItem(oldGrandchild)).toBeNull();

    const fs2 = new FileSystem(bundle2);
    expect(fs2.dirExists("programs")).toBe(false);
    const entries: string[] = [];
    for (let f = fs2.findFirst("*", FA_DIRECTORY); f; f = fs2.findNext()) entries.push(f);
    expect(entries).toEqual(["deep", "profile", "screenshot100.bmp", "times"]);

    // Arcade I deduplicated pack suffix also migrates cleanly.
    const bundle1 = new BrowserStorage(arcade1, raw);
    expect(bundle1.keys()).toEqual(["C:\\game\\_save417121.sav"]);
    expect(bundle1.get("C:\\game\\_save417121.sav")).toBe("OLD_DESIGN_SAVE");
    expect(raw.getItem(oldDesignSave)).toBeNull();
  });

  test("resolves conflicting saves deterministically: canonical > round 7 > pre-round-7 > lexicographical pack order", () => {
    const arcade1 = "/games/cactus-arcade/";
    const arcade2 = "/games/cactus-arcade-ii/";

    // 1. Existing canonical bundle file always wins over both round 7 and pre-round-7 legacy entries.
    {
      const raw = new FakeStorage();
      raw.setItem(`cactusquid:fs:${arcade1}:C:\\game\\profile`, "CANONICAL");
      raw.setItem(round7Key(arcade1, "programs/msoids/", "C:\\game\\profile"), "R7_MSOIDS");
      raw.setItem(`cactusquid:fs:${arcade1}:programs/trash/:C:\\game\\profile`, "LEGACY_TRASH");

      const storage = new BrowserStorage(arcade1, raw);
      expect(storage.get("C:\\game\\profile")).toBe("CANONICAL");
      expect(raw.getItem(round7Key(arcade1, "programs/msoids/", "C:\\game\\profile"))).toBeNull();
      expect(raw.getItem(`cactusquid:fs:${arcade1}:programs/trash/:C:\\game\\profile`)).toBeNull();
    }

    // 2. Round 7 beats pre-round-7 regardless of localStorage insertion order (even if pre-round-7 pack sorts earlier).
    for (const r7First of [true, false]) {
      const raw = new FakeStorage();
      const preR7Key = `cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`;
      const r7Key = round7Key(arcade2, "programs/silentchain/", "C:\\game\\profile");
      if (r7First) {
        raw.setItem(r7Key, "R7_SILENTCHAIN");
        raw.setItem(preR7Key, "PRE_R7_ADNAUSEAM");
      } else {
        raw.setItem(preR7Key, "PRE_R7_ADNAUSEAM");
        raw.setItem(r7Key, "R7_SILENTCHAIN");
      }

      const storage = new BrowserStorage(arcade2, raw);
      expect(storage.get("C:\\game\\profile")).toBe("R7_SILENTCHAIN");
      expect(raw.getItem(r7Key)).toBeNull();
      expect(raw.getItem(preR7Key)).toBeNull();
    }

    // 3. Within the same generation (round 7), lexicographically first pack wins regardless of insertion order.
    for (const reverseOrder of [false, true]) {
      const raw = new FakeStorage();
      const entries: [string, string][] = [
        [round7Key(arcade1, "programs/msoids/", "C:\\game\\highscore"), "900"],
        [round7Key(arcade1, "programs/proto/", "C:\\game\\highscore"), "500\r\n250"],
        [round7Key(arcade1, "programs/trash/", "C:\\game\\highscore"), "300"],
        [round7Key(arcade1, "programs/xwung/", "C:\\game\\highscore"), "700"],
      ];
      if (reverseOrder) entries.reverse();
      for (const [k, v] of entries) raw.setItem(k, v);

      const storage = new BrowserStorage(arcade1, raw);
      expect(storage.get("C:\\game\\highscore")).toBe("900");
      for (const [k] of entries) expect(raw.getItem(k)).toBeNull();
    }

    // 4. Within pre-round-7 suffix layout, lexicographically first pack wins regardless of insertion order,
    //    including case-insensitive filename collisions.
    for (const reverseOrder of [false, true]) {
      const raw = new FakeStorage();
      const entries: [string, string][] = [
        [`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`, "ADNAUSEAM"],
        [`cactusquid:fs:${arcade2}:programs/silentchain/:C:\\game\\Profile`, "SILENTCHAIN"],
      ];
      if (reverseOrder) entries.reverse();
      for (const [k, v] of entries) raw.setItem(k, v);

      const storage = new BrowserStorage(arcade2, raw);
      expect(storage.keys()).toEqual(["C:\\game\\profile"]);
      expect(storage.get("C:\\game\\profile")).toBe("ADNAUSEAM");
      for (const [k] of entries) expect(raw.getItem(k)).toBeNull();
    }
  });

  test("read-only or quota-full storage preserves legacy saves, serves winning values, and prevents delete resurrection", () => {
    const raw = new FakeStorage();
    const arcade = "/games/cactus-arcade-ii/";
    const preR7Key = `cactusquid:fs:${arcade}:programs/adnauseam2/:C:\\game\\profile`;
    const r7Key = round7Key(arcade, "programs/silentchain/", "C:\\game\\profile");
    raw.setItem(preR7Key, "OLDER");
    raw.setItem(r7Key, "SAVED_R7");

    // Simulate quota exceeded / read-only localStorage.
    raw.failSet = true;
    raw.failRemove = true;

    const bundle = new BrowserStorage(arcade, raw);
    // Both legacy saves remain intact in underlying storage, and the winning value is served.
    expect(raw.getItem(preR7Key)).toBe("OLDER");
    expect(raw.getItem(r7Key)).toBe("SAVED_R7");
    expect(bundle.keys()).toEqual(["C:\\game\\profile"]);
    expect(bundle.get("C:\\game\\profile")).toBe("SAVED_R7");

    // In-memory write shadows the unmigrated value for the session.
    bundle.set("C:\\game\\profile", "UPDATED");
    expect(bundle.get("C:\\game\\profile")).toBe("UPDATED");
    expect(bundle.keys()).toEqual(["C:\\game\\profile"]);

    // Delete hides the value without resurrecting it on subsequent reads or keys().
    bundle.delete("C:\\game\\profile");
    expect(bundle.get("C:\\game\\profile")).toBeNull();
    expect(bundle.keys()).toEqual([]);

    // Re-writing after delete restores visibility.
    bundle.set("C:\\game\\profile", "RESTORED");
    expect(bundle.get("C:\\game\\profile")).toBe("RESTORED");
    expect(bundle.keys()).toEqual(["C:\\game\\profile"]);
  });

  test("storageKeyFor falls back cleanly when location is unavailable", () => {
    expect(storageKeyFor("/games/cactus-arcade/")).toBe("/games/cactus-arcade/");
  });
});

describe("headless bundle BrowserStorage integration", () => {
  const arcade2LauncherPack = buildPack(resolve(ROOT, "decompiled", arcade2Def.dump)).pack;
  const adnauseam2Pack = buildPack(resolve(ROOT, "decompiled", arcade2Def.programs!.adnauseam2!.dump)).pack;
  const silentchainPack = buildPack(resolve(ROOT, "decompiled", arcade2Def.programs!.silentchain!.dump)).pack;

  const arcade1LauncherPack = buildPack(resolve(ROOT, "decompiled", arcade1Def.dump)).pack;
  const trashPack = buildPack(resolve(ROOT, "decompiled", arcade1Def.programs!.trash!.dump)).pack;
  const msoidsPack = buildPack(resolve(ROOT, "decompiled", arcade1Def.programs!.msoids!.dump)).pack;

  function bootArcade2Bundle(raw: FakeStorage, baseStorageKey = "/games/cactus-arcade-ii/") {
    const childSpecs = new Map<string, { id: string; pack: GamePack }>([
      [normalizeProgramPath(arcade2Def.programs!.adnauseam2!.path), { id: "adnauseam2", pack: adnauseam2Pack }],
      [normalizeProgramPath(arcade2Def.programs!.silentchain!.path), { id: "silentchain", pack: silentchainPack }],
    ]);

    let activeChild: { id: string; game: Game; storage: BrowserStorage } | null = null;
    const host = new NullHost();
    host.executeProgram = (prog, _arg, wait, onDone) => {
      const spec = childSpecs.get(normalizeProgramPath(prog));
      if (!spec) return false;
      const childStorage = new BrowserStorage(baseStorageKey, raw);
      const child = new Game(spec.pack, {
        gfx: new NullGfx(),
        music: new SilentMusic(spec.pack.music),
        storage: childStorage,
        seed: 1,
        onEnd: () => {
          if (wait) onDone();
        },
      });
      child.start();
      activeChild = { id: spec.id, game: child, storage: childStorage };
      return true;
    };

    const launcherStorage = new BrowserStorage(baseStorageKey, raw);
    const launcher = new Game(arcade2LauncherPack, {
      gfx: new NullGfx(),
      host,
      storage: launcherStorage,
      seed: 1,
    });
    launcher.start();

    const waitReady = () => {
      for (let i = 0; i < 300; i++) {
        const sel = launcher.room.all.find((inst) => arcade2LauncherPack.objects[inst.object]?.name === "objSelector")!;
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
    };

    const launchIndex = (targetIndex: number) => {
      waitReady();
      const sel = () => launcher.room.all.find((inst) => arcade2LauncherPack.objects[inst.object]?.name === "objSelector")!;
      while ((sel().vars.index as number) !== targetIndex) {
        const vk = targetIndex > (sel().vars.index as number) ? 39 : 37;
        launcher.keyDown(vk);
        launcher.step();
        launcher.keyUp(vk);
        for (let i = 0; i < 2; i++) launcher.step();
        waitReady();
      }
      activeChild = null;
      launcher.keyDown(13);
      launcher.step();
      launcher.keyUp(13);
      for (let i = 0; i < 40 && !activeChild; i++) launcher.step();
      expect(activeChild).not.toBeNull();
      return activeChild!;
    };

    return { launcher, launcherStorage, launchIndex };
  }

  test("Cactus Arcade II: Ad Nauseam 2 profile is shared with Silent Chain in the bundle working directory", () => {
    const raw = new FakeStorage();
    const { launchIndex } = bootArcade2Bundle(raw);

    // 1. Launch adnauseam2 (index 0) and enter profile name "CACTUS".
    const first = launchIndex(0);
    expect(first.id).toBe("adnauseam2");
    expect(adnauseam2Pack.rooms[first.game.room.index]!.name).toBe("room2");
    expect(first.game.globals.name).toBe("");
    for (const ch of "CACTUS") {
      first.game.keyDown(ch.charCodeAt(0), ch);
      first.game.step();
      first.game.keyUp(ch.charCodeAt(0));
    }
    first.game.keyDown(13);
    first.game.step();
    first.game.keyUp(13);
    expect(first.game.globals.name).toBe("CACTUS");
    expect(first.game.files.fileExists("profile")).toBe(true);
    expect(first.game.files.fileExists("times")).toBe(true);

    // Exit child via Escape so launcher resumes.
    first.game.keyDown(27);
    first.game.step();
    first.game.keyUp(27);
    for (let i = 0; i < 20 && !first.game.ended; i++) first.game.step();
    expect(first.game.ended).toBe(true);

    // 2. Restart launcher on the same persisted storage: real working-dir files are visible, no bogus subdirs.
    const restarted = bootArcade2Bundle(raw);
    expect(restarted.launcher.files.listStoredFiles()).toEqual(["C:\\game\\profile", "C:\\game\\times"]);
    expect(restarted.launcher.files.dirExists("programs")).toBe(false);

    // 3. Launch silentchain (index 11): finds shared `profile`, skips `create_profile` (room1) straight to room0.
    const sibling = restarted.launchIndex(11);
    expect(sibling.id).toBe("silentchain");
    expect(sibling.game.files.fileExists("profile")).toBe(true);
    expect(sibling.game.globals.name).toBe("CACTUS");
    expect(silentchainPack.rooms[sibling.game.room.index]!.name).toBe("room0");
  });

  test("Cactus Arcade II: migrated round 7 and pre-round-7 saves feed both Ad Nauseam 2 and Silent Chain", () => {
    const raw = new FakeStorage();
    const baseKey = "/games/cactus-arcade-ii/";
    const oldAdnKey = `cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\profile`;
    const r7AdnKey = round7Key(baseKey, "programs/adnauseam2/", "C:\\game\\profile");
    const oldTimesKey = `cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\times`;
    raw.setItem(oldAdnKey, "PRE_R7");
    raw.setItem(r7AdnKey, "MIGRATED");
    raw.setItem(oldTimesKey, "777");

    // Booting the launcher migrates both legacy layouts into the unified bundle namespace.
    const session = bootArcade2Bundle(raw, baseKey);
    expect(session.launcher.files.listStoredFiles()).toEqual(["C:\\game\\profile", "C:\\game\\times"]);
    expect(raw.getItem(oldAdnKey)).toBeNull();
    expect(raw.getItem(r7AdnKey)).toBeNull();
    expect(raw.getItem(oldTimesKey)).toBeNull();

    // Silent Chain immediately receives the migrated profile name and skips room1.
    const sc = session.launchIndex(11);
    expect(sc.game.globals.name).toBe("MIGRATED");
    expect(silentchainPack.rooms[sc.game.room.index]!.name).toBe("room0");
    sc.game.keyDown(27);
    sc.game.step();
    sc.game.keyUp(27);
    for (let i = 0; i < 20 && !sc.game.ended; i++) sc.game.step();
    expect(sc.game.ended).toBe(true);

    // Ad Nauseam 2 receives both the migrated profile and best time.
    const adn = session.launchIndex(0);
    expect(adn.game.globals.name).toBe("MIGRATED");
    expect(adn.game.globals.besttime).toBe(777);
    expect(adnauseam2Pack.rooms[adn.game.room.index]!.name).toBe("room0");
  });

  test("Cactus Arcade I: Burn the Trash profile is shared with msoids via BrowserStorage", () => {
    const raw = new FakeStorage();
    const baseKey = "/games/cactus-arcade/";
    const childSpecs = new Map<string, { id: string; index: number; pack: GamePack }>([
      [normalizeProgramPath(arcade1Def.programs!.trash!.path), { id: "trash", index: 0, pack: trashPack }],
      [normalizeProgramPath(arcade1Def.programs!.msoids!.path), { id: "msoids", index: 9, pack: msoidsPack }],
    ]);

    const bootArcade1 = () => {
      let activeChild: Game | null = null;
      const host = new NullHost();
      host.executeProgram = (prog, _arg, wait, onDone) => {
        const spec = childSpecs.get(normalizeProgramPath(prog));
        if (!spec) return false;
        const child = new Game(spec.pack, {
          gfx: new NullGfx(),
          music: new SilentMusic(spec.pack.music),
          storage: new BrowserStorage(baseKey, raw),
          seed: 1,
          onEnd: () => {
            if (wait) onDone();
          },
        });
        child.start();
        activeChild = child;
        return true;
      };
      const launcherStorage = new BrowserStorage(baseKey, raw);
      const launcher = new Game(arcade1LauncherPack, {
        gfx: new NullGfx(),
        host,
        storage: launcherStorage,
        seed: 1,
      });
      launcher.start();
      for (let i = 0; i < 15; i++) launcher.step();

      const launchByIndex = (imgIndex: number) => {
        const games = launcher.room.all.filter((i) => arcade1LauncherPack.objects[i.object]?.name === "game");
        const target = games.find((i) => i.image_index === imgIndex)!;
        for (let i = 0; i < 600; i++) {
          if (target.x >= 160 && target.x <= 864) break;
          launcher.mouseMove(target.x > 512 ? 950 : 60, 320);
          launcher.step();
        }
        activeChild = null;
        launcher.mouseMove(Math.round(target.x), Math.round(target.y));
        launcher.step();
        launcher.mouseDown(1);
        launcher.step();
        launcher.mouseUp(1);
        expect(activeChild).not.toBeNull();
        return activeChild!;
      };

      return { launcher, launcherStorage, launchByIndex };
    };

    // 1. Launch Burn the Trash, enter profile "BURNER", quit.
    const first = bootArcade1();
    const trash = first.launchByIndex(0);
    for (let i = 0; i < 150 && !trash.room.all.some((i) => trashPack.objects[i.object]?.name === "letter"); i++) {
      trash.step();
    }
    trash.keyDown(13);
    trash.step();
    trash.keyUp(13);
    for (let i = 0; i < 200 && trashPack.rooms[trash.room.index]!.name === "room2"; i++) trash.step();
    expect(trashPack.rooms[trash.room.index]!.name).toBe("room0");

    for (const ch of "BURNER") {
      trash.keyDown(ch.charCodeAt(0), ch);
      trash.step();
      trash.keyUp(ch.charCodeAt(0));
    }
    trash.keyDown(13);
    trash.step();
    trash.keyUp(13);
    const gp = trash.room.all.find((i) => trashPack.objects[i.object]?.name === "gameplay")!;
    expect(gp.vars.name).toBe("BURNER");
    expect(trash.files.fileExists("profile")).toBe(true);
    expect(trash.files.fileExists("highscore")).toBe(true);

    // 2. Restart launcher and launch msoids: must load "BURNER" immediately without prompting.
    const second = bootArcade1();
    expect(second.launcher.files.listStoredFiles()).toEqual(["C:\\game\\highscore", "C:\\game\\profile"]);
    const msoids = second.launchByIndex(9);
    expect(msoids.globals.name).toBe("BURNER");
    expect(msoids.files.fileExists("profile")).toBe(true);
  });
});
