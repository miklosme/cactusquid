import type { Game } from "./game.ts";
import type { AtlasRect, PackFont } from "./pack.ts";
import { NotImplemented } from "./values.ts";

const DEG = Math.PI / 180;

/** The drawing state set by `draw_set_*` and the geometry behind the `draw_*` functions. */
export class Draw {
  color = 0;
  alpha = 1;
  font = -1;
  halign = 0;
  valign = 0;
  private lineHeights = new Map<PackFont, number>();

  constructor(private readonly g: Game) {}

  /** `draw_sprite_ext`. `angle` is in degrees, counter-clockwise on screen. */
  sprite(index: number, subimg: number, x: number, y: number, xs: number, ys: number, angle: number, blend: number, alpha: number): void {
    const s = this.g.pack.sprites[index];
    if (!s || s.frames.length === 0) return;
    const n = s.frames.length;
    const frame = s.frames[((Math.floor(subimg) % n) + n) % n]!;
    this.image(frame, x, y, -s.originX * xs, -s.originY * ys, (s.width - s.originX) * xs, (s.height - s.originY) * ys, angle, blend, alpha);
  }

  /** Draws an atlas rectangle whose corners sit at the given offsets from `(x, y)`, rotated about `(x, y)`. */
  private image(img: AtlasRect, x: number, y: number, l: number, t: number, r: number, b: number, angle: number, color: number, alpha: number): void {
    const sin = Math.sin(angle * DEG);
    const cos = Math.cos(angle * DEG);
    this.g.gfx.quad(
      img,
      x + l * cos + t * sin, y - l * sin + t * cos,
      x + r * cos + t * sin, y - r * sin + t * cos,
      x + r * cos + b * sin, y - r * sin + b * cos,
      x + l * cos + b * sin, y - l * sin + b * cos,
      color, color, color, color,
      alpha,
    );
  }

  /**
   * `draw_text_ext_transformed`. `sep` is the line height and `width` the wrap width; a negative
   * value means the font's own line height and no wrapping.
   */
  text(x: number, y: number, text: string, sep: number, width: number, xs: number, ys: number, angle: number): void {
    const font = this.g.pack.fonts[this.font];
    if (!font) throw new NotImplemented("drawing text with the default font (no draw_set_font yet)");
    const lineHeight = sep < 0 ? this.lineHeight(font) : sep;
    const lines = this.lines(font, text, width);
    const sin = Math.sin(angle * DEG);
    const cos = Math.cos(angle * DEG);
    let cy = this.valign === 0 ? 0 : this.valign === 1 ? -Math.trunc((lines.length * lineHeight) / 2) : -lines.length * lineHeight;
    for (const line of lines) {
      let cx = this.halign === 0 ? 0 : this.halign === 1 ? -Math.trunc(line.width / 2) : -line.width;
      for (const code of line.codes) {
        const glyph = font.glyphs[code];
        if (!glyph) {
          // A character the font lacks advances like the font's first character.
          cx += font.glyphs[font.rangeStart]?.[4] ?? 0;
          continue;
        }
        const [gx, gy, gw, gh, advance, offset] = glyph;
        const dx = (offset + cx) * xs;
        const dy = cy * ys;
        const img = { page: font.image.page, x: font.image.x + gx, y: font.image.y + gy, w: gw, h: gh };
        this.image(img, x + dx * cos + dy * sin, y + dy * cos - dx * sin, 0, 0, gw * xs, gh * ys, angle, this.color, this.alpha);
        cx += advance;
      }
      cy += lineHeight;
    }
  }

  private lineHeight(font: PackFont): number {
    let h = this.lineHeights.get(font);
    if (h === undefined) {
      h = 0;
      for (const g of font.glyphs) if (g && g[3] > h) h = g[3];
      this.lineHeights.set(font, h);
    }
    return h;
  }

  /** Splits text into lines at `#` (a `\#` is a literal `#`) and line breaks, wrapping words at `maxWidth` if it is not negative. */
  private lines(font: PackFont, text: string, maxWidth: number): { codes: number[]; width: number }[] {
    const advance = (code: number) => (font.glyphs[code] ?? font.glyphs[font.rangeStart])?.[4] ?? 0;
    const out: { codes: number[]; width: number }[] = [];
    let codes: number[] = [];
    let width = 0;
    let lastSpace = -1;
    const flush = () => {
      out.push({ codes, width });
      codes = [];
      width = 0;
      lastSpace = -1;
    };
    for (let i = 0; i < text.length; i++) {
      let c = text.charCodeAt(i);
      if (c === 13) continue;
      if (c === 92 && text[i + 1] === "#") {
        c = 35;
        i++;
      } else if (c === 35 || c === 10) {
        flush();
        continue;
      }
      if (c === 32) lastSpace = codes.length;
      codes.push(c);
      width += advance(c);
      if (maxWidth >= 0 && width > maxWidth && lastSpace >= 0) {
        const rest = codes.slice(lastSpace + 1);
        codes = codes.slice(0, lastSpace);
        width = codes.reduce((w, k) => w + advance(k), 0);
        flush();
        codes = rest;
        width = rest.reduce((w, k) => w + advance(k), 0);
      }
    }
    flush();
    return out;
  }
}
