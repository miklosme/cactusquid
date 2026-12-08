import { NotImplemented } from "./errors.ts";
import type { MmfInstance } from "./instance.ts";
import { OBJ_TYPE, type MmfExpressionToken } from "./types.ts";
import {
  absValue,
  addValues,
  ceilValue,
  divValues,
  mmfInt,
  mmfString,
  modValues,
  mulValues,
  negValue,
  packColorRef,
  subValues,
  toInt,
  toStringVal,
  type MmfValue,
} from "./value.ts";

/** Runtime services exposed to expression evaluators. */
export interface ExpressionContext {
  getInstance(objectInfo: number): MmfInstance | null;
  getAllInstances(objectInfo: number): MmfInstance[];
  randomInt(max: number): number;
  getLoopIndex(name: string): number;
  getXLeftFrame(): number;
  getWindowWidth(): number;
  getWindowHeight(): number;
  getClientWidth(): number;
  getClientHeight(): number;
  getExtensionName(objectType: number): string | undefined;
}

type ExprHandler = (
  token: MmfExpressionToken,
  ctx: ExpressionContext,
  nextArg: () => MmfValue,
) => MmfValue;

type BinaryOp = {
  precedence: number;
  apply: (lhs: MmfValue, rhs: MmfValue) => MmfValue;
};

/**
 * MMF2 binary operator table (object_type === 0).
 * Precedences match mmfparser/player/event/expressions/operators.pyx:
 * End=0, Plus=1, Minus=2, Multiply=3, Divide=3, Modulus=4.
 */
export const OPERATOR_TABLE = new Map<number, BinaryOp>([
  [2, { precedence: 1, apply: addValues }],
  [4, { precedence: 2, apply: subValues }],
  [6, { precedence: 3, apply: mulValues }],
  [8, { precedence: 3, apply: divValues }],
  [10, { precedence: 4, apply: modValues }],
]);

/** Special non-operator syntax tokens in expression streams (`End`, `(`, `)`, `,`). */
export const SYNTAX_EXPRESSION_TOKENS = new Set<string>([
  "0:0", // End
  "-1:-1", // Parenthesis
  "-1:-2", // EndParenthesis
  "-1:-3", // Virgule
]);

/** Built-in expression value/function handlers keyed by `${objectType}:${num}`. */
export const BUILTIN_EXPRESSION_HANDLERS = new Map<string, ExprHandler>([
  // System (-1)
  [
    "-1:0", // Long
    (tok) => mmfInt(Number(tok.value ?? 0)),
  ],
  [
    "-1:1", // Random
    (_tok, ctx, nextArg) => mmfInt(ctx.randomInt(toInt(nextArg()))),
  ],
  [
    "-1:3", // String
    (tok) => mmfString(String(tok.value ?? "")),
  ],
  [
    "-1:22", // StringLength
    (_tok, _ctx, nextArg) => mmfInt(toStringVal(nextArg()).length),
  ],
  [
    "-1:29", // Abs
    (_tok, _ctx, nextArg) => absValue(nextArg()),
  ],
  [
    "-1:30", // Ceil
    (_tok, _ctx, nextArg) => ceilValue(nextArg()),
  ],
  [
    "-1:46", // LoopIndex
    (_tok, ctx, nextArg) => mmfInt(ctx.getLoopIndex(toStringVal(nextArg()))),
  ],

  // Game (-3)
  [
    "-3:2", // XLeftFrame
    (_tok, ctx) => mmfInt(ctx.getXLeftFrame()),
  ],

  // Active (2)
  [
    "2:1", // YPosition
    (tok, ctx) => {
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      return mmfInt(inst ? inst.y : 0);
    },
  ],
  [
    "2:11", // XPosition
    (tok, ctx) => {
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      return mmfInt(inst ? inst.x : 0);
    },
  ],
  [
    "2:15", // ObjectCount
    (tok, ctx) => mmfInt(ctx.getAllInstances(tok.objectInfo ?? 0).length),
  ],
  [
    "2:16", // AlterableValue
    (tok, ctx) => {
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      return inst ? inst.getAlterableValue(tok.index ?? 0) : mmfInt(0);
    },
  ],
  [
    "2:80", // GetColorAt (RGBAt)
    (tok, ctx, nextArg) => {
      const x = toInt(nextArg());
      const y = toInt(nextArg());
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      if (!inst) return mmfInt(0);
      const img = inst.getCurrentImage();
      if (!img || x < 0 || y < 0 || x >= img.width || y >= img.height) return mmfInt(0);
      const off = (y * img.width + x) * 4;
      return mmfInt(packColorRef(img.rgba[off]!, img.rgba[off + 1]!, img.rgba[off + 2]!));
    },
  ],

  // Text / String (3)
  [
    "3:81", // CurrentText
    (tok, ctx) => {
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      const paras = inst?.def.text?.paragraphs;
      if (!inst || !paras || paras.length === 0) return mmfString("");
      const idx = Math.max(0, Math.min(inst.textParagraph, paras.length - 1));
      return mmfString(paras[idx]?.value ?? "");
    },
  ],
]);

