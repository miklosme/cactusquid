import { NotImplemented } from "./errors.ts";

/**
 * MMF2 runtime value representation.
 * Distinguishes integers from floating-point numbers so `/` and `mod` match MMF2's
 * integer-vs-float arithmetic rules (C-style truncation toward zero when both operands
 * are integers, returning 0 on division/modulo by zero).
 */
export type MmfValue =
  | { kind: "int"; value: number }
  | { kind: "float"; value: number }
  | { kind: "string"; value: string };

export function mmfInt(value: number): MmfValue {
  return { kind: "int", value: Math.trunc(value) | 0 };
}

export function mmfFloat(value: number): MmfValue {
  return { kind: "float", value };
}

export function mmfString(value: string): MmfValue {
  return { kind: "string", value };
}

export function toNumber(v: MmfValue): number {
  if (v.kind === "string") {
    const n = Number(v.value);
    return Number.isFinite(n) ? n : 0;
  }
  return v.value;
}

export function toInt(v: MmfValue): number {
  return Math.trunc(toNumber(v));
}

export function toStringVal(v: MmfValue): string {
  if (v.kind === "string") return v.value;
  return String(v.value);
}

export function isFloat(v: MmfValue): boolean {
  return v.kind === "float";
}

export function addValues(a: MmfValue, b: MmfValue): MmfValue {
  if (a.kind === "string" || b.kind === "string") {
    return mmfString(toStringVal(a) + toStringVal(b));
  }
  if (a.kind === "float" || b.kind === "float") {
    return mmfFloat(a.value + b.value);
  }
  return mmfInt(a.value + b.value);
}

export function subValues(a: MmfValue, b: MmfValue): MmfValue {
  if (a.kind === "float" || b.kind === "float") {
    return mmfFloat(toNumber(a) - toNumber(b));
  }
  return mmfInt(toNumber(a) - toNumber(b));
}

export function mulValues(a: MmfValue, b: MmfValue): MmfValue {
  if (a.kind === "float" || b.kind === "float") {
    return mmfFloat(toNumber(a) * toNumber(b));
  }
  return mmfInt(toNumber(a) * toNumber(b));
}

/**
 * MMF2 division: returns 0 if either operand is 0; float division if either operand
 * is float; otherwise integer division truncated toward zero.
 */
export function divValues(a: MmfValue, b: MmfValue): MmfValue {
  const va = toNumber(a);
  const vb = toNumber(b);
  if (va === 0 || vb === 0) {
    return a.kind === "float" || b.kind === "float" ? mmfFloat(0) : mmfInt(0);
  }
  if (a.kind === "float" || b.kind === "float") {
    return mmfFloat(va / vb);
  }
  return mmfInt(Math.trunc(va / vb));
}

/**
 * MMF2 modulus: returns 0 if either operand is 0; when both are ints, C remainder
 * `a - b * trunc(a / b)` (matches Anaconda operators.pyx:107 and Chowdren mathcommon.h:25).
 */
export function modValues(a: MmfValue, b: MmfValue): MmfValue {
  const va = toNumber(a);
  const vb = toNumber(b);
  if (va === 0 || vb === 0) {
    return a.kind === "float" || b.kind === "float" ? mmfFloat(0) : mmfInt(0);
  }
  if (a.kind === "float" || b.kind === "float") {
    return mmfFloat(va - vb * Math.floor(va / vb));
  }
  return mmfInt(va - vb * Math.trunc(va / vb));
}

export function negValue(a: MmfValue): MmfValue {
  if (a.kind === "float") return mmfFloat(-a.value);
  return mmfInt(-toNumber(a));
}

/** MMF2 Abs(): preserves int vs float (Chowdren mathcommon.h:190-203). */
export function absValue(a: MmfValue): MmfValue {
  if (a.kind === "float") return mmfFloat(Math.abs(a.value));
  return mmfInt(Math.abs(toNumber(a)));
}

export function ceilValue(a: MmfValue): MmfValue {
  return mmfInt(Math.ceil(toNumber(a)));
}

/**
 * MMF2 comparison codes (from mmfparser/data/chunkloaders/parameters/loaders.py):
 * 0: =, 1: <>, 2: <=, 3: <, 4: >=, 5: >
 */
export function compareValues(op: number, lhs: MmfValue, rhs: MmfValue): boolean {
  if (lhs.kind === "string" && rhs.kind === "string") {
    switch (op) {
      case 0: return lhs.value === rhs.value;
      case 1: return lhs.value !== rhs.value;
      case 2: return lhs.value <= rhs.value;
      case 3: return lhs.value < rhs.value;
      case 4: return lhs.value >= rhs.value;
      case 5: return lhs.value > rhs.value;
      default: throw new NotImplemented(`Comparison operator ${op}`);
    }
  }
  const a = toNumber(lhs);
  const b = toNumber(rhs);
  switch (op) {
    case 0: return a === b;
    case 1: return a !== b;
    case 2: return a <= b;
    case 3: return a < b;
    case 4: return a >= b;
    case 5: return a > b;
    default: throw new NotImplemented(`Comparison operator ${op}`);
  }
}

/** Pack RGB into Win32 COLORREF (R | (G << 8) | (B << 16)), matching MMF2 GetColorAt / SetFrameBackgroundColor. */
export function packColorRef(r: number, g: number, b: number): number {
  return ((r & 0xff) | ((g & 0xff) << 8) | ((b & 0xff) << 16)) >>> 0;
}

/** Unpack Win32 COLORREF into [r, g, b]. */
export function unpackColorRef(colorRef: number): [number, number, number] {
  const c = Math.trunc(colorRef) >>> 0;
  return [c & 0xff, (c >>> 8) & 0xff, (c >>> 16) & 0xff];
}
