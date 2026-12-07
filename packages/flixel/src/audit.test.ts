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

// Flash classes where AS3 marks the class `dynamic` (arbitrary string keys allowed).
const DYNAMIC_FLASH_CLASSES = new Set(["URLVariables"]);

// Flash inheritance hierarchy and known member/return types so inherited and chained
// accesses (`stage.frameRate`, `loader.contentLoaderInfo.addEventListener`,
// `bmp.bitmapData.copyPixels`, `MouseEvent.updateAfterEvent`, etc.) all resolve.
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
  DisplayObject: {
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
    addChild: "DisplayObject",
    addChildAt: "DisplayObject",
    removeChild: "DisplayObject",
    removeChildAt: "DisplayObject",
    getChildAt: "DisplayObject",
  },
  Sprite: {
    graphics: "Graphics",
  },
  Bitmap: {
    bitmapData: "BitmapData",
  },
  BitmapData: {
    rect: "Rectangle",
    clone: "BitmapData",
  },
  Loader: {
    contentLoaderInfo: "LoaderInfo",
    content: "DisplayObject",
  },
  LoaderInfo: {
    content: "DisplayObject",
  },
  Sound: {
    play: "SoundChannel",
  },
  SoundChannel: {
    soundTransform: "SoundTransform",
  },
  TextField: {
    defaultTextFormat: "TextFormat",
    getTextFormat: "TextFormat",
    getLineMetrics: "TextLineMetrics",
  },
  Point: {
    clone: "Point",
  },
  Rectangle: {
    clone: "Rectangle",
  },
  Matrix: {
    clone: "Matrix",
  },
};

const FLASH_STATIC_RETURN_TYPES: Record<string, Record<string, string>> = {
  SharedObject: {
    getLocal: "SharedObject",
  },
};

const AS3_PRIMITIVES_AND_BUILTINS = new Set([
  "int", "uint", "Number", "Boolean", "String", "void", "*", "Object", "Array", "Class",
  "Function", "Error", "RegExp", "Date", "Math", "XML", "XMLList", "Namespace", "QName",
  "ArgumentError", "RangeError", "TypeError", "ReferenceError", "URIError", "EvalError",
  "SyntaxError", "VerifyError", "DefinitionError", "SecurityError",
  "parseInt", "parseFloat", "isNaN", "isFinite", "escape", "unescape",
  "encodeURI", "decodeURI", "encodeURIComponent", "decodeURIComponent",
  "trace", "NaN", "Infinity", "undefined", "null", "true", "false",
]);

const NON_FLASH_PLATFORM = new Set([
  "TweenLite", "Quad", "Linear",
  "GlobalVarContainer", "Preroller", "_mcPlay",
  "MD5",
]);

