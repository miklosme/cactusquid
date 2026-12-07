export interface FlixelGameDefinition {
  readonly folder: string;
  readonly engine: "flixel";
  readonly decompiled: string;
}

export default {
  folder: "hot-throttle",
  engine: "flixel",
  decompiled: "hot-throttle",
} as const satisfies FlixelGameDefinition;
