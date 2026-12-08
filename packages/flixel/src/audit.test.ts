import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import {
  buildSymbolTable,
  collectFiles,
  Parser,
  SCRIPTS_DIR,
  shouldTranslate,
  tokenize,
  type Expr,
  type FileAst,
  type Stmt,
} from "../../../scripts/translate-as3.ts";
import * as adobe from "./adobe.ts";
import * as adultswim from "./adultswim.ts";
import * as flashAssets from "./flash/assets.ts";
import * as flashDisplay from "./flash/display.ts";
import * as flashEvents from "./flash/events.ts";
import * as flashExternal from "./flash/external.ts";
import * as flashGeom from "./flash/geom.ts";
import * as flashMedia from "./flash/media.ts";
import * as flashNet from "./flash/net.ts";
import * as flashText from "./flash/text.ts";
import * as flashUi from "./flash/ui.ts";
import * as flashUtils from "./flash/utils.ts";
import * as greensock from "./greensock.ts";
import { MemoryAssetStore, MemoryStorage, setPlatform, silentAudio } from "./ports.ts";
import { TtfFontRasterizer } from "./ttf.ts";

const REAL_FLASH_EXPORTS: Record<string, any> = {
  ...flashDisplay,
  ...flashEvents,
  ...flashExternal,
  ...flashGeom,
  ...flashMedia,
  ...flashNet,
  ...flashText,
  ...flashUi,
  ...flashUtils,
  ...flashAssets,
};

const REAL_PLATFORM_EXPORTS: Record<string, any> = {
  ...greensock,
  ...adultswim,
  ...adobe,
};

// Flash classes where AS3 marks the class `dynamic` (arbitrary string keys allowed).
const DYNAMIC_FLASH_CLASSES = new Set(["URLVariables"]);

// Sentinel type name for Flash/platform objects that are explicit dynamic key-value bags
// (`SharedObject.data`, `LoaderInfo.parameters`, `GlobalVarContainer.vars`).
const DYNAMIC_MAP_TYPE = "$DynamicMap";

// Flash inheritance hierarchy and known member/return types so inherited and chained
// accesses (`stage.frameRate`, `loader.contentLoaderInfo.addEventListener`,
// `bmp.bitmapData.copyPixels`, `MouseEvent.updateAfterEvent`, `tf.text.length`, etc.) all resolve.
const FLASH_BASE: Record<string, string | null> = {
  EventDispatcher: null,
  DisplayObject: "EventDispatcher",
  InteractiveObject: "DisplayObject",
  DisplayObjectContainer: "InteractiveObject",
  Sprite: "DisplayObjectContainer",
  MovieClip: "Sprite",
  Stage: "DisplayObjectContainer",
  Bitmap: "DisplayObject",
  Shape: "DisplayObject",
  TextField: "InteractiveObject",
  Loader: "DisplayObjectContainer",
  LoaderInfo: "EventDispatcher",
  Sound: "EventDispatcher",
  SoundChannel: "EventDispatcher",
  URLLoader: "EventDispatcher",
  Event: null,
  MouseEvent: "Event",
  KeyboardEvent: "Event",
  IOErrorEvent: "Event",
  SecurityErrorEvent: "Event",
  BitmapData: null,
  Graphics: null,
  Point: null,
  Rectangle: null,
  Matrix: null,
  ColorTransform: null,
  TextFormat: null,
  TextLineMetrics: null,
  SoundTransform: null,
  ByteArray: null,
  SharedObject: null,
  URLRequest: null,
  URLVariables: null,
  BitmapAsset: "Bitmap",
  SoundAsset: "Sound",
  ByteArrayAsset: "ByteArray",
  SpriteAsset: "Sprite",
  MovieClipAsset: "MovieClip",
  FontAsset: null,
};

const FLASH_MEMBER_TYPES: Record<string, Record<string, string>> = {
  Event: {
    type: "String",
    bubbles: "Boolean",
    cancelable: "Boolean",
    target: "Object",
    currentTarget: "Object",
  },
  KeyboardEvent: {
    charCode: "uint",
    keyCode: "uint",
  },
  MouseEvent: {
    localX: "Number",
    localY: "Number",
  },
  IOErrorEvent: {
    text: "String",
  },
  DisplayObject: {
    x: "Number",
    y: "Number",
    width: "Number",
    height: "Number",
    scaleX: "Number",
    scaleY: "Number",
    alpha: "Number",
    visible: "Boolean",
    rotation: "Number",
    name: "String",
    mouseX: "Number",
    mouseY: "Number",
    blendMode: "String",
    stage: "Stage",
    root: "DisplayObject",
    parent: "DisplayObjectContainer",
    loaderInfo: "LoaderInfo",
    scrollRect: "Rectangle",
    mask: "DisplayObject",
    getRect: "Rectangle",
    getBounds: "Rectangle",
  },
  DisplayObjectContainer: {
    numChildren: "int",
    mouseEnabled: "Boolean",
    mouseChildren: "Boolean",
    tabEnabled: "Boolean",
    addChild: "DisplayObject",
    addChildAt: "DisplayObject",
    removeChild: "DisplayObject",
    removeChildAt: "DisplayObject",
    getChildAt: "DisplayObject",
    getChildIndex: "int",
    contains: "Boolean",
  },
  Sprite: {
    graphics: "Graphics",
    buttonMode: "Boolean",
    useHandCursor: "Boolean",
  },
  MovieClip: {
    framesLoaded: "int",
    totalFrames: "int",
    currentFrame: "int",
    isPlaying: "Boolean",
  },
  Stage: {
    stageWidth: "int",
    stageHeight: "int",
    frameRate: "Number",
    color: "uint",
    scaleMode: "String",
    align: "String",
    quality: "String",
    showDefaultContextMenu: "Boolean",
  },
  Bitmap: {
    bitmapData: "BitmapData",
    pixelSnapping: "String",
    smoothing: "Boolean",
  },
  BitmapData: {
    width: "int",
    height: "int",
    transparent: "Boolean",
    rect: "Rectangle",
    clone: "BitmapData",
    getPixel: "uint",
    getPixel32: "uint",
  },
  Loader: {
    contentLoaderInfo: "LoaderInfo",
    content: "DisplayObject",
  },
  LoaderInfo: {
    url: "String",
    parameters: DYNAMIC_MAP_TYPE,
    bytesLoaded: "uint",
    bytesTotal: "uint",
    content: "DisplayObject",
  },
  Sound: {
    length: "Number",
    play: "SoundChannel",
  },
  SoundChannel: {
    position: "Number",
    soundTransform: "SoundTransform",
  },
  SoundTransform: {
    volume: "Number",
    pan: "Number",
  },
  SharedObject: {
    data: DYNAMIC_MAP_TYPE,
    flush: "String",
  },
  URLRequest: {
    url: "String",
    method: "String",
    data: "Object",
  },
  URLLoader: {
    data: "Object",
  },
  TextField: {
    text: "String",
    embedFonts: "Boolean",
    selectable: "Boolean",
    sharpness: "Number",
    multiline: "Boolean",
    wordWrap: "Boolean",
    autoSize: "String",
    antiAliasType: "String",
    gridFitType: "String",
    scrollV: "int",
    maxScrollV: "int",
    numLines: "int",
    textWidth: "Number",
    textHeight: "Number",
    defaultTextFormat: "TextFormat",
    getTextFormat: "TextFormat",
    getLineMetrics: "TextLineMetrics",
  },
  TextFormat: {
    font: "String",
    size: "Number",
    color: "uint",
    bold: "Boolean",
    italic: "Boolean",
    underline: "Boolean",
    url: "String",
    target: "String",
    align: "String",
  },
  TextLineMetrics: {
    x: "Number",
    width: "Number",
    height: "Number",
    ascent: "Number",
    descent: "Number",
    leading: "Number",
  },
  Point: {
    x: "Number",
    y: "Number",
    length: "Number",
    clone: "Point",
  },
  Rectangle: {
    x: "Number",
    y: "Number",
    width: "Number",
    height: "Number",
    left: "Number",
    right: "Number",
    top: "Number",
    bottom: "Number",
    clone: "Rectangle",
    contains: "Boolean",
  },
  Matrix: {
    a: "Number",
    b: "Number",
    c: "Number",
    d: "Number",
    tx: "Number",
    ty: "Number",
    clone: "Matrix",
  },
  ColorTransform: {
    redMultiplier: "Number",
    greenMultiplier: "Number",
    blueMultiplier: "Number",
    alphaMultiplier: "Number",
    redOffset: "Number",
    greenOffset: "Number",
    blueOffset: "Number",
    alphaOffset: "Number",
    color: "uint",
  },
  ByteArray: {
    position: "uint",
    length: "uint",
    toString: "String",
  },
};

const FLASH_STATIC_RETURN_TYPES: Record<string, Record<string, string>> = {
  SharedObject: {
    getLocal: "SharedObject",
  },
  Point: {
    distance: "Number",
  },
  ExternalInterface: {
    call: "*",
  },
};

const PLATFORM_STATIC_MEMBER_TYPES: Record<string, Record<string, string>> = {
  GlobalVarContainer: {
    vars: DYNAMIC_MAP_TYPE,
  },
  MD5: {
    hash: "String",
  },
};

const AS3_CONCRETE_PRIMITIVES = new Set([
  "int", "uint", "Number", "Boolean", "String", "void", "Array", "Class",
  "Function", "Error", "RegExp", "Date", "Math", "XML", "XMLList", "Namespace", "QName",
  "ArgumentError", "RangeError", "TypeError", "ReferenceError", "URIError", "EvalError",
  "SyntaxError", "VerifyError", "DefinitionError", "SecurityError",
  "parseInt", "parseFloat", "isNaN", "isFinite", "escape", "unescape",
  "encodeURI", "decodeURI", "encodeURIComponent", "decodeURIComponent",
  "trace", "NaN", "Infinity", "undefined", "null", "true", "false",
]);

