import type { Game, RoomState } from "./game.ts";
import { Instance } from "./instance.ts";
import type { GamePack } from "./pack.ts";
import type { RoomBackground, RoomTile, RoomView } from "./rooms.ts";
import { GmlError, type Slot, type Value } from "./values.ts";

const SAVE_MAGIC = "GMSV";
const SAVE_VERSION = 1;

/**
 * Serialized sparse array slot. GML 2D arrays use `row * 32000 + col` flat indices, so storing
 * only populated entries plus the array length keeps save files compact and preserves sparsity.
 */
interface SavedArraySlot {
  $a: [number, Value][];
  l: number;
}

type SavedSlot = Value | SavedArraySlot;

interface SavedInstance {
  id: number;
  object: number;
  x: number;
  y: number;
  xprevious: number;
  yprevious: number;
  xstart: number;
  ystart: number;
  hspeed: number;
  vspeed: number;
  speed: number;
  direction: number;
  friction: number;
  gravity: number;
  gravity_direction: number;
  sprite_index: number;
  mask_index: number;
  image_index: number;
  image_speed: number;
  image_xscale: number;
  image_yscale: number;
  image_angle: number;
  image_alpha: number;
  image_blend: number;
  depth: number;
  solid: boolean;
  visible: boolean;
  persistent: boolean;
  alarm: number[];
  path_index: number;
  path_position: number;
  path_positionprevious: number;
  path_speed: number;
  path_scale: number;
  path_orientation: number;
  path_endaction: number;
  path_xstart: number;
  path_ystart: number;
  timeline_index: number;
  timeline_position: number;
  timeline_speed: number;
  exists: boolean;
  active: boolean;
  vars: Record<string, SavedSlot>;
}

interface SavedRoomState {
  index: number;
  width: number;
  height: number;
  speed: number;
  persistent: boolean;
  bgColor: number;
  showColor: boolean;
  caption: string;
  viewsEnabled: boolean;
  views: RoomView[];
  backgrounds: RoomBackground[];
  tiles: RoomTile[];
  instances: SavedInstance[];
  byObjectOrder: [number, number[]][];
  byFamilyOrder: [number, number[]][];
}

interface SavedGameData {
  magic: typeof SAVE_MAGIC;
  version: typeof SAVE_VERSION;
  fingerprint: string;
  room: SavedRoomState;
  stored: SavedRoomState[];
  globals: Record<string, SavedSlot>;
  globalNames: string[];
  score: number;
  lives: number;
  health: number;
  steps: number;
  nextId: number;
  nextTileId: number;
  gameStart: boolean;
  rngSeed: number;
  viewCurrent: number;
  autoDraw: boolean;
  draw: {
    color: number;
    alpha: number;
    font: number;
    halign: number;
    valign: number;
    circlePrecision: number;
  };
  window: {
    caption: string;
    cursor: number;
    cursorSprite: number;
    cursorSpriteFrame: number;
    color: number;
  };
}

function packFingerprint(pack: GamePack): string {
  const rooms = pack.rooms.map((r) => r?.name ?? "").join(",");
  return `${pack.roomOrder.join(",")}|${pack.objects.length}|${rooms}`;
}

function serializeSlot(slot: Slot): SavedSlot {
  if (!Array.isArray(slot)) return slot;
  const entries: [number, Value][] = [];
  for (const key of Object.keys(slot)) {
    const idx = Number(key);
    const v = slot[idx];
    if (Number.isInteger(idx) && idx >= 0 && v !== undefined) {
      entries.push([idx, v]);
    }
  }
  return { $a: entries, l: slot.length };
}

function deserializeSlot(saved: SavedSlot): Slot {
  if (typeof saved === "number" || typeof saved === "string") return saved;
  const arr: Value[] = new Array<Value>(saved.l);
  for (const [idx, val] of saved.$a) {
    arr[idx] = val;
  }
  return arr;
}

