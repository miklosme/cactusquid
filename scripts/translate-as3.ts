// Mechanically translates Hot Throttle's decompiled ActionScript 3
// (`decompiled/hot-throttle/scripts/`) into TypeScript (`apps/hot-throttle/src/generated/`).
//
// Design:
// - Keeps original class names, member names, structure and statement order so every
//   generated file can be compared line-for-line against its AS3 source.
// - Translates `Preloader.as` and `org/flixel/data/FlxFactory.as` alongside the game and
//   Flixel classes, so the game boots through the original preloader into `BurningEnthusiasm`.
// - Skips `com/adultswim/Preroll/*`, `prerollAssets*`, `mx/*`, and Flex style/locale
//   boilerplate: the Adult Swim preroll ad server (`i.cdn.turner.com`) is gone, so
//   `@cactusquid/flixel` shims `Preroller` to complete immediately while keeping the
//   preloader's own art, progress bar, and Click to Play flow.
// - Preserves AS3 semantics that differ from TypeScript:
//   * `int`/`uint` casts and typed-variable truncation (`as3Int` / `as3Uint`)
//   * AS3 default field values (`int`/`uint` -> 0, `Number` -> NaN, `Boolean` -> false, objects -> null)
//   * `is` / `as` operators (`as3Is` / `as3As`)
//   * Implicit `this.` for instance members and `ClassName.` for static members
//   * Bound method closures (`as3Bind(this, "method")`) when a method is passed as a value
//   * Non-strict undeclared globals (e.g. `cactus` in `MenuState`, `i` in `Flame`) via `as3Global`
//   * Embedded asset wrapper classes generated from `decompiled/hot-throttle/symbolClass/symbols.csv`
//
// Usage: bun scripts/translate-as3.ts

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const DECOMPILED = join(ROOT, "decompiled/hot-throttle");
export const SCRIPTS_DIR = join(DECOMPILED, "scripts");
const OUT_DIR = join(ROOT, "apps/hot-throttle/src/generated");

// ---------- 1. Lexer ----------

type TokKind = "ident" | "number" | "string" | "punct" | "eof";
interface Tok {
  kind: TokKind;
  value: string;
  line: number;
}

const MULTI_PUNCT = [
  ">>>=", ">>>", "===", "!==", "<<=", ">>=", "...",
  "==", "!=", "<=", ">=", "&&", "||", "++", "--",
  "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
  "<<", ">>", "::",
];

