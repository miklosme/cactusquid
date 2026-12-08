import { type CollisionShape, MaskCache, ObstacleIndex } from "./collision.ts";
import { NotImplemented } from "./errors.ts";
import type { MmfRng } from "./rng.ts";
import {
  COLLISION_MODE,
  COUNTER_DISPLAY,
  INK_EFFECT,
  MOVEMENT_TYPE,
  OBJ_TYPE,
  OBSTACLE,
  type MmfAnimDirection,
  type MmfAnimation,
  type MmfGameData,
  type MmfImage,
  type MmfLayerDef,
  type MmfObjectDef,
} from "./types.ts";
import { mmfFloat, mmfInt, toNumber, type MmfValue } from "./value.ts";

/** Supported built-in object types (< 32). Directly backs `supports()`. */
export const SUPPORTED_BUILTIN_OBJECT_TYPES = new Set<number>([
  OBJ_TYPE.QUICK_BACKDROP,
  OBJ_TYPE.BACKDROP,
  OBJ_TYPE.ACTIVE,
  OBJ_TYPE.TEXT,
  OBJ_TYPE.COUNTER,
]);

/** Supported extension object names (objectType >= 32). Directly backs `supports()`. */
export const SUPPORTED_EXTENSIONS = new Set<string>([
  "Layer",
  "txtblt",
  "kclist",
  "parser",
  "kcwctrl",
]);

/** Supported movement types. Directly backs `supports()`. */
export const SUPPORTED_MOVEMENTS = new Set<number>([MOVEMENT_TYPE.STATIC]);

/** Supported ink effects. Directly backs `supports()`. */
export const SUPPORTED_INK_EFFECTS = new Set<number>([
  INK_EFFECT.NONE,
  INK_EFFECT.XOR,
  INK_EFFECT.SUBTRACT,
]);

const ANIM_APPEARING = 3;
const ANIM_STOPPED = 0;

/** Fallback order when a requested built-in animation index is missing on an Active. */
const ANIM_ALIASES: Record<number, number[]> = {
  0: [3, 1, 2],
  1: [2, 0],
  2: [1, 0],
  3: [0, 1, 2],
  4: [0],
  5: [0, 1, 2],
  6: [0, 1, 2],
  7: [1, 2, 0],
  8: [0, 1, 2],
  9: [1, 2, 0],
  10: [0, 1, 2],
  11: [0, 1, 2],
};

export interface TextBlitterRuntimeState {
  text: string;
  charMapLookup: Int32Array;
}

export interface ListRuntimeState {
  lines: string[];
  oneBasedIndex: boolean;
}

export interface CounterRuntimeState {
  value: MmfValue;
  minimum: number;
  maximum: number;
  displayType: number;
}

export interface ActiveRuntimeState {
  direction: number;
  currentAnimIndex: number;
  currentAnim: MmfAnimation | null;
  currentDir: MmfAnimDirection | null;
  oldAnimation: number;
  forcedAnimation: number;
  frameIndex: number;
  loopsLeft: number;
  counter: number;
  stopped: boolean;
}

export class MmfInstance {
  readonly id: number;
  readonly objectInfo: number;
  readonly def: MmfObjectDef;
  readonly objectType: number;
  readonly isBackdrop: boolean;
  layerIndex: number;
  x: number;
  y: number;
  visible: boolean;
  readonly followFrame: boolean;
  destroyed = false;
  /**
   * True while this instance is sleeping (RSFLAG_SLEEPING, stdrt.exe 0x401ef1..0x401f2b).
   * Going to sleep deletes the object's sprite (DelSprite) until waking recreates it (AddSprite, 0x401fa7),
   * so sleeping instances are not drawn and do not participate in sprite or fine-backdrop collisions.
   */
  inactive = false;

  readonly alterableValues: MmfValue[];
  readonly flags: boolean[];

  active: ActiveRuntimeState | null = null;
  counter: CounterRuntimeState | null = null;
  textParagraph = 0;
  txtblt: TextBlitterRuntimeState | null = null;
  kclist: ListRuntimeState | null = null;
  parserString = "";