function serializeVars(vars: Record<string, Slot>): Record<string, SavedSlot> {
  const out: Record<string, SavedSlot> = {};
  for (const k of Object.keys(vars)) {
    const v = vars[k];
    if (v !== undefined) out[k] = serializeSlot(v);
  }
  return out;
}

function deserializeVars(saved: Record<string, SavedSlot>): Record<string, Slot> {
  const out: Record<string, Slot> = Object.create(null);
  for (const k of Object.keys(saved)) {
    const v = saved[k];
    if (v !== undefined) out[k] = deserializeSlot(v);
  }
  return out;
}

function serializeInstance(i: Instance): SavedInstance {
  return {
    id: i.id,
    object: i.object,
    x: i.x,
    y: i.y,
    xprevious: i.xprevious,
    yprevious: i.yprevious,
    xstart: i.xstart,
    ystart: i.ystart,
    hspeed: i.hspeed,
    vspeed: i.vspeed,
    speed: i.speed,
    direction: i.direction,
    friction: i.friction,
    gravity: i.gravity,
    gravity_direction: i.gravity_direction,
    sprite_index: i.sprite_index,
    mask_index: i.mask_index,
    image_index: i.image_index,
    image_speed: i.image_speed,
    image_xscale: i.image_xscale,
    image_yscale: i.image_yscale,
    image_angle: i.image_angle,
    image_alpha: i.image_alpha,
    image_blend: i.image_blend,
    depth: i.depth,
    solid: i.solid,
    visible: i.visible,
    persistent: i.persistent,
    alarm: i.alarm.slice(),
    path_index: i.path_index,
    path_position: i.path_position,
    path_positionprevious: i.path_positionprevious,
    path_speed: i.path_speed,
    path_scale: i.path_scale,
    path_orientation: i.path_orientation,
    path_endaction: i.path_endaction,
    path_xstart: i.path_xstart,
    path_ystart: i.path_ystart,
    timeline_index: i.timeline_index,
    timeline_position: i.timeline_position,
    timeline_speed: i.timeline_speed,
    exists: i.exists,
    active: i.active,
    vars: serializeVars(i.vars),
  };
}

function deserializeInstance(s: SavedInstance, pack: GamePack): Instance {
  const def = pack.objects[s.object];
  if (!def) throw new GmlError(`Save file references missing object ${s.object}`);
  const i = new Instance(s.id, s.object, def, s.x, s.y);
  i.xprevious = s.xprevious;
  i.yprevious = s.yprevious;
  i.xstart = s.xstart;
  i.ystart = s.ystart;
  i.hspeed = s.hspeed;
  i.vspeed = s.vspeed;
  i.speed = s.speed;
  i.direction = s.direction;
  i.friction = s.friction;
  i.gravity = s.gravity;
  i.gravity_direction = s.gravity_direction;
  i.sprite_index = s.sprite_index;
  i.mask_index = s.mask_index;
  i.image_index = s.image_index;
  i.image_speed = s.image_speed;
  i.image_xscale = s.image_xscale;
  i.image_yscale = s.image_yscale;
  i.image_angle = s.image_angle;
  i.image_alpha = s.image_alpha;
  i.image_blend = s.image_blend;
  i.depth = s.depth;
  i.solid = s.solid;
  i.visible = s.visible;
  i.persistent = s.persistent;
  i.alarm = s.alarm.slice(0, 12);
  while (i.alarm.length < 12) i.alarm.push(-1);
  i.path_index = s.path_index;
  i.path_position = s.path_position;
  i.path_positionprevious = s.path_positionprevious;
  i.path_speed = s.path_speed;
  i.path_scale = s.path_scale;
  i.path_orientation = s.path_orientation;
  i.path_endaction = s.path_endaction;
  i.path_xstart = s.path_xstart;
  i.path_ystart = s.path_ystart;
  i.timeline_index = s.timeline_index;
  i.timeline_position = s.timeline_position;
  i.timeline_speed = s.timeline_speed;
  i.exists = s.exists;
  i.active = s.active;
  i.bboxStale = true;
  i.vars = deserializeVars(s.vars);
  return i;
}