export function tokenize(src: string, file: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  let line = 1;
  const n = src.length;

  while (i < n) {
    const ch = src[i]!;
    if (ch === " " || ch === "\t" || ch === "\r") {
      i++;
      continue;
    }
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    // Line comment
    if (ch === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    // Block comment
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }
    // RegExp literal (e.g. `re = /\[.*:[0-9]+\]/;`)
    if (ch === "/") {
      const prev = toks[toks.length - 1];
      const canBeRegex =
        !prev ||
        (prev.kind === "punct" &&
          ["=", "(", "[", ",", ":", ";", "{", "!", "?", "&&", "||", "==", "!=", "===", "!=="].includes(prev.value)) ||
        (prev.kind === "ident" && (prev.value === "return" || prev.value === "case" || prev.value === "throw"));
      if (canBeRegex) {
        let val = "/";
        i++;
        let inClass = false;
        while (i < n && (inClass || src[i] !== "/")) {
          if (src[i] === "\\") {
            val += src[i]! + (src[i + 1] ?? "");
            i += 2;
          } else {
            if (src[i] === "[") inClass = true;
            else if (src[i] === "]") inClass = false;
            val += src[i]!;
            i++;
          }
        }
        val += "/";
        i++;
        while (i < n && /[gimsuy]/.test(src[i]!)) {
          val += src[i]!;
          i++;
        }
        toks.push({ kind: "string", value: val, line });
        continue;
      }
    }
    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let val = quote;
      i++;
      while (i < n && src[i] !== quote) {
        if (src[i] === "\\") {
          val += src[i]! + (src[i + 1] ?? "");
          if (src[i + 1] === "\n") line++;
          i += 2;
        } else {
          if (src[i] === "\n") line++;
          val += src[i]!;
          i++;
        }
      }
      val += quote;
      i++;
      toks.push({ kind: "string", value: val, line });
      continue;
    }
    // Number literal (hex, float, scientific, leading dot)
    if ((ch >= "0" && ch <= "9") || (ch === "." && src[i + 1] !== undefined && src[i + 1]! >= "0" && src[i + 1]! <= "9")) {
      const start = i;
      if (ch === "0" && (src[i + 1] === "x" || src[i + 1] === "X")) {
        i += 2;
        while (i < n && /[0-9a-fA-F]/.test(src[i]!)) i++;
      } else {
        while (i < n && src[i]! >= "0" && src[i]! <= "9") i++;
        if (src[i] === "." && src[i + 1] !== ".") {
          i++;
          while (i < n && src[i]! >= "0" && src[i]! <= "9") i++;
        }
        if (src[i] === "e" || src[i] === "E") {
          i++;
          if (src[i] === "+" || src[i] === "-") i++;
          while (i < n && src[i]! >= "0" && src[i]! <= "9") i++;
        }
      }
      toks.push({ kind: "number", value: src.slice(start, i), line });
      continue;
    }
    // Identifier / keyword
    if (/[a-zA-Z_$]/.test(ch)) {
      const start = i;
      while (i < n && /[a-zA-Z0-9_$]/.test(src[i]!)) i++;
      toks.push({ kind: "ident", value: src.slice(start, i), line });
      continue;
    }
    // Multi-char punctuation
    let matched = false;
    for (const p of MULTI_PUNCT) {
      if (src.startsWith(p, i)) {
        toks.push({ kind: "punct", value: p, line });
        i += p.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    // Single-char punctuation
    toks.push({ kind: "punct", value: ch, line });
    i++;
  }
  toks.push({ kind: "eof", value: "", line });
  return toks;
}

// ---------- 2. AST ----------

export interface FileAst {
  file: string;
  pkg: string;
  imports: string[];
  cls: ClassAst;
}

export interface SwfMeta {
  width?: number;
  height?: number;
  backgroundColor?: number;
  frameRate?: number;
}

export interface ClassAst {
  name: string;
  pkg: string;
  baseClass: string | null;
  swfMeta?: SwfMeta;
  fields: FieldAst[];
  methods: MethodAst[];
}

export interface FieldAst {
  visibility: string;
  isStatic: boolean;
  isConst: boolean;
  name: string;
  type: string;
  init: Expr | null;
}

export interface ParamAst {
  name: string;
  type: string;
  defaultVal: Expr | null;
  isRest: boolean;
}

export interface MethodAst {
  visibility: string;
  isStatic: boolean;
  isOverride: boolean;
  kind: "method" | "get" | "set" | "constructor";
  name: string;
  params: ParamAst[];
  returnType: string;
  body: Stmt[];
}

export type Stmt =
  | { kind: "block"; stmts: Stmt[] }
  | { kind: "var"; isConst: boolean; decls: { name: string; type: string; init: Expr | null }[] }
  | { kind: "if"; test: Expr; cons: Stmt; alt: Stmt | null }
  | { kind: "while"; test: Expr; body: Stmt }
  | { kind: "doWhile"; body: Stmt; test: Expr }
  | { kind: "for"; init: Stmt | Expr | null; test: Expr | null; update: Expr | null; body: Stmt }
  | { kind: "switch"; disc: Expr; cases: { test: Expr | null; stmts: Stmt[] }[] }
  | { kind: "return"; arg: Expr | null }
  | { kind: "break"; label: string | null }
  | { kind: "continue"; label: string | null }
  | { kind: "throw"; arg: Expr }
  | { kind: "try"; body: Stmt[]; catches: { name: string; type: string; body: Stmt[] }[]; fin: Stmt[] | null }
  | { kind: "expr"; expr: Expr }
  | { kind: "empty" };

export type Expr =
  | { kind: "lit"; raw: string; litKind: "number" | "string" | "bool" | "null" | "undefined" }
  | { kind: "ident"; name: string }
  | { kind: "this" }
  | { kind: "super" }
  | { kind: "array"; elements: Expr[] }
  | { kind: "object"; props: { key: string; value: Expr }[] }
  | { kind: "unary"; op: string; arg: Expr }
  | { kind: "update"; op: string; arg: Expr; prefix: boolean }
  | { kind: "binary"; op: string; left: Expr; right: Expr }
  | { kind: "assign"; op: string; left: Expr; right: Expr }
  | { kind: "cond"; test: Expr; cons: Expr; alt: Expr }
  | { kind: "call"; callee: Expr; args: Expr[] }
  | { kind: "new"; callee: Expr; args: Expr[] }
  | { kind: "member"; obj: Expr; prop: string }
  | { kind: "index"; obj: Expr; index: Expr }
  | { kind: "is"; expr: Expr; type: Expr }
  | { kind: "as"; expr: Expr; type: Expr }
  | { kind: "paren"; expr: Expr };

// ---------- 3. Parser ----------

export class Parser {
  private pos = 0;
  constructor(private toks: Tok[], private file: string) {}

  private peek(offset = 0): Tok {
    return this.toks[Math.min(this.pos + offset, this.toks.length - 1)]!;
  }
  private next(): Tok {
    return this.toks[this.pos++]!;
  }
  private at(val: string, offset = 0): boolean {
    return this.peek(offset).value === val;
  }
  private match(val: string): boolean {
    if (this.at(val)) {
      this.next();
      return true;
    }
    return false;
  }
  private expect(val: string): Tok {
    const t = this.next();
    if (t.value !== val) {
      throw new Error(`${this.file}:${t.line}: expected '${val}', got '${t.value}' (${t.kind})`);
    }
    return t;
  }
  private expectIdent(): string {
    const t = this.next();
    if (t.kind !== "ident") {
      throw new Error(`${this.file}:${t.line}: expected identifier, got '${t.value}'`);
    }
    return t.value;
  }

  parseFile(): FileAst {
    this.expect("package");
    let pkg = "";
    if (this.peek().kind === "ident") {
      pkg = this.expectIdent();
      while (this.match(".")) pkg += "." + this.expectIdent();
    }
    this.expect("{");
    const imports: string[] = [];
    let cls: ClassAst | null = null;
    let pendingSwfMeta: SwfMeta | undefined;

    while (!this.at("}") && this.peek().kind !== "eof") {
      if (this.match("import")) {
        let imp = this.expectIdent();
        while (this.match(".")) {
          if (this.match("*")) {
            imp += ".*";
            break;
          }
          imp += "." + this.expectIdent();
        }
        this.match(";");
        imports.push(imp);
        continue;
      }
      if (this.match("use")) {
        // `use namespace foo;`
        this.expect("namespace");
        this.expectIdent();
        this.match(";");
        continue;
      }
      if (this.at("[")) {
        // Metadata like [SWF(...)] or [Embed(...)]
        const meta = this.parseMetadata();
        if (meta) pendingSwfMeta = meta;
        continue;
      }
      cls = this.parseClass(pkg);
      if (pendingSwfMeta) {
        cls.swfMeta = pendingSwfMeta;
        pendingSwfMeta = undefined;
      }
    }
    this.expect("}");
    // Trailing package-external declarations like `namespace namespace1 = "...";`
    while (this.peek().kind !== "eof") {
      if (this.match("namespace")) {
        this.expectIdent();
        if (this.match("=")) this.next();
        this.match(";");
      } else {
        this.next();
      }
    }
    if (!cls) throw new Error(`${this.file}: no class found`);
    return { file: this.file, pkg, imports, cls };
  }

  private parseMetadata(): SwfMeta | null {
    this.expect("[");
    const tokens: Tok[] = [];
    let depth = 1;
    while (depth > 0 && this.peek().kind !== "eof") {
      const t = this.next();
      if (t.value === "[") depth++;
      else if (t.value === "]") depth--;
      if (depth > 0) tokens.push(t);
    }
    if (tokens[0]?.kind !== "ident" || tokens[0].value !== "SWF") return null;
    const meta: SwfMeta = {};
    for (let i = 1; i + 2 < tokens.length; i++) {
      const key = tokens[i]!;
      const eq = tokens[i + 1]!;
      const val = tokens[i + 2]!;
      if (key.kind === "ident" && eq.value === "=") {
        const raw = val.kind === "string" ? val.value.slice(1, -1) : val.value;
        if (key.value === "width") meta.width = Number(raw);
        else if (key.value === "height") meta.height = Number(raw);
        else if (key.value === "frameRate") meta.frameRate = Number(raw);
        else if (key.value === "backgroundColor") {
          const hex = raw.replace(/^#|^0x/i, "");
          meta.backgroundColor = parseInt(hex, 16) & 0xffffff;
        }
      }
    }
    return meta;
  }

  private skipMetadata(): void {
    this.parseMetadata();
  }

  private parseClass(pkg: string): ClassAst {
    while (["public", "internal", "dynamic", "final"].includes(this.peek().value)) this.next();
    this.expect("class");
    const name = this.expectIdent();
    let baseClass: string | null = null;
    if (this.match("extends")) {
      baseClass = this.parseTypeName();
    }
    if (this.match("implements")) {
      this.parseTypeName();
      while (this.match(",")) this.parseTypeName();
    }
    this.expect("{");
    const fields: FieldAst[] = [];
    const methods: MethodAst[] = [];

    while (!this.at("}") && this.peek().kind !== "eof") {
      if (this.match(";")) continue;
      if (this.at("[")) {
        this.skipMetadata();
        continue;
      }
      if (this.match("use")) {
        this.expect("namespace");
        this.expectIdent();
        this.match(";");
        continue;
      }
      let visibility = "public";
      let isStatic = false;
      let isOverride = false;
      while (true) {
        const v = this.peek().value;
        if (v === "public" || v === "private" || v === "protected" || v === "internal") {
          visibility = this.next().value;
        } else if (v === "static") {
          isStatic = true;
          this.next();
        } else if (v === "override") {
          isOverride = true;
          this.next();
        } else if (v === "final") {
          this.next();
        } else if (this.peek().kind === "ident" && this.peek(1).value === "var" || this.peek(1).value === "function") {
          // custom namespace modifier like `mx_internal var ...`
          this.next();
        } else {
          break;
        }
      }

      if (this.at("var") || this.at("const")) {
        const isConst = this.next().value === "const";
        const fname = this.expectIdent();
        let type = "*";
        if (this.match(":")) type = this.parseTypeName();
        let init: Expr | null = null;
        if (this.match("=")) init = this.parseExpr();
        this.match(";");
        fields.push({ visibility, isStatic, isConst, name: fname, type, init });
      } else if (this.match("function")) {
        let kind: MethodAst["kind"] = "method";
        if ((this.at("get") || this.at("set")) && this.peek(1).kind === "ident") {
          kind = this.next().value as "get" | "set";
        }
        const mname = this.expectIdent();
        if (kind === "method" && mname === name) kind = "constructor";
        this.expect("(");
        const params: ParamAst[] = [];
        while (!this.at(")") && this.peek().kind !== "eof") {
          const isRest = this.match("...");
          const pname = this.expectIdent();
          let ptype = "*";
          if (this.match(":")) ptype = this.parseTypeName();
          let defaultVal: Expr | null = null;
          if (this.match("=")) defaultVal = this.parseExpr();
          params.push({ name: pname, type: ptype, defaultVal, isRest });
          if (!this.match(",")) break;
        }
        this.expect(")");
        let returnType = "void";
        if (this.match(":")) returnType = this.parseTypeName();
        const body = this.parseBlock();
        methods.push({ visibility, isStatic, isOverride, kind, name: mname, params, returnType, body });
      } else {
        throw new Error(`${this.file}:${this.peek().line}: unexpected token '${this.peek().value}' in class ${name}`);
      }
    }
    this.expect("}");
    return { name, pkg, baseClass, fields, methods };
  }

  private parseTypeName(): string {
    if (this.match("*")) return "*";
    let name = this.expectIdent();
    while (this.match(".")) {
      if (this.match("<")) {
        const inner = this.parseTypeName();
        this.expect(">");
        name += ".<" + inner + ">";
      } else {
        name += "." + this.expectIdent();
      }
    }
    return name;
  }

  private parseBlock(): Stmt[] {
    this.expect("{");
    const stmts: Stmt[] = [];
    while (!this.at("}") && this.peek().kind !== "eof") {
      stmts.push(this.parseStmt());
    }
    this.expect("}");
    return stmts;
  }

  private parseStmt(): Stmt {
    if (this.match(";")) return { kind: "empty" };
    if (this.at("{")) return { kind: "block", stmts: this.parseBlock() };
    if (this.at("var") || this.at("const")) {
      const isConst = this.next().value === "const";
      const decls = this.parseVarDecls();
      this.match(";");
      return { kind: "var", isConst, decls };
    }
    if (this.match("if")) {
      this.expect("(");
      const test = this.parseExpr();
      this.expect(")");
      const cons = this.parseStmt();
      let alt: Stmt | null = null;
      if (this.match("else")) alt = this.parseStmt();
      return { kind: "if", test, cons, alt };
    }
    if (this.match("while")) {
      this.expect("(");
      const test = this.parseExpr();
      this.expect(")");
      const body = this.parseStmt();
      return { kind: "while", test, body };
    }
    if (this.match("do")) {
      const body = this.parseStmt();
      this.expect("while");
      this.expect("(");
      const test = this.parseExpr();
      this.expect(")");
      this.match(";");
      return { kind: "doWhile", body, test };
    }
    if (this.match("for")) {
      this.expect("(");
      let init: Stmt | Expr | null = null;
      if (!this.at(";")) {
        if (this.at("var") || this.at("const")) {
          const isConst = this.next().value === "const";
          init = { kind: "var", isConst, decls: this.parseVarDecls() };
        } else {
          init = this.parseExpr();
        }
      }
      this.expect(";");
      const test = this.at(";") ? null : this.parseExpr();
      this.expect(";");
      const update = this.at(")") ? null : this.parseExpr();
      this.expect(")");
      const body = this.parseStmt();
      return { kind: "for", init, test, update, body };
    }
    if (this.match("switch")) {
      this.expect("(");
      const disc = this.parseExpr();
      this.expect(")");
      this.expect("{");
      const cases: { test: Expr | null; stmts: Stmt[] }[] = [];
      while (!this.at("}") && this.peek().kind !== "eof") {
        let test: Expr | null = null;
        if (this.match("case")) {
          test = this.parseExpr();
          this.expect(":");
        } else if (this.match("default")) {
          this.expect(":");
        } else {
          throw new Error(`${this.file}:${this.peek().line}: expected case or default`);
        }
        const stmts: Stmt[] = [];
        while (!this.at("case") && !this.at("default") && !this.at("}") && this.peek().kind !== "eof") {
          stmts.push(this.parseStmt());
        }
        cases.push({ test, stmts });
      }
      this.expect("}");
      return { kind: "switch", disc, cases };
    }
    if (this.match("return")) {
      if (this.at(";") || this.at("}")) {
        this.match(";");
        return { kind: "return", arg: null };
      }
      const arg = this.parseExpr();
      this.match(";");
      return { kind: "return", arg };
    }
    if (this.match("break")) {
      const label = this.peek().kind === "ident" ? this.next().value : null;
      this.match(";");
      return { kind: "break", label };
    }
    if (this.match("continue")) {
      const label = this.peek().kind === "ident" ? this.next().value : null;
      this.match(";");
      return { kind: "continue", label };
    }
    if (this.match("throw")) {
      const arg = this.parseExpr();
      this.match(";");
      return { kind: "throw", arg };
    }
    if (this.match("try")) {
      const body = this.parseBlock();
      const catches: { name: string; type: string; body: Stmt[] }[] = [];
      while (this.match("catch")) {
        this.expect("(");
        const cname = this.expectIdent();
        let ctype = "*";
        if (this.match(":")) ctype = this.parseTypeName();
        this.expect(")");
        catches.push({ name: cname, type: ctype, body: this.parseBlock() });
      }
      let fin: Stmt[] | null = null;
      if (this.match("finally")) fin = this.parseBlock();
      return { kind: "try", body, catches, fin };
    }
    const expr = this.parseExpr();
    this.match(";");
    return { kind: "expr", expr };
  }

  private parseVarDecls(): { name: string; type: string; init: Expr | null }[] {
    const decls: { name: string; type: string; init: Expr | null }[] = [];
    while (true) {
      const name = this.expectIdent();
      let type = "*";
      if (this.match(":")) type = this.parseTypeName();
      let init: Expr | null = null;
      if (this.match("=")) init = this.parseExpr();
      decls.push({ name, type, init });
      if (!this.match(",")) break;
    }
    return decls;
  }

  private parseExpr(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    const left = this.parseCond();
    const op = this.peek().value;
    if (["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=", ">>>="].includes(op)) {
      this.next();
      const right = this.parseAssign();
      return { kind: "assign", op, left, right };
    }
    return left;
  }

  private parseCond(): Expr {
    const test = this.parseOr();
    if (this.match("?")) {
      const cons = this.parseAssign();
      this.expect(":");
      const alt = this.parseAssign();
      return { kind: "cond", test, cons, alt };
    }
    return test;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.match("||")) left = { kind: "binary", op: "||", left, right: this.parseAnd() };
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseBitOr();
    while (this.match("&&")) left = { kind: "binary", op: "&&", left, right: this.parseBitOr() };
    return left;
  }

  private parseBitOr(): Expr {
    let left = this.parseBitXor();
    while (this.match("|")) left = { kind: "binary", op: "|", left, right: this.parseBitXor() };
    return left;
  }

  private parseBitXor(): Expr {
    let left = this.parseBitAnd();
    while (this.match("^")) left = { kind: "binary", op: "^", left, right: this.parseBitAnd() };
    return left;
  }

  private parseBitAnd(): Expr {
    let left = this.parseEquality();
    while (this.match("&")) left = { kind: "binary", op: "&", left, right: this.parseEquality() };
    return left;
  }

  private parseEquality(): Expr {
    let left = this.parseRelational();
    while (["==", "!=", "===", "!=="].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "binary", op, left, right: this.parseRelational() };
    }
    return left;
  }

  private parseRelational(): Expr {
    let left = this.parseShift();
    while (true) {
      const v = this.peek().value;
      if (["<", "<=", ">", ">=", "instanceof", "in"].includes(v)) {
        const op = this.next().value;
        left = { kind: "binary", op, left, right: this.parseShift() };
      } else if (this.match("is")) {
        left = { kind: "is", expr: left, type: this.parseShift() };
      } else if (this.match("as")) {
        left = { kind: "as", expr: left, type: this.parseShift() };
      } else {
        break;
      }
    }
    return left;
  }

  private parseShift(): Expr {
    let left = this.parseAdd();
    while (["<<", ">>", ">>>"].includes(this.peek().value)) {
      const op = this.next().value;
      left = { kind: "binary", op, left, right: this.parseAdd() };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.at("+") || this.at("-")) {
      const op = this.next().value;
      left = { kind: "binary", op, left, right: this.parseMul() };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.at("*") || this.at("/") || this.at("%")) {
      const op = this.next().value;
      left = { kind: "binary", op, left, right: this.parseUnary() };
    }
    return left;
  }

  private parseUnary(): Expr {
    const v = this.peek().value;
    if (v === "++" || v === "--") {
      this.next();
      return { kind: "update", op: v, arg: this.parseUnary(), prefix: true };
    }
    if (["!", "~", "-", "+", "typeof", "void", "delete"].includes(v)) {
      this.next();
      return { kind: "unary", op: v, arg: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parseCallOrNew();
    if (this.at("++") || this.at("--")) {
      const op = this.next().value;
      expr = { kind: "update", op, arg: expr, prefix: false };
    }
    return expr;
  }

  private parseCallOrNew(): Expr {
    if (this.match("new")) {
      let callee = this.parsePrimary();
      while (true) {
        if (this.match(".")) {
          callee = { kind: "member", obj: callee, prop: this.expectIdent() };
        } else if (this.match("[")) {
          const idx = this.parseExpr();
          this.expect("]");
          callee = { kind: "index", obj: callee, index: idx };
        } else {
          break;
        }
      }
      let args: Expr[] = [];
      if (this.match("(")) {
        args = this.parseArgList();
      }
      let expr: Expr = { kind: "new", callee, args };
      return this.parseMemberSuffix(expr);
    }
    return this.parseMemberSuffix(this.parsePrimary());
  }

  private parseMemberSuffix(expr: Expr): Expr {
    while (true) {
      if (this.match(".")) {
        const prop = this.expectIdent();
        expr = { kind: "member", obj: expr, prop };
      } else if (this.match("[")) {
        const idx = this.parseExpr();
        this.expect("]");
        expr = { kind: "index", obj: expr, index: idx };
      } else if (this.match("(")) {
        const args = this.parseArgList();
        expr = { kind: "call", callee: expr, args };
      } else {
        break;
      }
    }
    return expr;
  }

  private parseArgList(): Expr[] {
    const args: Expr[] = [];
    while (!this.at(")") && this.peek().kind !== "eof") {
      args.push(this.parseExpr());
      if (!this.match(",")) break;
    }
    this.expect(")");
    return args;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.kind === "number") {
      this.next();
      return { kind: "lit", raw: t.value, litKind: "number" };
    }
    if (t.kind === "string") {
      this.next();
      return { kind: "lit", raw: t.value, litKind: "string" };
    }
    if (t.value === "true" || t.value === "false") {
      this.next();
      return { kind: "lit", raw: t.value, litKind: "bool" };
    }
    if (t.value === "null") {
      this.next();
      return { kind: "lit", raw: "null", litKind: "null" };
    }
    if (t.value === "undefined") {
      this.next();
      return { kind: "lit", raw: "undefined", litKind: "undefined" };
    }
    if (t.value === "this") {
      this.next();
      return { kind: "this" };
    }
    if (t.value === "super") {
      this.next();
      return { kind: "super" };
    }
    if (this.match("(")) {
      const expr = this.parseExpr();
      this.expect(")");
      return { kind: "paren", expr };
    }
    if (this.match("[")) {
      const elements: Expr[] = [];
      while (!this.at("]") && this.peek().kind !== "eof") {
        elements.push(this.parseExpr());
        if (!this.match(",")) break;
      }
      this.expect("]");
      return { kind: "array", elements };
    }
    if (this.match("{")) {
      const props: { key: string; value: Expr }[] = [];
      while (!this.at("}") && this.peek().kind !== "eof") {
        const kt = this.next();
        const key = kt.value;
        this.expect(":");
        const value = this.parseExpr();
        props.push({ key, value });
        if (!this.match(",")) break;
      }
      this.expect("}");
      return { kind: "object", props };
    }
    if (t.kind === "ident") {
      this.next();
      return { kind: "ident", name: t.value };
    }
    throw new Error(`${this.file}:${t.line}: unexpected token '${t.value}' (${t.kind})`);
  }
}

// ---------- 4. Platform symbols & Embed discovery ----------

// Symbols provided by `@cactusquid/flixel` (hand-written platform layer).
const PLATFORM_EXPORTS = new Set([
  // flash.display
  "BitmapData", "Bitmap", "DisplayObject", "DisplayObjectContainer", "Sprite", "MovieClip", "Graphics", "Stage", "BlendMode", "Loader", "LoaderInfo", "StageScaleMode", "StageAlign",
  // flash.geom
  "Point", "Rectangle", "Matrix", "ColorTransform",
  // flash.events
  "Event", "EventDispatcher", "KeyboardEvent", "MouseEvent", "IOErrorEvent",
  // flash.text
  "TextField", "TextFormat", "TextLineMetrics", "TextFieldAutoSize", "AntiAliasType", "GridFitType",
  // flash.media
  "Sound", "SoundChannel", "SoundTransform",
  // flash.net
  "SharedObject", "SharedObjectFlushStatus", "URLRequest", "URLVariables", "URLLoader", "URLRequestMethod", "navigateToURL",
  // flash.utils
  "ByteArray", "getTimer", "getDefinitionByName", "getQualifiedClassName",
  // flash.ui
  "Mouse",
  // flash.external
  "ExternalInterface",
  // flash.system
  "Security",
  // com.greensock
  "TweenLite", "Quad", "Linear",
  // com.adultswim.Preroll & prerollAssets
  "GlobalVarContainer", "Preroller", "_mcPlay",
  // com.adobe.crypto
  "MD5",
  // mx.core asset base classes
  "BitmapAsset", "SoundAsset", "ByteArrayAsset", "FontAsset", "SpriteAsset",
]);

// Platform exports that are functions rather than classes (so `fn(x)` is a call, not a class cast).
const PLATFORM_FUNCTIONS = new Set([
  "getTimer", "getDefinitionByName", "getQualifiedClassName", "navigateToURL",
]);

// Genuine undeclared identifiers in Hot Throttle's original AS3 (compiled by mxmlc with -strict=false,
// which binds them to AVM2's dynamic global scope). Any other unresolved identifier fails translation.
const KNOWN_UNDECLARED_GLOBALS = new Set([
  "leftHead",                         // 14 cutscene classes assign/read undeclared `leftHead`
  "_restart",                         // 21 BEObj subclasses assign `_restart = 0` in constructor
  "cactus",                           // MenuState.as: undeclared FlxSprite for Cactus splash
  "i",                                // Flame.as: undeclared loop counter
  "camera",                           // PlayState.as: undeclared Camera instance
  "skipCutscene",                     // BeachOutroCutscene.as: undeclared FlxText
  "time_until_next_level_next_level", // Runner.as: original typo
  "position",                         // org/flixel/FlxSound.as:145: original typo for `_position`
  "bloodAnimationIndexIndex",         // ParticleGenerator.as:93: original typo for `bloodAnimationIndex`
  "animCoutner",                      // Flower.as:68: original typo for `animCounter`
]);

// Known instance members on `flash.display.Sprite` / `MovieClip` (and superclasses) so subclasses
// like `FlxState`, `FlxGame`, and `FlxFactory` resolve inherited Flash properties/methods to `this.<name>`.
const SPRITE_INSTANCE_FIELDS = new Set([
  "x", "y", "width", "height", "scaleX", "scaleY", "alpha", "visible", "rotation",
  "mouseX", "mouseY", "parent", "stage", "graphics", "buttonMode", "useHandCursor",
  "tabEnabled", "mouseEnabled", "mouseChildren", "scrollRect", "mask", "name",
  "numChildren", "loaderInfo", "root", "transform", "filters", "blendMode",
]);
const SPRITE_INSTANCE_FIELD_TYPES = new Map<string, string>([
  ["x", "Number"], ["y", "Number"], ["width", "Number"], ["height", "Number"],
  ["scaleX", "Number"], ["scaleY", "Number"], ["alpha", "Number"], ["rotation", "Number"],
  ["mouseX", "Number"], ["mouseY", "Number"], ["visible", "Boolean"],
  ["buttonMode", "Boolean"], ["useHandCursor", "Boolean"], ["tabEnabled", "Boolean"],
  ["mouseEnabled", "Boolean"], ["mouseChildren", "Boolean"], ["numChildren", "int"], ["name", "String"],
]);
const SPRITE_INSTANCE_METHODS = new Set([
  "addChild", "addChildAt", "removeChild", "removeChildAt", "swapChildren",
  "getChildAt", "getChildIndex", "setChildIndex", "contains",
  "addEventListener", "removeEventListener", "dispatchEvent", "hasEventListener",
  "startDrag", "stopDrag", "hitTestPoint", "hitTestObject", "getRect",
]);
const MOVIECLIP_INSTANCE_FIELDS = new Set(["framesLoaded", "totalFrames", "currentFrame"]);
const MOVIECLIP_INSTANCE_METHODS = new Set(["stop", "play", "nextFrame", "prevFrame", "gotoAndStop", "gotoAndPlay"]);

const JS_GLOBALS = new Set([
  "Math", "Array", "Object", "String", "Number", "Boolean", "Function", "Error",
  "Date", "RegExp", "isNaN", "isFinite", "parseInt", "parseFloat", "escape", "unescape",
  "encodeURI", "decodeURI", "encodeURIComponent", "decodeURIComponent",
  "NaN", "Infinity", "undefined", "trace",
]);

interface EmbedInfo {
  className: string;
  pkg: string;
  baseClass: string;
  charId: string;
  assetKind: "image" | "sound" | "binary" | "font" | "other";
  assetPath: string; // relative to decompiled/hot-throttle/
}

function loadEmbeds(): Map<string, EmbedInfo> {
  const csv = readFileSync(join(DECOMPILED, "symbolClass/symbols.csv"), "utf8");
  const classToId = new Map<string, string>();
  for (const line of csv.split(/\r?\n/)) {
    const m = line.match(/^(\d+);"([^"]+)"$/);
    if (!m) continue;
    classToId.set(m[2]!, m[1]!);
  }

  const byId = new Map<string, { kind: EmbedInfo["assetKind"]; path: string }>();
  const dirs: [EmbedInfo["assetKind"], string][] = [
    ["image", "images"],
    ["sound", "sounds"],
    ["binary", "binaryData"],
    ["font", "fonts"],
  ];
  for (const [kind, dir] of dirs) {
    for (const f of readdirSync(join(DECOMPILED, dir))) {
      const m = f.match(/^(\d+)(?:_|\.)/);
      if (m) byId.set(m[1]!, { kind, path: `${dir}/${f}` });
    }
  }

  const embeds = new Map<string, EmbedInfo>();
  function scan(dir: string) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) {
        const rel = relative(SCRIPTS_DIR, p);
        if (rel === "org" || rel.startsWith("org/flixel")) scan(p);
        continue;
      }
      if (!f.endsWith(".as")) continue;
      const src = readFileSync(p, "utf8");
      const m = src.match(/public class (\w+) extends (BitmapAsset|SoundAsset|ByteArrayAsset|FontAsset|SpriteAsset|MovieClipAsset)\b/);
      if (!m) continue;
      const className = m[1]!;
      const baseClass = m[2]!;
      const pkgMatch = src.match(/^package\s*([\w.]*)/m);
      const pkg = pkgMatch?.[1] ?? "";
      const fqName = pkg ? `${pkg}.${className}` : className;
      const charId = classToId.get(fqName) ?? classToId.get(className) ?? "";
      const asset = byId.get(charId);
      embeds.set(className, {
        className,
        pkg,
        baseClass,
        charId,
        assetKind: asset?.kind ?? "other",
        assetPath: asset?.path ?? "",
      });
    }
  }
  scan(SCRIPTS_DIR);
  return embeds;
}

