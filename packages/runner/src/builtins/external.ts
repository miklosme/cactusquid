import type { Builtin } from "../interp.ts";
import { GmlError, gmRound, toInt, type Value } from "../values.ts";

const str = (a: Value[], i: number): string => {
  const v = a[i] ?? "";
  if (typeof v !== "string") throw new GmlError(`Expected a string, got ${v}`);
  return v;
};

export const functions: Record<string, Builtin> = {
  external_define: (g, _f, a) => {
    if (a.length < 5) throw new GmlError(`external_define expects at least 5 arguments, got ${a.length}`);
    const dll = str(a, 0);
    const fn = str(a, 1);
    const callConv = gmRound(toInt(a[2] ?? 0));
    const resType = gmRound(toInt(a[3] ?? 0));
    const argCount = gmRound(toInt(a[4] ?? 0));
    if (a.length !== 5 + argCount) {
      throw new GmlError(`external_define(${dll}, ${fn}) expects ${5 + argCount} arguments, got ${a.length}`);
    }
    const argTypes = a.slice(5).map((v) => gmRound(toInt(v)));
    return g.externals.define(dll, fn, callConv, resType, argTypes);
  },

  external_call: (g, _f, a) => {
    if (a.length < 1) return 0;
    const id = toInt(a[0] ?? 0);
    return g.externals.call(id, a.slice(1));
  },

  external_free: (g, _f, a) => {
    g.externals.free(str(a, 0));
    return 0;
  },

  window_handle: () => {
    // Web canvas has no Win32 HWND; return a non-zero dummy handle for DLL init calls (e.g. bgm_Init, sxms_init).
    return 1;
  },
};

export const constants: [string, Value][] = [
  ["dll_cdecl", 0],
  ["dll_stdcall", 1],
  ["ty_real", 0],
  ["ty_string", 1],
];