  private readonly game: MmfGameData;
  private readonly masks: MaskCache;

  constructor(
    id: number,
    def: MmfObjectDef,
    x: number,
    y: number,
    layerIndex: number,
    game: MmfGameData,
    masks: MaskCache,
    rng: MmfRng,
  ) {
    // Validate supported object type, ink effect, and movements.
    if (def.objectType >= OBJ_TYPE.EXTENSION_BASE) {
      if (!def.extensionName || !SUPPORTED_EXTENSIONS.has(def.extensionName)) {
        throw new NotImplemented(`Extension object ${def.extensionName ?? def.objectTypeName} (${def.objectType})`);
      }
    } else if (!SUPPORTED_BUILTIN_OBJECT_TYPES.has(def.objectType)) {
      throw new NotImplemented(`Object type ${def.objectTypeName} (${def.objectType})`);
    }
    if (!SUPPORTED_INK_EFFECTS.has(def.inkEffect)) {
      throw new NotImplemented(`Ink effect ${def.inkEffect}`);
    }
    if (def.inkEffectParam !== 0) {
      throw new NotImplemented(`Ink effect parameter ${def.inkEffectParam} for ink effect ${def.inkEffect}`);
    }
    for (const m of def.movements) {
      if (!SUPPORTED_MOVEMENTS.has(m.type)) {
        throw new NotImplemented(`Movement type ${m.typeName} (${m.type})`);
      }
    }

    this.id = id;
    this.objectInfo = def.handle;
    this.def = def;
    this.objectType = def.objectType;
    this.isBackdrop = def.objectType === OBJ_TYPE.QUICK_BACKDROP || def.objectType === OBJ_TYPE.BACKDROP;
    this.layerIndex = layerIndex;
    this.x = Math.trunc(x);
    this.y = Math.trunc(y);
    this.visible = def.visibleAtStart;
    this.followFrame = !def.scrollingIndependent;
    this.game = game;
    this.masks = masks;

    this.alterableValues = new Array(Math.max(26, def.alterableValues.length));
    for (let i = 0; i < this.alterableValues.length; i++) {
      this.alterableValues[i] = mmfInt(def.alterableValues[i] ?? 0);
    }
    this.flags = new Array(32);
    for (let i = 0; i < 32; i++) {
      this.flags[i] = ((def.alterableFlags >>> i) & 1) !== 0;
    }

    if (def.objectType === OBJ_TYPE.QUICK_BACKDROP) {
      if (!def.quickBackdrop) throw new NotImplemented("QuickBackdrop missing properties");
    } else if (def.objectType === OBJ_TYPE.BACKDROP) {
      if (!def.backdrop) throw new NotImplemented("Backdrop missing properties");
    } else if (def.objectType === OBJ_TYPE.ACTIVE) {
      this.initActive(rng);
    } else if (def.objectType === OBJ_TYPE.TEXT) {
      if (!def.text) throw new NotImplemented("Text object missing properties");
    } else if (def.objectType === OBJ_TYPE.COUNTER) {
      if (!def.counter) throw new NotImplemented("Counter object missing properties");
      this.counter = {
        value: mmfInt(def.counter.initial),
        minimum: def.counter.minimum,
        maximum: def.counter.maximum,
        displayType: def.counter.displayType,
      };
      this.setCounterValue(mmfInt(def.counter.initial));
    } else if (def.extensionName === "txtblt") {
      if (!def.txtblt) throw new NotImplemented("txtblt object missing properties");
      const lookup = new Int32Array(256).fill(-1);
      const mapStr = def.txtblt.characterMap;
      for (let i = 0; i < mapStr.length; i++) {
        const code = mapStr.charCodeAt(i) & 0xff;
        if (lookup[code] === -1) lookup[code] = i;
      }
      this.txtblt = {
        text: def.txtblt.text,
        charMapLookup: lookup,
      };
    } else if (def.extensionName === "kclist") {
      if (!def.kclist) throw new NotImplemented("kclist object missing properties");
      if (def.kclist.hideOnStart) this.visible = false;
      this.kclist = {
        lines: [...def.kclist.lines],
        oneBasedIndex: def.kclist.oneBasedIndex,
      };
    } else if (def.extensionName === "parser") {
      this.parserString = def.parser?.initialString ?? "";
    }
  }