// ---------- 5. Whole-program symbol table ----------

export interface ClassInfo {
  ast: FileAst;
  outRel: string; // relative to OUT_DIR, e.g. "MenuState.ts" or "org/flixel/FlxSprite.ts"
  ownInstanceFields: Set<string>;
  ownInstanceMethods: Set<string>;
  ownInstanceGetSet: Set<string>;
  ownStaticFields: Set<string>;
  ownStaticMethods: Set<string>;
  allInstanceFields: Set<string>;
  allInstanceMethods: Set<string>;
  allStaticMembers: Set<string>;
  allInstanceFieldTypes: Map<string, string>;
  allStaticFieldTypes: Map<string, string>;
}

export function buildSymbolTable(files: FileAst[]): Map<string, ClassInfo> {
  const map = new Map<string, ClassInfo>();
  for (const f of files) {
    const c = f.cls;
    const outRel = c.pkg ? `${c.pkg.replace(/\./g, "/")}/${c.name}.ts` : `${c.name}.ts`;
    const ownInstanceFields = new Set<string>();
    const ownInstanceMethods = new Set<string>();
    const ownInstanceGetSet = new Set<string>();
    const ownStaticFields = new Set<string>();
    const ownStaticMethods = new Set<string>();
    const allInstanceFieldTypes = new Map<string, string>();
    const allStaticFieldTypes = new Map<string, string>();
    for (const fld of c.fields) {
      if (fld.isStatic) {
        ownStaticFields.add(fld.name);
        allStaticFieldTypes.set(fld.name, fld.type);
      } else {
        ownInstanceFields.add(fld.name);
        allInstanceFieldTypes.set(fld.name, fld.type);
      }
    }
    for (const m of c.methods) {
      if (m.kind === "constructor") continue;
      if (m.isStatic) {
        if (m.kind === "method") ownStaticMethods.add(m.name);
        else {
          ownStaticFields.add(m.name);
          const t = m.kind === "set" ? m.params[0]?.type : m.returnType;
          if (t) allStaticFieldTypes.set(m.name, t);
        }
      } else {
        if (m.kind === "method") ownInstanceMethods.add(m.name);
        else {
          ownInstanceFields.add(m.name);
          ownInstanceGetSet.add(m.name);
          const t = m.kind === "set" ? m.params[0]?.type : m.returnType;
          if (t) allInstanceFieldTypes.set(m.name, t);
        }
      }
    }
    map.set(c.name, {
      ast: f,
      outRel,
      ownInstanceFields,
      ownInstanceMethods,
      ownInstanceGetSet,
      ownStaticFields,
      ownStaticMethods,
      allInstanceFields: new Set(ownInstanceFields),
      allInstanceMethods: new Set(ownInstanceMethods),
      allStaticMembers: new Set([...ownStaticFields, ...ownStaticMethods]),
      allInstanceFieldTypes,
      allStaticFieldTypes,
    });
  }

  // Propagate inherited instance and static members down the superclass chain.
  const resolved = new Set<string>();
  function resolveClass(name: string) {
    if (resolved.has(name)) return;
    resolved.add(name);
    const info = map.get(name);
    if (!info) return;
    const base = info.ast.cls.baseClass;
    if (!base) return;
    if (base === "MovieClip" || base === "Sprite" || base === "DisplayObjectContainer" || base === "DisplayObject") {
      for (const f of SPRITE_INSTANCE_FIELDS) info.allInstanceFields.add(f);
      for (const m of SPRITE_INSTANCE_METHODS) info.allInstanceMethods.add(m);
      for (const [k, t] of SPRITE_INSTANCE_FIELD_TYPES) {
        if (!info.allInstanceFieldTypes.has(k)) info.allInstanceFieldTypes.set(k, t);
      }
      if (base === "MovieClip") {
        for (const f of MOVIECLIP_INSTANCE_FIELDS) info.allInstanceFields.add(f);
        for (const m of MOVIECLIP_INSTANCE_METHODS) info.allInstanceMethods.add(m);
      }
      return;
    }
    const baseInfo = map.get(base);
    if (baseInfo) {
      resolveClass(base);
      for (const f of baseInfo.allInstanceFields) info.allInstanceFields.add(f);
      for (const m of baseInfo.allInstanceMethods) info.allInstanceMethods.add(m);
      for (const s of baseInfo.allStaticMembers) info.allStaticMembers.add(s);
      for (const [k, t] of baseInfo.allInstanceFieldTypes) {
        if (!info.allInstanceFieldTypes.has(k)) info.allInstanceFieldTypes.set(k, t);
      }
      for (const [k, t] of baseInfo.allStaticFieldTypes) {
        if (!info.allStaticFieldTypes.has(k)) info.allStaticFieldTypes.set(k, t);
      }
    }
  }
  for (const name of map.keys()) resolveClass(name);
  return map;
}

