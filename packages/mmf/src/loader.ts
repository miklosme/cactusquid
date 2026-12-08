import { NotImplemented } from "./errors.ts";
import {
  type MmfAction,
  type MmfAnimDirection,
  type MmfAnimation,
  type MmfCondition,
  type MmfEventGroup,
  type MmfExpressionToken,
  type MmfExtensionInfo,
  type MmfFrameData,
  type MmfGameData,
  type MmfImage,
  type MmfObjectDef,
  type MmfParameter,
  type MmfSoundInfo,
} from "./types.ts";

/** Raw JSON bundle passed to `parseMmfDump` (filesystem-independent). */
export interface RawMmfDump {
  game: Record<string, unknown>;
  objects: Record<string, unknown>[];
  imagesIndex: Record<string, unknown>[];
  imagePixels: Map<number, { width: number; height: number; data: Uint8Array }>;
  soundsIndex: Record<string, unknown>[];
  frames: {
    frame: Record<string, unknown>;
    events: Record<string, unknown>;
  }[];
}

function asRGB(v: unknown, fallback: [number, number, number] = [0, 0, 0]): [number, number, number] {
  if (Array.isArray(v) && v.length >= 3) {
    return [Number(v[0]) & 0xff, Number(v[1]) & 0xff, Number(v[2]) & 0xff];
  }
  return fallback;
}

/**
 * Precomputes the nearest defined animation direction for every direction 0..31.
 * Matches mmfparser/data/chunkloaders/objects.pyx:getClosestDirection (forward wins ties).
 */
export function computeClosestDirections(directions: Map<number, MmfAnimDirection>): MmfAnimDirection[] {
  const result: MmfAnimDirection[] = new Array(32);
  if (directions.size === 0) return result;
  for (let dir = 0; dir < 32; dir++) {
    const exact = directions.get(dir);
    if (exact) {
      result[dir] = exact;
      continue;
    }
    let backPos = dir;
    let backDist = 0;
    let backDir: MmfAnimDirection | undefined;
    while (backDist < 32) {
      backPos = (backPos - 1) & 31;
      backDist++;
      backDir = directions.get(backPos);
      if (backDir) break;
    }
    let fwdPos = dir;
    let fwdDist = 0;
    let fwdDir: MmfAnimDirection | undefined;
    while (fwdDist < 32) {
      fwdPos = (fwdPos + 1) & 31;
      fwdDist++;
      fwdDir = directions.get(fwdPos);
      if (fwdDir) break;
    }
    result[dir] = (backDist >= fwdDist ? fwdDir : backDir) ?? [...directions.values()][0]!;
  }
  return result;
}

function parseTokens(rawTokens: unknown): MmfExpressionToken[] {
  if (!Array.isArray(rawTokens)) return [];
  return rawTokens.map((t) => {
    const o = t as Record<string, unknown>;
    return {
      objectType: Number(o.object_type),
      objectTypeName: typeof o.object_type_name === "string" ? o.object_type_name : undefined,
      num: Number(o.num),
      name: String(o.name ?? ""),
      value: typeof o.value === "number" || typeof o.value === "string" ? o.value : undefined,
      objectInfo: typeof o.object_info === "number" ? o.object_info : undefined,
      index: typeof o.index === "number" ? o.index : undefined,
    };
  });
}