  private resolveAnimation(requested: number): MmfAnimation | null {
    const exact = this.def.animations.get(requested);
    if (exact && exact.directions.size > 0) return exact;
    const aliases = ANIM_ALIASES[requested];
    if (aliases) {
      for (const alt of aliases) {
        const a = this.def.animations.get(alt);
        if (a && a.directions.size > 0) return a;
      }
    }
    for (const a of this.def.animations.values()) {
      if (a.directions.size > 0) return a;
    }
    return null;
  }

  private initActive(rng: MmfRng): void {
    const startIndex = this.def.animations.has(ANIM_APPEARING) ? ANIM_APPEARING : ANIM_STOPPED;
    const anim = this.resolveAnimation(startIndex);
    let direction = 0;
    const mv = this.def.movements[0];
    if (mv && mv.directionAtStart !== 0) {
      direction = rng.pickDirection(mv.directionAtStart);
    }
    const dirData = anim ? (anim.closestDirections[direction & 31] ?? null) : null;
    const loopsLeft = dirData ? (dirData.repeat === 0 ? -1 : dirData.repeat) : 0;
    this.active = {
      direction: direction & 31,
      currentAnimIndex: anim ? anim.index : startIndex,
      currentAnim: anim,
      currentDir: dirData,
      oldAnimation: anim ? anim.index : ANIM_STOPPED,
      forcedAnimation: -1,
      frameIndex: 0,
      loopsLeft,
      counter: 0,
      stopped: false,
    };
  }

  getAlterableValue(index: number): MmfValue {
    if (index < 0) return mmfInt(0);
    return this.alterableValues[index] ?? mmfInt(0);
  }

  setAlterableValue(index: number, val: MmfValue): void {
    if (index < 0) return;
    while (this.alterableValues.length <= index) {
      this.alterableValues.push(mmfInt(0));
    }
    this.alterableValues[index] = val;
  }

  getFlag(index: number): boolean {
    const i = ((Math.trunc(index) % 32) + 32) % 32;
    return this.flags[i] ?? false;
  }

  setFlag(index: number, on: boolean): void {
    const i = ((Math.trunc(index) % 32) + 32) % 32;
    this.flags[i] = on;
  }

  setCounterValue(val: MmfValue): void {
    if (!this.counter) return;
    const num = toNumber(val);
    const clamped = Math.max(this.counter.minimum, Math.min(this.counter.maximum, num));
    if (val.kind === "float" && !Number.isInteger(clamped)) {
      this.counter.value = mmfFloat(clamped);
    } else if (val.kind === "float") {
      this.counter.value = mmfFloat(clamped);
    } else {
      this.counter.value = mmfInt(clamped);
    }
  }

  formatCounterText(): string {
    if (!this.counter || !this.def.counter) return "0";
    const c = this.def.counter;
    const v = this.counter.value;
    if (v.kind === "float") {
      if (!c.formatFloat) {
        return Number.isInteger(v.value) ? String(Math.trunc(v.value)) : String(v.value);
      }
      let s = c.useDecimals ? v.value.toFixed(c.decimals) : v.value.toPrecision(Math.max(1, c.floatDigits));
      if (c.addNulls && !s.includes("e")) {
        const extra = (s.includes("-") ? 1 : 0) + (s.includes("+") ? 1 : 0) + (s.includes(".") ? 1 : 0);
        s = s.padStart(c.floatDigits + extra, "0");
      }
      return s;
    }
    let s = String(Math.trunc(v.kind === "int" ? v.value : Number(v.value) || 0));
    if (c.integerDigits > 0) {
      const neg = s.startsWith("-");
      const digits = neg ? s.slice(1) : s;
      const padded = digits.padStart(c.integerDigits, "0");
      s = (neg ? "-" : "") + (padded.length > c.integerDigits ? padded.slice(padded.length - c.integerDigits) : padded);
    }
    return s;
  }