/** Extension expression handlers keyed by `${extensionName}:${extId}` where `extId = num - 80`. */
export const EXTENSION_EXPRESSION_HANDLERS = new Map<string, ExprHandler>([
  // kclist
  [
    "kclist:4", // GetLine (num 84)
    (tok, ctx, nextArg) => {
      const rawIndex = toInt(nextArg());
      const inst = ctx.getInstance(tok.objectInfo ?? 0);
      if (!inst?.kclist) return mmfString("");
      const idx = rawIndex - (inst.kclist.oneBasedIndex ? 1 : 0);
      if (idx < 0 || idx >= inst.kclist.lines.length) return mmfString("");
      return mmfString(inst.kclist.lines[idx] ?? "");
    },
  ],

  // kcwctrl
  [
    "kcwctrl:2", // GetWindowWidth (num 82)
    (_tok, ctx) => mmfInt(ctx.getWindowWidth()),
  ],
  [
    "kcwctrl:3", // GetWindowHeight (num 83)
    (_tok, ctx) => mmfInt(ctx.getWindowHeight()),
  ],
  [
    "kcwctrl:7", // GetClientWidth (num 87)
    (_tok, ctx) => mmfInt(ctx.getClientWidth()),
  ],
  [
    "kcwctrl:8", // GetClientHeight (num 88)
    (_tok, ctx) => mmfInt(ctx.getClientHeight()),
  ],
]);

export function supportsExpressionToken(objectType: number, objectTypeName: string, num: number): boolean {
  const key = `${objectType}:${num}`;
  if (SYNTAX_EXPRESSION_TOKENS.has(key)) return true;
  if (objectType === 0 && OPERATOR_TABLE.has(num)) return true;
  if (objectType >= OBJ_TYPE.EXTENSION_BASE && num >= 80) {
    return EXTENSION_EXPRESSION_HANDLERS.has(`${objectTypeName}:${num - 80}`);
  }
  return BUILTIN_EXPRESSION_HANDLERS.has(key);
}

/**
 * Evaluates a tokenized MMF2 expression stream using MMF2's operator precedence
 * and implicit-open-paren function call syntax.
 */
export function evaluateExpression(tokens: readonly MmfExpressionToken[], ctx: ExpressionContext): MmfValue {
  let pos = 0;

  function evalSub(minPrec: number): MmfValue {
    let lhs = evalPrimary();
    pos++;
    while (pos < tokens.length) {
      const tok = tokens[pos]!;
      // Stop on End, EndParenthesis, or Virgule
      if (
        (tok.objectType === 0 && tok.num === 0) ||
        (tok.objectType === -1 && (tok.num === -2 || tok.num === -3))
      ) {
        break;
      }
      if (tok.objectType !== 0) {
        throw new NotImplemented(`Unexpected expression operator token ${tok.objectType}:${tok.num} (${tok.name})`);
      }
      const op = OPERATOR_TABLE.get(tok.num);
      if (!op) {
        throw new NotImplemented(`Expression operator ${tok.objectType}:${tok.num} (${tok.name})`);
      }
      if (op.precedence <= minPrec) break;
      pos++;
      const rhs = evalSub(op.precedence);
      lhs = op.apply(lhs, rhs);
    }
    return lhs;
  }

  function nextArg(): MmfValue {
    pos++;
    return evalSub(0);
  }

  function evalPrimary(): MmfValue {
    const tok = tokens[pos];
    if (!tok) throw new NotImplemented("Unexpected end of expression token stream");

    // Unary minus when at primary position (operators.pyx:61)
    if (tok.objectType === 0 && tok.num === 4) {
      pos++;
      return negValue(evalPrimary());
    }

    // Grouping parenthesis `(` -> evaluate inner expression up to `)`
    if (tok.objectType === -1 && tok.num === -1) {
      return nextArg();
    }

    if (tok.objectType >= OBJ_TYPE.EXTENSION_BASE && tok.num >= 80) {
      const extName = ctx.getExtensionName(tok.objectType) ?? tok.objectTypeName ?? "";
      const handler = EXTENSION_EXPRESSION_HANDLERS.get(`${extName}:${tok.num - 80}`);
      if (!handler) {
        throw new NotImplemented(`Extension expression ${extName}(${tok.objectType}):${tok.num} (${tok.name})`);
      }
      return handler(tok, ctx, nextArg);
    }

    const handler = BUILTIN_EXPRESSION_HANDLERS.get(`${tok.objectType}:${tok.num}`);
    if (!handler) {
      throw new NotImplemented(`Expression ${tok.objectType}:${tok.num} (${tok.name})`);
    }
    return handler(tok, ctx, nextArg);
  }

  return evalSub(0);
}