// ---------- 6. TypeScript Emitter ----------

function mapType(asType: string): string {
  switch (asType) {
    case "int":
    case "uint":
    case "Number":
      return "number";
    case "Boolean":
      return "boolean";
    case "String":
      return "string";
    case "void":
      return "void";
    case "Array":
      return "any[]";
    case "Object":
    case "*":
    case "Class":
    case "Function":
      return "any";
    default:
      // Strip package prefix if any
      return asType.includes(".") ? asType.split(".").pop()! : asType;
  }
}

function defaultInitForType(asType: string): string {
  switch (asType) {
    case "int":
    case "uint":
      return "0";
    case "Number":
      return "NaN";
    case "Boolean":
      return "false";
    default:
      return "null";
  }
}

function emitClass(
  info: ClassInfo,
  symbols: Map<string, ClassInfo>,
  embeds: Map<string, EmbedInfo>,
  lazyDeps: Set<string>,
): string {
  const cls = info.ast.cls;
  const usedClasses = new Set<string>();
  const usedPlatform = new Set<string>();
  const usedHelpers = new Set<string>();
  const usedEmbeds = new Set<string>();

  function noteTypeRef(t: string) {
    const mapped = mapType(t);
    if (["number", "boolean", "string", "void", "any", "any[]"].includes(mapped)) return;
    noteIdentRef(mapped);
  }

  function noteIdentRef(name: string) {
    if (name === cls.name) return;
    if (embeds.has(name)) {
      usedEmbeds.add(name);
    } else if (symbols.has(name)) {
      usedClasses.add(name);
    } else if (PLATFORM_EXPORTS.has(name)) {
      usedPlatform.add(name);
    }
  }

  if (cls.baseClass) noteIdentRef(cls.baseClass);

  const allKnownMethods = new Set<string>();
  for (const ci of symbols.values()) {
    for (const m of ci.ownInstanceMethods) allKnownMethods.add(m);
  }

  // Check if a method/getter/setter overrides a member in the superclass chain.
  function hasBaseMember(memberName: string): boolean {
    let base = cls.baseClass;
    while (base) {
      if (base === "Sprite") {
        return SPRITE_INSTANCE_FIELDS.has(memberName) || SPRITE_INSTANCE_METHODS.has(memberName);
      }
      const bi = symbols.get(base);
      if (!bi) return false;
      if (bi.ownInstanceMethods.has(memberName) || bi.ownInstanceGetSet.has(memberName) || bi.ownInstanceFields.has(memberName)) {
        return true;
      }
      base = bi.ast.cls.baseClass;
    }
    return false;
  }

  function isNumericLit(e: Expr | undefined): boolean {
    if (!e) return false;
    if (e.kind === "lit") return /^(?:\d|\.\d|0x|NaN$|Infinity$)/.test(e.raw);
    if (e.kind === "unary" && (e.op === "-" || e.op === "+")) return isNumericLit(e.arg);
    return false;
  }

  function isIntLit(e: Expr | undefined, unsigned = false): boolean {
    if (!e) return false;
    if (e.kind === "lit") {
      if (!/^(?:0x[0-9a-fA-F]+|\d+)$/.test(e.raw)) return false;
      const v = Number(e.raw);
      return unsigned ? v >= 0 && v <= 0xffffffff : v >= -0x80000000 && v <= 0x7fffffff;
    }
    if (!unsigned && e.kind === "unary" && e.op === "-") {
      if (e.arg.kind === "lit" && /^(?:0x[0-9a-fA-F]+|\d+)$/.test(e.arg.raw)) {
        const v = -Number(e.arg.raw);
        return v >= -0x80000000 && v <= 0x7fffffff;
      }
    }
    return false;
  }

  function isBoolExpr(e: Expr | undefined): boolean {
    if (!e) return false;
    if (e.kind === "lit") return e.raw === "true" || e.raw === "false";
    if (e.kind === "unary" && e.op === "!") return true;
    if (e.kind === "is") return true;
    if (e.kind === "binary" && ["==", "!=", "===", "!==", "<", "<=", ">", ">="].includes(e.op)) return true;
    return false;
  }

  function isStringOrNullLit(e: Expr | undefined): boolean {
    if (!e) return false;
    if (e.kind === "lit") return e.raw === "null" || e.raw.startsWith('"') || e.raw.startsWith("'");
    return false;
  }

  function coerceExpr(asType: string | undefined, exprCode: string, exprAst?: Expr): string {
    if (!asType) return exprCode;
    if (asType === "int") {
      if (isIntLit(exprAst, false)) return exprCode;
      usedHelpers.add("as3Int");
      return `as3Int(${exprCode})`;
    }
    if (asType === "uint") {
      if (isIntLit(exprAst, true)) return exprCode;
      usedHelpers.add("as3Uint");
      return `as3Uint(${exprCode})`;
    }
    if (asType === "Number") {
      if (isNumericLit(exprAst)) return exprCode;
      return `Number(${exprCode})`;
    }
    if (asType === "Boolean") {
      if (isBoolExpr(exprAst)) return exprCode;
      return `Boolean(${exprCode})`;
    }
    if (asType === "String") {
      if (isStringOrNullLit(exprAst)) return exprCode;
      usedHelpers.add("as3CoerceString");
      return `as3CoerceString(${exprCode})`;
    }
    return exprCode;
  }

  function resolveLhsType(lhs: Expr, scope: Scope): string | undefined {
    if (lhs.kind === "ident") {
      const lt = scope.locals.get(lhs.name);
      if (lt) return lt;
      if (!scope.isStatic && info.allInstanceFieldTypes.has(lhs.name)) {
        return info.allInstanceFieldTypes.get(lhs.name);
      }
      if (info.allStaticFieldTypes.has(lhs.name)) {
        return info.allStaticFieldTypes.get(lhs.name);
      }
      return undefined;
    }
    if (lhs.kind === "member") {
      if (lhs.obj.kind === "this") {
        return info.allInstanceFieldTypes.get(lhs.prop);
      }
      if (lhs.obj.kind === "ident") {
        const clsSym = symbols.get(lhs.obj.name);
        if (clsSym) return clsSym.allStaticFieldTypes.get(lhs.prop);
        const localType = scope.locals.get(lhs.obj.name) ?? (!scope.isStatic ? info.allInstanceFieldTypes.get(lhs.obj.name) : undefined);
        if (localType) {
          const objSym = symbols.get(localType);
          if (objSym) return objSym.allInstanceFieldTypes.get(lhs.prop);
        }
      }
    }
    return undefined;
  }

  function flattenQualified(e: Expr): string[] | null {
    if (e.kind === "ident") return [e.name];
    if (e.kind === "member") {
      const base = flattenQualified(e.obj);
      if (base) return [...base, e.prop];
    }
    return null;
  }

  interface Scope {
    isStatic: boolean;
    locals: Map<string, string>; // name -> AS3 type
    returnType?: string;
  }

  function emitExpr(e: Expr, scope: Scope, isCallee = false, isAssignTarget = false): string {
    switch (e.kind) {
      case "lit":
        return e.raw;
      case "this":
        return "this";
      case "super":
        return "super";
      case "paren":
        return `(${emitExpr(e.expr, scope, isCallee, isAssignTarget)})`;
      case "array":
        return `[${e.elements.map((el) => emitExpr(el, scope)).join(", ")}]`;
      case "object":
        return `{ ${e.props.map((p) => `${p.key}: ${emitExpr(p.value, scope)}`).join(", ")} }`;
      case "unary":
        return `${e.op}${e.op.length > 1 ? " " : ""}${emitExpr(e.arg, scope)}`;
      case "update": {
        const arg = emitExpr(e.arg, scope, false, true);
        return e.prefix ? `${e.op}${arg}` : `${arg}${e.op}`;
      }
      case "binary":
        return `${emitExpr(e.left, scope)} ${e.op} ${emitExpr(e.right, scope)}`;
      case "cond":
        return `${emitExpr(e.test, scope)} ? ${emitExpr(e.cons, scope)} : ${emitExpr(e.alt, scope)}`;
      case "is": {
        usedHelpers.add("as3Is");
        return `as3Is(${emitExpr(e.expr, scope)}, ${emitTypeAsValue(e.type, scope)})`;
      }
      case "as": {
        usedHelpers.add("as3As");
        return `as3As(${emitExpr(e.expr, scope)}, ${emitTypeAsValue(e.type, scope)})`;
      }
      case "assign": {
        const left = emitExpr(e.left, scope, false, true);
        let right = emitExpr(e.right, scope);
        const lt = resolveLhsType(e.left, scope);
        if (e.op === "=" && lt) {
          right = coerceExpr(lt, right, e.right);
        } else if ((lt === "int" || lt === "uint") && (e.op === "+=" || e.op === "-=" || e.op === "*=" || e.op === "/=")) {
          const simple = e.left.kind === "ident" || (e.left.kind === "member" && e.left.obj.kind === "this");
          if (simple) {
            const binOp = e.op.slice(0, -1);
            return `${left} = ${coerceExpr(lt, `${left} ${binOp} (${right})`)}`;
          }
        }
        return `${left} ${e.op} ${right}`;
      }
      case "ident": {
        const name = e.name;
        if (scope.locals.has(name)) return name;
        if (!scope.isStatic) {
          if (info.allInstanceMethods.has(name)) {
            if (isCallee) return `this.${name}`;
            usedHelpers.add("as3Bind");
            return `as3Bind(this, "${name}")`;
          }
          if (info.allInstanceFields.has(name)) return `this.${name}`;
        }
        if (info.allStaticMembers.has(name)) return `${cls.name}.${name}`;
        if (name === cls.name) return name;
        if (embeds.has(name)) {
          usedEmbeds.add(name);
          return name;
        }
        if (symbols.has(name)) {
          if (lazyDeps.has(name)) {
            usedHelpers.add("getClassByName");
            return `(getClassByName(${JSON.stringify(name)}) as any)`;
          }
          usedClasses.add(name);
          return name;
        }
        if (PLATFORM_EXPORTS.has(name)) {
          usedPlatform.add(name);
          return name;
        }
        if (JS_GLOBALS.has(name) || name === "int" || name === "uint" || name === "Class") {
          return name;
        }
        if (KNOWN_UNDECLARED_GLOBALS.has(name)) {
          usedHelpers.add("as3Global");
          return `as3Global.${name}`;
        }
        throw new Error(`Unresolved identifier "${name}" in ${info.ast.file} (class ${cls.name})`);
      }
      case "member": {
        // Collapse qualified package names like `com.adultswim.Preroll.Preroller` to the class export.
        const qual = flattenQualified(e);
        if (qual && qual.length >= 2 && (qual[0] === "com" || qual[0] === "flash" || qual[0] === "org" || qual[0] === "prerollAssets")) {
          const leaf = qual[qual.length - 1]!;
          if (PLATFORM_EXPORTS.has(leaf)) {
            usedPlatform.add(leaf);
            return leaf;
          }
          if (symbols.has(leaf)) {
            if (lazyDeps.has(leaf)) {
              usedHelpers.add("getClassByName");
              return `(getClassByName(${JSON.stringify(leaf)}) as any)`;
            }
            usedClasses.add(leaf);
            return leaf;
          }
        }
        if (e.obj.kind === "ident" && e.obj.name === "Array") {
          usedHelpers.add("AS3Array");
          return `(AS3Array.${e.prop} ?? 0)`;
        }
        if (e.obj.kind === "this" && !isCallee && !isAssignTarget && info.allInstanceMethods.has(e.prop)) {
          usedHelpers.add("as3Bind");
          return `as3Bind(this, "${e.prop}")`;
        }
        const objCode = emitExpr(e.obj, scope);
        // If referencing a static property on another translated class that doesn't exist (e.g. `ParticleType.SLAT`),
        // cast to `any` so AS3's `undefined` semantics are preserved under strict TS.
        if (e.obj.kind === "ident" && symbols.has(e.obj.name) && !symbols.get(e.obj.name)!.allStaticMembers.has(e.prop)) {
          return `(${objCode} as any).${e.prop}`;
        }
        if (e.obj.kind !== "this" && e.obj.kind !== "super" && !isCallee && !isAssignTarget && allKnownMethods.has(e.prop)) {
          usedHelpers.add("as3BindIfFn");
          return `as3BindIfFn(${objCode}, "${e.prop}")`;
        }
        return `${objCode}.${e.prop}`;
      }
      case "index": {
        const objCode = e.obj.kind === "this" ? "(this as any)" : emitExpr(e.obj, scope);
        return `${objCode}[${emitExpr(e.index, scope)}]`;
      }
      case "call": {
        // `arr.sortOn(...)` -> `as3SortOn(arr, ...)`
        if (e.callee.kind === "member" && e.callee.prop === "sortOn") {
          usedHelpers.add("as3SortOn");
          const arrCode = emitExpr(e.callee.obj, scope);
          const args = e.args.map((a) => emitExpr(a, scope)).join(", ");
          return `as3SortOn(${arrCode}, ${args})`;
        }
        // `e.getStackTrace()` (Flash Error method, returns null/empty in release Flash Player)
        if (e.callee.kind === "member" && e.callee.prop === "getStackTrace" && e.args.length === 0) {
          const objCode = emitExpr(e.callee.obj, scope);
          return `(${objCode}?.getStackTrace ? ${objCode}.getStackTrace() : "")`;
        }
        // AS3 primitive casts & class casts: int(x), uint(x), Number(x), Boolean(x), String(x), Class(x), LoaderInfo(x), ...
        if (e.callee.kind === "ident" && e.args.length === 1 && !scope.locals.has(e.callee.name)) {
          if (e.callee.name === "int") {
            usedHelpers.add("as3Int");
            return `as3Int(${emitExpr(e.args[0]!, scope)})`;
          }
          if (e.callee.name === "uint") {
            usedHelpers.add("as3Uint");
            return `as3Uint(${emitExpr(e.args[0]!, scope)})`;
          }
          if (e.callee.name === "String") {
            usedHelpers.add("as3String");
            return `as3String(${emitExpr(e.args[0]!, scope)})`;
          }
          if (e.callee.name === "Number") {
            return `Number(${emitExpr(e.args[0]!, scope)})`;
          }
          if (e.callee.name === "Boolean") {
            return `Boolean(${emitExpr(e.args[0]!, scope)})`;
          }
          if (
            e.callee.name === "Class" ||
            symbols.has(e.callee.name) ||
            (PLATFORM_EXPORTS.has(e.callee.name) && !PLATFORM_FUNCTIONS.has(e.callee.name))
          ) {
            return `(${emitExpr(e.args[0]!, scope)} as any)`;
          }
        }
        // `trace(...)` -> no-op or debug helper
        if (e.callee.kind === "ident" && e.callee.name === "trace") {
          usedHelpers.add("as3Trace");
          return `as3Trace(${e.args.map((a) => emitExpr(a, scope)).join(", ")})`;
        }
        const callee = emitExpr(e.callee, scope, true);
        const args = e.args.map((a) => emitExpr(a, scope)).join(", ");
        return `${callee}(${args})`;
      }
      case "new": {
        const callee = emitExpr(e.callee, scope, true);
        const args = e.args.map((a) => emitExpr(a, scope)).join(", ");
        return `new (${callee} as any)(${args})`;
      }
    }
  }

  function emitTypeAsValue(e: Expr, scope: Scope): string {
    if (e.kind === "ident") {
      if (e.name === "int") return `"int"`;
      if (e.name === "uint") return `"uint"`;
      if (e.name === "Number") return "Number";
      if (e.name === "String") return "String";
      if (e.name === "Boolean") return "Boolean";
      if (e.name === "Array") return "Array";
      if (e.name === "Class") return "Function";
    }
    return emitExpr(e, scope);
  }

  function emitStmt(s: Stmt, scope: Scope, indent: string): string {
    switch (s.kind) {
      case "empty":
        return "";
      case "block":
        return `${indent}{\n${s.stmts.map((st) => emitStmt(st, scope, indent + "  ")).filter(Boolean).join("\n")}\n${indent}}`;
      case "var": {
        // Use `var` for AS3 `var` declarations to preserve AS3 function-scoping semantics.
        const kw = s.isConst ? "const" : "var";
        const parts: string[] = [];
        for (const d of s.decls) {
          scope.locals.set(d.name, d.type);
          // Use `any` for local variable annotations to stay compatible with dynamic AS3 patterns
          // (e.g. `Array` element access, null assignments to typed locals under strictNullChecks).
          let initCode: string;
          if (d.init) {
            initCode = coerceExpr(d.type, emitExpr(d.init, scope), d.init);
          } else {
            initCode = defaultInitForType(d.type);
          }
          parts.push(`${indent}${kw} ${d.name}: any = ${initCode};`);
        }
        return parts.join("\n");
      }
      case "if": {
        let out = `${indent}if (${emitExpr(s.test, scope)}) {\n`;
        out += emitBodyLines(s.cons, scope, indent + "  ");
        out += `\n${indent}}`;
        if (s.alt) {
          if (s.alt.kind === "if") {
            out += ` else ${emitStmt(s.alt, scope, indent).trimStart()}`;
          } else {
            out += ` else {\n${emitBodyLines(s.alt, scope, indent + "  ")}\n${indent}}`;
          }
        }
        return out;
      }
      case "while":
        return `${indent}while (${emitExpr(s.test, scope)}) {\n${emitBodyLines(s.body, scope, indent + "  ")}\n${indent}}`;
      case "doWhile":
        return `${indent}do {\n${emitBodyLines(s.body, scope, indent + "  ")}\n${indent}} while (${emitExpr(s.test, scope)});`;
      case "for": {
        let initCode = "";
        if (s.init) {
          if ("kind" in s.init && s.init.kind === "var") {
            for (const d of s.init.decls) scope.locals.set(d.name, d.type);
            initCode = `let ` + s.init.decls.map((d) => `${d.name}: any = ${d.init ? emitExpr(d.init, scope) : defaultInitForType(d.type)}`).join(", ");
          } else {
            initCode = emitExpr(s.init as Expr, scope);
          }
        }
        const testCode = s.test ? emitExpr(s.test, scope) : "";
        const updCode = s.update ? emitExpr(s.update, scope) : "";
        return `${indent}for (${initCode}; ${testCode}; ${updCode}) {\n${emitBodyLines(s.body, scope, indent + "  ")}\n${indent}}`;
      }
      case "switch": {
        const lines = [`${indent}switch (${emitExpr(s.disc, scope)}) {`];
        for (const c of s.cases) {
          lines.push(c.test ? `${indent}  case ${emitExpr(c.test, scope)}:` : `${indent}  default:`);
          for (const st of c.stmts) {
            const code = emitStmt(st, scope, indent + "    ");
            if (code) lines.push(code);
          }
        }
        lines.push(`${indent}}`);
        return lines.join("\n");
      }
      case "return":
        return s.arg ? `${indent}return ${coerceExpr(scope.returnType, emitExpr(s.arg, scope), s.arg)};` : `${indent}return;`;
      case "break":
        return s.label ? `${indent}break ${s.label};` : `${indent}break;`;
      case "continue":
        return s.label ? `${indent}continue ${s.label};` : `${indent}continue;`;
      case "throw":
        return `${indent}throw ${emitExpr(s.arg, scope)};`;
      case "try": {
        const lines = [`${indent}try {`];
        for (const st of s.body) {
          const c = emitStmt(st, scope, indent + "  ");
          if (c) lines.push(c);
        }
        lines.push(`${indent}}`);
        if (s.catches.length > 0) {
          const c0 = s.catches[0]!;
          scope.locals.set(c0.name, c0.type);
          lines[lines.length - 1] += ` catch (${c0.name}: any) {`;
          for (const st of c0.body) {
            const c = emitStmt(st, scope, indent + "  ");
            if (c) lines.push(c);
          }
          lines.push(`${indent}}`);
        }
        if (s.fin) {
          lines[lines.length - 1] += ` finally {`;
          for (const st of s.fin) {
            const c = emitStmt(st, scope, indent + "  ");
            if (c) lines.push(c);
          }
          lines.push(`${indent}}`);
        }
        return lines.join("\n");
      }
      case "expr":
        return `${indent}${emitExpr(s.expr, scope)};`;
    }
  }

  function emitBodyLines(s: Stmt, scope: Scope, indent: string): string {
    if (s.kind === "block") {
      return s.stmts.map((st) => emitStmt(st, scope, indent)).filter(Boolean).join("\n");
    }
    return emitStmt(s, scope, indent);
  }

  // Helper: check if an expression references `this` or an unqualified instance member.
  function usesThis(node: unknown): boolean {
    if (!node || typeof node !== "object") return false;
    const o = node as Record<string, unknown>;
    if (o.kind === "this") return true;
    if (o.kind === "ident" && typeof o.name === "string" && (info.allInstanceFields.has(o.name) || info.allInstanceMethods.has(o.name))) {
      return true;
    }
    for (const v of Object.values(o)) {
      if (Array.isArray(v)) {
        if (v.some(usesThis)) return true;
      } else if (usesThis(v)) {
        return true;
      }
    }
    return false;
  }

  function isSuperCallStmt(s: Stmt): boolean {
    return s.kind === "expr" && s.expr.kind === "call" && s.expr.callee.kind === "super";
  }

  // Emit class body
  const bodyLines: string[] = [];

  if (cls.swfMeta) {
    bodyLines.push(`  static readonly SWF_META = ${JSON.stringify(cls.swfMeta)};`);
  }

  for (const f of cls.fields) {
    const scope: Scope = { isStatic: f.isStatic, locals: new Map() };
    const staticKw = f.isStatic ? "static " : "";
    const initCode = f.init ? coerceExpr(f.type, emitExpr(f.init, scope), f.init) : defaultInitForType(f.type);
    // Keep fields public/protected as `any` so AS3 loose typing, nullability and dynamic
    // property access (e.g. `FlxGroup.members[i].exists`, `SaveData.data.bestLaps`) compile cleanly.
    const vis = f.visibility === "private" ? "private " : f.visibility === "protected" ? "protected " : "public ";
    const ov = !f.isStatic && hasBaseMember(f.name) ? "override " : "";
    bodyLines.push(`  ${vis}${staticKw}${ov}${f.name}: any = ${initCode};`);
  }

  // Ensure `static toString()` returns `[class ClassName]` just like AS3.
  const staticToStrOv = cls.baseClass ? "override " : "";
  bodyLines.push(`  static ${staticToStrOv}toString(): string { return "[class ${cls.name}]"; }`);

  for (const m of cls.methods) {
    const locals = new Map<string, string>();
    const scope: Scope = { isStatic: m.isStatic, locals, returnType: m.kind === "constructor" || m.kind === "set" ? undefined : m.returnType };
    const paramParts: string[] = [];
    const paramCoercions: string[] = [];
    for (const p of m.params) {
      locals.set(p.name, p.type);
      if (p.isRest) {
        paramParts.push(`...${p.name}: any[]`);
      } else if (p.defaultVal) {
        paramParts.push(`${p.name}: any = ${emitExpr(p.defaultVal, scope)}`);
      } else {
        paramParts.push(`${p.name}: any`);
      }
      // AS3 automatically coerces arguments passed to primitive-typed parameters.
      if (!p.isRest) {
        if (p.type === "Number") {
          paramCoercions.push(`    if (typeof ${p.name} !== "number") ${p.name} = Number(${p.name});`);
        } else if (p.type === "int") {
          usedHelpers.add("as3Int");
          paramCoercions.push(`    ${p.name} = as3Int(${p.name});`);
        } else if (p.type === "uint") {
          usedHelpers.add("as3Uint");
          paramCoercions.push(`    ${p.name} = as3Uint(${p.name});`);
        } else if (p.type === "Boolean") {
          paramCoercions.push(`    if (typeof ${p.name} !== "boolean") ${p.name} = Boolean(${p.name});`);
        } else if (p.type === "String") {
          usedHelpers.add("as3CoerceString");
          paramCoercions.push(`    if (${p.name} !== null && typeof ${p.name} !== "string") ${p.name} = as3CoerceString(${p.name});`);
        }
      }
    }

    let stmts = [...m.body];
    if (m.kind === "constructor") {
      if (!cls.baseClass) {
        // AS3 emits `super();` even for classes without a superclass.
        stmts = stmts.filter((st) => !isSuperCallStmt(st));
      } else {
        // If `this.` appears before `super(...)` (e.g. FlxText), hoist `super(...)` before the first `this.` stmt.
        const superIdx = stmts.findIndex(isSuperCallStmt);
        if (superIdx > 0) {
          const firstThisIdx = stmts.findIndex((st, idx) => idx < superIdx && usesThis(st));
          if (firstThisIdx >= 0) {
            const [superStmt] = stmts.splice(superIdx, 1);
            stmts.splice(firstThisIdx, 0, superStmt!);
          }
        }
      }
      bodyLines.push(`  constructor(${paramParts.join(", ")}) {`);
      for (const c of paramCoercions) bodyLines.push(c);
      for (const st of stmts) {
        const code = emitStmt(st, scope, "    ");
        if (code) bodyLines.push(code);
      }
      bodyLines.push(`  }`);
    } else {
      const vis = m.visibility === "private" ? "private " : m.visibility === "protected" ? "protected " : "public ";
      const staticKw = m.isStatic ? "static " : "";
      const ov = !m.isStatic && hasBaseMember(m.name) ? "override " : "";
      const kindKw = m.kind === "get" ? "get " : m.kind === "set" ? "set " : "";
      const ret = m.kind === "set" ? "" : ": any";
      bodyLines.push(`  ${vis}${staticKw}${ov}${kindKw}${m.name}(${paramParts.join(", ")})${ret} {`);
      for (const c of paramCoercions) bodyLines.push(c);
      for (const st of stmts) {
        const code = emitStmt(st, scope, "    ");
        if (code) bodyLines.push(code);
      }
      bodyLines.push(`  }`);
    }
  }

  // Emit imports
  const importLines: string[] = [];
  const flixelImports = [...new Set([...usedPlatform, ...usedHelpers])].sort();
  if (flixelImports.length > 0) {
    importLines.push(`import { ${flixelImports.join(", ")} } from "@cactusquid/flixel";`);
  }

  const fromDir = dirname(info.outRel);
  if (usedEmbeds.size > 0) {
    let rel = relative(fromDir, "embeds.ts").replace(/\\/g, "/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    importLines.push(`import { ${[...usedEmbeds].sort().join(", ")} } from "${rel}";`);
  }

  for (const dep of [...usedClasses].sort()) {
    const depInfo = symbols.get(dep)!;
    let rel = relative(fromDir, depInfo.outRel).replace(/\\/g, "/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    importLines.push(`import { ${dep} } from "${rel}";`);
  }

  const ext = cls.baseClass ? ` extends ${cls.baseClass}` : "";
  const header = `// Generated from decompiled/hot-throttle/scripts/${info.ast.file.replace(/\\/g, "/")}\n// Do not edit by hand; regenerate with \`bun scripts/translate-as3.ts\`.\n`;
  return `${header}${importLines.join("\n")}\n\nexport class ${cls.name}${ext} {\n${bodyLines.join("\n")}\n}\n`;
}

// ---------- 7. Main driver ----------

export function shouldTranslate(relPath: string, src: string): boolean {
  // Skip Flex stubs, Adult Swim preroll (defunct FLV ad server), GreenSock & Adobe crypto (in platform).
  if (relPath.startsWith("mx/") || relPath.startsWith("com/") || relPath.startsWith("preroll")) return false;
  // Skip Flex style/locale boilerplate.
  if (/^(_|en_US\$)/.test(relPath)) return false;
  // Skip embed wrappers (generated into embeds.ts from symbols.csv).
  if (/extends\s+(BitmapAsset|SoundAsset|ByteArrayAsset|FontAsset|SpriteAsset|MovieClipAsset)\b/.test(src)) return false;
  return true;
}

export function collectFiles(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) collectFiles(p, out);
    else if (f.endsWith(".as")) out.push(p);
  }
  return out;
}