const KNOWN_UNDECLARED_GLOBALS = new Set([
  "leftHead", "_restart", "cactus", "i", "camera", "skipCutscene",
  "time_until_next_level_next_level", "position", "bloodAnimationIndexIndex", "animCoutner",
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

interface AuditResult {
  fileCount: number;
  verifiedClasses: Set<string>;
  verifiedStaticMembers: Set<string>;
  verifiedInstanceMembers: Set<string>;
  missingClasses: string[];
  missingMembers: string[];
}

function auditFlashUsage(flashExports: Record<string, any>): AuditResult {
  setPlatform({
    assets: new MemoryAssetStore(),
    audio: silentAudio,
    storage: new MemoryStorage(),
    fonts: new TtfFontRasterizer(),
    nowMs: 0,
    openUrl() {},
  });

  const { parsed, embedBaseByClass } = loadCorpus();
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

  for (const [name, info] of symbols) {
    const im = new Map<string, string>();
    const sm = new Map<string, string>();
    const own = new Set<string>([...info.ownInstanceFields, ...info.ownInstanceMethods]);
    for (const m of info.ast.cls.methods) {
      if (m.kind === "method") {
        if (m.isStatic) sm.set(m.name, stripPkg(m.returnType));
        else im.set(m.name, stripPkg(m.returnType));
      }
    }
    instMethodRet.set(name, im);
    staticMethodRet.set(name, sm);
    ownAs3Members.set(name, own);
  }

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

  const getAs3InstanceFieldType = (clsName: string, prop: string): string | null => {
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

  const checkFlashInstanceMember = (clsName: string, prop: string, isCall: boolean, ctx: string) => {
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
    } else {
      verifiedInstanceMembers.add(`${clsName}.${prop}`);
    }
  };

  const checkTypeRef = (rawType: string, ctx: string, hasFlashImport: boolean) => {
    const t = stripPkg(rawType);
    if (!t || AS3_PRIMITIVES_AND_BUILTINS.has(t) || symbols.has(t) || embedBaseByClass.has(t) || NON_FLASH_PLATFORM.has(t)) {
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
    type Scope = { isStatic: boolean; locals: Map<string, string> };

    const inferExpr = (e: Expr, scope: Scope, isCallee = false): string | null => {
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
          return inferExpr(e.expr, scope, isCallee);
        case "array":
          for (const el of e.elements) inferExpr(el, scope);
          return "Array";
        case "object":
          for (const p of e.props) inferExpr(p.value, scope);
          return "Object";
        case "unary":
        case "update":
          inferExpr(e.arg, scope);
          return null;
        case "binary":
          inferExpr(e.left, scope);
          inferExpr(e.right, scope);
          return null;
        case "assign":
          inferExpr(e.left, scope);
          inferExpr(e.right, scope);
          return inferExpr(e.left, scope);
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
          if (scope.locals.has(name)) return scope.locals.get(name)!;
          if (AS3_PRIMITIVES_AND_BUILTINS.has(name) || NON_FLASH_PLATFORM.has(name) || KNOWN_UNDECLARED_GLOBALS.has(name)) {
            return null;
          }
          if (symbols.has(name) || embedBaseByClass.has(name)) return null;
          if (!scope.isStatic && hasAs3DeclaredInstanceMember(cls.name, name)) {
            return isCallee ? getAs3InstanceMethodRet(cls.name, name) : getAs3InstanceFieldType(cls.name, name);
          }
          if (info.allStaticMembers.has(name)) {
            return isCallee ? getAs3StaticMethodRet(cls.name, name) : getAs3StaticFieldType(cls.name, name);
          }
          if (!scope.isStatic && selfFlashBase) {
            if (name in flashExports || isFlashType(name)) {
              checkFlashSymbol(name, `${fileLabel} ident ${name}`);
              return null;
            }
            checkFlashInstanceMember(selfFlashBase, name, isCallee, `${fileLabel} (${cls.name} extends ${selfFlashBase}) bare ${name}`);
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
          if (cur && cur.kind === "ident") {
            qual.unshift(cur.name);
            if (qual[0] === "flash") {
              const leaf = qual[qual.length - 1]!;
              checkFlashSymbol(leaf, `${fileLabel} ${qual.join(".")}`);
              return null;
            }
            if (qual[0] === "com" || qual[0] === "org" || qual[0] === "prerollAssets") {
              return null;
            }
          }

          if (
            e.obj.kind === "ident" &&
            !scope.locals.has(e.obj.name) &&
            !hasAs3DeclaredInstanceMember(cls.name, e.obj.name) &&
            isFlashType(e.obj.name)
          ) {
            checkFlashStaticMember(e.obj.name, e.prop, isCallee, `${fileLabel} ${e.obj.name}.${e.prop}`);
            return FLASH_STATIC_RETURN_TYPES[e.obj.name]?.[e.prop] ?? null;
          }

          if (e.obj.kind === "ident" && !scope.locals.has(e.obj.name) && symbols.has(e.obj.name)) {
            return isCallee ? getAs3StaticMethodRet(e.obj.name, e.prop) : getAs3StaticFieldType(e.obj.name, e.prop);
          }

          const objType = inferExpr(e.obj, scope, false);
          if (!objType || AS3_PRIMITIVES_AND_BUILTINS.has(objType) || NON_FLASH_PLATFORM.has(objType)) {
            return null;
          }

          if (e.obj.kind === "super") {
            const flashBase = getAs3FlashBase(objType);
            if (isFlashType(objType)) {
              checkFlashInstanceMember(objType, e.prop, isCallee, `${fileLabel} super.${e.prop}`);
              return resolveFlashMemberType(objType, e.prop);
            }
            if (!hasAs3DeclaredInstanceMember(objType, e.prop) && flashBase) {
              checkFlashInstanceMember(flashBase, e.prop, isCallee, `${fileLabel} super.${e.prop}`);
              return resolveFlashMemberType(flashBase, e.prop);
            }
            return isCallee ? getAs3InstanceMethodRet(objType, e.prop) : getAs3InstanceFieldType(objType, e.prop);
          }

          if (isFlashType(objType)) {
            checkFlashInstanceMember(objType, e.prop, isCallee, `${fileLabel} (${objType}).${e.prop}`);
            return resolveFlashMemberType(objType, e.prop);
          }

          const embBase = embedBaseByClass.get(objType);
          if (embBase) {
            checkFlashInstanceMember(embBase, e.prop, isCallee, `${fileLabel} (${objType}:${embBase}).${e.prop}`);
            return resolveFlashMemberType(embBase, e.prop);
          }

          if (symbols.has(objType)) {
            if (hasAs3DeclaredInstanceMember(objType, e.prop)) {
              return isCallee ? getAs3InstanceMethodRet(objType, e.prop) : getAs3InstanceFieldType(objType, e.prop);
            }
            const fb = getAs3FlashBase(objType);
            if (fb) {
              checkFlashInstanceMember(fb, e.prop, isCallee, `${fileLabel} (${objType} extends ${fb}).${e.prop}`);
              return resolveFlashMemberType(fb, e.prop);
            }
          }
          return null;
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
            scope.locals.set(d.name, stripPkg(d.type));
            if (d.init) inferExpr(d.init, scope);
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
            const cScope: Scope = { isStatic: scope.isStatic, locals: new Map(scope.locals) };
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
      if (f.init) inferExpr(f.init, { isStatic: f.isStatic, locals: new Map() });
    }
    for (const m of cls.methods) {
      checkTypeRef(m.returnType, `${fileLabel} method ${m.name}():${m.returnType}`, hasFlashImport);
      const locals = new Map<string, string>();
      for (const p of m.params) {
        checkTypeRef(p.type, `${fileLabel} param ${p.name}:${p.type}`, hasFlashImport);
        locals.set(p.name, stripPkg(p.type));
        if (p.defaultVal) inferExpr(p.defaultVal, { isStatic: m.isStatic, locals });
      }
      const scope: Scope = { isStatic: m.isStatic, locals };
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
  };
}

describe("Static audit of Flash API usage in Hot Throttle AS3", () => {
  test("every flash.* class, function, static member, and instance/inherited member exists in packages/flixel/src/flash/", () => {
    const res = auditFlashUsage(REAL_FLASH_EXPORTS);
    expect(res.fileCount).toBe(112);
    expect(res.missingClasses).toEqual([]);
    expect(res.missingMembers).toEqual([]);

    // Sanity-check that instance, static, inherited, and chained accesses were actually resolved.
    expect(res.verifiedInstanceMembers.has("MouseEvent.updateAfterEvent")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.addEventListener")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.bytesLoaded")).toBe(true);
    expect(res.verifiedInstanceMembers.has("LoaderInfo.parameters")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Stage.frameRate")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Stage.mouseX")).toBe(true);
    expect(res.verifiedInstanceMembers.has("BitmapData.copyPixels")).toBe(true);
    expect(res.verifiedInstanceMembers.has("BitmapData.colorTransform")).toBe(true);
    expect(res.verifiedInstanceMembers.has("Sprite.addChild")).toBe(true);
    expect(res.verifiedInstanceMembers.has("MovieClip.nextFrame")).toBe(true);
    expect(res.verifiedStaticMembers.has("StageScaleMode.SHOW_ALL")).toBe(true);
    expect(res.verifiedStaticMembers.has("StageAlign.TOP_LEFT")).toBe(true);
    expect(res.verifiedStaticMembers.has("Mouse.show")).toBe(true);
    expect(res.verifiedStaticMembers.has("SharedObject.getLocal")).toBe(true);
    expect(res.verifiedStaticMembers.has("ExternalInterface.call")).toBe(true);
  });

  test("audit catches missing instance, static, and inherited Flash members", () => {
    // 1. Missing instance method (the round-5 MouseEvent.updateAfterEvent bug)
    class BrokenMouseEvent extends flashEvents.Event {}
    const resInst = auditFlashUsage({ ...REAL_FLASH_EXPORTS, MouseEvent: BrokenMouseEvent });
    expect(resInst.missingMembers.some((m) => m.includes("MouseEvent.updateAfterEvent"))).toBe(true);

    // 2. Missing static constant (StageScaleMode.SHOW_ALL)
    const resStatic = auditFlashUsage({ ...REAL_FLASH_EXPORTS, StageScaleMode: class {} });
    expect(resStatic.missingMembers.some((m) => m.includes("StageScaleMode.SHOW_ALL"))).toBe(true);

    // 3. Missing inherited member (LoaderInfo without EventDispatcher.addEventListener)
    class BareLoaderInfo {
      bytesLoaded = 1;
      bytesTotal = 1;
      parameters = {};
      content = null;
    }
    const resInherited = auditFlashUsage({ ...REAL_FLASH_EXPORTS, LoaderInfo: BareLoaderInfo });
    expect(resInherited.missingMembers.some((m) => m.includes("LoaderInfo.addEventListener"))).toBe(true);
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