function parseParameter(raw: Record<string, unknown>): MmfParameter {
  const code = Number(raw.code);
  const codeName = String(raw.code_name ?? "");
  switch (code) {
    case 1:
      return {
        code: 1,
        codeName: "OBJECT",
        objectInfo: Number(raw.object_info),
        objectType: Number(raw.object_type),
      };
    case 6:
      return {
        code: 6,
        codeName: "SAMPLE",
        handle: Number(raw.handle),
        name: String(raw.name ?? ""),
      };
    case 10:
      return { code: 10, codeName: "SHORT", value: Number(raw.value) };
    case 14:
      return { code: 14, codeName: "KEY", key: Number(raw.key) };
    case 16: {
      const pos = (raw.position ?? {}) as Record<string, unknown>;
      const flags = (pos.flags ?? {}) as Record<string, unknown>;
      const directionFlag = Boolean(flags.Direction);
      const actionPoint = Boolean(flags.Action);
      const initialDirection = Boolean(flags.InitialDirection);
      const defaultDirection = Boolean(flags.DefaultDirection);
      const flagsRaw =
        typeof pos.flags_raw === "number"
          ? pos.flags_raw
          : (directionFlag ? 1 : 0) |
            (actionPoint ? 2 : 0) |
            (initialDirection ? 4 : 0) |
            (defaultDirection ? 8 : 0);
      return {
        code: 16,
        codeName: "POSITION",
        position: {
          objectInfoParent: Number(pos.object_info_parent ?? 0xffff),
          typeParent: Number(pos.type_parent ?? 0),
          flagsRaw,
          directionFlag,
          actionPoint,
          initialDirection,
          defaultDirection,
          x: Number(pos.x ?? 0),
          y: Number(pos.y ?? 0),
          direction: Number(pos.direction ?? 0),
          layer: Number(pos.layer ?? 0),
        },
      };
    }
    case 22:
      return {
        code: 22,
        codeName: "EXPRESSION",
        comparison: Number(raw.comparison ?? 0),
        tokens: parseTokens(raw.tokens),
      };
    case 23:
      return {
        code: 23,
        codeName: "COMPARISON",
        comparison: Number(raw.comparison ?? 0),
        tokens: parseTokens(raw.tokens),
      };
    case 25:
      return { code: 25, codeName: "BUFFER4", value: Number(raw.value ?? 0) };
    case 27:
      return {
        code: 27,
        codeName: "SAMLOOP",
        comparison: Number(raw.comparison ?? 0),
        tokens: parseTokens(raw.tokens),
      };
    case 29:
      return { code: 29, codeName: "NEWDIRECTION", value: Number(raw.value ?? 0) };
    case 38: {
      const flags = (raw.flags ?? {}) as Record<string, unknown>;
      return {
        code: 38,
        codeName: "GROUP",
        id: Number(raw.id ?? 0),
        name: String(raw.name ?? ""),
        inactive: Boolean(flags.Inactive),
      };
    }
    case 39:
      return {
        code: 39,
        codeName: "GROUPPOINTER",
        pointer: Number(raw.pointer ?? 0),
        id: Number(raw.id ?? 0),
      };
    case 45:
      return {
        code: 45,
        codeName: "EXPSTRING",
        comparison: Number(raw.comparison ?? 0),
        tokens: parseTokens(raw.tokens),
      };
    case 50:
      return { code: 50, codeName: "ALTERABLEVALUE", value: Number(raw.value ?? 0) };
    default:
      throw new NotImplemented(`Event parameter code ${code} (${codeName})`);
  }
}

function parseCondition(raw: Record<string, unknown>): MmfCondition {
  const flags = (raw.flags ?? {}) as Record<string, unknown>;
  const otherFlags = (raw.other_flags ?? {}) as Record<string, unknown>;
  const params = Array.isArray(raw.parameters)
    ? raw.parameters.map((p) => parseParameter(p as Record<string, unknown>))
    : [];
  return {
    objectType: Number(raw.object_type),
    objectTypeName: String(raw.object_type_name ?? ""),
    num: Number(raw.num),
    name: String(raw.name ?? ""),
    objectInfo: Number(raw.object_info ?? 0),
    isQualifier: Boolean(raw.is_qualifier),
    always: Boolean(flags.Always),
    negated: Boolean(otherFlags.Not),
    parameters: params,
  };
}

function parseAction(raw: Record<string, unknown>): MmfAction {
  const params = Array.isArray(raw.parameters)
    ? raw.parameters.map((p) => parseParameter(p as Record<string, unknown>))
    : [];
  return {
    objectType: Number(raw.object_type),
    objectTypeName: String(raw.object_type_name ?? ""),
    num: Number(raw.num),
    name: String(raw.name ?? ""),
    objectInfo: Number(raw.object_info ?? 0),
    isQualifier: Boolean(raw.is_qualifier),
    parameters: params,
  };
}

