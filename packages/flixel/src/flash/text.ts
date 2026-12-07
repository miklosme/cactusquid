// Minimal faithful implementation of `flash.text.*`.

import { getPlatform, type LineMetricsData, type TextRenderRequest } from "../ports.ts";
import { DisplayObject } from "./display.ts";

export class AntiAliasType {
  static readonly NORMAL = "normal";
  static readonly ADVANCED = "advanced";
}

export class GridFitType {
  static readonly NONE = "none";
  static readonly PIXEL = "pixel";
  static readonly SUBPIXEL = "subpixel";
}

export class TextFieldAutoSize {
  static readonly NONE = "none";
  static readonly LEFT = "left";
  static readonly CENTER = "center";
  static readonly RIGHT = "right";
}

export class TextFormat {
  constructor(
    public font: string | null = "system",
    public size: number | null = 8,
    public color: number | null = 0xffffff,
    public bold: boolean | null = false,
    public italic: boolean | null = false,
    public underline: boolean | null = false,
    public url: string | null = "",
    public target: string | null = "",
    public align: string | null = "left",
  ) {}
}

export class TextLineMetrics {
  constructor(
    public x: number,
    public width: number,
    public height: number,
    public ascent: number,
    public descent: number,
    public leading: number,
  ) {}
}

export class TextField extends DisplayObject {
  private _width = 100;
  private _height = 100;
  text = "";
  embedFonts = false;
  selectable = true;
  sharpness = 0;
  multiline = false;
  wordWrap = false;
  autoSize = TextFieldAutoSize.NONE;
  antiAliasType = "normal";
  gridFitType = "pixel";
  defaultTextFormat: TextFormat = new TextFormat();
  scrollV = 1;
  maxScrollV = 1;
  private _appliedFormat: TextFormat | null = null;

  appendText(newText: string): void {
    this.text += newText;
  }

  override get width(): number { return this._width; }
  override set width(v: number) { this._width = v; }
  override get height(): number { return this._height; }
  override set height(v: number) { this._height = v; }

  setTextFormat(format: TextFormat, _beginIndex = -1, _endIndex = -1): void {
    this._appliedFormat = format;
  }

  private effectiveFormat(): TextFormat {
    return this._appliedFormat ?? this.defaultTextFormat;
  }

  toRenderRequest(): TextRenderRequest {
    const fmt = this.effectiveFormat();
    return {
      text: this.text ?? "",
      font: fmt.font ?? "system",
      size: Number(fmt.size ?? 8),
      color: (Number(fmt.color ?? 0xffffff) & 0xffffff) >>> 0,
      width: Math.max(1, this.width),
      height: Math.max(1, this.height),
      align: fmt.align ?? "left",
      multiline: this.multiline,
      wordWrap: this.wordWrap,
    };
  }

  private layout(): { lines: string[]; metrics: LineMetricsData[] } {
    return getPlatform().fonts.measureLines(this.toRenderRequest());
  }

  get numLines(): number {
    return Math.max(1, this.layout().lines.length);
  }

  get textWidth(): number {
    const { metrics } = this.layout();
    let max = 0;
    for (const m of metrics) if (m.width > max) max = m.width;
    return max;
  }

  get textHeight(): number {
    const { metrics } = this.layout();
    let sum = 0;
    for (const m of metrics) sum += m.height;
    return sum;
  }

  getLineMetrics(lineIndex: number): TextLineMetrics {
    const { metrics } = this.layout();
    const m = metrics[lineIndex] ?? metrics[0] ?? { width: 0, height: 10, ascent: 8, descent: 2, leading: 0 };
    return new TextLineMetrics(0, m.width, m.height, m.ascent, m.descent, m.leading);
  }
}
