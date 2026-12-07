// ActionScript 3 runtime helpers for translated AS3 code.

/** AS3 `int(x)` conversion: 32-bit signed integer truncation. */
export function as3Int(x: unknown): number {
  return (Number(x) | 0);
}

/** AS3 `uint(x)` conversion: 32-bit unsigned integer truncation. */
export function as3Uint(x: unknown): number {
  return (Number(x) >>> 0);
}

/** AS3 `String(x)` conversion, preserving `[class Foo]` for classes. */
export function as3String(x: unknown): string {
  if (x === null) return "null";
  if (x === undefined) return "undefined";
  if (typeof x === "function") {
    // Classes with `static toString()` return `[class Name]`.
    if (Object.prototype.hasOwnProperty.call(x, "toString")) {
      return (x as { toString(): string }).toString();
    }
    return `[class ${x.name || "Function"}]`;
  }
  return String(x);
}

/** AS3 `:String` coercion: `null`/`undefined` stay `null`, other values convert via `as3String`. */
export function as3CoerceString(x: unknown): string | null {
  if (x === null || x === undefined) return null;
  if (typeof x === "string") return x;
  return as3String(x);
}

/** AS3 `x is T` runtime type check. */
export function as3Is(val: unknown, type: unknown): boolean {
  if (val === null || val === undefined) return false;
  if (type === "int") return typeof val === "number" && (val | 0) === val;
  if (type === "uint") return typeof val === "number" && (val >>> 0) === val;
  if (type === Number) return typeof val === "number";
  if (type === String) return typeof val === "string";
  if (type === Boolean) return typeof val === "boolean";
  if (type === Array) return Array.isArray(val);
  if (type === Function) return typeof val === "function";
  if (typeof type === "function") {
    return val instanceof (type as new (...args: unknown[]) => unknown);
  }
  return false;
}

/** AS3 `x as T` runtime cast: returns `x` if `x is T`, otherwise `null`. */
export function as3As<T = any>(val: unknown, type: unknown): T {
  return (as3Is(val, type) ? val : null) as T;
}

// Bound method closure cache: in AS3, referencing `obj.method` without calling it
// returns a bound closure with stable identity (`obj.fn === obj.fn`).
const boundCache = new WeakMap<object, Map<string, (...args: any[]) => any>>();

export function as3Bind(obj: object, methodName: string): (...args: any[]) => any {
  let map = boundCache.get(obj);
  if (!map) {
    map = new Map();
    boundCache.set(obj, map);
  }
  let fn = map.get(methodName);
  if (!fn) {
    const raw = (obj as Record<string, (...args: any[]) => any>)[methodName];
    if (typeof raw !== "function") {
      throw new Error(`as3Bind: ${methodName} is not a function on ${obj.constructor?.name}`);
    }
    fn = raw.bind(obj);
    map.set(methodName, fn);
  }
  return fn;
}

export function as3BindIfFn(obj: any, prop: string): any {
  if (obj != null && typeof obj[prop] === "function") {
    return as3Bind(obj, prop);
  }
  return obj?.[prop];
}

/** AS3 `Array.NUMERIC` / `DESCENDING` / `CASEINSENSITIVE` constants for `sortOn`. */
export const AS3Array: Record<string, number> = {
  CASEINSENSITIVE: 1,
  DESCENDING: 2,
  UNIQUESORT: 4,
  RETURNINDEXEDARRAY: 8,
  NUMERIC: 16,
  ASCENDING: 0,
};

/** AS3 `Array.prototype.sortOn(fieldName, options)`. */
export function as3SortOn(arr: any[], fieldName: string | string[], options: number | number[] = 0): any[] {
  const field = Array.isArray(fieldName) ? fieldName[0]! : fieldName;
  const opts = (Array.isArray(options) ? options[0] : options) || 0;
  const numeric = (opts & 16) !== 0;
  const descending = (opts & 2) !== 0;
  const caseInsensitive = (opts & 1) !== 0;
  arr.sort((a, b) => {
    const va = a?.[field];
    const vb = b?.[field];
    let cmp = 0;
    if (numeric) {
      cmp = Number(va) - Number(vb);
    } else {
      const sa = caseInsensitive ? String(va).toLowerCase() : String(va);
      const sb = caseInsensitive ? String(vb).toLowerCase() : String(vb);
      cmp = sa < sb ? -1 : sa > sb ? 1 : 0;
    }
    return descending ? -cmp : cmp;
  });
  return arr;
}

/**
 * AS3 non-strict global object (used for undeclared identifiers that mxmlc compiled
 * against AVM2's dynamic global scope, e.g. `cactus` in `MenuState`, `i` in `Flame`).
 */
export const as3Global: Record<string, any> = {};

/** Resets `as3Global` between independent game sessions/tests. */
export function resetAs3Global(): void {
  for (const k of Object.keys(as3Global)) delete as3Global[k];
}

export function as3Trace(..._args: unknown[]): void {
  // Silent by default in headless/browser runs; matches Release Flash Player behavior.
}

// Class registry for `getDefinitionByName` and `getQualifiedClassName`.
const nameToClass = new Map<string, any>();
const classToName = new Map<any, string>();

export function registerClass(name: string, ctor: any): void {
  nameToClass.set(name, ctor);
  if (!classToName.has(ctor)) classToName.set(ctor, name);
}

export function getClassByName(name: string): any {
  const cls = nameToClass.get(name) ?? nameToClass.get(name.replace(/::/g, "."));
  if (!cls) throw new Error(`getDefinitionByName: class "${name}" is not registered`);
  return cls;
}

export function getClassName(val: any): string {
  const ctor = typeof val === "function" ? val : val?.constructor;
  if (ctor && classToName.has(ctor)) return classToName.get(ctor)!;
  return ctor?.name ?? "Object";
}
