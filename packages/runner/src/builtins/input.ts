import { inverseViewPoint, transformViewPoint } from "../input.ts";
import type { Builtin, GlobalVar } from "../interp.ts";
import { gmString, toInt, toNumber, type Value } from "../values.ts";

const int = (a: Value[], i: number): number => toInt(a[i] ?? 0);
const num = (a: Value[], i: number): number => toNumber(a[i] ?? 0);
const bool = (b: boolean): number => (b ? 1 : 0);

export const functions: Record<string, Builtin> = {
  // ---- keyboard --------------------------------------------------------------------------------
  keyboard_check: (g, _f, a) => bool(g.input.keyboardCheck(int(a, 0))),
  keyboard_check_pressed: (g, _f, a) => bool(g.input.keyboardCheckPressed(int(a, 0))),
  keyboard_check_released: (g, _f, a) => bool(g.input.keyboardCheckReleased(int(a, 0))),
  keyboard_check_direct: (g, _f, a) => bool(g.input.keyboardCheckDirect(int(a, 0))),
  keyboard_clear: (g, _f, a) => g.input.keyboardClear(int(a, 0)),
  keyboard_key_press: (g, _f, a) => g.input.keyDown(int(a, 0)),
  keyboard_key_release: (g, _f, a) => g.input.keyUp(int(a, 0)),
  keyboard_set_map: (g, _f, a) => void g.input.keyMap.set(int(a, 0), int(a, 1)),
  keyboard_get_map: (g, _f, a) => {
    const k = int(a, 0);
    return g.input.keyMap.get(k) ?? k;
  },
  keyboard_unset_map: (g) => g.input.keyMap.clear(),
  keyboard_get_numlock: (g) => bool(g.input.numlock),
  keyboard_set_numlock: (g, _f, a) => void (g.input.numlock = num(a, 0) >= 0.5),

  // ---- mouse -----------------------------------------------------------------------------------
  mouse_check_button: (g, _f, a) => bool(g.input.mouseCheckButton(int(a, 0))),
  mouse_check_button_pressed: (g, _f, a) => bool(g.input.mouseCheckButtonPressed(int(a, 0))),
  mouse_check_button_released: (g, _f, a) => bool(g.input.mouseCheckButtonReleased(int(a, 0))),
  mouse_clear: (g, _f, a) => g.input.mouseClear(int(a, 0)),
  mouse_wheel_up: (g) => bool(g.input.wheelUp),
  mouse_wheel_down: (g) => bool(g.input.wheelDown),

  display_mouse_get_x: (g) => g.window.originX() + g.input.mouseX,
  display_mouse_get_y: (g) => g.window.originY() + g.input.mouseY,
  display_mouse_set: (g, _f, a) => {
    // Browsers cannot warp the OS pointer; update the runner's virtual pointer position so
    // games that re-centre the cursor (e.g. FPS mouselook) read consistent deltas.
    g.input.mouseMove(num(a, 0) - g.window.originX(), num(a, 1) - g.window.originY());
  },

  window_mouse_get_x: (g) => g.input.mouseX,
  window_mouse_get_y: (g) => g.input.mouseY,
  window_mouse_set: (g, _f, a) => {
    // Browsers cannot warp the OS pointer; update the runner's window-space pointer position.
    g.input.mouseMove(num(a, 0), num(a, 1));
  },

  window_view_mouse_get_x: (g, _f, a) => {
    const v = g.room.views[int(a, 0)];
    return v ? transformViewPoint(v, g.input.mouseX, g.input.mouseY)[0] : g.input.mouseX;
  },
  window_view_mouse_get_y: (g, _f, a) => {
    const v = g.room.views[int(a, 0)];
    return v ? transformViewPoint(v, g.input.mouseX, g.input.mouseY)[1] : g.input.mouseY;
  },
  window_view_mouse_set: (g, _f, a) => {
    const v = g.room.views[int(a, 0)];
    if (v) {
      const [wx, wy] = inverseViewPoint(v, num(a, 1), num(a, 2));
      g.input.mouseMove(wx, wy);
    } else {
      g.input.mouseMove(num(a, 1), num(a, 2));
    }
  },
  window_views_mouse_get_x: (g) => g.mouseRoomPos()[0],
  window_views_mouse_get_y: (g) => g.mouseRoomPos()[1],
  window_views_mouse_set: (g, _f, a) => {
    const rx = num(a, 0);
    const ry = num(a, 1);
    const v = g.room.viewsEnabled ? g.room.views.find((view) => view.visible) : undefined;
    if (v) {
      const [wx, wy] = inverseViewPoint(v, rx, ry);
      g.input.mouseMove(wx, wy);
    } else {
      g.input.mouseMove(rx, ry);
    }
  },

  // ---- general I/O -----------------------------------------------------------------------------
  io_clear: (g) => g.input.clearAll(),
  io_handle: () => {
    // Browser input events arrive asynchronously between frames; there is no synchronous OS
    // message queue to pump inside a step.
  },
};

export const globalVars: Record<string, GlobalVar> = {
  keyboard_key: { get: (g) => g.input.keyboardKey, set: (g, v) => void (g.input.keyboardKey = toInt(v)) },
  keyboard_lastkey: { get: (g) => g.input.keyboardLastKey, set: (g, v) => void (g.input.keyboardLastKey = toInt(v)) },
  keyboard_lastchar: { get: (g) => g.input.keyboardLastChar, set: (g, v) => void (g.input.keyboardLastChar = gmString(v)) },
  keyboard_string: { get: (g) => g.input.keyboardString, set: (g, v) => void (g.input.keyboardString = gmString(v)) },
  mouse_x: { get: (g) => g.mouseRoomPos()[0] },
  mouse_y: { get: (g) => g.mouseRoomPos()[1] },
  mouse_button: { get: (g) => g.input.mouseButton, set: (g, v) => void (g.input.mouseButton = toInt(v)) },
  mouse_lastbutton: { get: (g) => g.input.mouseLastButton, set: (g, v) => void (g.input.mouseLastButton = toInt(v)) },
};

export const constants: [string, Value][] = [
  ["ev_left_button", 0],
  ["ev_right_button", 1],
  ["ev_middle_button", 2],
  ["ev_no_button", 3],
  ["ev_left_press", 4],
  ["ev_right_press", 5],
  ["ev_middle_press", 6],
  ["ev_left_release", 7],
  ["ev_right_release", 8],
  ["ev_middle_release", 9],
  ["ev_mouse_enter", 10],
  ["ev_mouse_leave", 11],
  ["ev_global_press", 12],
  ["ev_global_release", 13],
  ["ev_global_left_button", 50],
  ["ev_global_right_button", 51],
  ["ev_global_middle_button", 52],
  ["ev_global_left_press", 53],
  ["ev_global_right_press", 54],
  ["ev_global_middle_press", 55],
  ["ev_global_left_release", 56],
  ["ev_global_right_release", 57],
  ["ev_global_middle_release", 58],
  ["ev_mouse_wheel_up", 60],
  ["ev_mouse_wheel_down", 61],
];