function serializeRoom(room: RoomState): SavedRoomState {
  const byObjectOrder: [number, number[]][] = [];
  for (const [obj, list] of room.byObject) {
    if (list.length > 0) byObjectOrder.push([obj, list.map((i) => i.id)]);
  }
  const byFamilyOrder: [number, number[]][] = [];
  for (const [obj, list] of room.byFamily) {
    if (list.length > 0) byFamilyOrder.push([obj, list.map((i) => i.id)]);
  }
  return {
    index: room.index,
    width: room.width,
    height: room.height,
    speed: room.speed,
    persistent: room.persistent,
    bgColor: room.bgColor,
    showColor: room.showColor,
    caption: room.caption,
    viewsEnabled: room.viewsEnabled,
    views: room.views.map((v) => ({ ...v })),
    backgrounds: room.backgrounds.map((b) => ({ ...b })),
    tiles: room.tiles.map((t) => ({ ...t })),
    instances: room.all.map(serializeInstance),
    byObjectOrder,
    byFamilyOrder,
  };
}

function deserializeRoom(s: SavedRoomState, pack: GamePack): RoomState {
  if (!pack.rooms[s.index]) throw new GmlError(`Save file references missing room ${s.index}`);
  const all = s.instances.map((inst) => deserializeInstance(inst, pack));
  const byId = new Map<number, Instance>();
  for (const inst of all) byId.set(inst.id, inst);

  const byObject = new Map<number, Instance[]>();
  for (const [obj, ids] of s.byObjectOrder) {
    const list: Instance[] = [];
    for (const id of ids) {
      const inst = byId.get(id);
      if (inst) list.push(inst);
    }
    if (list.length > 0) byObject.set(obj, list);
  }

  const byFamily = new Map<number, Instance[]>();
  for (const [obj, ids] of s.byFamilyOrder) {
    const list: Instance[] = [];
    for (const id of ids) {
      const inst = byId.get(id);
      if (inst) list.push(inst);
    }
    if (list.length > 0) byFamily.set(obj, list);
  }

  const tiles = s.tiles.map((t) => ({ ...t }));
  const tilesById = new Map<number, RoomTile>();
  for (const t of tiles) tilesById.set(t.id, t);

  return {
    index: s.index,
    width: s.width,
    height: s.height,
    speed: s.speed,
    persistent: s.persistent,
    bgColor: s.bgColor,
    showColor: s.showColor,
    caption: s.caption,
    viewsEnabled: s.viewsEnabled,
    views: s.views.map((v) => ({ ...v })),
    backgrounds: s.backgrounds.map((b) => ({ ...b })),
    tiles,
    tilesById,
    all,
    byObject,
    byFamily,
    byId,
  };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * Saves the game's mutable state to `filename` in the virtual file system (`game_save`).
 *
 * Follows Game Maker 6/7 semantics: saves current room and stored persistent rooms, all instances
 * (variables, alarms, paths, timelines), globals and `globalvar` names, score/lives/health, RNG
 * state, views, backgrounds, tiles, draw settings, cursor/caption and `autoDraw`.
 *
 * As in Game Maker 6/7, the following are NOT saved or restored:
 * - Surfaces (`surface_*`)
 * - Data structures (`ds_*`)
 * - Runtime-created or modified resources (sprites, backgrounds, fonts, paths, timelines, rooms)
 * - Open file / INI handles
 * - External DLL / tracker music state and active sound playback
 * - Input state (cleared on `game_load`)
 */
export function saveGame(g: Game, filename: string): void {
  const data: SavedGameData = {
    magic: SAVE_MAGIC,
    version: SAVE_VERSION,
    fingerprint: packFingerprint(g.pack),
    room: serializeRoom(g.room),
    stored: g.getStoredRooms().map(serializeRoom),
    globals: serializeVars(g.globals),
    globalNames: [...g.globalNames],
    score: g.score,
    lives: g.lives,
    health: g.health,
    steps: g.steps,
    nextId: g.getNextId(),
    nextTileId: g.rooms.getNextTileId(),
    gameStart: g.getGameStart(),
    rngSeed: g.rng.getSeed(),
    viewCurrent: g.rooms.viewCurrent,
    autoDraw: g.timing.autoDraw,
    draw: {
      color: g.draw.color,
      alpha: g.draw.alpha,
      font: g.draw.font,
      halign: g.draw.halign,
      valign: g.draw.valign,
      circlePrecision: g.draw.circlePrecision,
    },
    window: {
      caption: g.window.caption,
      cursor: g.window.cursor,
      cursorSprite: g.window.cursorSprite,
      cursorSpriteFrame: g.window.cursorSpriteFrame,
      color: g.window.color,
    },
  };
  g.files.writeBytes(filename, encoder.encode(JSON.stringify(data)));
}

/**
 * Loads a previously saved game state from `filename` (`game_load`).
 * Called by `Game.settleScene()` at the end of the step (not inside the calling event),
 * matching Game Maker 6/7 and OpenGMK (`SceneChange::Load`).
 */
export function loadGame(g: Game, filename: string): void {
  const bytes = g.files.readBytes(filename);
  if (!bytes) throw new GmlError(`Cannot load game from file ${filename}`);

  let parsed: unknown;
  try {
    parsed = JSON.parse(decoder.decode(bytes));
  } catch {
    throw new GmlError(`Invalid save file ${filename}`);
  }
  const data = parsed as Partial<SavedGameData>;
  if (!data || data.magic !== SAVE_MAGIC || data.version !== SAVE_VERSION) {
    throw new GmlError(`Invalid or unsupported save file ${filename}`);
  }
  if (data.fingerprint !== packFingerprint(g.pack)) {
    throw new GmlError(`Save file ${filename} is for a different game`);
  }

  const nextRoom = deserializeRoom(data.room!, g.pack);
  const nextStored = (data.stored ?? []).map((r) => deserializeRoom(r, g.pack));

  // Clear pending input so keys held when triggering game_load do not fire immediately after load.
  g.input.clearInput();

  g.room = nextRoom;
  g.setStoredRooms(nextStored);
  g.setAnyDeleted(nextRoom.all.some((i) => !i.exists));

  for (const k of Object.keys(g.globals)) delete g.globals[k];
  Object.assign(g.globals, deserializeVars(data.globals ?? {}));

  g.globalNames.clear();
  for (const n of data.globalNames ?? []) g.globalNames.add(n);

  g.score = data.score ?? 0;
  g.lives = data.lives ?? -1;
  g.health = data.health ?? 100;
  g.steps = data.steps ?? 0;
  g.setNextId(data.nextId ?? g.getNextId());
  if (typeof data.nextTileId === "number") g.rooms.setNextTileId(data.nextTileId);
  g.setGameStart(data.gameStart ?? false);
  if (typeof data.rngSeed === "number") g.rng.seed(data.rngSeed);

  g.rooms.viewCurrent = data.viewCurrent ?? 0;
  g.timing.autoDraw = data.autoDraw ?? true;

  if (data.draw) {
    g.draw.color = data.draw.color;
    g.draw.alpha = data.draw.alpha;
    g.draw.font = data.draw.font;
    g.draw.halign = data.draw.halign;
    g.draw.valign = data.draw.valign;
    g.draw.circlePrecision = data.draw.circlePrecision;
  }

  if (data.window) {
    g.window.caption = data.window.caption;
    g.window.cursor = data.window.cursor;
    g.window.cursorSprite = data.window.cursorSprite;
    g.window.cursorSpriteFrame = data.window.cursorSpriteFrame;
    g.window.color = data.window.color;
    g.host.setCursor(g.window.cursor);
    g.gfx.setWindowColor(g.window.color);
  }

  const [w, h] = g.windowSize();
  g.window.syncRoom(w, h, g.room.caption);
  g.gfx.frameBegin(w, h);
  g.gfx.setView(0, 0, w, h, 0, 0, w, h, 0);
  if (g.timing.autoDraw && !g.dialogs.isOpen) {
    g.drawRoom();
    g.gfx.frameEnd();
  }
}