const UNKNOWN_TYPES = new Set(["*", "Object", ""]);

const NON_FLASH_PLATFORM = new Set([
  "TweenLite", "Quad", "Linear",
  "GlobalVarContainer", "Preroller", "_mcPlay",
  "MD5",
]);

const KNOWN_UNDECLARED_GLOBALS = new Set([
  "leftHead", "_restart", "cactus", "i", "camera", "skipCutscene",
  "time_until_next_level_next_level", "position", "bloodAnimationIndexIndex", "animCoutner",
]);

// Known unreachable external SWF API (Kongregate API_AS3_Local.swf; FlxKong is never constructed).
const EXTERNAL_KONGREGATE_ACCESSES = new Set([
  "org/flixel/data/FlxKong.as:this.API.services",
  "org/flixel/data/FlxKong.as:this.API.services.connect()",
]);

function stripPkg(typeName: string): string {
  const i = typeName.lastIndexOf(".");
  return i >= 0 ? typeName.slice(i + 1) : typeName;
}

function resolveFlashMemberType(cls: string, prop: string): string | null {
  let cur: string | null | undefined = cls;
  while (cur) {
    const t = FLASH_MEMBER_TYPES[cur]?.[prop];
    if (t) return t;
    cur = FLASH_BASE[cur];
  }
  return null;
}

function exprToString(e: Expr): string {
  switch (e.kind) {
    case "lit":
      return e.raw;
    case "this":
      return "this";
    case "super":
      return "super";
    case "ident":
      return e.name;
    case "member":
      return `${exprToString(e.obj)}.${e.prop}`;
    case "index":
      return `${exprToString(e.obj)}[${exprToString(e.index)}]`;
    case "call":
      return `${exprToString(e.callee)}(...)`;
    case "new":
      return `new ${exprToString(e.callee)}(...)`;
    case "as":
      return `(${exprToString(e.expr)} as ${exprToString(e.type)})`;
    case "paren":
      return `(${exprToString(e.expr)})`;
    default:
      return `<${e.kind}>`;
  }
}

function makeProbeInstance(flashExports: Record<string, any>, clsName: string): any {
  const Ctor = flashExports[clsName];
  if (!Ctor || typeof Ctor !== "function") return null;
  if (clsName === "BitmapData") return new Ctor(1, 1);
  if (clsName === "Stage") return new Ctor(10, 10);
  if (clsName === "Event" || clsName.endsWith("Event")) return new Ctor("test");
  if (clsName === "SoundChannel") {
    return new Ctor({ stop() {}, setTransform() {}, positionMs: 0 }, new flashMedia.SoundTransform());
  }
  if (clsName === "SharedObject") return Ctor.getLocal("__audit__");
  if (clsName === "TextLineMetrics") return new Ctor(0, 0, 0, 0, 0, 0);
  if (
    clsName === "BitmapAsset" ||
    clsName === "SoundAsset" ||
    clsName === "ByteArrayAsset" ||
    clsName === "FontAsset" ||
    clsName === "SpriteAsset"
  ) {
    return new Ctor("__audit__");
  }
  try {
    return new Ctor();
  } catch {
    return Object.create(Ctor.prototype);
  }
}

function isPropertyWritable(inst: any, proto: any, prop: string): boolean {
  for (let cur = inst; cur && cur !== Object.prototype; cur = Object.getPrototypeOf(cur)) {
    const desc = Object.getOwnPropertyDescriptor(cur, prop);
    if (desc) {
      if ("set" in desc || "get" in desc) return typeof desc.set === "function";
      return desc.writable !== false;
    }
  }
  for (let cur = proto; cur && cur !== Object.prototype; cur = Object.getPrototypeOf(cur)) {
    const desc = Object.getOwnPropertyDescriptor(cur, prop);
    if (desc) {
      if ("set" in desc || "get" in desc) return typeof desc.set === "function";
      return desc.writable !== false;
    }
  }
  return true;
}

interface ParsedCorpus {
  parsed: FileAst[];
  embedBaseByClass: Map<string, string>;
}

let cachedCorpus: ParsedCorpus | null = null;
function loadCorpus(): ParsedCorpus {
  if (cachedCorpus) return cachedCorpus;
  const allAs = collectFiles(SCRIPTS_DIR);
  const parsed: FileAst[] = [];
  const embedBaseByClass = new Map<string, string>();
  for (const p of allAs) {
    const rel = relative(SCRIPTS_DIR, p).replace(/\\/g, "/");
    const src = readFileSync(p, "utf8");
    const embedMatch = src.match(
      /public class (\w+) extends (BitmapAsset|SoundAsset|ByteArrayAsset|FontAsset|SpriteAsset|MovieClipAsset)\b/,
    );
    if (embedMatch) embedBaseByClass.set(embedMatch[1]!, embedMatch[2]!);
    if (!shouldTranslate(rel, src)) continue;
    parsed.push(new Parser(tokenize(src, rel), rel).parseFile());
  }
  cachedCorpus = { parsed, embedBaseByClass };
  return cachedCorpus;
}

interface UnknownAccess {
  file: string;
  receiverType: string;
  expr: string;
  prop: string;
  isCall: boolean;
  note?: string;
  matchedFlash: string[];
  matchedGame: string[];
  matchedBuiltin: string[];
}

interface AuditOptions {
  /** Whether to infer `event.target` types from `recv.addEventListener(..., this.handler)`. Defaults to `true`. */
  resolveEventTargets?: boolean;
  /** Optional extra AS3 files parsed alongside the Hot Throttle corpus (used by meta-tests). */
  extraFiles?: { file: string; src: string }[];
  /** Non-Flash platform exports (`TweenLite`, `Quad`, `Linear`, `GlobalVarContainer`, `Preroller`, `_mcPlay`, `MD5`). */
  platformExports?: Record<string, any>;
}

interface AuditResult {
  fileCount: number;
  verifiedClasses: Set<string>;
  verifiedStaticMembers: Set<string>;
  verifiedInstanceMembers: Set<string>;
  missingClasses: string[];
  missingMembers: string[];
  missingUnknownMembers: string[];
  unknownAccesses: UnknownAccess[];
  dynamicMapAccesses: string[];
}

interface MemberRegistry {
  classes: Set<string>;
  callableClasses: Set<string>;
}

function buildFlashMemberCatalog(
  flashExports: Record<string, any>,
  getProbeInstance: (clsName: string) => any,
): Map<string, MemberRegistry> {
  const catalog = new Map<string, MemberRegistry>();
  const add = (prop: string, clsName: string, callable: boolean) => {
    if (prop === "constructor" || prop.startsWith("_")) return;
    let reg = catalog.get(prop);
    if (!reg) {
      reg = { classes: new Set(), callableClasses: new Set() };
      catalog.set(prop, reg);
    }
    reg.classes.add(clsName);
    if (callable) reg.callableClasses.add(clsName);
  };

  for (const [clsName, val] of Object.entries(flashExports)) {
    if (typeof val !== "function") continue;
    if (!/^[A-Z]/.test(clsName)) continue;
    const inst = getProbeInstance(clsName);
    for (let proto = val.prototype; proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
      for (const prop of Object.getOwnPropertyNames(proto)) {
        const desc = Object.getOwnPropertyDescriptor(proto, prop);
        const callable = Boolean(desc && !desc.get && !desc.set && typeof desc.value === "function");
        add(prop, clsName, callable);
      }
    }
    if (inst) {
      for (const prop of Object.getOwnPropertyNames(inst)) {
        add(prop, clsName, typeof inst[prop] === "function");
      }
    }
  }
  return catalog;
}

const JS_BUILTIN_PROTOS: [string, object][] = [
  ["Array", Array.prototype],
  ["String", String.prototype],
  ["Function", Function.prototype],
  ["RegExp", RegExp.prototype],
  ["Number", Number.prototype],
  ["Error", Error.prototype],
];

function lookupBuiltinProto(prop: string): { names: string[]; callableNames: string[] } {
  const names: string[] = [];
  const callableNames: string[] = [];
  for (const [label, proto] of JS_BUILTIN_PROTOS) {
    if (Object.prototype.hasOwnProperty.call(proto, prop)) {
      names.push(label);
      const desc = Object.getOwnPropertyDescriptor(proto, prop);
      if (desc && typeof desc.value === "function") callableNames.push(label);
    }
  }
  return { names, callableNames };
}

