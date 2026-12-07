import type { Builtin } from "../interp.ts";
import { gmString, toInt, toNumber, truthy, type Value } from "../values.ts";

const int = (a: Value[], i: number): number => toInt(a[i] ?? 0);
const num = (a: Value[], i: number): number => toNumber(a[i] ?? 0);
const flag = (a: Value[], i: number): boolean => truthy(a[i] ?? 0);
const str = (a: Value[], i: number): string => gmString(a[i] ?? "");

export const functions: Record<string, Builtin> = {
  show_message: (g, _f, a) => {
    g.dialogs.openMessage(str(a, 0));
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
  message_input_font: (g, _f, a) => {
    g.dialogs.inputFont = { name: str(a, 0), size: int(a, 1), color: int(a, 2), style: int(a, 3) };
  },
  message_text_charset: (g, _f, a) => {
    const type = int(a, 0);
    const charset = int(a, 1);
    if (type === 0) g.dialogs.textCharset = charset;
    else if (type === 1) g.dialogs.buttonCharset = charset;
    else if (type === 2) g.dialogs.inputCharset = charset;
  },
  message_mouse_color: (g, _f, a) => {
    g.dialogs.mouseColor = int(a, 0);
  },
  message_input_color: (g, _f, a) => {
    g.dialogs.inputColor = int(a, 0);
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