  getCurrentImage(): MmfImage | null {
    if (this.def.objectType === OBJ_TYPE.BACKDROP && this.def.backdrop) {
      return this.game.images.get(this.def.backdrop.image) ?? null;
    }
    if (this.active && this.active.currentDir) {
      const frames = this.active.currentDir.frames;
      if (frames.length === 0) return null;
      const idx = Math.max(0, Math.min(this.active.frameIndex, frames.length - 1));
      const handle = frames[idx]!;
      return this.game.images.get(handle) ?? null;
    }
    return null;
  }

  getActionPoint(): [number, number] {
    const img = this.getCurrentImage();
    if (!img) return [this.x, this.y];
    return [this.x + (img.actionX - img.xHotspot), this.y + (img.actionY - img.yHotspot)];
  }

  setDirection(dir: number): void {
    if (!this.active) return;
    const d = dir & 31;
    if (this.active.direction === d) return;
    this.active.direction = d;
    if (!this.active.currentAnim) return;
    const newDir = this.active.currentAnim.closestDirections[d] ?? null;
    if (!newDir) return;
    this.active.currentDir = newDir;
    if (newDir.repeat === 0) {
      this.active.loopsLeft = -1;
    } else if (this.active.loopsLeft === 0 || this.active.loopsLeft === -1) {
      this.active.loopsLeft = newDir.repeat;
    }
    if (newDir.frames.length > 0 && this.active.frameIndex >= newDir.frames.length) {
      this.active.frameIndex = Math.min(newDir.backTo, newDir.frames.length - 1);
    }
  }

  forceAnimation(animIndex: number): void {
    if (!this.active) return;
    const resolved = this.resolveAnimation(animIndex);
    if (!resolved) return;
    this.active.forcedAnimation = resolved.index;
    if (this.active.currentAnimIndex === resolved.index) return;
    this.active.currentAnimIndex = resolved.index;
    this.active.currentAnim = resolved;
    const dirData = resolved.closestDirections[this.active.direction & 31] ?? null;
    this.active.currentDir = dirData;
    this.active.loopsLeft = dirData ? (dirData.repeat === 0 ? -1 : dirData.repeat) : 0;
    this.active.frameIndex = 0;
    // Do not reset counter: matches Chowdren active.cpp:61-78 & Anaconda active.pyx:116-142.
  }

  stopAnimation(): void {
    if (this.active) this.active.stopped = true;
  }

  startAnimation(): void {
    if (this.active) this.active.stopped = false;
  }

  /**
   * Advances Active animation counter and frame index for one step.
   * Matches Chowdren `base/objects/active.cpp:225-274` (and `vaud/motion-jump/frame_028.png`):
   *   - If a previously forced finite animation completed on the prior step (`forcedAnimation === -1`
   *     while `currentAnimIndex !== oldAnimation`), reverts to `oldAnimation` frame 0 before advancing
   *     (holding the finished forced animation's last frame for one step, per `active.cpp:227-231,260-268`;
   *      note Anaconda `active.pyx:450-462` reverts synchronously inside `animation_ended()`).
   *   - Advances while `counter > 100`, and returns without overwriting `a.counter` when a
   *     finite animation finishes (`loopsLeft` reaches 0), preserving the pre-overflow counter
   *     for any subsequent `ForceAnimation`.
   */
  updateAnimation(timerMul: number): void {
    const a = this.active;
    if (!a) return;
    if (a.forcedAnimation === -1 && a.currentAnimIndex !== a.oldAnimation) {
      const prev = this.resolveAnimation(a.oldAnimation);
      if (prev) {
        a.currentAnimIndex = prev.index;
        a.currentAnim = prev;
        const dirData = prev.closestDirections[a.direction & 31] ?? null;
        a.currentDir = dirData;
        a.loopsLeft = dirData ? (dirData.repeat === 0 ? -1 : dirData.repeat) : 0;
        a.frameIndex = 0;
      }
    }
    if (a.stopped || !a.currentDir || a.currentDir.frames.length === 0) return;
    if (a.loopsLeft === 0) return;
    const speed = a.currentDir.minSpeed === a.currentDir.maxSpeed
      ? a.currentDir.minSpeed
      : a.currentDir.minSpeed + Math.trunc((a.currentDir.maxSpeed - a.currentDir.minSpeed) / 2);
    let counter = a.counter + Math.trunc(speed * timerMul);
    while (counter > 100) {
      counter -= 100;
      a.frameIndex += 1;
      if (a.frameIndex >= a.currentDir.frames.length) {
        if (a.loopsLeft > 0) a.loopsLeft -= 1;
        if (a.loopsLeft === 0) {
          a.frameIndex = a.currentDir.frames.length - 1;
          if (a.forcedAnimation !== -1) {
            a.forcedAnimation = -1;
          }
          return;
        }
        a.frameIndex = Math.min(a.currentDir.backTo, a.currentDir.frames.length - 1);
      }
    }
    a.counter = counter;
  }