function auditFlashUsage(flashExports: Record<string, any>, opts: AuditOptions = {}): AuditResult {
  const resolveEventTargets = opts.resolveEventTargets ?? true;
  const platformExports = opts.platformExports ?? REAL_PLATFORM_EXPORTS;

  const probeAssets = new MemoryAssetStore();
  probeAssets.images.set("__audit__", { width: 1, height: 1, rgba: new Uint8ClampedArray(4) });
  probeAssets.binaries.set("__audit__", new Uint8Array(1));
  probeAssets.sounds.add("__audit__");
  setPlatform({
    assets: probeAssets,
    audio: silentAudio,
    storage: new MemoryStorage(),
    fonts: new TtfFontRasterizer(),
    nowMs: 0,
    openUrl() {},
  });

  const baseCorpus = loadCorpus();
  const parsed = opts.extraFiles
    ? [
        ...baseCorpus.parsed,
        ...opts.extraFiles.map((ef) => new Parser(tokenize(ef.src, ef.file), ef.file).parseFile()),
      ]
    : baseCorpus.parsed;
  const embedBaseByClass = baseCorpus.embedBaseByClass;

  const symbols = buildSymbolTable(parsed);
  const probeCache = new Map<string, any>();
  const getProbeInstance = (clsName: string) => {
    if (!probeCache.has(clsName)) probeCache.set(clsName, makeProbeInstance(flashExports, clsName));
    return probeCache.get(clsName);
  };
  const isFlashType = (name: string) => name in FLASH_BASE || name in flashExports;

  const instMethodRet = new Map<string, Map<string, string>>();
  const staticMethodRet = new Map<string, Map<string, string>>();
  const ownAs3Members = new Map<string, Set<string>>();
  const ownAs3Methods = new Map<string, Set<string>>();
  const gameMemberCatalog = new Map<string, MemberRegistry>();
  const addGameMember = (prop: string, clsName: string, callable: boolean) => {
    let reg = gameMemberCatalog.get(prop);
    if (!reg) {
      reg = { classes: new Set(), callableClasses: new Set() };
      gameMemberCatalog.set(prop, reg);
    }
    reg.classes.add(clsName);
    if (callable) reg.callableClasses.add(clsName);
  };

  for (const [name, info] of symbols) {
    const im = new Map<string, string>();
    const sm = new Map<string, string>();
    const own = new Set<string>([...info.ownInstanceFields, ...info.ownInstanceMethods]);
    const ownMeth = new Set<string>(info.ownInstanceMethods);
    for (const f of info.ownInstanceFields) addGameMember(f, name, false);
    for (const m of info.ownInstanceMethods) addGameMember(m, name, true);
    for (const f of info.ownStaticFields) addGameMember(f, name, false);
    for (const m of info.ownStaticMethods) addGameMember(m, name, true);
    for (const m of info.ast.cls.methods) {
      if (m.kind === "method") {
        if (m.isStatic) sm.set(m.name, stripPkg(m.returnType));
        else im.set(m.name, stripPkg(m.returnType));
      }
    }
    instMethodRet.set(name, im);
    staticMethodRet.set(name, sm);
    ownAs3Members.set(name, own);
    ownAs3Methods.set(name, ownMeth);
  }

  // Collect property keys constructed by game/Flixel object literals (e.g. FlxKeyboard `{ name, current, last }`).
  const collectObjectLiteralKeys = (e: Expr, clsName: string) => {
    switch (e.kind) {
      case "object":
        for (const p of e.props) {
          addGameMember(p.key.replace(/^["']|["']$/g, ""), `${clsName}(object-literal)`, false);
          collectObjectLiteralKeys(p.value, clsName);
        }
        return;
      case "array":
        for (const el of e.elements) collectObjectLiteralKeys(el, clsName);
        return;
      case "call":
      case "new":
        collectObjectLiteralKeys(e.callee, clsName);
        for (const a of e.args) collectObjectLiteralKeys(a, clsName);
        return;
      case "member":
        collectObjectLiteralKeys(e.obj, clsName);
        return;
      case "index":
        collectObjectLiteralKeys(e.obj, clsName);
        collectObjectLiteralKeys(e.index, clsName);
        return;
      case "binary":
      case "assign":
        collectObjectLiteralKeys(e.left, clsName);
        collectObjectLiteralKeys(e.right, clsName);
        return;
      case "unary":
      case "update":
        collectObjectLiteralKeys(e.arg, clsName);
        return;
      case "cond":
        collectObjectLiteralKeys(e.test, clsName);
        collectObjectLiteralKeys(e.cons, clsName);
        collectObjectLiteralKeys(e.alt, clsName);
        return;
      case "paren":
      case "is":
      case "as":
        collectObjectLiteralKeys(e.expr, clsName);
        return;
    }
  };
  const collectObjectLiteralStmt = (s: Stmt, clsName: string) => {
    switch (s.kind) {
      case "block":
        for (const st of s.stmts) collectObjectLiteralStmt(st, clsName);
        return;
      case "var":
        for (const d of s.decls) if (d.init) collectObjectLiteralKeys(d.init, clsName);
        return;
      case "expr":
        collectObjectLiteralKeys(s.expr, clsName);
        return;
      case "if":
        collectObjectLiteralKeys(s.test, clsName);
        collectObjectLiteralStmt(s.cons, clsName);
        if (s.alt) collectObjectLiteralStmt(s.alt, clsName);
        return;
      case "while":
      case "doWhile":
        collectObjectLiteralKeys(s.test, clsName);
        collectObjectLiteralStmt(s.body, clsName);
        return;
      case "for":
        if (s.init) {
          if ("kind" in s.init && (s.init.kind === "var" || s.init.kind === "expr" || s.init.kind === "block" || s.init.kind === "empty")) {
            collectObjectLiteralStmt(s.init as Stmt, clsName);
          } else {
            collectObjectLiteralKeys(s.init as Expr, clsName);
          }
        }
        if (s.test) collectObjectLiteralKeys(s.test, clsName);
        if (s.update) collectObjectLiteralKeys(s.update, clsName);
        collectObjectLiteralStmt(s.body, clsName);
        return;
      case "switch":
        collectObjectLiteralKeys(s.disc, clsName);
        for (const c of s.cases) {
          if (c.test) collectObjectLiteralKeys(c.test, clsName);
          for (const st of c.stmts) collectObjectLiteralStmt(st, clsName);
        }
        return;
      case "return":
        if (s.arg) collectObjectLiteralKeys(s.arg, clsName);
        return;
      case "throw":
        collectObjectLiteralKeys(s.arg, clsName);
        return;
      case "try":
        for (const st of s.body) collectObjectLiteralStmt(st, clsName);
        for (const c of s.catches) for (const st of c.body) collectObjectLiteralStmt(st, clsName);
        if (s.fin) for (const st of s.fin) collectObjectLiteralStmt(st, clsName);
        return;
    }
  };
  for (const f of parsed) {
    for (const fld of f.cls.fields) if (fld.init) collectObjectLiteralKeys(fld.init, f.cls.name);
    for (const m of f.cls.methods) {
      for (const p of m.params) if (p.defaultVal) collectObjectLiteralKeys(p.defaultVal, f.cls.name);
      for (const st of m.body) collectObjectLiteralStmt(st, f.cls.name);
    }
  }

  const flashMemberCatalog = buildFlashMemberCatalog(flashExports, getProbeInstance);

  const getAs3FlashBase = (clsName: string): string | null => {
    let cur: string | null = clsName;
    const seen = new Set<string>();
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      if (isFlashType(cur)) return cur;
      const emb = embedBaseByClass.get(cur);
      if (emb) return emb;
      const info = symbols.get(cur);
      cur = info?.ast.cls.baseClass ? stripPkg(info.ast.cls.baseClass) : null;
    }
    return null;
  };

  const hasAs3DeclaredInstanceMember = (clsName: string, prop: string): boolean => {
    let cur: string | null = clsName;
    const seen = new Set<string>();
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      if (ownAs3Members.get(cur)?.has(prop)) return true;
      const info = symbols.get(cur);
      cur = info?.ast.cls.baseClass ? stripPkg(info.ast.cls.baseClass) : null;
    }
    return false;
  };

  const hasAs3DeclaredInstanceMethod = (clsName: string, prop: string): boolean => {
    let cur: string | null = clsName;
    const seen = new Set<string>();
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      if (ownAs3Methods.get(cur)?.has(prop)) return true;
      const info = symbols.get(cur);
      cur = info?.ast.cls.baseClass ? stripPkg(info.ast.cls.baseClass) : null;
    }
    return false;
  };

  // Detect AS3 class fields whose sole non-null assignment is a `$DynamicMap` (e.g. `FlxSave.data = this._so.data`).
  const dynamicMapFields = new Map<string, Set<string>>();
  for (const f of parsed) {
    const clsName = f.cls.name;
    const scanExprForDynField = (e: Expr) => {
      if (e.kind === "assign" && e.op === "=" && e.left.kind === "member" && e.left.obj.kind === "this") {
        const fld = e.left.prop;
        const decl = symbols.get(clsName)?.allInstanceFieldTypes.get(fld);
        if (decl && UNKNOWN_TYPES.has(stripPkg(decl)) && e.right.kind === "member") {
          if (e.right.obj.kind === "member" && e.right.obj.obj.kind === "this") {
            const innerType = symbols.get(clsName)?.allInstanceFieldTypes.get(e.right.obj.prop);
            if (innerType && resolveFlashMemberType(stripPkg(innerType), e.right.prop) === DYNAMIC_MAP_TYPE) {
              let set = dynamicMapFields.get(clsName);
              if (!set) {
                set = new Set();
                dynamicMapFields.set(clsName, set);
              }
              set.add(fld);
            }
          }
        }
      }
      if (e.kind === "binary" || e.kind === "assign") { scanExprForDynField(e.left); scanExprForDynField(e.right); }
      else if (e.kind === "paren" || e.kind === "is" || e.kind === "as") scanExprForDynField(e.expr);
      else if (e.kind === "call" || e.kind === "new") { scanExprForDynField(e.callee); for (const a of e.args) scanExprForDynField(a); }
      else if (e.kind === "member") scanExprForDynField(e.obj);
      else if (e.kind === "index") { scanExprForDynField(e.obj); scanExprForDynField(e.index); }
      else if (e.kind === "cond") { scanExprForDynField(e.test); scanExprForDynField(e.cons); scanExprForDynField(e.alt); }
    };
    const scanStmtForDynField = (s: Stmt) => {
      if (s.kind === "block") s.stmts.forEach(scanStmtForDynField);
      else if (s.kind === "expr") scanExprForDynField(s.expr);
      else if (s.kind === "if") { scanStmtForDynField(s.cons); if (s.alt) scanStmtForDynField(s.alt); }
      else if (s.kind === "while" || s.kind === "doWhile" || s.kind === "for") scanStmtForDynField(s.body);
      else if (s.kind === "switch") s.cases.forEach((c) => c.stmts.forEach(scanStmtForDynField));
      else if (s.kind === "try") { s.body.forEach(scanStmtForDynField); s.catches.forEach((c) => c.body.forEach(scanStmtForDynField)); s.fin?.forEach(scanStmtForDynField); }
    };
    for (const m of f.cls.methods) m.body.forEach(scanStmtForDynField);
  }

  const getAs3InstanceFieldType = (clsName: string, prop: string): string | null => {
    if (dynamicMapFields.get(clsName)?.has(prop)) return DYNAMIC_MAP_TYPE;
    const info = symbols.get(clsName);
    if (info) {
      const t = info.allInstanceFieldTypes.get(prop);
      if (t) return stripPkg(t);
    }
    const fb = getAs3FlashBase(clsName);
    return fb ? resolveFlashMemberType(fb, prop) : null;
  };

  const getAs3InstanceMethodRet = (clsName: string, prop: string): string | null => {
    let cur: string | null = clsName;
    while (cur) {
      const t = instMethodRet.get(cur)?.get(prop);
      if (t) return t;
      const info = symbols.get(cur);
      cur = info?.ast.cls.baseClass ? stripPkg(info.ast.cls.baseClass) : null;
    }
    const fb = getAs3FlashBase(clsName);
    return fb ? resolveFlashMemberType(fb, prop) : null;
  };

  const getAs3StaticFieldType = (clsName: string, prop: string): string | null => {
    const t = symbols.get(clsName)?.allStaticFieldTypes.get(prop);
    return t ? stripPkg(t) : null;
  };

  const getAs3StaticMethodRet = (clsName: string, prop: string): string | null => {
    let cur: string | null = clsName;
    while (cur) {
      const t = staticMethodRet.get(cur)?.get(prop);
      if (t) return t;
      const info = symbols.get(cur);
      cur = info?.ast.cls.baseClass ? stripPkg(info.ast.cls.baseClass) : null;
    }
    return null;
  };

  const verifiedClasses = new Set<string>();
  const verifiedStaticMembers = new Set<string>();
  const verifiedInstanceMembers = new Set<string>();
  const missingClasses = new Set<string>();
  const missingMembers = new Set<string>();
  const missingUnknownMembers = new Set<string>();
  const unknownAccesses: UnknownAccess[] = [];
  const unknownAccessSeen = new Set<string>();
  const dynamicMapAccesses = new Set<string>();

  const checkFlashSymbol = (sym: string, ctx: string) => {
    if (!(sym in flashExports)) {
      missingClasses.add(`${ctx}: missing flash symbol '${sym}'`);
    } else {
      verifiedClasses.add(sym);
    }
  };

  const checkFlashStaticMember = (clsName: string, prop: string, isCall: boolean, ctx: string) => {
    const Ctor = flashExports[clsName];
    if (!Ctor) {
      missingClasses.add(`${ctx}: missing flash class '${clsName}' (for .${prop})`);
      return;
    }
    if (!(prop in Ctor)) {
      missingMembers.add(`${ctx}: missing static ${clsName}.${prop}`);
    } else if (isCall && typeof Ctor[prop] !== "function") {
      missingMembers.add(`${ctx}: static ${clsName}.${prop} is not a function`);
    } else {
      verifiedStaticMembers.add(`${clsName}.${prop}`);
    }
  };

  const checkPlatformStaticMember = (clsName: string, prop: string, isCall: boolean, ctx: string) => {
    const Ctor = platformExports[clsName];
    if (!Ctor) {
      missingClasses.add(`${ctx}: missing platform symbol '${clsName}' (for .${prop})`);
      return;
    }
    if (!(prop in Ctor)) {
      missingMembers.add(`${ctx}: missing platform static ${clsName}.${prop}`);
    } else if (isCall && typeof Ctor[prop] !== "function") {
      missingMembers.add(`${ctx}: platform static ${clsName}.${prop} is not a function`);
    } else {
      verifiedStaticMembers.add(`${clsName}.${prop}`);
    }
  };

  const checkFlashInstanceMember = (
    clsName: string,
    prop: string,
    isCall: boolean,
    isWrite: boolean,
    ctx: string,
  ) => {
    if (DYNAMIC_FLASH_CLASSES.has(clsName)) return;
    const Ctor = flashExports[clsName];
    if (!Ctor) {
      missingClasses.add(`${ctx}: missing flash class '${clsName}' (for .${prop})`);
      return;
    }
    const inst = getProbeInstance(clsName);
    const inProto = Boolean(Ctor.prototype && prop in Ctor.prototype);
    const inInst = Boolean(inst && prop in inst);
    if (!inProto && !inInst) {
      missingMembers.add(`${ctx}: missing instance ${clsName}.${prop}${isCall ? "()" : ""}`);
    } else if (isCall) {
      const val = inst ? inst[prop] : Ctor.prototype?.[prop];
      if (typeof val !== "function") {
        missingMembers.add(`${ctx}: instance ${clsName}.${prop} is not a function`);
      } else {
        verifiedInstanceMembers.add(`${clsName}.${prop}`);
      }
    } else if (isWrite && !isPropertyWritable(inst, Ctor.prototype, prop)) {
      missingMembers.add(`${ctx}: instance ${clsName}.${prop} is read-only (no setter)`);
    } else {
      verifiedInstanceMembers.add(`${clsName}.${prop}`);
    }
  };

  const checkUnknownReceiverMember = (
    fileLabel: string,
    receiverType: string,
    exprText: string,
    prop: string,
    isCall: boolean,
  ) => {
    const key = `${fileLabel}:${exprText}.${prop}${isCall ? "()" : ""}`;
    if (EXTERNAL_KONGREGATE_ACCESSES.has(key)) {
      if (!unknownAccessSeen.has(key)) {
        unknownAccessSeen.add(key);
        unknownAccesses.push({
          file: fileLabel,
          receiverType,
          expr: exprText,
          prop,
          isCall,
          note: "external Kongregate SWF API (FlxKong is never constructed)",
          matchedFlash: [],
          matchedGame: [],
          matchedBuiltin: [],
        });
      }
      return;
    }

    const fl = flashMemberCatalog.get(prop);
    const gm = gameMemberCatalog.get(prop);
    const bi = lookupBuiltinProto(prop);

    const matchedFlash = isCall ? [...(fl?.callableClasses ?? [])].sort() : [...(fl?.classes ?? [])].sort();
    const matchedGame = isCall ? [...(gm?.callableClasses ?? [])].sort() : [...(gm?.classes ?? [])].sort();
    const matchedBuiltin = isCall ? bi.callableNames : bi.names;

    if (!unknownAccessSeen.has(key)) {
      unknownAccessSeen.add(key);
      unknownAccesses.push({
        file: fileLabel,
        receiverType,
        expr: exprText,
        prop,
        isCall,
        matchedFlash,
        matchedGame,
        matchedBuiltin,
      });
    }

    if (matchedFlash.length === 0 && matchedGame.length === 0 && matchedBuiltin.length === 0) {
      missingUnknownMembers.add(
        `${fileLabel} (${receiverType}) ${exprText}.${prop}${isCall ? "()" : ""}: not found on any Flash, game/Flixel, or built-in class`,
      );
    }
  };

  const checkTypeRef = (rawType: string, ctx: string, hasFlashImport: boolean) => {
    const t = stripPkg(rawType);
    if (
      !t ||
      UNKNOWN_TYPES.has(t) ||
      AS3_CONCRETE_PRIMITIVES.has(t) ||
      symbols.has(t) ||
      embedBaseByClass.has(t) ||
      NON_FLASH_PLATFORM.has(t)
    ) {
      return;
    }
    if (hasFlashImport || rawType.startsWith("flash.") || isFlashType(t)) {
      checkFlashSymbol(t, ctx);
    }
  };

  for (const file of parsed) {
    const cls = file.cls;
    const info = symbols.get(cls.name)!;
    const fileLabel = file.file;
    const hasFlashImport = file.imports.some((i) => i.startsWith("flash."));

    for (const imp of file.imports) {
      if (imp.startsWith("flash.") && !imp.endsWith(".*")) {
        checkFlashSymbol(stripPkg(imp), `${fileLabel} import ${imp}`);
      }
    }

    if (cls.baseClass) {
      checkTypeRef(cls.baseClass, `${fileLabel} extends ${cls.baseClass}`, hasFlashImport);
    }
    for (const f of cls.fields) {
      checkTypeRef(f.type, `${fileLabel} field ${f.name}:${f.type}`, hasFlashImport);
    }

    const selfFlashBase = getAs3FlashBase(cls.name);

    // Per-class inferred types from assignments to untyped (`*`, `Object`) fields & undeclared globals,
    // plus `addEventListener(..., this.handler)` receiver types for `param1.target`.
    const inferredFieldTypes = new Map<string, Set<string>>();
    const fieldHasUnknownAssign = new Set<string>();
    const inferredGlobalTypes = new Map<string, Set<string>>();
    const globalHasUnknownAssign = new Set<string>();
    const eventHandlerTargets = new Map<string, Set<string>>();

    type Scope = {
      isStatic: boolean;
      locals: Map<string, string>;
      inferredLocals: Map<string, Set<string>>;
      eventParamName: string | null;
      eventTargetTypes: Set<string> | null;
    };

    const isConcreteClassType = (t: string | null): t is string =>
      Boolean(
        t &&
          t !== DYNAMIC_MAP_TYPE &&
          !UNKNOWN_TYPES.has(t) &&
          !AS3_CONCRETE_PRIMITIVES.has(t) &&
          !NON_FLASH_PLATFORM.has(t),
      );

    // Pass 1 (lightweight, no diagnostics): gather `addEventListener` target types and assignments to
    // untyped (`Object`/`*`) fields and undeclared globals across the class.
    const quickType = (e: Expr, scope: Scope): string | null => {
      switch (e.kind) {
        case "this":
          return cls.name;
        case "super":
          return cls.baseClass ? stripPkg(cls.baseClass) : null;
        case "paren":
          return quickType(e.expr, scope);
        case "as":
          return e.type.kind === "ident" ? stripPkg(e.type.name) : null;
        case "new":
          if (e.callee.kind === "ident" && !scope.locals.has(e.callee.name)) {
            const c = e.callee.name;
            if (isFlashType(c) || symbols.has(c)) return c;
            if (embedBaseByClass.has(c)) return embedBaseByClass.get(c)!;
          }
          return null;
        case "call":
          if (e.callee.kind === "ident" && e.args.length === 1 && !scope.locals.has(e.callee.name)) {
            const c = e.callee.name;
            if ((isFlashType(c) && /^[A-Z]/.test(c)) || symbols.has(c)) return c;
          }
          return null;
        case "ident": {
          const n = e.name;
          if (scope.locals.has(n)) return scope.locals.get(n)!;
          if (!scope.isStatic && hasAs3DeclaredInstanceMember(cls.name, n)) return getAs3InstanceFieldType(cls.name, n);
          if (info.allStaticMembers.has(n)) return getAs3StaticFieldType(cls.name, n);
          if (!scope.isStatic && selfFlashBase) return resolveFlashMemberType(selfFlashBase, n);
          return null;
        }
        case "member": {
          if (e.obj.kind === "ident" && !scope.locals.has(e.obj.name) && isFlashType(e.obj.name)) {
            return FLASH_STATIC_RETURN_TYPES[e.obj.name]?.[e.prop] ?? null;
          }
          if (e.obj.kind === "ident" && !scope.locals.has(e.obj.name) && symbols.has(e.obj.name)) {
            return getAs3StaticFieldType(e.obj.name, e.prop);
          }
          const ot = quickType(e.obj, scope);
          if (!ot || UNKNOWN_TYPES.has(ot) || AS3_CONCRETE_PRIMITIVES.has(ot) || ot === DYNAMIC_MAP_TYPE) return null;
          if (isFlashType(ot)) return resolveFlashMemberType(ot, e.prop);
          const emb = embedBaseByClass.get(ot);
          if (emb) return resolveFlashMemberType(emb, e.prop);
          if (symbols.has(ot)) return getAs3InstanceFieldType(ot, e.prop);
          return null;
        }
        default:
          return null;
      }
    };

    const preScanExpr = (e: Expr, scope: Scope) => {
      if (e.kind === "assign" && e.op === "=") {
        const rhsT = quickType(e.right, scope);
        if (e.left.kind === "member" && e.left.obj.kind === "this") {
          const declared = getAs3InstanceFieldType(cls.name, e.left.prop);
          if (!declared || UNKNOWN_TYPES.has(declared)) {
            if (isConcreteClassType(rhsT)) {
              let set = inferredFieldTypes.get(e.left.prop);
              if (!set) {
                set = new Set();
                inferredFieldTypes.set(e.left.prop, set);
              }
              set.add(rhsT);
            } else if (!(e.right.kind === "lit" && e.right.litKind === "null")) {
              fieldHasUnknownAssign.add(e.left.prop);
            }
          }
        } else if (e.left.kind === "ident" && KNOWN_UNDECLARED_GLOBALS.has(e.left.name)) {
          if (isConcreteClassType(rhsT)) {
            let set = inferredGlobalTypes.get(e.left.name);
            if (!set) {
              set = new Set();
              inferredGlobalTypes.set(e.left.name, set);
            }
            set.add(rhsT);
          } else if (!(e.right.kind === "lit" && e.right.litKind === "null")) {
            globalHasUnknownAssign.add(e.left.name);
          }
        }
      }
      if (e.kind === "call" && e.args.length >= 2) {
        let recvType: string | null = null;
        if (e.callee.kind === "ident" && e.callee.name === "addEventListener") {
          recvType = cls.name;
        } else if (e.callee.kind === "member" && e.callee.prop === "addEventListener") {
          recvType = quickType(e.callee.obj, scope);
        }
        if (recvType && isConcreteClassType(recvType)) {
          const listener = e.args[1]!;
          let handlerName: string | null = null;
          if (listener.kind === "member" && listener.obj.kind === "this") handlerName = listener.prop;
          else if (listener.kind === "ident" && !scope.locals.has(listener.name)) handlerName = listener.name;
          if (handlerName && hasAs3DeclaredInstanceMethod(cls.name, handlerName)) {
            let set = eventHandlerTargets.get(handlerName);
            if (!set) {
              set = new Set();
              eventHandlerTargets.set(handlerName, set);
            }
            set.add(recvType);
          }
        }
      }
      switch (e.kind) {
        case "paren":
        case "is":
        case "as":
          preScanExpr(e.expr, scope);
          return;
        case "array":
          for (const el of e.elements) preScanExpr(el, scope);
          return;
        case "object":
          for (const p of e.props) preScanExpr(p.value, scope);
          return;
        case "unary":
        case "update":
          preScanExpr(e.arg, scope);
          return;
        case "binary":
        case "assign":
          preScanExpr(e.left, scope);
          preScanExpr(e.right, scope);
          return;
        case "cond":
          preScanExpr(e.test, scope);
          preScanExpr(e.cons, scope);
          preScanExpr(e.alt, scope);
          return;
        case "member":
          preScanExpr(e.obj, scope);
          return;
        case "index":
          preScanExpr(e.obj, scope);
          preScanExpr(e.index, scope);
          return;
        case "call":
        case "new":
          preScanExpr(e.callee, scope);
          for (const a of e.args) preScanExpr(a, scope);
          return;
      }
    };

    const preScanStmt = (s: Stmt, scope: Scope) => {
      switch (s.kind) {
        case "block":
          for (const st of s.stmts) preScanStmt(st, scope);
          return;
        case "var":
          for (const d of s.decls) {
            scope.locals.set(d.name, stripPkg(d.type));
            if (d.init) preScanExpr(d.init, scope);
          }
          return;
        case "expr":
          preScanExpr(s.expr, scope);
          return;
        case "if":
          preScanExpr(s.test, scope);
          preScanStmt(s.cons, scope);
          if (s.alt) preScanStmt(s.alt, scope);
          return;
        case "while":
        case "doWhile":
          preScanExpr(s.test, scope);
          preScanStmt(s.body, scope);
          return;
        case "for":
          if (s.init) {
            if ("kind" in s.init && (s.init.kind === "var" || s.init.kind === "expr" || s.init.kind === "block" || s.init.kind === "empty")) {
              preScanStmt(s.init as Stmt, scope);
            } else {
              preScanExpr(s.init as Expr, scope);
            }
          }
          if (s.test) preScanExpr(s.test, scope);
          if (s.update) preScanExpr(s.update, scope);
          preScanStmt(s.body, scope);
          return;
        case "switch":
          preScanExpr(s.disc, scope);
          for (const c of s.cases) {
            if (c.test) preScanExpr(c.test, scope);
            for (const st of c.stmts) preScanStmt(st, scope);
          }
          return;
        case "return":
          if (s.arg) preScanExpr(s.arg, scope);
          return;
        case "throw":
          preScanExpr(s.arg, scope);
          return;
        case "try":
          for (const st of s.body) preScanStmt(st, scope);
          for (const c of s.catches) {
            const cs: Scope = {
              isStatic: scope.isStatic,
              locals: new Map(scope.locals),
              inferredLocals: new Map(),
              eventParamName: null,
              eventTargetTypes: null,
            };
            cs.locals.set(c.name, stripPkg(c.type));
            for (const st of c.body) preScanStmt(st, cs);
          }
          if (s.fin) for (const st of s.fin) preScanStmt(st, scope);
          return;
      }
    };

    for (const m of cls.methods) {
      const locals = new Map<string, string>();
      for (const p of m.params) locals.set(p.name, stripPkg(p.type));
      const sc: Scope = {
        isStatic: m.isStatic,
        locals,
        inferredLocals: new Map(),
        eventParamName: null,
        eventTargetTypes: null,
      };
      for (const st of m.body) preScanStmt(st, sc);
    }

    // Pass 2: Full member & type verification.
    const checkConcreteMemberOnType = (
      objType: string,
      prop: string,
      isCall: boolean,
      isWrite: boolean,
      ctx: string,
    ): string | null => {
      if (isFlashType(objType)) {
        checkFlashInstanceMember(objType, prop, isCall, isWrite, ctx);
        return resolveFlashMemberType(objType, prop);
      }
      const embBase = embedBaseByClass.get(objType);
      if (embBase) {
        checkFlashInstanceMember(embBase, prop, isCall, isWrite, ctx);
        return resolveFlashMemberType(embBase, prop);
      }
      if (symbols.has(objType)) {
        if (hasAs3DeclaredInstanceMember(objType, prop)) {
          if (isCall) return getAs3InstanceMethodRet(objType, prop);
          if (hasAs3DeclaredInstanceMethod(objType, prop)) return "Function";
          return getAs3InstanceFieldType(objType, prop);
        }
        const fb = getAs3FlashBase(objType);
        if (fb) {
          checkFlashInstanceMember(fb, prop, isCall, isWrite, ctx);
          return resolveFlashMemberType(fb, prop);
        }
      }
      return null;
    };

    const inferExpr = (e: Expr, scope: Scope, isCallee = false, isWrite = false): string | null => {
      switch (e.kind) {
        case "lit":
          if (e.litKind === "number") return "Number";
          if (e.litKind === "string") return "String";
          if (e.litKind === "bool") return "Boolean";
          return null;
        case "this":
          return cls.name;
        case "super":
          return cls.baseClass ? stripPkg(cls.baseClass) : null;
        case "paren":
          return inferExpr(e.expr, scope, isCallee, isWrite);
        case "array":
          for (const el of e.elements) inferExpr(el, scope);
          return "Array";
        case "object":
          for (const p of e.props) inferExpr(p.value, scope);
          return "Object";
        case "unary":
          inferExpr(e.arg, scope);
          return null;
        case "update":
          inferExpr(e.arg, scope, false, true);
          return "Number";
        case "binary":
          inferExpr(e.left, scope);
          inferExpr(e.right, scope);
          return null;
        case "assign": {
          const rhsT = inferExpr(e.right, scope);
          if (e.op === "=" && e.left.kind === "ident" && scope.locals.has(e.left.name)) {
            const declT = scope.locals.get(e.left.name)!;
            if (UNKNOWN_TYPES.has(declT) && rhsT) {
              let s = scope.inferredLocals.get(e.left.name);
              if (!s) {
                s = new Set();
                scope.inferredLocals.set(e.left.name, s);
              }
              s.add(rhsT);
            }
          }
          return inferExpr(e.left, scope, false, true);
        }
        case "cond": {
          inferExpr(e.test, scope);
          const a = inferExpr(e.cons, scope);
          const b = inferExpr(e.alt, scope);
          return a ?? b;
        }
        case "is":
          inferExpr(e.expr, scope);
          if (e.type.kind === "ident") checkTypeRef(e.type.name, `${fileLabel} is ${e.type.name}`, hasFlashImport);
          return "Boolean";
        case "as":
          inferExpr(e.expr, scope);
          if (e.type.kind === "ident") {
            checkTypeRef(e.type.name, `${fileLabel} as ${e.type.name}`, hasFlashImport);
            return stripPkg(e.type.name);
          }
          return null;
        case "ident": {
          const name = e.name;
          if (scope.locals.has(name)) {
            const t = scope.locals.get(name)!;
            if (UNKNOWN_TYPES.has(t)) {
              const inf = scope.inferredLocals.get(name);
              if (inf && inf.size === 1) return [...inf][0]!;
            }
            return t;
          }
          if (KNOWN_UNDECLARED_GLOBALS.has(name)) {
            const inf = inferredGlobalTypes.get(name);
            if (inf && inf.size === 1 && !globalHasUnknownAssign.has(name)) return [...inf][0]!;
            return null;
          }
          if (AS3_CONCRETE_PRIMITIVES.has(name) || NON_FLASH_PLATFORM.has(name)) {
            return null;
          }
          if (symbols.has(name) || embedBaseByClass.has(name)) return null;
          if (!scope.isStatic && hasAs3DeclaredInstanceMember(cls.name, name)) {
            if (isCallee) return getAs3InstanceMethodRet(cls.name, name);
            if (hasAs3DeclaredInstanceMethod(cls.name, name)) return "Function";
            return getAs3InstanceFieldType(cls.name, name);
          }
          if (info.allStaticMembers.has(name)) {
            if (isCallee) return getAs3StaticMethodRet(cls.name, name);
            if (info.ownStaticMethods.has(name)) return "Function";
            return getAs3StaticFieldType(cls.name, name);
          }
          if (!scope.isStatic && selfFlashBase) {
            if (name in flashExports || isFlashType(name)) {
              checkFlashSymbol(name, `${fileLabel} ident ${name}`);
              return null;
            }
            checkFlashInstanceMember(
              selfFlashBase,
              name,
              isCallee,
              isWrite,
              `${fileLabel} (${cls.name} extends ${selfFlashBase}) bare ${name}`,
            );
            return resolveFlashMemberType(selfFlashBase, name);
          }
          if (hasFlashImport || isFlashType(name)) {
            checkFlashSymbol(name, `${fileLabel} ident ${name}`);
          }
          return null;
        }
        case "member": {
          const qual: string[] = [];
          let cur: Expr | null = e;
          while (cur && cur.kind === "member") {
            qual.unshift(cur.prop);
            cur = cur.obj;
          }
          if (cur && cur.kind === "ident" && !scope.locals.has(cur.name) && !hasAs3DeclaredInstanceMember(cls.name, cur.name)) {
            qual.unshift(cur.name);
            if (qual[0] === "flash") {
              if (qual.length >= 4 && /^[A-Z]/.test(qual[qual.length - 2]!)) {
                checkFlashStaticMember(qual[qual.length - 2]!, qual[qual.length - 1]!, isCallee, `${fileLabel} ${qual.join(".")}`);
              } else {
                checkFlashSymbol(qual[qual.length - 1]!, `${fileLabel} ${qual.join(".")}`);
              }
              return null;
            }
            if (qual[0] === "com" || qual[0] === "org" || qual[0] === "prerollAssets") {
              return null;
            }
          }

          // Static Flash class member (`StageScaleMode.SHOW_ALL`, `MouseEvent.MOUSE_DOWN`, `Mouse.show`, etc.)
          if (
            e.obj.kind === "ident" &&
            !scope.locals.has(e.obj.name) &&
            !hasAs3DeclaredInstanceMember(cls.name, e.obj.name) &&
            isFlashType(e.obj.name)
          ) {
            checkFlashStaticMember(e.obj.name, e.prop, isCallee, `${fileLabel} ${e.obj.name}.${e.prop}`);
            return FLASH_STATIC_RETURN_TYPES[e.obj.name]?.[e.prop] ?? null;
          }

          // Non-Flash platform static member (`TweenLite.to`, `Quad.easeOut`, `GlobalVarContainer.vars`, `MD5.hash`)
          if (
            e.obj.kind === "ident" &&
            !scope.locals.has(e.obj.name) &&
            !hasAs3DeclaredInstanceMember(cls.name, e.obj.name) &&
            NON_FLASH_PLATFORM.has(e.obj.name)
          ) {
            checkPlatformStaticMember(e.obj.name, e.prop, isCallee, `${fileLabel} ${e.obj.name}.${e.prop}`);
            return PLATFORM_STATIC_MEMBER_TYPES[e.obj.name]?.[e.prop] ?? null;
          }

          // Static AS3 class member
          if (e.obj.kind === "ident" && !scope.locals.has(e.obj.name) && symbols.has(e.obj.name)) {
            if (isCallee) return getAs3StaticMethodRet(e.obj.name, e.prop);
            const targetInfo = symbols.get(e.obj.name)!;
            if (targetInfo.ownStaticMethods.has(e.prop)) return "Function";
            return getAs3StaticFieldType(e.obj.name, e.prop);
          }

          // Standard AS3/JS built-in static (`Math.sin`, `Array.NUMERIC`, etc.)
          if (e.obj.kind === "ident" && !scope.locals.has(e.obj.name) && AS3_CONCRETE_PRIMITIVES.has(e.obj.name)) {
            return null;
          }

          const objType = inferExpr(e.obj, scope, false, false);

          // Dynamic map key access (`SharedObject.data.bestLaps`, `LoaderInfo.parameters.api_path`, `GlobalVarContainer.vars.strDomain`)
          if (objType === DYNAMIC_MAP_TYPE) {
            dynamicMapAccesses.add(`${fileLabel}: ${exprToString(e.obj)}.${e.prop}`);
            return null;
          }

          if (objType && (AS3_CONCRETE_PRIMITIVES.has(objType) || NON_FLASH_PLATFORM.has(objType))) {
            return null;
          }

          // `this.<untypedField>.prop` where `<untypedField>` has known concrete assigned types (e.g. `Preloader.oStage = stage`)
          if (
            (!objType || UNKNOWN_TYPES.has(objType)) &&
            e.obj.kind === "member" &&
            e.obj.obj.kind === "this" &&
            inferredFieldTypes.has(e.obj.prop)
          ) {
            const candidates = inferredFieldTypes.get(e.obj.prop)!;
            let ret: string | null = null;
            for (const ct of candidates) {
              ret = checkConcreteMemberOnType(ct, e.prop, isCallOrCallee(isCallee), isWrite, `${fileLabel} (inferred ${ct} via this.${e.obj.prop}).${e.prop}`) ?? ret;
            }
            if (fieldHasUnknownAssign.has(e.obj.prop)) {
              checkUnknownReceiverMember(fileLabel, objType || "untyped", exprToString(e.obj), e.prop, isCallee);
            }
            return ret;
          }

          // Unknown receiver (`*`, `Object`, untyped expression such as array element, `new param1()`, `Event.target`)
          if (!objType || UNKNOWN_TYPES.has(objType)) {
            checkUnknownReceiverMember(fileLabel, objType || "untyped", exprToString(e.obj), e.prop, isCallee);
            return null;
          }

          if (e.obj.kind === "super") {
            const flashBase = getAs3FlashBase(objType);
            if (isFlashType(objType)) {
              checkFlashInstanceMember(objType, e.prop, isCallee, isWrite, `${fileLabel} super.${e.prop}`);
              return resolveFlashMemberType(objType, e.prop);
            }
            if (!hasAs3DeclaredInstanceMember(objType, e.prop) && flashBase) {
              checkFlashInstanceMember(flashBase, e.prop, isCallee, isWrite, `${fileLabel} super.${e.prop}`);
              return resolveFlashMemberType(flashBase, e.prop);
            }
            return isCallee ? getAs3InstanceMethodRet(objType, e.prop) : getAs3InstanceFieldType(objType, e.prop);
          }

          // `param1.target` inside an event handler whose `addEventListener` receiver type is known
          // (e.g. `FlxKong.as`: `_loc4_.contentLoaderInfo.addEventListener(Event.COMPLETE, this.APILoaded)` -> `LoaderInfo`)
          if (
            resolveEventTargets &&
            e.prop === "target" &&
            e.obj.kind === "ident" &&
            e.obj.name === scope.eventParamName &&
            scope.eventTargetTypes &&
            scope.eventTargetTypes.size === 1
          ) {
            checkFlashInstanceMember(objType, e.prop, isCallee, isWrite, `${fileLabel} (${objType}).${e.prop}`);
            return [...scope.eventTargetTypes][0]!;
          }

          return checkConcreteMemberOnType(
            objType,
            e.prop,
            isCallee,
            isWrite,
            `${fileLabel} (${objType}).${e.prop}`,
          );
        }
        case "index":
          inferExpr(e.obj, scope);
          inferExpr(e.index, scope);
          return null;
        case "call": {
          for (const a of e.args) inferExpr(a, scope);
          if (e.callee.kind === "ident" && e.args.length === 1 && !scope.locals.has(e.callee.name)) {
            const cname = e.callee.name;
            if (isFlashType(cname) && typeof flashExports[cname] === "function" && /^[A-Z]/.test(cname)) {
              checkFlashSymbol(cname, `${fileLabel} cast ${cname}()`);
              return cname;
            }
            if (symbols.has(cname)) return cname;
          }
          return inferExpr(e.callee, scope, true);
        }
        case "new": {
          for (const a of e.args) inferExpr(a, scope);
          if (e.callee.kind === "ident") {
            const cname = e.callee.name;
            if (scope.locals.has(cname)) return null;
            checkTypeRef(cname, `${fileLabel} new ${cname}()`, hasFlashImport);
            if (isFlashType(cname)) return cname;
            if (embedBaseByClass.has(cname)) return embedBaseByClass.get(cname)!;
            if (symbols.has(cname)) return cname;
            return null;
          }
          inferExpr(e.callee, scope, true);
          return null;
        }
      }
    };

    const isCallOrCallee = (v: boolean) => v;

    const walkStmt = (s: Stmt, scope: Scope) => {
      switch (s.kind) {
        case "empty":
        case "break":
        case "continue":
          return;
        case "block":
          for (const st of s.stmts) walkStmt(st, scope);
          return;
        case "var":
          for (const d of s.decls) {
            checkTypeRef(d.type, `${fileLabel} var ${d.name}:${d.type}`, hasFlashImport);
            const stripped = stripPkg(d.type);
            scope.locals.set(d.name, stripped);
            if (d.init) {
              const initT = inferExpr(d.init, scope);
              if (UNKNOWN_TYPES.has(stripped) && initT) {
                scope.inferredLocals.set(d.name, new Set([initT]));
              }
            }
          }
          return;
        case "expr":
          inferExpr(s.expr, scope);
          return;
        case "if":
          inferExpr(s.test, scope);
          walkStmt(s.cons, scope);
          if (s.alt) walkStmt(s.alt, scope);
          return;
        case "while":
          inferExpr(s.test, scope);
          walkStmt(s.body, scope);
          return;
        case "doWhile":
          walkStmt(s.body, scope);
          inferExpr(s.test, scope);
          return;
        case "for":
          if (s.init) {
            if ("kind" in s.init && (s.init.kind === "var" || s.init.kind === "expr" || s.init.kind === "block" || s.init.kind === "empty")) {
              walkStmt(s.init as Stmt, scope);
            } else {
              inferExpr(s.init as Expr, scope);
            }
          }
          if (s.test) inferExpr(s.test, scope);
          if (s.update) inferExpr(s.update, scope);
          walkStmt(s.body, scope);
          return;
        case "switch":
          inferExpr(s.disc, scope);
          for (const c of s.cases) {
            if (c.test) inferExpr(c.test, scope);
            for (const st of c.stmts) walkStmt(st, scope);
          }
          return;
        case "return":
          if (s.arg) inferExpr(s.arg, scope);
          return;
        case "throw":
          inferExpr(s.arg, scope);
          return;
        case "try":
          for (const st of s.body) walkStmt(st, scope);
          for (const c of s.catches) {
            checkTypeRef(c.type, `${fileLabel} catch ${c.name}:${c.type}`, hasFlashImport);
            const cScope: Scope = {
              isStatic: scope.isStatic,
              locals: new Map(scope.locals),
              inferredLocals: new Map(scope.inferredLocals),
              eventParamName: scope.eventParamName,
              eventTargetTypes: scope.eventTargetTypes,
            };
            cScope.locals.set(c.name, stripPkg(c.type));
            for (const st of c.body) walkStmt(st, cScope);
          }
          if (s.fin) {
            for (const st of s.fin) walkStmt(st, scope);
          }
          return;
      }
    };

    for (const f of cls.fields) {
      if (f.init) {
        inferExpr(f.init, {
          isStatic: f.isStatic,
          locals: new Map(),
          inferredLocals: new Map(),
          eventParamName: null,
          eventTargetTypes: null,
        });
      }
    }
    for (const m of cls.methods) {
      checkTypeRef(m.returnType, `${fileLabel} method ${m.name}():${m.returnType}`, hasFlashImport);
      const locals = new Map<string, string>();
      const inferredLocals = new Map<string, Set<string>>();
      for (const p of m.params) {
        checkTypeRef(p.type, `${fileLabel} param ${p.name}:${p.type}`, hasFlashImport);
        locals.set(p.name, stripPkg(p.type));
        if (p.defaultVal) {
          inferExpr(p.defaultVal, {
            isStatic: m.isStatic,
            locals,
            inferredLocals,
            eventParamName: null,
            eventTargetTypes: null,
          });
        }
      }
      const eventTargets = !m.isStatic ? (eventHandlerTargets.get(m.name) ?? null) : null;
      const firstParam = m.params[0];
      const firstParamType = firstParam ? stripPkg(firstParam.type) : "";
      const isEventParam = firstParamType === "Event" || firstParamType.endsWith("Event");
      const scope: Scope = {
        isStatic: m.isStatic,
        locals,
        inferredLocals,
        eventParamName: eventTargets && isEventParam ? firstParam!.name : null,
        eventTargetTypes: eventTargets && isEventParam ? eventTargets : null,
      };
      for (const st of m.body) walkStmt(st, scope);
    }
  }

  return {
    fileCount: parsed.length,
    verifiedClasses,
    verifiedStaticMembers,
    verifiedInstanceMembers,
    missingClasses: [...missingClasses].sort(),
    missingMembers: [...missingMembers].sort(),
    missingUnknownMembers: [...missingUnknownMembers].sort(),
    unknownAccesses,
    dynamicMapAccesses: [...dynamicMapAccesses].sort(),
  };
}

