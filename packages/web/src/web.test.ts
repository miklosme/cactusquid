import { describe, expect, test } from "bun:test";
import { Game, NotImplemented, NullGfx, NullHost, type GamePack } from "@cactusquid/runner";
import { GM_ERROR_DIALOG_PREFIX, gmCursorToCss, listenKeyboard, listenPointer, PointerLockTracker, showError } from "./index.ts";

class MiniTarget {
  private readonly listeners = new Map<string, Set<(e: any) => void>>();
  addEventListener(type: string, fn: (e: any) => void): void {
    let set = this.listeners.get(type);
    if (!set) this.listeners.set(type, (set = new Set()));
    set.add(fn);
  }
  removeEventListener(type: string, fn: (e: any) => void): void {
    this.listeners.get(type)?.delete(fn);
  }
  dispatch(type: string, event: any): void {
    for (const fn of this.listeners.get(type) ?? []) fn(event);
  }
}

describe("web host fixes (items 14-17)", () => {
  test("14. gmCursorToCss maps GM cursor constants to CSS cursors", () => {
    expect(gmCursorToCss(0)).toBe("default");
    expect(gmCursorToCss(-1)).toBe("none");
    expect(gmCursorToCss(-3)).toBe("crosshair");
    expect(gmCursorToCss(-11)).toBe("wait");
    expect(gmCursorToCss(-21)).toBe("pointer");
  });

  test("16. F5 and F11 reach the game while F12 stays with the browser", () => {
    const win = new MiniTarget();
    const prevWindow = (globalThis as any).window;
    (globalThis as any).window = win;
    const pressed: number[] = [];
    try {
      const stop = listenKeyboard({
        keyDown: (vk) => pressed.push(vk),
        keyUp: () => {},
        clearInput: () => {},
      });
      for (const code of ["F5", "F11", "F12"]) {
        win.dispatch("keydown", {
          code,
          key: code,
          metaKey: false,
          ctrlKey: false,
          altKey: false,
          shiftKey: false,
          repeat: false,
          preventDefault() {},
        });
      }
      stop();
    } finally {
      (globalThis as any).window = prevWindow;
    }
    // vk_f5 = 116, vk_f11 = 122; F12 (123) is kept for browser devtools.
    expect(pressed).toEqual([116, 122]);
  });

  test("15 & 16. pointer lock requests on click, scales deltas, and pointercancel/lostpointercapture release buttons", () => {
    const win = new MiniTarget();
    const canvas = Object.assign(new MiniTarget(), {
      lockRequested: false,
      requestPointerLock() {
        this.lockRequested = true;
      },
      setPointerCapture() {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 960 }),
    });
    const doc = { pointerLockElement: null as any };
    const prevWindow = (globalThis as any).window;
    const prevDocument = (globalThis as any).document;
    (globalThis as any).window = win;
    (globalThis as any).document = doc;

    const events: string[] = [];
    try {
      const stop = listenPointer(
        canvas as unknown as HTMLCanvasElement,
        {
          windowSize: () => [640, 480],
          mouseMove: (x, y) => events.push(`move:${x},${y}`),
          mouseMoveDelta: (dx, dy) => events.push(`delta:${dx},${dy}`),
          mouseDown: (b) => events.push(`down:${b}`),
          mouseUp: (b) => events.push(`up:${b}`),
          mouseWheelUp: () => {},
          mouseWheelDown: () => {},
        },
        () => true,
      );

      // Click requests pointer lock and presses button 1.
      canvas.dispatch("pointerdown", { button: 0, pointerId: 1, clientX: 20, clientY: 40, preventDefault() {} });
      expect(canvas.lockRequested).toBe(true);
      expect(events).toEqual(["move:10,20", "down:1"]);

      // pointercancel releases held button 1.
      win.dispatch("pointercancel", {});
      expect(events).toEqual(["move:10,20", "down:1", "up:1"]);

      // lostpointercapture releases held button 2.
      canvas.dispatch("pointerdown", { button: 2, pointerId: 2, clientX: 20, clientY: 40, preventDefault() {} });
      canvas.dispatch("lostpointercapture", {});
      expect(events.slice(-2)).toEqual(["down:2", "up:2"]);

      // Under pointer lock (scale=2), movementX=10, movementY=-6 -> delta (5, -3).
      doc.pointerLockElement = canvas;
      win.dispatch("pointermove", { movementX: 10, movementY: -6 });
      expect(events[events.length - 1]).toBe("delta:5,-3");

      stop();
    } finally {
      (globalThis as any).window = prevWindow;
      (globalThis as any).document = prevDocument;
    }
  });

  test("17. showError places error element below the canvas, not over it", () => {
    const inserted: any[] = [];
    const parent = { style: { display: "", flexDirection: "" } };
    const canvas = {
      parentElement: parent,
      style: { flex: "", minHeight: "", height: "" },
      after(el: any) {
        inserted.push(el);
      },
    };
    const prevDocument = (globalThis as any).document;
    (globalThis as any).document = {
      createElement: (tag: string) => ({ tag, textContent: "", style: { cssText: "" } }),
    };
    try {
      showError(canvas as unknown as HTMLCanvasElement, new Error("boom"));
    } finally {
      (globalThis as any).document = prevDocument;
    }
    expect(inserted).toHaveLength(1);
    expect(inserted[0].textContent).toContain("boom");
    expect(inserted[0].style.cssText).not.toContain("position:absolute");
    expect(parent.style.display).toBe("flex");
    expect(parent.style.flexDirection).toBe("column");
  });

  test("T9-8. PointerLockTracker ignores one-off warps, locks on continuous warps, and releases when warps stop", () => {
    const tracker = new PointerLockTracker(250);

    // One-off warp (e.g. Xwung spawn recenter) does not take pointer lock.
    tracker.onTick(0);
    tracker.onWarp(0);
    expect(tracker.wantsLock(10)).toBe(false);
    // Even a second warp in the same tick does not count as continuous.
    tracker.onWarp(10);
    expect(tracker.wantsLock(20)).toBe(false);

    // Another one-off warp much later (> 250ms) still does not lock.
    tracker.onTick(500);
    tracker.onWarp(500);
    expect(tracker.wantsLock(510)).toBe(false);

    // Continuous per-step warps across distinct ticks enable pointer lock.
    tracker.onTick(516);
    tracker.onWarp(516);
    expect(tracker.wantsLock(520)).toBe(true);
    expect(tracker.onTick(532)).toBe(false);
    tracker.onWarp(532);
    expect(tracker.wantsLock(540)).toBe(true);

    // Stopping warps for > 250ms drops wantsLock and signals release on the next active tick.
    expect(tracker.wantsLock(800)).toBe(false);
    expect(tracker.onTick(800)).toBe(true);
    // Subsequent ticks do not re-signal release.
    expect(tracker.onTick(816)).toBe(false);
  });

  test("T10. error dialog opens through HostPort.errorDialog for both runtime errors and show_error", () => {
    const pack: GamePack = {
      format: 1,
      gmVersion: "7.0",
      settings: { startFullscreen: false, interpolate: false, showCursor: true, displayErrors: true, abortOnError: false, raw: [] },
      atlas: [],
      sprites: [],
      backgrounds: [],
      sounds: [],
      fonts: [],
      paths: [],
      timelines: [],
      scripts: [],
      objects: [
        {
          name: "objErr",
          sprite: -1,
          solid: false,
          visible: true,
          depth: 0,
          persistent: false,
          parent: -1,
          mask: -1,
          events: [
            {
              type: 0,
              subtype: 0,
              actions: [
                {
                  libId: 1, id: 603, kind: 7, execType: 2, question: false, not: false, relative: false, appliesTo: -1,
                  function: "", code: "", args: ['x = 1 + "oops"'], argKinds: [],
                },
                {
                  libId: 1, id: 603, kind: 7, execType: 2, question: false, not: false, relative: false, appliesTo: -1,
                  function: "", code: "", args: ['show_error("custom box", false)'], argKinds: [],
                },
              ],
            },
          ],
        },
      ],
      rooms: [
        {
          name: "rm0",
          caption: "",
          width: 320,
          height: 240,
          speed: 30,
          persistent: false,
          bgColor: 0,
          drawBgColor: true,
          enableViews: false,
          creationCode: "",
          backgrounds: [],
          views: [],
          instances: [{ id: 100001, object: 0, x: 0, y: 0, creationCode: "" }],
          tileCount: 0,
          tiles: [],
        },
      ],
      roomOrder: [0],
      constants: [],
      includedFiles: [],
      music: [],
      unsupported: [],
    };
    const logged: string[] = [];
    const host = new NullHost();
    host.errorDialog = (text, abort) => {
      logged.push(`${GM_ERROR_DIALOG_PREFIX}${abort ? " (fatal)" : ""}\n${text}`);
    };
    const game = new Game(pack, { gfx: new NullGfx(), host, errorDialog: true });
    game.start();
    expect(logged).toHaveLength(2);
    expect(logged[0]).toContain(GM_ERROR_DIALOG_PREFIX);
    expect(logged[0]).toContain("ERROR in");
    expect(logged[1]).toContain("custom box");
  });

  test("T10. execute_program with wait=false throws NotImplemented when the host rejects non-blocking launch", () => {
    const pack: GamePack = {
      format: 1,
      gmVersion: "7.0",
      settings: { startFullscreen: false, interpolate: false, showCursor: true, displayErrors: true, abortOnError: false, raw: [] },
      atlas: [],
      sprites: [],
      backgrounds: [],
      sounds: [],
      fonts: [],
      paths: [],
      timelines: [],
      scripts: [],
      objects: [
        {
          name: "objLaunch",
          sprite: -1,
          solid: false,
          visible: true,
          depth: 0,
          persistent: false,
          parent: -1,
          mask: -1,
          events: [
            {
              type: 0,
              subtype: 0,
              actions: [{
                libId: 1, id: 603, kind: 7, execType: 2, question: false, not: false, relative: false, appliesTo: -1,
                function: "", code: "", args: ['execute_program("child.exe", "", 0)'], argKinds: [],
              }],
            },
          ],
        },
      ],
      rooms: [
        {
          name: "rm0",
          caption: "",
          width: 320,
          height: 240,
          speed: 30,
          persistent: false,
          bgColor: 0,
          drawBgColor: true,
          enableViews: false,
          creationCode: "",
          backgrounds: [],
          views: [],
          instances: [{ id: 100001, object: 0, x: 0, y: 0, creationCode: "" }],
          tileCount: 0,
          tiles: [],
        },
      ],
      roomOrder: [0],
      constants: [],
      includedFiles: [],
      music: [],
      unsupported: [],
    };
    const host = new NullHost();
    host.executeProgram = (_prog, _arg, wait) => {
      if (!wait) throw new NotImplemented("execute_program with wait=false");
      return true;
    };
    const game = new Game(pack, { gfx: new NullGfx(), host, errorDialog: true });
    // NotImplemented must escape errorDialog handling rather than being swallowed.
    expect(() => game.start()).toThrow(NotImplemented);
  });
});
