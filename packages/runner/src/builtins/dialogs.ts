import type { Builtin, GlobalVar } from "../interp.ts";
import { setterBool, setterString } from "../setters.ts";
import { argFlag as flag, argInt as int, argNum as num, argStr as str, gmString, truthy } from "../values.ts";

export const functions: Record<string, Builtin> = {
  show_message: (g, _f, a) => {
    g.dialogs.openMessage(gmString(a[0] ?? ""));
  },
  show_question: (g, _f, a) => {
    const text = gmString(a[0] ?? "");
    const answer = g.host.showQuestion(text);
    g.input.clearAll();
    return answer ? 1 : 0;
  },
  get_string: (g, _f, a) => {
    const text = gmString(a[0] ?? "");
    const def = str(a, 1);
    const answer = g.host.getString(text, def);
    g.input.clearAll();
    return answer ?? def;
  },
  get_integer: (g, _f, a) => {
    const text = gmString(a[0] ?? "");
    const def = num(a, 1);
    const answer = g.host.getInteger(text, def);
    g.input.clearAll();
    return answer !== null && Number.isFinite(answer) ? answer : def;
  },
  get_open_filename: (g, _f, a) => {
    const filter = str(a, 0);
    const fname = str(a, 1);
    const existing = g.files.listStoredFiles();
    const chosen = g.host.getOpenFilename(filter, fname, existing);
    g.input.clearAll();
    const trimmed = chosen.trim();
    return trimmed ? g.files.resolvePath(trimmed) : "";
  },
  get_save_filename: (g, _f, a) => {
    const filter = str(a, 0);
    const fname = str(a, 1);
    const chosen = g.host.getSaveFilename(filter, fname);
    g.input.clearAll();
    const trimmed = chosen.trim();
    return trimmed ? g.files.resolvePath(trimmed) : "";
  },
  show_error: (g, _f, a) => {
    g.dialogs.openError(str(a, 0), flag(a, 1));
  },
  message_background: (g, _f, a) => {
    g.dialogs.background = int(a, 0);
  },
  message_button: (g, _f, a) => {
    g.dialogs.buttonSprite = int(a, 0);
  },
  message_alpha: (g, _f, a) => {
    g.dialogs.alpha = Math.max(0, Math.min(1, num(a, 0)));
  },
  message_text_font: (g, _f, a) => {
    g.dialogs.textFont = { name: str(a, 0), size: int(a, 1), color: int(a, 2), style: int(a, 3) };
  },
  message_button_font: (g, _f, a) => {
    g.dialogs.buttonFont = { name: str(a, 0), size: int(a, 1), color: int(a, 2), style: int(a, 3) };
  },
  message_mouse_color: (g, _f, a) => {
    g.dialogs.mouseColor = int(a, 0);
  },
  message_position: (g, _f, a) => {
    g.dialogs.posX = int(a, 0);
    g.dialogs.posY = int(a, 1);
  },
  message_size: (g, _f, a) => {
    g.dialogs.width = int(a, 0);
    g.dialogs.height = int(a, 1);
  },
  message_caption: (g, _f, a) => {
    g.dialogs.showCaption = flag(a, 0);
    g.dialogs.caption = str(a, 1);
  },
};

export const globalVars: Record<string, GlobalVar> = {
  error_occurred: {
    get: (g) => (g.errorOccurred ? 1 : 0),
    set: (g, v) => {
      g.errorOccurred = setterBool(v);
    },
  },
  error_last: {
    get: (g) => g.errorLast,
    set: (g, v) => {
      g.errorLast = setterString(v);
    },
  },
};