  /** Returns the instance's axis-aligned bounding box in its own coordinate space for sleep/kill checks. */
  getBounds(): { x1: number; y1: number; x2: number; y2: number } {
    if (this.def.objectType === OBJ_TYPE.ACTIVE) {
      const img = this.getCurrentImage();
      if (!img) return { x1: this.x, y1: this.y, x2: this.x, y2: this.y };
      const x1 = this.x - img.xHotspot;
      const y1 = this.y - img.yHotspot;
      return { x1, y1, x2: x1 + img.width, y2: y1 + img.height };
    }
    if (this.def.extensionName === "txtblt" && this.def.txtblt) {
      return {
        x1: this.x,
        y1: this.y,
        x2: this.x + this.def.txtblt.width,
        y2: this.y + this.def.txtblt.height,
      };
    }
    if (this.def.objectType === OBJ_TYPE.TEXT && this.def.text) {
      return {
        x1: this.x,
        y1: this.y,
        x2: this.x + this.def.text.width,
        y2: this.y + this.def.text.height,
      };
    }
    if (this.def.objectType === OBJ_TYPE.COUNTER && this.def.counter) {
      if (this.def.counter.displayType === COUNTER_DISPLAY.NUMBERS) {
        const shape = this.getCollisionShape();
        if (shape) return { x1: shape.x1, y1: shape.y1, x2: shape.x2, y2: shape.y2 };
      }
      return {
        x1: this.x,
        y1: this.y,
        x2: this.x + this.def.counter.width,
        y2: this.y + this.def.counter.height,
      };
    }
    return { x1: this.x, y1: this.y, x2: this.x, y2: this.y };
  }