function parseObject(raw: Record<string, unknown>): MmfObjectDef {
  const handle = Number(raw.handle);
  const objectType = Number(raw.object_type);
  const objectTypeName = String(raw.object_type_name ?? "");
  const isExtension = Boolean(raw.is_extension);
  const props = (raw.properties ?? {}) as Record<string, unknown>;
  const flags = (props.flags ?? {}) as Record<string, unknown>;
  const newFlags = (props.new_flags ?? {}) as Record<string, unknown>;
  const preferences = (props.preferences ?? {}) as Record<string, unknown>;

  const qualifiers: number[] = [];
  if (Array.isArray(props.qualifiers)) {
    for (const q of props.qualifiers as Record<string, unknown>[]) {
      qualifiers.push(Number(q.id));
    }
  }

  const movements = Array.isArray(props.movements)
    ? (props.movements as Record<string, unknown>[]).map((m) => ({
        type: Number(m.type ?? 0),
        typeName: String(m.type_name ?? "Static"),
        movingAtStart: Boolean(m.moving_at_start ?? true),
        directionAtStart: Number(m.direction_at_start ?? 0),
      }))
    : [];

  const alterableValues = Array.isArray(props.alterable_values)
    ? (props.alterable_values as unknown[]).map((v) => Number(v))
    : [];
  const alterableFlags = Number(props.alterable_flags ?? 0);

  const animations = new Map<number, MmfAnimation>();
  if (props.animations && typeof props.animations === "object") {
    for (const rawAnim of Object.values(props.animations as Record<string, unknown>)) {
      const a = rawAnim as Record<string, unknown>;
      const animIndex = Number(a.index);
      const directions = new Map<number, MmfAnimDirection>();
      if (a.directions && typeof a.directions === "object") {
        for (const rawDir of Object.values(a.directions as Record<string, unknown>)) {
          const d = rawDir as Record<string, unknown>;
          const dirIndex = Number(d.direction);
          directions.set(dirIndex, {
            direction: dirIndex,
            minSpeed: Number(d.min_speed ?? 0),
            maxSpeed: Number(d.max_speed ?? 0),
            repeat: Number(d.repeat ?? 1),
            backTo: Number(d.back_to ?? 0),
            frames: Array.isArray(d.frames) ? (d.frames as unknown[]).map(Number) : [],
          });
        }
      }
      animations.set(animIndex, {
        index: animIndex,
        name: String(a.name ?? ""),
        directions,
        closestDirections: computeClosestDirections(directions),
      });
    }
  }

  const ext = props.extension as Record<string, unknown> | undefined;
  const extensionName = ext && typeof ext.extension_name === "string" ? ext.extension_name : null;

  const def: MmfObjectDef = {
    handle,
    name: String(raw.name ?? ""),
    objectType,
    objectTypeName,
    isExtension,
    extensionName,
    inkEffect: Number(raw.ink_effect ?? 0),
    inkEffectParam: Number(raw.ink_effect_param ?? 0),
    transparent: Boolean(raw.transparent ?? true),
    visibleAtStart: props.new_flags ? Boolean(newFlags.VisibleAtStart) : true,
    scrollingIndependent: Boolean(flags.ScrollingIndependent),
    collisionBox: Boolean(newFlags.CollisionBox),
    neverSleep: Boolean(flags.NeverSleep),
    manualSleep: Boolean(flags.ManualSleep),
    neverKill: Boolean(flags.NeverKill),
    canSleep: props.preferences ? Boolean(preferences.Sleep) : objectType === 2,
    canKill: props.preferences ? Boolean(preferences.Kill) : objectType === 2,
    qualifiers,
    movements,
    alterableValues,
    alterableFlags,
    animations,
  };

  if (objectType === 0) {
    const shape = (props.shape ?? {}) as Record<string, unknown>;
    def.quickBackdrop = {
      obstacleType: Number(props.obstacle_type ?? 0),
      collisionMode: Number(props.collision_mode ?? 1),
      width: Number(props.width ?? 0),
      height: Number(props.height ?? 0),
      shape: {
        borderSize: Number(shape.border_size ?? 0),
        borderColor: asRGB(shape.border_color),
        shape: Number(shape.shape ?? 2),
        fillType: Number(shape.fill_type ?? 0),
        color1: shape.color1 ? asRGB(shape.color1) : undefined,
        color2: shape.color2 ? asRGB(shape.color2) : undefined,
        image: typeof shape.image === "number" ? shape.image : undefined,
      },
    };
  } else if (objectType === 1) {
    def.backdrop = {
      obstacleType: Number(props.obstacle_type ?? 0),
      collisionMode: Number(props.collision_mode ?? 0),
      width: Number(props.width ?? 0),
      height: Number(props.height ?? 0),
      image: Number(props.image ?? -1),
    };
  } else if (objectType === 7) {
    const counter = (props.counter ?? {}) as Record<string, unknown>;
    const counters = (props.counters ?? {}) as Record<string, unknown>;
    def.counter = {
      initial: Number(counter.initial ?? 0),
      minimum: Number(counter.minimum ?? -999999999),
      maximum: Number(counter.maximum ?? 999999999),
      width: Number(counters.width ?? 0),
      height: Number(counters.height ?? 0),
      displayType: Number(counters.display_type ?? 0),
      integerDigits: Number(counters.integer_digits ?? 0),
      formatFloat: Boolean(counters.format_float),
      floatDigits: Number(counters.float_digits ?? 1),
      useDecimals: Boolean(counters.use_decimals),
      decimals: Number(counters.decimals ?? 0),
      addNulls: Boolean(counters.add_nulls),
      inverse: Boolean(counters.inverse),
      frames: Array.isArray(counters.frames) ? (counters.frames as unknown[]).map(Number) : [],
    };
  } else if (objectType === 3) {
    const text = (props.text ?? {}) as Record<string, unknown>;
    const rawParas = Array.isArray(text.paragraphs) ? (text.paragraphs as Record<string, unknown>[]) : [];
    def.text = {
      width: Number(text.width ?? 0),
      height: Number(text.height ?? 0),
      paragraphs: rawParas.map((p) => ({
        value: String(p.value ?? ""),
        color: asRGB(p.color),
      })),
    };
  } else if (extensionName === "txtblt" && ext?.decoded) {
    const d = ext.decoded as Record<string, unknown>;
    const charSize = (d.char_size as number[] | undefined) ?? [8, 16];
    const charSpacing = (d.char_spacing as number[] | undefined) ?? [0, 0];
    const imageSize = (d.image_size as number[] | undefined) ?? [128, 96];
    const imageOffset = (d.image_offset as number[] | undefined) ?? [0, 0];
    const tFlags = (d.flags ?? {}) as Record<string, unknown>;
    const margins = (d.margins ?? {}) as Record<string, unknown>;
    const hAlign = String(d.horizontal_align ?? "Left");
    const vAlign = String(d.vertical_align ?? "Top");
    def.txtblt = {
      width: Number(d.width ?? 0),
      height: Number(d.height ?? 0),
      text: String(d.text ?? ""),
      transparentColor: asRGB(d.transparent_color),
      charWidth: Number(charSize[0] ?? 8),
      charHeight: Number(charSize[1] ?? 16),
      charSpacingX: Number(charSpacing[0] ?? 0),
      charSpacingY: Number(charSpacing[1] ?? 0),
      charOffset: Number(d.char_offset ?? 0),
      imageWidth: Number(imageSize[0] ?? 128),
      imageHeight: Number(imageSize[1] ?? 96),
      imageOffsetX: Number(imageOffset[0] ?? 0),
      imageOffsetY: Number(imageOffset[1] ?? 0),
      transparent: Boolean(tFlags.Transparent ?? true),
      multiline: Boolean(tFlags.Multiline ?? false),
      wordWrapping: Boolean(tFlags.WordWrapping ?? false),
      tabWidth: Number(d.tab_width ?? 4),
      image: Number(d.image ?? -1),
      characterMap: String(d.character_map ?? ""),
      charTable: Array.isArray(d.char_table)
        ? (d.char_table as number[][]).map((e) => [
            Number(e[0] ?? 0),
            Number(e[1] ?? 0),
            Number(e[2] ?? 0),
            Number(e[3] ?? 0),
          ])
        : [],
      margins: {
        left: Number(margins.left ?? 0),
        top: Number(margins.top ?? 0),
        right: Number(margins.right ?? 0),
        bottom: Number(margins.bottom ?? 0),
      },
      horizontalAlign: hAlign === "Center" || hAlign === "Right" ? hAlign : "Left",
      verticalAlign: vAlign === "Center" || vAlign === "Bottom" ? vAlign : "Top",
      drawVertical: Boolean(tFlags.DrawVertical),
      variableWidth: Boolean(tFlags.VariableWidth),
      edgeFade: Boolean(tFlags.EdgeFade),
      balloon: Boolean(tFlags.Balloon),
      animationType: Number(d.animation_type ?? 0),
    };
  } else if (extensionName === "kclist" && ext?.decoded) {
    const d = ext.decoded as Record<string, unknown>;
    const lFlags = (d.flags ?? {}) as Record<string, unknown>;
    def.kclist = {
      width: Number(d.width ?? 0),
      height: Number(d.height ?? 0),
      hideOnStart: Boolean(lFlags.HideOnStart),
      oneBasedIndex: Boolean(d.one_based_index ?? true),
      lines: Array.isArray(d.lines) ? (d.lines as unknown[]).map(String) : [],
    };
  } else if (extensionName === "parser" && ext?.decoded) {
    const d = ext.decoded as Record<string, unknown>;
    def.parser = {
      initialString: String(d.initial_string ?? ""),
      caseSensitive: Boolean(d.case_sensitive),
      wildcardSearch: Boolean(d.wildcard_search),
    };
  }

  return def;
}