function main() {
  const embeds = loadEmbeds();
  const allAs = collectFiles(SCRIPTS_DIR);
  const parsed: FileAst[] = [];

  for (const p of allAs) {
    const rel = relative(SCRIPTS_DIR, p).replace(/\\/g, "/");
    const src = readFileSync(p, "utf8");
    if (!shouldTranslate(rel, src)) continue;
    const toks = tokenize(src, rel);
    const ast = new Parser(toks, rel).parseFile();
    parsed.push(ast);
  }

  const symbols = buildSymbolTable(parsed);

  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  // 1. Emit embeds.ts
  const embedLines = [
    `// Generated from decompiled/hot-throttle/symbolClass/symbols.csv`,
    `// Do not edit by hand; regenerate with \`bun scripts/translate-as3.ts\`.`,
    `import { BitmapAsset, SoundAsset, ByteArrayAsset, FontAsset, SpriteAsset } from "@cactusquid/flixel";`,
    ``,
    `export interface EmbeddedAssetMeta {`,
    `  className: string;`,
    `  charId: string;`,
    `  kind: "image" | "sound" | "binary" | "font" | "other";`,
    `  path: string;`,
    `}`,
    ``,
    `export const EMBEDDED_ASSETS: Record<string, EmbeddedAssetMeta> = {};`,
    ``,
  ];

  for (const e of [...embeds.values()].sort((a, b) => a.className.localeCompare(b.className))) {
    const base = e.baseClass === "MovieClipAsset" ? "SpriteAsset" : e.baseClass;
    embedLines.push(
      `export class ${e.className} extends ${base} {`,
      `  static readonly assetId = ${JSON.stringify(e.className)};`,
      `  static readonly assetPath = ${JSON.stringify(e.assetPath)};`,
      `  static override toString(): string { return "[class ${e.className}]"; }`,
      `  constructor() { super(${JSON.stringify(e.className)}); }`,
      `}`,
      `EMBEDDED_ASSETS[${JSON.stringify(e.className)}] = { className: ${JSON.stringify(e.className)}, charId: ${JSON.stringify(e.charId)}, kind: ${JSON.stringify(e.assetKind)}, path: ${JSON.stringify(e.assetPath)} };`,
    );
  }
  writeFileSync(join(OUT_DIR, "embeds.ts"), embedLines.join("\n") + "\n");

  // Break ES-module circular-import TDZ: any non-`extends` class reference from a file
  // to a class that is not its own ancestor (and isn't used in a static initializer)
  // can safely resolve via `getClassByName` if it would form a cycle with an `extends` edge.
  // To be completely cycle-free, compute inheritance ancestors for every class, and mark
  // any class that has subclasses as a potential TDZ target; any non-extends import from
  // a class in `org.flixel` or from a class with a lower/equal topological rank uses
  // `getClassByName` when needed.
  const depthOf = new Map<string, number>();
  function getDepth(name: string): number {
    if (depthOf.has(name)) return depthOf.get(name)!;
    const ci = symbols.get(name);
    if (!ci || !ci.ast.cls.baseClass || !symbols.has(ci.ast.cls.baseClass)) {
      depthOf.set(name, 0);
      return 0;
    }
    const d = 1 + getDepth(ci.ast.cls.baseClass);
    depthOf.set(name, d);
    return d;
  }
  for (const name of symbols.keys()) getDepth(name);

  // Order all classes by inheritance depth (base classes before subclasses) so `index.ts`
  // evaluates every base class before any subclass.
  const orderedClasses = [...symbols.values()].sort((a, b) => {
    const da = getDepth(a.ast.cls.name);
    const db = getDepth(b.ast.cls.name);
    if (da !== db) return da - db;
    return a.ast.cls.name.localeCompare(b.ast.cls.name);
  });
  const orderIndex = new Map<string, number>();
  orderedClasses.forEach((ci, idx) => orderIndex.set(ci.ast.cls.name, idx));

  // 2. Emit every translated class. Any reference to a class later in `orderedClasses`
  // (which cannot be an ancestor) uses `getClassByName` so the static import graph is a strict DAG!
  for (const info of orderedClasses) {
    const myIdx = orderIndex.get(info.ast.cls.name)!;
    const lazyDeps = new Set<string>();
    for (const [otherName, otherIdx] of orderIndex) {
      if (otherIdx > myIdx) lazyDeps.add(otherName);
    }
    const outPath = join(OUT_DIR, info.outRel);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, emitClass(info, symbols, embeds, lazyDeps));
  }

  // 3. Emit index.ts (class registry + main entry exports)
  const indexLines = [
    `// Generated index registering all translated Hot Throttle & Flixel classes.`,
    `// Do not edit by hand; regenerate with \`bun scripts/translate-as3.ts\`.`,
    `import { registerClass } from "@cactusquid/flixel";`,
  ];
  for (const info of orderedClasses) {
    const rel = "./" + info.outRel.replace(/\\/g, "/");
    indexLines.push(`import { ${info.ast.cls.name} } from "${rel}";`);
  }
  indexLines.push(``);
  indexLines.push(`export function registerAllClasses(): void {`);
  for (const info of orderedClasses) {
    const fq = info.ast.cls.pkg ? `${info.ast.cls.pkg}::${info.ast.cls.name}` : info.ast.cls.name;
    indexLines.push(`  registerClass(${JSON.stringify(fq)}, ${info.ast.cls.name});`);
    if (info.ast.cls.pkg) {
      indexLines.push(`  registerClass(${JSON.stringify(info.ast.cls.name)}, ${info.ast.cls.name});`);
    }
  }
  indexLines.push(`}`);
  indexLines.push(``);
  indexLines.push(`export { Preloader, BurningEnthusiasm, MenuState, GameData, FlxG, FlxGame, FlxState };`);
  indexLines.push(`export { EMBEDDED_ASSETS } from "./embeds.ts";`);
  writeFileSync(join(OUT_DIR, "index.ts"), indexLines.join("\n") + "\n");

  console.log(`Translated ${symbols.size} AS3 classes and ${embeds.size} embedded asset classes into ${relative(ROOT, OUT_DIR)}/`);
}

if (import.meta.main) {
  main();
}