  /** Builds the current world-space collision shape for this instance. */
  getCollisionShape(): CollisionShape | null {
    if (this.destroyed) return null;
    if (this.def.objectType === OBJ_TYPE.BACKDROP && this.def.backdrop) {
      const img = this.game.images.get(this.def.backdrop.image);
      const w = img ? img.width : this.def.backdrop.width;
      const h = img ? img.height : this.def.backdrop.height;
      const isBox = this.def.backdrop.collisionMode === COLLISION_MODE.BOX || !img;
      return {
        x1: this.x,
        y1: this.y,
        x2: this.x + w,
        y2: this.y + h,
        width: w,
        height: h,
        isBox,
        mask: isBox || !img ? null : this.masks.getMask(img),
      };
    }
    if (this.def.objectType === OBJ_TYPE.QUICK_BACKDROP && this.def.quickBackdrop) {
      const qb = this.def.quickBackdrop;
      if (qb.shape.shape !== 2) {
        throw new NotImplemented(`Collision shape for QuickBackdrop shape ${qb.shape.shape}`);
      }
      if (qb.collisionMode !== COLLISION_MODE.BOX) {
        throw new NotImplemented(`QuickBackdrop collision mode ${qb.collisionMode}`);
      }
      return {
        x1: this.x,
        y1: this.y,
        x2: this.x + qb.width,
        y2: this.y + qb.height,
        width: qb.width,
        height: qb.height,
        isBox: true,
        mask: null,
      };
    }
    if (this.def.objectType === OBJ_TYPE.ACTIVE) {
      const img = this.getCurrentImage();
      if (!img) return null;
      const x1 = this.x - img.xHotspot;
      const y1 = this.y - img.yHotspot;
      const isBox = this.def.collisionBox;
      return {
        x1,
        y1,
        x2: x1 + img.width,
        y2: y1 + img.height,
        width: img.width,
        height: img.height,
        isBox,
        mask: isBox ? null : this.masks.getMask(img),
      };
    }
    if (this.def.objectType === OBJ_TYPE.COUNTER && this.def.counter) {
      switch (this.def.counter.displayType) {
        case COUNTER_DISPLAY.HIDDEN:
          return null;
        case COUNTER_DISPLAY.NUMBERS: {
          const text = this.formatCounterText();
          let w = 0;
          let h = 0;
          for (let i = 0; i < text.length; i++) {
            const img = this.getCounterDigitImage(text[i]!);
            if (img) {
              w += img.width;
              if (img.height > h) h = img.height;
            }
          }
          return { x1: this.x - w, y1: this.y - h, x2: this.x, y2: this.y, width: w, height: h, isBox: true, mask: null };
        }
        default:
          throw new NotImplemented(`Collision shape for Counter display type ${this.def.counter.displayType}`);
      }
    }
    throw new NotImplemented(
      `Collision shape for object type ${this.def.objectTypeName}(${this.def.objectType})`,
    );
  }

  getCounterDigitImage(ch: string): MmfImage | null {
    const frames = this.def.counter?.frames;
    if (!frames) return null;
    let idx = -1;
    if (ch >= "0" && ch <= "9") idx = ch.charCodeAt(0) - 48;
    else if (ch === "-") idx = 10;
    else if (ch === "+") idx = 11;
    else if (ch === ".") idx = 12;
    else if (ch === "e" || ch === "E") idx = 13;
    if (idx < 0 || idx >= frames.length) return null;
    return this.game.images.get(frames[idx]!) ?? null;
  }
}

export class MmfLayer {
  readonly index: number;
  readonly name: string;
  visible: boolean;
  xCoefficient: number;
  yCoefficient: number;
  readonly backInstances: MmfInstance[] = [];
  readonly instances: MmfInstance[] = [];
  readonly obstacles = new ObstacleIndex();

  constructor(def: MmfLayerDef) {
    if (def.wrapHorizontally || def.wrapVertically) {
      throw new NotImplemented(`Layer wrapping (horizontal=${def.wrapHorizontally}, vertical=${def.wrapVertically})`);
    }
    this.index = def.index;
    this.name = def.name;
    this.visible = def.visible;
    this.xCoefficient = def.xCoefficient;
    this.yCoefficient = def.yCoefficient;
  }

  addInstance(inst: MmfInstance): void {
    if (inst.isBackdrop) {
      this.backInstances.push(inst);
      const obs = inst.def.backdrop?.obstacleType ?? inst.def.quickBackdrop?.obstacleType ?? OBSTACLE.NONE;
      switch (obs) {
        case OBSTACLE.NONE:
          break;
        case OBSTACLE.SOLID: {
          const shape = inst.getCollisionShape();
          if (shape) this.obstacles.add(shape);
          break;
        }
        default:
          throw new NotImplemented(`Backdrop obstacle type ${obs}`);
      }
    } else {
      this.instances.push(inst);
    }
  }

  removeInstance(inst: MmfInstance): void {
    const arr = inst.isBackdrop ? this.backInstances : this.instances;
    const idx = arr.indexOf(inst);
    if (idx >= 0) arr.splice(idx, 1);
  }
}