function formatMatchList(label: string, items: string[], limit = 4): string {
  if (items.length === 0) return "";
  const shown = items.slice(0, limit).join(",");
  const more = items.length > limit ? `,+${items.length - limit}` : "";
  return `${label}:[${shown}${more}]`;
}

function formatUnknownAccessesReport(res: AuditResult): string {
  const lines: string[] = [
    `[flash-audit] ${res.fileCount} AS3 files, ${res.unknownAccesses.length} unique unknown-receiver member accesses (${res.dynamicMapAccesses.length} dynamic-map key accesses):`,
  ];
  for (const u of res.unknownAccesses) {
    const matches = [
      formatMatchList("flash", u.matchedFlash),
      formatMatchList("game", u.matchedGame),
      formatMatchList("builtin", u.matchedBuiltin),
      u.note ? `(${u.note})` : "",
    ]
      .filter(Boolean)
      .join(" ");
    lines.push(`  ${u.file}: (${u.receiverType}) ${u.expr}.${u.prop}${u.isCall ? "()" : ""} -> ${matches || "MISSING"}`);
  }
  return lines.join("\n");
}

describe("Static audit of Flash API usage in Hot Throttle AS3", () => {
  test("every flash.* class, function, static, instance, inherited, and unknown-receiver member exists", () => {
    const res = auditFlashUsage(REAL_FLASH_EXPORTS);
    console.log(formatUnknownAccessesReport(res));

    expect(res.fileCount).toBe(112);
    expect(res.missingClasses).toEqual([]);
    expect(res.missingMembers).toEqual([]);
    expect(res.missingUnknownMembers).toEqual([]);

    // Sanity-check that instance, static, inherited, chained, and addEventListener-target accesses resolved.
    expect(res.verifiedInstanceMembers.has("MouseEvent.updateAfterEvent")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.addEventListener")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.bytesLoaded")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.parameters")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.content")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Stage.frameRate")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Stage.mouseX")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Stage.stageWidth")).toBe(true);
    expect(res.verifiedInstanceMembers.has("BitmapData.copyPixels")).toBe(true);
    expect(res.verifiedInstanceMembers.has("BitmapData.colorTransform")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Sprite.addChild")).toBe(true);
    expect(res.verifiedInstanceMembers.has("MovieClip.nextFrame")).toBe(true);
    expect(res.verifiedStaticMembers.has("StageScaleMode.SHOW_ALL")).toBe(true);
    expect(res.verifiedStaticMembers.has("StageAlign.TOP_LEFT")).toBe(true);
    expect(res.verifiedStaticMembers.has("Mouse.show")).toBe(true);
    expect(res.verifiedStaticMembers.has("SharedObject.getLocal")).toBe(true);
    expect(res.verifiedStaticMembers.has("ExternalInterface.call")).toBe(true);
    expect(res.verifiedStaticMembers.has("Event.ENTER_FRAME")).toBe(true);
    expect(res.verifiedStaticMembers.has("MouseEvent.MOUSE_DOWN")).toBe(true);
    expect(res.verifiedStaticMembers.has("KeyboardEvent.KEY_DOWN")).toBe(true);
    expect(res.verifiedStaticMembers.has("TweenLite.to")).toBe(true);
  });

  test("meta-tests: deleting Loader/LoaderInfo.content, inherited DisplayObject member, static, and event constant each fails", () => {
    // 1a. Deleting `LoaderInfo.content` fails on the real Hot Throttle corpus (`FlxKong.as:31` `param1.target.content`,
    //     where `APILoaded` is attached to `_loc4_.contentLoaderInfo` on line 24).
    class LoaderInfoNoContent extends flashEvents.EventDispatcher {
      url = "";
      parameters: Record<string, string> = {};
      bytesLoaded = 1;
      bytesTotal = 1;
    }
    const resLoaderInfoContent = auditFlashUsage({ ...REAL_FLASH_EXPORTS, LoaderInfo: LoaderInfoNoContent });
    expect(resLoaderInfoContent.missingMembers.some((m) => m.includes("LoaderInfo.content"))).toBe(true);

    // 1b. Deleting `.content` from BOTH `Loader` and `LoaderInfo` fails the unknown-receiver member check
    //     even when `addEventListener` target inference is turned off (`param1.target` stays untyped `Object`).
    class LoaderNoContent extends flashDisplay.DisplayObjectContainer {
      readonly contentLoaderInfo = new LoaderInfoNoContent();
      load(_req: any): void {}
    }
    const resUntypedContent = auditFlashUsage(
      { ...REAL_FLASH_EXPORTS, Loader: LoaderNoContent, LoaderInfo: LoaderInfoNoContent },
      { resolveEventTargets: false },
    );
    expect(resUntypedContent.missingUnknownMembers.some((m) => m.includes("FlxKong.as") && m.includes(".content"))).toBe(true);

    // 1c. Deleting `Loader.content` specifically fails whenever AS3 accesses `.content` on a `Loader`.
    //     (Note: in the 112 translated Hot Throttle + Flixel files, `FlxKong.as:24,31` listens on
    //     `loader.contentLoaderInfo`, so `param1.target.content` reads `LoaderInfo.content`; `Loader.content`
    //     itself only appears in untranslated Flex `mx/modules/ModuleManager.as`.)
    const resLoaderContent = auditFlashUsage(
      { ...REAL_FLASH_EXPORTS, Loader: LoaderNoContent },
      {
        extraFiles: [
          {
            file: "__meta_loader_content__.as",
            src: `package { import flash.display.Loader; public class __MetaLoader { public function f():void { var l:Loader = new Loader(); var c:* = l.content; } } }`,
          },
        ],
      },
    );
    expect(resLoaderContent.missingMembers.some((m) => m.includes("Loader.content"))).toBe(true);

    // 2. Deleting an inherited `DisplayObject` member (`DisplayObject.mouseX`, inherited by Stage/Sprite/FlxGame/Preloader).
    const mouseXDesc = Object.getOwnPropertyDescriptor(flashDisplay.DisplayObject.prototype, "mouseX")!;
    delete (flashDisplay.DisplayObject.prototype as any).mouseX;
    try {
      const resInheritedDisplayObj = auditFlashUsage(REAL_FLASH_EXPORTS);
      expect(resInheritedDisplayObj.missingMembers.some((m) => m.includes(".mouseX"))).toBe(true);
    } finally {
      Object.defineProperty(flashDisplay.DisplayObject.prototype, "mouseX", mouseXDesc);
    }

    // 3. Deleting an inherited `EventDispatcher` member (`LoaderInfo` without `addEventListener`).
    class BareLoaderInfo {
      bytesLoaded = 1;
      bytesTotal = 1;
      parameters = {};
      content = null;
    }
    const resInheritedEventDisp = auditFlashUsage({ ...REAL_FLASH_EXPORTS, LoaderInfo: BareLoaderInfo });
    expect(resInheritedEventDisp.missingMembers.some((m) => m.includes("LoaderInfo.addEventListener"))).toBe(true);

    // 4. Deleting a static Flash member (`StageScaleMode.SHOW_ALL`, `Mouse.show`).
    const resStaticConst = auditFlashUsage({ ...REAL_FLASH_EXPORTS, StageScaleMode: class {} });
    expect(resStaticConst.missingMembers.some((m) => m.includes("StageScaleMode.SHOW_ALL"))).toBe(true);
    const resStaticMethod = auditFlashUsage({ ...REAL_FLASH_EXPORTS, Mouse: class {} });
    expect(resStaticMethod.missingMembers.some((m) => m.includes("Mouse.show"))).toBe(true);

    // 5. Deleting an event constant (`Event.ENTER_FRAME`, `MouseEvent.MOUSE_DOWN`, `KeyboardEvent.KEY_DOWN`).
    class EventNoEnterFrame extends flashEvents.Event {}
    const eventWithoutEnterFrame = Object.assign(
      function EventStub(this: any, type: string) {
        return new flashEvents.Event(type);
      },
      {
        ACTIVATE: flashEvents.Event.ACTIVATE,
        DEACTIVATE: flashEvents.Event.DEACTIVATE,
        SOUND_COMPLETE: flashEvents.Event.SOUND_COMPLETE,
        COMPLETE: flashEvents.Event.COMPLETE,
        INIT: flashEvents.Event.INIT,
        ADDED_TO_STAGE: flashEvents.Event.ADDED_TO_STAGE,
      },
    );
    eventWithoutEnterFrame.prototype = EventNoEnterFrame.prototype;
    const resEventConst = auditFlashUsage({ ...REAL_FLASH_EXPORTS, Event: eventWithoutEnterFrame });
    expect(resEventConst.missingMembers.some((m) => m.includes("Event.ENTER_FRAME"))).toBe(true);

    const mouseEventNoDown = Object.assign(
      function MouseEventStub(this: any, type: string) {
        return new flashEvents.MouseEvent(type);
      },
      {
        MOUSE_UP: flashEvents.MouseEvent.MOUSE_UP,
        MOUSE_MOVE: flashEvents.MouseEvent.MOUSE_MOVE,
        MOUSE_OUT: flashEvents.MouseEvent.MOUSE_OUT,
        MOUSE_OVER: flashEvents.MouseEvent.MOUSE_OVER,
        CLICK: flashEvents.MouseEvent.CLICK,
      },
    );
    mouseEventNoDown.prototype = flashEvents.MouseEvent.prototype;
    const resMouseEventConst = auditFlashUsage({ ...REAL_FLASH_EXPORTS, MouseEvent: mouseEventNoDown });
    expect(resMouseEventConst.missingMembers.some((m) => m.includes("MouseEvent.MOUSE_DOWN"))).toBe(true);

    // 6. Deleting an instance method (`MouseEvent.updateAfterEvent`) and an untyped-receiver member (`Stage.stageWidth` via `Preloader.oStage`).
    class BrokenMouseEvent extends flashEvents.Event {
      static readonly MOUSE_DOWN = flashEvents.MouseEvent.MOUSE_DOWN;
      static readonly MOUSE_UP = flashEvents.MouseEvent.MOUSE_UP;
      static readonly MOUSE_MOVE = flashEvents.MouseEvent.MOUSE_MOVE;
      static readonly MOUSE_OUT = flashEvents.MouseEvent.MOUSE_OUT;
      static readonly MOUSE_OVER = flashEvents.MouseEvent.MOUSE_OVER;
      static readonly CLICK = flashEvents.MouseEvent.CLICK;
    }
    const resInst = auditFlashUsage({ ...REAL_FLASH_EXPORTS, MouseEvent: BrokenMouseEvent });
    expect(resInst.missingMembers.some((m) => m.includes("MouseEvent.updateAfterEvent"))).toBe(true);

    class StageNoWidth extends flashDisplay.DisplayObjectContainer {
      stageHeight = 600;
      frameRate = 60;
      color = 0xffffff;
      scaleMode = flashDisplay.StageScaleMode.SHOW_ALL;
      align = "";
      quality = flashDisplay.StageQuality.HIGH;
      showDefaultContextMenu = false;
    }
    const resUntypedStage = auditFlashUsage({ ...REAL_FLASH_EXPORTS, Stage: StageNoWidth });
    expect(resUntypedStage.missingMembers.some((m) => m.includes("Preloader.as") && m.includes("this.oStage") && m.includes("stageWidth"))).toBe(true);
    expect(resUntypedStage.missingUnknownMembers.some((m) => m.includes("Preloader.as") && m.includes("this.oStage.stageWidth"))).toBe(true);

    // 7. Unknown-receiver member access to a non-existent Flash/game member fails.
    const resBogusUntyped = auditFlashUsage(REAL_FLASH_EXPORTS, {
      extraFiles: [
        {
          file: "__meta_untyped__.as",
          src: `package { public class __MetaUntyped { public function f(x:*):void { x.definitelyMissingFlashProp(); } } }`,
        },
      ],
    });
    expect(resBogusUntyped.missingUnknownMembers.some((m) => m.includes("definitelyMissingFlashProp"))).toBe(true);
  });

  test("FlxKong is never constructed or called in the released Hot Throttle AS3", () => {
    const allAs = collectFiles(SCRIPTS_DIR);
    const refs: string[] = [];
    for (const p of allAs) {
      const rel = relative(SCRIPTS_DIR, p).replace(/\\/g, "/");
      if (rel === "org/flixel/data/FlxKong.as") continue;
      const src = readFileSync(p, "utf8");
      const lines = src.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (/\bFlxKong\b|\bkong\b/i.test(line)) {
          refs.push(`${rel}:${idx + 1}: ${line.trim()}`);
        }
      });
    }
    // Only FlxG's unused library field declaration and null initialization reference FlxKong.
    expect(refs).toEqual([
      "org/flixel/FlxG.as:14: public static var kong:FlxKong;",
      "org/flixel/FlxG.as:292: kong = null;",
    ]);
  });
});
