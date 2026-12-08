export interface MmfGameDefinition {
  readonly folder: string;
  readonly engine: "mmf2";
  readonly decompiled: string;
}

export default {
  folder: "dungeon",
  engine: "mmf2",
  decompiled: "dungeon",
} as const satisfies MmfGameDefinition;
