/**
 * Normalized data model for MMF2 dumps.
 * All structures here are pure data with no filesystem references so the same
 * model feeds both headless tests (loaded via `./node`) and browser builds.
 */

export const OBJ_TYPE = {
  PLAYER: -7,
  KEYBOARD: -6,
  CREATE: -5,
  TIMER: -4,
  GAME: -3,
  SPEAKER: -2,
  SYSTEM: -1,
  QUICK_BACKDROP: 0,
  BACKDROP: 1,
  ACTIVE: 2,
  TEXT: 3,
  COUNTER: 7,
  EXTENSION_BASE: 32,
} as const;

export const OBSTACLE = {
  NONE: 0,
  SOLID: 1,
  PLATFORM: 2,
  LADDER: 3,
} as const;

export const COLLISION_MODE = {
  FINE: 0,
  BOX: 1,
} as const;

export const INK_EFFECT = {
  NONE: 0,
  XOR: 3,
  SUBTRACT: 11,
} as const;

export const MOVEMENT_TYPE = {
  STATIC: 0,
} as const;

export const COUNTER_DISPLAY = {
  HIDDEN: 0,
  NUMBERS: 1,
  VERTICAL_BAR: 2,
  HORIZONTAL_BAR: 3,
  ANIMATION: 4,
  TEXT: 5,
} as const;

export interface FeatureQuery {
  kind: "condition" | "action" | "expression" | "objectType" | "movement" | "inkEffect";
  objectType: number;
  objectTypeName: string;
  num: number;
  name: string;
}

export interface MmfImage {
  handle: number;
  width: number;
  height: number;
  xHotspot: number;
  yHotspot: number;
  actionX: number;
  actionY: number;
  hasAlpha: boolean;
  transparentColor: [number, number, number];
  /** Tightly packed 8-bit RGBA pixels, top-to-bottom. */
  rgba: Uint8Array;
}

export interface MmfSoundInfo {
  handle: number;
  name: string;
  format: string;
  file: string;
}

export interface MmfExtensionInfo {
  handle: number;
  objectType: number;
  name: string;
  filename: string;
}

export interface MmfAnimDirection {
  direction: number;
  minSpeed: number;
  maxSpeed: number;
  repeat: number;
  backTo: number;
  frames: number[];
}

export interface MmfAnimation {
  index: number;
  name: string;
  /** Defined directions by index (0..31). */
  directions: Map<number, MmfAnimDirection>;
  /** Precomputed nearest direction lookup for all 32 directions (0..31). */
  closestDirections: MmfAnimDirection[];
}

export interface MmfMovementDef {
  type: number;
  typeName: string;
  movingAtStart: boolean;
  directionAtStart: number;
}

export interface MmfQuickBackdropProps {
  obstacleType: number;
  collisionMode: number;
  width: number;
  height: number;
  shape: {
    borderSize: number;
    borderColor: [number, number, number];
    shape: number;
    fillType: number; // 0=None, 1=Solid, 2=Gradient, 3=Motif
    color1?: [number, number, number];
    color2?: [number, number, number];
    image?: number;
  };
}

export interface MmfBackdropProps {
  obstacleType: number;
  collisionMode: number;
  width: number;
  height: number;
  image: number;
}

export interface MmfCounterProps {
  initial: number;
  minimum: number;
  maximum: number;
  width: number;
  height: number;
  displayType: number;
  integerDigits: number;
  formatFloat: boolean;
  floatDigits: number;
  useDecimals: boolean;
  decimals: number;
  addNulls: boolean;
  inverse: boolean;
  frames: number[];
}

export interface MmfTextParagraph {
  value: string;
  color: [number, number, number];
}

export interface MmfTextProps {
  width: number;
  height: number;
  paragraphs: MmfTextParagraph[];
}

export interface MmfTextBlitterProps {
  width: number;
  height: number;
  text: string;
  transparentColor: [number, number, number];
  charWidth: number;
  charHeight: number;
  charSpacingX: number;
  charSpacingY: number;
  charOffset: number;
  imageWidth: number;
  imageHeight: number;
  imageOffsetX: number;
  imageOffsetY: number;
  transparent: boolean;
  multiline: boolean;
  wordWrapping: boolean;
  tabWidth: number;
  image: number;
  characterMap: string;
  charTable: [number, number, number, number][];
  margins: { left: number; top: number; right: number; bottom: number };
  horizontalAlign: "Left" | "Center" | "Right";
  verticalAlign: "Top" | "Center" | "Bottom";
  drawVertical?: boolean;
  variableWidth?: boolean;
  edgeFade?: boolean;
  balloon?: boolean;
  animationType?: number;
}

export interface MmfListProps {
  width: number;
  height: number;
  hideOnStart: boolean;
  oneBasedIndex: boolean;
  lines: string[];
}

export interface MmfParserProps {
  initialString: string;
  caseSensitive: boolean;
  wildcardSearch: boolean;
}

