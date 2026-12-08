import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { buildPack } from "@cactusquid/pack";
import { Game, normalizeProgramPath, NullGfx, NullHost, SilentMusic, type GamePack } from "@cactusquid/runner";
import { FileSystem } from "../../runner/src/files.ts";
import arcade1Def from "../../../apps/cactus-arcade/game.ts";
import arcade2Def from "../../../apps/cactus-arcade-ii/game.ts";
import { BrowserStorage, childStorageKey, storageKeyFor } from "./storage.ts";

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

describe("BrowserStorage parent/child isolation", () => {
  test("parent and child views are isolated on a shared localStorage", () => {
    const raw = new FakeStorage();
    const parentId = "/games/cactus-arcade-ii/";
    const childId = BrowserStorage.childKey(parentId, "programs/adnauseam2/");

    expect(childId).toBe(childStorageKey(parentId, "programs/adnauseam2/"));

    const parent = new BrowserStorage(parentId, raw);
    const child = new BrowserStorage(childId, raw);

    child.set("C:\\game\\profile", "CACTUS");
    child.set("C:\\game\\times", "99999999");

    // Parent must not see any child keys through BrowserStorage or FileSystem.
    expect(parent.keys()).toEqual([]);
    expect(parent.get("C:\\game\\profile")).toBeNull();
    expect(parent.get("programs/adnauseam2/:C:\\game\\profile")).toBeNull();

    const parentFs = new FileSystem(parent);
    expect(parentFs.listStoredFiles()).toEqual([]);
    expect(parentFs.fileExists("profile")).toBe(false);
    expect(parentFs.fileExists("programs/adnauseam2/:C:\\game\\profile")).toBe(false);
    expect(parentFs.dirExists("programs")).toBe(false);
    expect(parentFs.findFirst("*", 0)).toBe("");
    expect(parentFs.findFirst("*", FA_DIRECTORY)).toBe("");

    // Child sees its own files as plain names under C:\game.
    const childFs = new FileSystem(child);
    expect(childFs.listStoredFiles().sort()).toEqual(["C:\\game\\profile", "C:\\game\\times"]);
    expect(childFs.fileExists("profile")).toBe(true);
    expect(childFs.fileExists("times")).toBe(true);
    const found: string[] = [];
    for (let f = childFs.findFirst("*", 0); f; f = childFs.findNext()) found.push(f);
    expect(found).toEqual(["profile", "times"]);

    // Parent's own files stay visible to parent and hidden from child.
    parent.set("C:\\game\\screenshot100.bmp", "BM");
    expect(parent.keys()).toEqual(["C:\\game\\screenshot100.bmp"]);
    expect(child.keys().sort()).toEqual(["C:\\game\\profile", "C:\\game\\times"]);
    expect(child.get("C:\\game\\screenshot100.bmp")).toBeNull();
  });

  test("sibling children, deduplicated packs, standalone games, and nested children are isolated", () => {
    const raw = new FakeStorage();
    const arcade1 = "/games/cactus-arcade/";
    const standaloneDesign = "/games/the-design/";

    const parent = new BrowserStorage(arcade1, raw);
    const trash = new BrowserStorage(BrowserStorage.childKey(arcade1, "programs/trash/"), raw);
    const xwung = new BrowserStorage(BrowserStorage.childKey(arcade1, "programs/xwung/"), raw);
    const bundledDesign = new BrowserStorage(BrowserStorage.childKey(arcade1, "../the-design/"), raw);
    const standalone = new BrowserStorage(standaloneDesign, raw);
    const grandchild = new BrowserStorage(
      BrowserStorage.childKey(BrowserStorage.childKey(arcade1, "programs/trash/"), "programs/sub/"),
      raw,
    );

    parent.set("C:\\game\\launcher.dat", "P");
    trash.set("C:\\game\\profile", "TRASH_PLAYER");
    xwung.set("C:\\game\\profile", "XWUNG_PLAYER");
    bundledDesign.set("C:\\game\\_save417121.sav", "BUNDLE_SAVE");
    standalone.set("C:\\game\\_save417121.sav", "STANDALONE_SAVE");
    grandchild.set("C:\\game\\profile", "GRANDCHILD_PLAYER");

    expect(parent.keys()).toEqual(["C:\\game\\launcher.dat"]);
    expect(trash.keys()).toEqual(["C:\\game\\profile"]);
    expect(trash.get("C:\\game\\profile")).toBe("TRASH_PLAYER");
    expect(xwung.keys()).toEqual(["C:\\game\\profile"]);
    expect(xwung.get("C:\\game\\profile")).toBe("XWUNG_PLAYER");
    expect(bundledDesign.keys()).toEqual(["C:\\game\\_save417121.sav"]);
    expect(bundledDesign.get("C:\\game\\_save417121.sav")).toBe("BUNDLE_SAVE");
    expect(standalone.keys()).toEqual(["C:\\game\\_save417121.sav"]);
    expect(standalone.get("C:\\game\\_save417121.sav")).toBe("STANDALONE_SAVE");
    expect(grandchild.keys()).toEqual(["C:\\game\\profile"]);
    expect(grandchild.get("C:\\game\\profile")).toBe("GRANDCHILD_PLAYER");
  });

  test("legacy child saves are hidden from the parent before migration and carry forward when the child boots", () => {
    const raw = new FakeStorage();
    const arcade2 = "/games/cactus-arcade-ii/";
    const arcade1 = "/games/cactus-arcade/";

    // Pre-populate saves in the previous `${parent}:${launch.pack}` layout.
    raw.setItem(`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`, "OLD_NAME");
    raw.setItem(`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\times`, "4200");
    raw.setItem(`cactusquid:fs:${arcade1}:../the-design/:C:\\game\\_save417121.sav`, "OLD_DESIGN_SAVE");
    // A real parent save coexists alongside legacy child saves.
    raw.setItem(`cactusquid:fs:${arcade2}:C:\\game\\screenshot100.bmp`, "BM_PARENT");

    // Before any child has run, the parent must ignore unmigrated legacy child entries.
    const parent2 = new BrowserStorage(arcade2, raw);
    expect(parent2.keys()).toEqual(["C:\\game\\screenshot100.bmp"]);
    expect(parent2.get("programs/adnauseam2/:C:\\game\\profile")).toBeNull();
    // Parent delete of a legacy child suffix must not touch the child's unmigrated save.
    parent2.delete("programs/adnauseam2/:C:\\game\\profile");
    expect(raw.getItem(`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`)).toBe("OLD_NAME");

    const parent2Fs = new FileSystem(parent2);
    expect(parent2Fs.listStoredFiles()).toEqual(["C:\\game\\screenshot100.bmp"]);
    expect(parent2Fs.dirExists("programs")).toBe(false);
    const parent2Entries: string[] = [];
    for (let f = parent2Fs.findFirst("*", FA_DIRECTORY); f; f = parent2Fs.findNext()) parent2Entries.push(f);
    expect(parent2Entries).toEqual(["screenshot100.bmp"]);

    // Opening the child migrates its legacy saves into the isolated namespace and removes old keys.
    const adnauseam = new BrowserStorage(BrowserStorage.childKey(arcade2, "programs/adnauseam2/"), raw);
    expect(adnauseam.keys().sort()).toEqual(["C:\\game\\profile", "C:\\game\\times"]);
    expect(adnauseam.get("C:\\game\\profile")).toBe("OLD_NAME");
    expect(adnauseam.get("C:\\game\\times")).toBe("4200");
    expect(raw.getItem(`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\profile`)).toBeNull();
    expect(raw.getItem(`cactusquid:fs:${arcade2}:programs/adnauseam2/:C:\\game\\times`)).toBeNull();

    // Deduplicated child (`../the-design/`) also migrates cleanly.
    const parent1 = new BrowserStorage(arcade1, raw);
    expect(parent1.keys()).toEqual([]);
    const design = new BrowserStorage(BrowserStorage.childKey(arcade1, "../the-design/"), raw);
    expect(design.keys()).toEqual(["C:\\game\\_save417121.sav"]);
    expect(design.get("C:\\game\\_save417121.sav")).toBe("OLD_DESIGN_SAVE");
    expect(raw.getItem(`cactusquid:fs:${arcade1}:../the-design/:C:\\game\\_save417121.sav`)).toBeNull();

    // Parent's own save was never disturbed.
    expect(parent2.get("C:\\game\\screenshot100.bmp")).toBe("BM_PARENT");
  });

  test("newer child saves are not overwritten by stale legacy entries, and legacy grandchildren stay excluded", () => {
    const raw = new FakeStorage();
    const arcade = "/games/cactus-arcade-ii/";
    const childKey = BrowserStorage.childKey(arcade, "programs/adnauseam2/");

    raw.setItem(`${childKey}:C:\\game\\profile`, "NEW_NAME");
    raw.setItem(`cactusquid:fs:${arcade}:programs/adnauseam2/:C:\\game\\profile`, "STALE_NAME");
    raw.setItem(`cactusquid:fs:${arcade}:programs/adnauseam2/:programs/sub/:C:\\game\\deep`, "GRANDCHILD");

    const child = new BrowserStorage(childKey, raw);
    expect(child.keys()).toEqual(["C:\\game\\profile"]);
    expect(child.get("C:\\game\\profile")).toBe("NEW_NAME");
    // Stale legacy key was cleaned up, while legacy grandchild key was left alone.
    expect(raw.getItem(`cactusquid:fs:${arcade}:programs/adnauseam2/:C:\\game\\profile`)).toBeNull();
    expect(raw.getItem(`cactusquid:fs:${arcade}:programs/adnauseam2/:programs/sub/:C:\\game\\deep`)).toBe("GRANDCHILD");
  });

  test("read-only or quota-full storage preserves legacy saves, supports in-memory overwrites, and prevents delete resurrection", () => {
    const raw = new FakeStorage();
    const arcade = "/games/cactus-arcade-ii/";
    const legacyKey = `cactusquid:fs:${arcade}:programs/adnauseam2/:C:\\game\\profile`;
    raw.setItem(legacyKey, "SAVED");

    // Simulate quota exceeded / read-only localStorage.
    raw.failSet = true;
    raw.failRemove = true;

    const child = new BrowserStorage(BrowserStorage.childKey(arcade, "programs/adnauseam2/"), raw);
    // Legacy save remains intact in underlying storage and readable through the child.
    expect(raw.getItem(legacyKey)).toBe("SAVED");
    expect(child.keys()).toEqual(["C:\\game\\profile"]);
    expect(child.get("C:\\game\\profile")).toBe("SAVED");

    // In-memory write shadows the legacy value for the session.
    child.set("C:\\game\\profile", "UPDATED");
    expect(child.get("C:\\game\\profile")).toBe("UPDATED");
    expect(child.keys()).toEqual(["C:\\game\\profile"]);

    // Delete hides the legacy value without resurrecting it on subsequent reads or keys().
    child.delete("C:\\game\\profile");
    expect(child.get("C:\\game\\profile")).toBeNull();
    expect(child.keys()).toEqual([]);

    // Re-writing after delete restores visibility.
    child.set("C:\\game\\profile", "RESTORED");
    expect(child.get("C:\\game\\profile")).toBe("RESTORED");
    expect(child.keys()).toEqual(["C:\\game\\profile"]);
  });

  test("storageKeyFor falls back cleanly when location is unavailable", () => {
    expect(storageKeyFor("/games/cactus-arcade/")).toBe("/games/cactus-arcade/");
  });
});

