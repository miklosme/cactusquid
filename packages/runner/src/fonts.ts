import { getBakedFont, resolveSystemFont } from "./fonts-data.ts";
import type { Game } from "./game.ts";
import type { PackFont } from "./pack.ts";
import { rasterizeFontAtlas } from "./ttf.ts";
import { GmlError } from "./values.ts";

interface FontEntry {
  font: PackFont;
  /** Runtime image id passed to `Gfx.imageCreate`, or null if the font lives on a pack atlas page. */
  imageId: number | null;
}

/**
 * Runtime font table and default-font provider for a `Game`.
 *
 * Clones `pack.fonts` so `font_add`, `font_replace`, and `font_delete` never mutate the shared
 * `GamePack`. Runtime image ids start at `100_000` so they stay disjoint from dynamic sprite ids.
 */
export class Fonts {
  private readonly entries: (FontEntry | null)[];
  private defaultFont: FontEntry | null = null;
  private nextImageId = 100_000;

  constructor(private readonly g: Game) {
    this.entries = g.pack.fonts.map((f) => (f ? { font: f, imageId: null } : null));
  }

  /** Returns the built-in default font (Arial 12pt via Liberation Sans). */
  getDefault(): PackFont {
    if (this.defaultFont) return this.defaultFont.font;
    if (this.g.pack.defaultFont) {
      this.defaultFont = { font: this.g.pack.defaultFont, imageId: null };
      return this.defaultFont.font;
    }
    const imageId = this.nextImageId++;
    const raster = rasterizeFontAtlas(getBakedFont("sansRegular"), {
      name: "default_font",
      fontName: "Arial",
      size: 12,
      bold: false,
      italic: false,
      rangeStart: 32,
      rangeEnd: 127,
      page: -1 - imageId,
    });
    this.g.gfx.imageCreate?.(imageId, raster.width, raster.height, raster.rgba);
    this.defaultFont = { font: raster.font, imageId };
    return raster.font;
  }

  /** Resolves a font index for drawing/measuring; falls back to the default font if `-1` or absent. */
  resolve(index: number): PackFont {
    if (index >= 0 && index < this.entries.length) {
      const entry = this.entries[index];
      if (entry) return entry.font;
    }
    return this.getDefault();
  }

  get(index: number): PackFont | null {
    if (index < 0 || index >= this.entries.length) return null;
    return this.entries[index]?.font ?? null;
  }

  exists(index: number): boolean {
    return this.get(index) !== null;
  }

  /** Creates a runtime `PackFont` + GPU image from a Windows font face name, returning its entry. */
  createDynamic(
    resourceName: string,
    fontName: string,
    size: number,
    bold: boolean,
    italic: boolean,
    first: number,
    last: number,
  ): FontEntry {
    const imageId = this.nextImageId++;
    const outline = resolveSystemFont(fontName, bold);
    const raster = rasterizeFontAtlas(outline, {
      name: resourceName,
      fontName,
      size,
      bold,
      italic,
      rangeStart: first,
      rangeEnd: last,
      page: -1 - imageId,
    });
    this.g.gfx.imageCreate?.(imageId, raster.width, raster.height, raster.rgba);
    return { font: raster.font, imageId };
  }

  freeEntry(entry: FontEntry | null): void {
    if (entry && entry.imageId !== null) {
      this.g.gfx.imageFree?.(entry.imageId);
      entry.imageId = null;
    }
  }

  add(fontName: string, size: number, bold: boolean, italic: boolean, first: number, last: number): number {
    const id = this.entries.length;
    const entry = this.createDynamic(`__newfont${id}`, fontName, size, bold, italic, first, last);
    this.entries.push(entry);
    return id;
  }

  replace(index: number, fontName: string, size: number, bold: boolean, italic: boolean, first: number, last: number): void {
    const existing = index >= 0 && index < this.entries.length ? this.entries[index] : null;
    if (!existing) throw new GmlError(`Font ${index} does not exist`);
    this.freeEntry(existing);
    this.entries[index] = this.createDynamic(existing.font.name, fontName, size, bold, italic, first, last);
  }

  delete(index: number): void {
    const existing = index >= 0 && index < this.entries.length ? this.entries[index] : null;
    if (!existing) throw new GmlError(`Trying to delete non-existing font ${index}`);
    this.freeEntry(existing);
    this.entries[index] = null;
  }
}