/** Converts an in-memory raw dump bundle into the normalized `MmfGameData` model. */
export function parseMmfDump(raw: RawMmfDump): MmfGameData {
  const app = (raw.game.application ?? {}) as Record<string, unknown>;
  const header = (app.header ?? {}) as Record<string, unknown>;
  const newFlags = (header.new_flags ?? {}) as Record<string, unknown>;

  const extensions = new Map<number, MmfExtensionInfo>();
  const extSection = (app.extensions ?? {}) as Record<string, unknown>;
  if (Array.isArray(extSection.items)) {
    for (const item of extSection.items as Record<string, unknown>[]) {
      const objectType = Number(item.object_type);
      extensions.set(objectType, {
        handle: Number(item.handle),
        objectType,
        name: String(item.name ?? ""),
        filename: String(item.filename ?? ""),
      });
    }
  }

  const objects = new Map<number, MmfObjectDef>();
  for (const rawObj of raw.objects) {
    const def = parseObject(rawObj);
    objects.set(def.handle, def);
  }

  const images = new Map<number, MmfImage>();
  for (const meta of raw.imagesIndex) {
    const handle = Number(meta.handle);
    const px = raw.imagePixels.get(handle);
    if (!px) continue;
    images.set(handle, {
      handle,
      width: px.width,
      height: px.height,
      xHotspot: Number(meta.x_hotspot ?? 0),
      yHotspot: Number(meta.y_hotspot ?? 0),
      actionX: Number(meta.action_x ?? 0),
      actionY: Number(meta.action_y ?? 0),
      hasAlpha: Boolean(meta.has_alpha),
      transparentColor: asRGB(meta.transparent_color),
      rgba: px.data,
    });
  }

  const sounds = new Map<number, MmfSoundInfo>();
  for (const s of raw.soundsIndex) {
    const handle = Number(s.handle);
    sounds.set(handle, {
      handle,
      name: String(s.name ?? ""),
      format: String(s.format ?? ""),
      file: String(s.file ?? ""),
    });
  }

  const frames: MmfFrameData[] = raw.frames.map(({ frame, events }) => {
    const fHeader = (frame.header ?? {}) as Record<string, unknown>;
    const fFlags = (fHeader.flags ?? {}) as Record<string, unknown>;
    const vRect = (frame.virtual_rect ?? {}) as Record<string, unknown>;
    const width = Number(fHeader.width ?? 320);
    const height = Number(fHeader.height ?? 240);
    const vLeft = Number(vRect.left ?? 0);
    const vTop = Number(vRect.top ?? 0);
    const vRight = Number(vRect.right ?? width);
    const vBottom = Number(vRect.bottom ?? height);

    const layers = Array.isArray(frame.layers)
      ? (frame.layers as Record<string, unknown>[]).map((l, idx) => {
          const lFlags = (l.flags ?? {}) as Record<string, unknown>;
          return {
            index: Number(l.index ?? idx),
            name: String(l.name ?? ""),
            visible: !Boolean(lFlags.ToHide),
            toHide: Boolean(lFlags.ToHide),
            xCoefficient: Number(l.x_coefficient ?? 1),
            yCoefficient: Number(l.y_coefficient ?? 1),
            wrapHorizontally: Boolean(lFlags.WrapHorizontally),
            wrapVertically: Boolean(lFlags.WrapVertically),
          };
        })
      : [];

    // Keep the recorded instance array order verbatim (not sorted by handle).
    const instances = Array.isArray(frame.instances)
      ? (frame.instances as Record<string, unknown>[]).map((inst) => ({
          handle: Number(inst.handle),
          objectInfo: Number(inst.object_info),
          x: Number(inst.x ?? 0),
          y: Number(inst.y ?? 0),
          parentType: Number(inst.parent_type ?? 0),
          layer: Number(inst.layer ?? 0),
        }))
      : [];

    const qualifiers = Array.isArray(events.qualifiers)
      ? (events.qualifiers as Record<string, unknown>[]).map((q) => ({
          objectInfo: Number(q.object_info),
          objectType: Number(q.object_type),
          qualifierId: Number(q.qualifier_id),
          name: String(q.name ?? ""),
          members: Array.isArray(q.members)
            ? (q.members as Record<string, unknown>[]).map((m) => Number(m.handle))
            : [],
        }))
      : [];

    const eventGroups: MmfEventGroup[] = Array.isArray(events.event_groups)
      ? (events.event_groups as Record<string, unknown>[]).map((g) => ({
          identifier: Number(g.identifier ?? 0),
          conditions: Array.isArray(g.conditions)
            ? (g.conditions as Record<string, unknown>[]).map(parseCondition)
            : [],
          actions: Array.isArray(g.actions)
            ? (g.actions as Record<string, unknown>[]).map(parseAction)
            : [],
        }))
      : [];

    return {
      index: Number(frame.index ?? 0),
      handle: Number(frame.handle ?? 0),
      name: String(frame.name ?? ""),
      width,
      height,
      virtualWidth: vRight === -1 ? 0x7ffff000 : vRight - vLeft,
      virtualHeight: vBottom === -1 ? 0x7ffff000 : vBottom - vTop,
      backgroundColor: asRGB(fHeader.background_color),
      timedMovements: Boolean(fFlags.TimedMovements),
      movementTimerBase: Number(frame.movement_timer_base ?? 50),
      totalCollisionMask: fHeader.flags ? Boolean(fFlags.TotalCollisionMask) : true,
      layers,
      instances,
      qualifiers,
      eventGroups,
    };
  });

  return {
    name: String(app.name ?? ""),
    windowWidth: Number(header.window_width ?? 320),
    windowHeight: Number(header.window_height ?? 240),
    frameRate: Number(header.frame_rate ?? 60),
    samplesOverFrames: Boolean(newFlags.SamplesOverFrames),
    samplesWhenNotFocused: Boolean(newFlags.SamplesWhenNotFocused),
    extensions,
    objects,
    images,
    sounds,
    frames,
  };
}