describe("headless bundle storage integration", () => {
  const arcade2LauncherPack = buildPack(resolve(ROOT, "decompiled", arcade2Def.dump)).pack;
  const adnauseam2Pack = buildPack(resolve(ROOT, "decompiled", arcade2Def.programs!.adnauseam2!.dump)).pack;
  const silentchainPack = buildPack(resolve(ROOT, "decompiled", arcade2Def.programs!.silentchain!.dump)).pack;

  const arcade1LauncherPack = buildPack(resolve(ROOT, "decompiled", arcade1Def.dump)).pack;
  const trashPack = buildPack(resolve(ROOT, "decompiled", arcade1Def.programs!.trash!.dump)).pack;

  function bootArcade2Bundle(raw: FakeStorage, baseStorageKey = "/games/cactus-arcade-ii/") {
    const childSpecs = new Map<string, { id: string; packUrl: string; pack: GamePack }>([
      [normalizeProgramPath(arcade2Def.programs!.adnauseam2!.path), { id: "adnauseam2", packUrl: "programs/adnauseam2/", pack: adnauseam2Pack }],
      [normalizeProgramPath(arcade2Def.programs!.silentchain!.path), { id: "silentchain", packUrl: "programs/silentchain/", pack: silentchainPack }],
    ]);

    let activeChild: { id: string; game: Game; storage: BrowserStorage } | null = null;
    const host = new NullHost();
    host.executeProgram = (prog, _arg, wait, onDone) => {
      const spec = childSpecs.get(normalizeProgramPath(prog));
      if (!spec) return false;
      const childStorage = new BrowserStorage(BrowserStorage.childKey(baseStorageKey, spec.packUrl), raw);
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

  test("Cactus Arcade II: child saves do not appear in launcher listing, persist across relaunch, and stay isolated from sibling children", () => {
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

    // 2. Restart the launcher on the SAME persisted storage: child saves must not appear anywhere in launcher's FS.
    const restarted = bootArcade2Bundle(raw);
    expect(restarted.launcherStorage.keys()).toEqual([]);
    expect(restarted.launcher.files.listStoredFiles()).toEqual([]);
    expect(restarted.launcher.files.fileExists("profile")).toBe(false);
    expect(restarted.launcher.files.fileExists("times")).toBe(false);
    expect(restarted.launcher.files.fileExists("programs/adnauseam2/:C:\\game\\profile")).toBe(false);
    expect(restarted.launcher.files.dirExists("programs")).toBe(false);
    expect(restarted.launcher.files.findFirst("*", 0)).toBe("");
    expect(restarted.launcher.files.findFirst("*", FA_DIRECTORY)).toBe("");

    // 3. Relaunch adnauseam2 from the restarted launcher: it must find its own saved profile and times.
    const relaunched = restarted.launchIndex(0);
    expect(relaunched.id).toBe("adnauseam2");
    expect(relaunched.game.globals.name).toBe("CACTUS");
    expect(relaunched.game.globals.besttime).toBe(99999999);
    expect(relaunched.game.files.fileExists("profile")).toBe(true);
    // objGameStart draw during start() skipped the name-entry room (room2) straight into room0.
    expect(adnauseam2Pack.rooms[relaunched.game.room.index]!.name).toBe("room0");

    // Exit relaunched adnauseam2 cleanly so we can launch sibling silentchain (index 11).
    relaunched.game.keyDown(27);
    relaunched.game.step();
    relaunched.game.keyUp(27);
    for (let i = 0; i < 20 && !relaunched.game.ended; i++) relaunched.game.step();
    expect(relaunched.game.ended).toBe(true);

    // 4. Launch silentchain (index 11), which also checks `file_exists("profile")`: must NOT see adnauseam2's profile.
    const sibling = restarted.launchIndex(11);
    expect(sibling.id).toBe("silentchain");
    expect(sibling.game.files.fileExists("profile")).toBe(false);
    expect(sibling.game.globals.name).toBe("");
  });

  test("Cactus Arcade II: legacy adnauseam2 save is invisible to launcher and loads when adnauseam2 launches", () => {
    const raw = new FakeStorage();
    const baseKey = "/games/cactus-arcade-ii/";
    raw.setItem(`cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\profile`, "LEGACY");
    raw.setItem(`cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\times`, "777");

    // Launcher boots first and sees nothing from the legacy child keys.
    const session = bootArcade2Bundle(raw, baseKey);
    expect(session.launcherStorage.keys()).toEqual([]);
    expect(session.launcher.files.listStoredFiles()).toEqual([]);
    expect(session.launcher.files.findFirst("*", 0)).toBe("");
    expect(session.launcher.files.findFirst("*", FA_DIRECTORY)).toBe("");

    // Launching adnauseam2 loads and migrates the legacy save.
    const child = session.launchIndex(0);
    expect(child.game.globals.name).toBe("LEGACY");
    expect(child.game.globals.besttime).toBe(777);
    expect(raw.getItem(`cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\profile`)).toBeNull();
    expect(raw.getItem(`cactusquid:fs:${baseKey}:programs/adnauseam2/:C:\\game\\times`)).toBeNull();
  });

  test("Cactus Arcade I: child save does not appear in launcher listing and persists across relaunch", () => {
    const raw = new FakeStorage();
    const baseKey = "/games/cactus-arcade/";
    const trashProg = normalizeProgramPath(arcade1Def.programs!.trash!.path);

    const bootArcade1 = () => {
      let activeChild: Game | null = null;
      const host = new NullHost();
      host.executeProgram = (prog, _arg, wait, onDone) => {
        if (normalizeProgramPath(prog) !== trashProg) return false;
        const child = new Game(trashPack, {
          gfx: new NullGfx(),
          music: new SilentMusic(trashPack.music),
          storage: new BrowserStorage(BrowserStorage.childKey(baseKey, "programs/trash/"), raw),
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

      const launchTrash = () => {
        const games = launcher.room.all.filter((i) => arcade1LauncherPack.objects[i.object]?.name === "game");
        const target = games.find((i) => i.image_index === 0)!;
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

      return { launcher, launcherStorage, launchTrash };
    };

    // Launch Burn the Trash, skip introtext, enter profile "BURNER", verify save written.
    const first = bootArcade1();
    const trash1 = first.launchTrash();
    for (let i = 0; i < 150 && !trash1.room.all.some((i) => trashPack.objects[i.object]?.name === "letter"); i++) {
      trash1.step();
    }
    trash1.keyDown(13);
    trash1.step();
    trash1.keyUp(13);
    for (let i = 0; i < 200 && trashPack.rooms[trash1.room.index]!.name === "room2"; i++) trash1.step();
    expect(trashPack.rooms[trash1.room.index]!.name).toBe("room0");

    for (const ch of "BURNER") {
      trash1.keyDown(ch.charCodeAt(0), ch);
      trash1.step();
      trash1.keyUp(ch.charCodeAt(0));
    }
    trash1.keyDown(13);
    trash1.step();
    trash1.keyUp(13);
    const gp1 = trash1.room.all.find((i) => trashPack.objects[i.object]?.name === "gameplay")!;
    expect(gp1.vars.name).toBe("BURNER");
    expect(trash1.files.fileExists("profile")).toBe(true);
    expect(trash1.files.fileExists("highscore")).toBe(true);

    // Fresh launcher on same storage must not enumerate trash's profile or highscore.
    const second = bootArcade1();
    expect(second.launcherStorage.keys()).toEqual([]);
    expect(second.launcher.files.listStoredFiles()).toEqual([]);
    expect(second.launcher.files.findFirst("*", 0)).toBe("");
    expect(second.launcher.files.findFirst("*", FA_DIRECTORY)).toBe("");

    // Relaunched Burn the Trash must load "BURNER" from its persisted profile.
    const trash2 = second.launchTrash();
    for (let i = 0; i < 150 && !trash2.room.all.some((i) => trashPack.objects[i.object]?.name === "letter"); i++) {
      trash2.step();
    }
    trash2.keyDown(13);
    trash2.step();
    trash2.keyUp(13);
    for (let i = 0; i < 200 && trashPack.rooms[trash2.room.index]!.name === "room2"; i++) trash2.step();
    const gp2 = trash2.room.all.find((i) => trashPack.objects[i.object]?.name === "gameplay")!;
    expect(gp2.vars.name).toBe("BURNER");
  });
});