export interface MmfObjectDef {
  handle: number;
  name: string;
  objectType: number;
  objectTypeName: string;
  isExtension: boolean;
  extensionName: string | null;
  inkEffect: number;
  inkEffectParam: number;
  transparent: boolean;
  visibleAtStart: boolean;
  scrollingIndependent: boolean;
  collisionBox: boolean;
  neverSleep?: boolean;
  manualSleep?: boolean;
  neverKill?: boolean;
  canSleep?: boolean;
  canKill?: boolean;
  qualifiers: number[];
  movements: MmfMovementDef[];
  alterableValues: number[];
  alterableFlags: number;
  animations: Map<number, MmfAnimation>;
  quickBackdrop?: MmfQuickBackdropProps;
  backdrop?: MmfBackdropProps;
  counter?: MmfCounterProps;
  text?: MmfTextProps;
  txtblt?: MmfTextBlitterProps;
  kclist?: MmfListProps;
  parser?: MmfParserProps;
}

export interface MmfLayerDef {
  index: number;
  name: string;
  visible: boolean;
  toHide: boolean;
  xCoefficient: number;
  yCoefficient: number;
  wrapHorizontally: boolean;
  wrapVertically: boolean;
}

export interface MmfFrameInstanceDef {
  handle: number;
  objectInfo: number;
  x: number;
  y: number;
  parentType: number;
  layer: number;
}

export interface MmfQualifierDef {
  objectInfo: number;
  objectType: number;
  qualifierId: number;
  name: string;
  members: number[];
}

export interface MmfExpressionToken {
  objectType: number;
  objectTypeName?: string;
  num: number;
  name: string;
  value?: number | string;
  objectInfo?: number;
  index?: number;
}

export interface MmfPositionParam {
  objectInfoParent: number;
  typeParent: number;
  flagsRaw: number;
  directionFlag: boolean;
  actionPoint: boolean;
  initialDirection: boolean;
  defaultDirection: boolean;
  x: number;
  y: number;
  direction: number;
  layer: number;
}

export type MmfParameter =
  | { code: 1; codeName: "OBJECT"; objectInfo: number; objectType: number }
  | { code: 6; codeName: "SAMPLE"; handle: number; name: string }
  | { code: 10; codeName: "SHORT"; value: number }
  | { code: 14; codeName: "KEY"; key: number }
  | { code: 16; codeName: "POSITION"; position: MmfPositionParam }
  | { code: 22; codeName: "EXPRESSION"; comparison: number; tokens: MmfExpressionToken[] }
  | { code: 23; codeName: "COMPARISON"; comparison: number; tokens: MmfExpressionToken[] }
  | { code: 25; codeName: "BUFFER4"; value: number }
  | { code: 27; codeName: "SAMLOOP"; comparison: number; tokens: MmfExpressionToken[] }
  | { code: 29; codeName: "NEWDIRECTION"; value: number }
  | { code: 38; codeName: "GROUP"; id: number; name: string; inactive: boolean }
  | { code: 39; codeName: "GROUPPOINTER"; pointer: number; id: number }
  | { code: 45; codeName: "EXPSTRING"; comparison: number; tokens: MmfExpressionToken[] }
  | { code: 50; codeName: "ALTERABLEVALUE"; value: number }
  | { code: -1; codeName: "UNKNOWN"; rawCode: number; rawCodeName: string; raw: Record<string, unknown> };

export interface MmfCondition {
  objectType: number;
  objectTypeName: string;
  num: number;
  name: string;
  objectInfo: number;
  isQualifier: boolean;
  always: boolean;
  negated: boolean;
  parameters: MmfParameter[];
}

export interface MmfAction {
  objectType: number;
  objectTypeName: string;
  num: number;
  name: string;
  objectInfo: number;
  isQualifier: boolean;
  parameters: MmfParameter[];
}

export interface MmfEventGroup {
  identifier: number;
  conditions: MmfCondition[];
  actions: MmfAction[];
}

export interface MmfFrameData {
  index: number;
  handle: number;
  name: string;
  width: number;
  height: number;
  virtualWidth: number;
  virtualHeight: number;
  backgroundColor: [number, number, number];
  timedMovements: boolean;
  movementTimerBase: number;
  totalCollisionMask?: boolean;
  layers: MmfLayerDef[];
  instances: MmfFrameInstanceDef[];
  qualifiers: MmfQualifierDef[];
  eventGroups: MmfEventGroup[];
}

export interface MmfGameData {
  name: string;
  windowWidth: number;
  windowHeight: number;
  frameRate: number;
  samplesOverFrames: boolean;
  samplesWhenNotFocused?: boolean;
  extensions: Map<number, MmfExtensionInfo>;
  objects: Map<number, MmfObjectDef>;
  images: Map<number, MmfImage>;
  sounds: Map<number, MmfSoundInfo>;
  frames: MmfFrameData[];
}
