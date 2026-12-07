// Minimal faithful implementation of `flash.utils.*`.

import { getClassByName, getClassName } from "../as3.ts";
import { getPlatform } from "../ports.ts";

export function getTimer(): number {
  return Math.floor(getPlatform().nowMs);
}

export function getDefinitionByName(name: string): any {
  return getClassByName(name);
}

export function getQualifiedClassName(value: any): string {
  return getClassName(value);
}

export class ByteArray {
  readonly bytes: Uint8Array;
  position = 0;

  constructor(bytes?: Uint8Array) {
    this.bytes = bytes ?? new Uint8Array(0);
  }

  get length(): number {
    return this.bytes.length;
  }

  toString(): string {
    return new TextDecoder("utf-8").decode(this.bytes);
  }
}
