/** Windows virtual key codes, which is what Game Maker's keyboard functions take, by `KeyboardEvent.code`. */
const BY_CODE: Record<string, number> = {
  Backspace: 8, Tab: 9, Enter: 13, NumpadEnter: 13, ShiftLeft: 16, ShiftRight: 16, ControlLeft: 17, ControlRight: 17,
  AltLeft: 18, AltRight: 18, Pause: 19, Escape: 27, Space: 32, PageUp: 33, PageDown: 34, End: 35, Home: 36,
  ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, PrintScreen: 44, Insert: 45, Delete: 46,
  NumpadMultiply: 106, NumpadAdd: 107, NumpadSubtract: 109, NumpadDecimal: 110, NumpadDivide: 111,
  Semicolon: 186, Equal: 187, Comma: 188, Minus: 189, Period: 190, Slash: 191, Backquote: 192,
  BracketLeft: 219, Backslash: 220, BracketRight: 221, Quote: 222,
};
for (let n = 0; n < 10; n++) {
  BY_CODE[`Digit${n}`] = 48 + n;
  BY_CODE[`Numpad${n}`] = 96 + n;
}
for (let n = 1; n <= 12; n++) BY_CODE[`F${n}`] = 111 + n;
for (let c = 65; c <= 90; c++) BY_CODE[`Key${String.fromCharCode(c)}`] = c;

/** Keys the browser keeps: reload, fullscreen, developer tools. */
const BROWSER_KEYS = new Set(["F5", "F11", "F12"]);

/**
 * The virtual key code of a keyboard event, or 0 if the key has none. Letters follow the
 * keyboard layout, as on Windows; everything else follows the key's position.
 */
export function virtualKey(event: KeyboardEvent): number {
  if (/^[a-z]$/i.test(event.key)) return event.key.toUpperCase().charCodeAt(0);
  return BY_CODE[event.code] ?? 0;
}

export interface KeySink {
  keyDown(vk: number): void;
  keyUp(vk: number): void;
  clearInput(): void;
}

/** Feeds the page's keyboard to a game. Returns a function that stops listening. */
export function listenKeyboard(sink: KeySink): () => void {
  // A key is released under the code it was pressed with, even if the layout or Shift changed meanwhile.
  const held = new Map<string, number>();
  const down = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || BROWSER_KEYS.has(e.code)) return;
    const vk = virtualKey(e);
    if (!vk) return;
    e.preventDefault();
    if (e.repeat) return;
    held.set(e.code, vk);
    sink.keyDown(vk);
  };
  const up = (e: KeyboardEvent) => {
    const vk = held.get(e.code);
    if (vk === undefined) return;
    held.delete(e.code);
    // Two physical keys can share a code (both Shift keys): release it only when the last one goes up.
    if (![...held.values()].includes(vk)) sink.keyUp(vk);
  };
  const blur = () => {
    held.clear();
    sink.clearInput();
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
  };
}
