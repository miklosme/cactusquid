import type { Game } from "./game.ts";
import type { PackFont } from "./pack.ts";
import { BM } from "./ports.ts";

export interface ModalDialog {
  readonly kind: "message" | "error";
  readonly text: string;
  readonly caption: string;
  readonly abort: boolean;
}

export interface DialogRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FontSpec {
  name: string;
  size: number;
  color: number;
  style: number;
}

interface CachedDialogFont {
  key: string;
  font: PackFont;
  imageId: number | null;
}

// Classic Windows / Game Maker 6/7 dialog palette (BGR).
const COL_FACE = 0xc8d0d4;
const COL_LIGHT = 0xffffff;
const COL_DARK = 0x808080;
const COL_BLACK = 0x000000;
const COL_TITLE = 0x800000; // navy blue
const COL_TITLE_ERR = 0x000080; // maroon for show_error
const COL_WHITE = 0xffffff;

/**
 * Modal message/error dialog state (`show_message`, `show_error`, `message_*`).
 *
 * Because the GML interpreter is synchronous, opening a dialog queues it so the calling event
 * finishes, then `Game` holds before running any further step or scene transition until the player
 * (or a headless test) dismisses it.
 */
export class Dialogs {
  background = -1;
  buttonSprite = -1;
  alpha = 1;
  textFont: FontSpec = { name: "Arial", size: 10, color: 0x000000, style: 0 };
  buttonFont: FontSpec = { name: "Arial", size: 10, color: 0x000000, style: 0 };
  inputFont: FontSpec = { name: "Arial", size: 10, color: 0x000000, style: 0 };
  textCharset = 1;
  buttonCharset = 1;
  inputCharset = 1;
  mouseColor = 0x800000;
  inputColor = 0xffffff;
  posX = -1;
  posY = -1;
  width = -1;
  height = -1;
  showCaption = true;
  caption = "";

  readonly queue: ModalDialog[] = [];
  mouseX = 0;
  mouseY = 0;
  buttonHovered = false;
  buttonPressed = false;
  buttonRect: DialogRect = { x: 0, y: 0, w: 0, h: 0 };
  boxRect: DialogRect = { x: 0, y: 0, w: 0, h: 0 };
  needsDraw = false;

  private cachedTextFont: CachedDialogFont | null = null;
  private cachedButtonFont: CachedDialogFont | null = null;

  constructor(private readonly g: Game) {}

  get active(): ModalDialog | null {
    return this.queue[0] ?? null;
  }

  get isOpen(): boolean {
    return this.queue.length > 0;
  }

  openMessage(text: string): void {
    const wasOpen = this.isOpen;
    this.queue.push({
      kind: "message",
      text,
      caption: this.caption || this.g.room?.caption || "Message",
      abort: false,
    });
    if (!wasOpen) this.onOpen();
  }

  openError(text: string, abort: boolean): void {
    const wasOpen = this.isOpen;
    this.queue.push({
      kind: "error",
      text,
      caption: this.caption || "Error",
      abort,
    });
    if (!wasOpen) this.onOpen();
  }

  private onOpen(): void {
    this.g.input.clearInput();
    this.buttonHovered = false;
    this.buttonPressed = false;
    this.needsDraw = true;
    this.computeLayout();
  }

  /** Dismisses the currently active dialog. Returns the closed dialog, or null if none was open. */
  dismiss(): ModalDialog | null {
    const closed = this.queue.shift() ?? null;
    if (!closed) return null;
    this.buttonHovered = false;
    this.buttonPressed = false;
    if (closed.abort) {
      this.g.requestEnd();
    }
    if (this.queue.length > 0) {
      this.needsDraw = true;
      this.computeLayout();
    } else {
      this.needsDraw = false;
      this.g.onDialogClosed();
    }
    return closed;
  }

  onKeyDown(vk: number): void {
    // Enter, Space, or Escape dismisses GM message/error boxes.
    if (vk === 13 || vk === 32 || vk === 27) {
      this.dismiss();
    }
  }

  onMouseMove(x: number, y: number): void {
    this.mouseX = x;
    this.mouseY = y;
    const hit = this.inButton(x, y);
    if (hit !== this.buttonHovered) {
      this.buttonHovered = hit;
      this.needsDraw = true;
    }
  }

  onMouseDown(button: number): void {
    if (button !== 1) return;
    if (this.inButton(this.mouseX, this.mouseY)) {
      this.buttonPressed = true;
      this.needsDraw = true;
    }
  }

  onMouseUp(button: number): void {
    if (button !== 1) return;
    const wasPressed = this.buttonPressed;
    this.buttonPressed = false;
    if (wasPressed && this.inButton(this.mouseX, this.mouseY)) {
      this.dismiss();
    } else if (wasPressed) {
      this.needsDraw = true;
    }
  }

  private inButton(x: number, y: number): boolean {
    const r = this.buttonRect;
    return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }

  private resolveDialogFont(spec: FontSpec, slot: "text" | "button"): PackFont {
    // Before a renderer implements `imageCreate`, fall back to the baked default font on a regular atlas page.
    if (!this.g.gfx.imageCreate) return this.g.fonts.getDefault();
    const bold = (spec.style & 1) !== 0;
    const italic = (spec.style & 2) !== 0;
    const key = `${spec.name}|${spec.size}|${bold ? 1 : 0}|${italic ? 1 : 0}`;
    const existing = slot === "text" ? this.cachedTextFont : this.cachedButtonFont;
    if (existing && existing.key === key) return existing.font;
    if (existing && existing.imageId !== null) this.g.gfx.imageFree?.(existing.imageId);
    const entry = this.g.fonts.createDynamic(`__msg_${slot}`, spec.name, spec.size, bold, italic, 32, 255);
    const cached: CachedDialogFont = { key, font: entry.font, imageId: entry.imageId };
    if (slot === "text") this.cachedTextFont = cached;
    else this.cachedButtonFont = cached;
    return cached.font;
  }

  private computeLayout(): {
    winW: number;
    winH: number;
    titleH: number;
    textFont: PackFont;
    btnFont: PackFont;
    wrapW: number;
  } {
    const dialog = this.active;
    const [winW, winH] = this.g.room ? this.g.windowSize() : [640, 480];
    const textFont = this.resolveDialogFont(this.textFont, "text");
    const btnFont = this.resolveDialogFont(this.buttonFont, "button");
    const bg = this.background >= 0 ? this.g.pack.backgrounds[this.background] : null;
    const btnSpr = this.buttonSprite >= 0 ? this.g.pack.sprites[this.buttonSprite] : null;
    const hasCustomBg = !!(bg && bg.image);
    const titleH = !hasCustomBg && this.showCaption ? 22 : 0;
    const btnW = btnSpr && btnSpr.frames.length > 0 ? Math.max(16, btnSpr.width) : 75;
    const btnH = btnSpr && btnSpr.frames.length > 0 ? Math.max(16, btnSpr.height) : 24;

    const maxAutoW = Math.max(160, Math.min(winW - 32, 460));
    const measured = dialog ? this.g.draw.measureWithFont(textFont, dialog.text, -1, maxAutoW - 28) : { width: 0, height: 0 };

    let boxW: number;
    let boxH: number;
    if (this.width > 0) {
      boxW = this.width;
    } else if (hasCustomBg) {
      boxW = bg.width;
    } else {
      boxW = Math.max(220, Math.min(maxAutoW, measured.width + 32));
    }
    if (this.height > 0) {
      boxH = this.height;
    } else if (hasCustomBg) {
      boxH = bg.height;
    } else {
      boxH = Math.max(100, Math.min(winH - 32, titleH + measured.height + btnH + 36));
    }

    const bx = this.posX >= 0 ? this.posX : Math.floor((winW - boxW) / 2);
    const by = this.posY >= 0 ? this.posY : Math.floor((winH - boxH) / 2);
    const btnX = Math.floor(bx + (boxW - btnW) / 2);
    const btnY = Math.floor(by + boxH - btnH - 10);

    this.boxRect = { x: bx, y: by, w: boxW, h: boxH };
    this.buttonRect = { x: btnX, y: btnY, w: btnW, h: btnH };
    return { winW, winH, titleH, textFont, btnFont, wrapW: Math.max(32, boxW - 24) };
  }

  /** Draws the active modal dialog over the current frame in window coordinates. */
  draw(): void {
    const dialog = this.active;
    if (!dialog) return;
    const { winW, winH, titleH, textFont, btnFont, wrapW } = this.computeLayout();
    const { x: bx, y: by, w: boxW, h: boxH } = this.boxRect;
    const { x: btnX, y: btnY, w: btnW, h: btnH } = this.buttonRect;

    const draw = this.g.draw;
    const gfx = this.g.gfx;
    const savedColor = draw.color;
    const savedAlpha = draw.alpha;
    const savedHalign = draw.halign;
    const savedValign = draw.valign;

    gfx.setView(0, 0, winW, winH, 0, 0, winW, winH, 0);
    gfx.setBlendMode(BM.NORMAL);
    const a = Math.max(0, Math.min(1, this.alpha));

    const bg = this.background >= 0 ? this.g.pack.backgrounds[this.background] : null;
    if (bg && bg.image) {
      gfx.quad(
        bg.image,
        bx, by, bx + boxW, by, bx + boxW, by + boxH, bx, by + boxH,
        COL_WHITE, COL_WHITE, COL_WHITE, COL_WHITE,
        a,
      );
    } else {
      // Outer black border + 3D Windows bevel + gray body.
      this.fillRect(bx, by, boxW, boxH, COL_FACE, a);
      this.drawBevel(bx, by, boxW, boxH, false, a);
      if (titleH > 0) {
        const titleCol = dialog.kind === "error" ? COL_TITLE_ERR : COL_TITLE;
        this.fillRect(bx + 2, by + 2, boxW - 4, titleH - 2, titleCol, a);
        draw.color = COL_WHITE;
        draw.alpha = a;
        draw.halign = 0;
        draw.valign = 1;
        draw.drawTextWithFont(this.g.fonts.getDefault(), bx + 8, by + 2 + (titleH - 2) / 2, dialog.caption, -1, boxW - 16);
      }
    }

    // Message text centered in the area above the button.
    const textTop = by + titleH + 8;
    const textBottom = btnY - 6;
    const textCenterY = Math.floor((textTop + textBottom) / 2);
    draw.color = this.textFont.color;
    draw.alpha = a;
    draw.halign = 1;
    draw.valign = 1;
    draw.drawTextWithFont(textFont, Math.floor(bx + boxW / 2), textCenterY, dialog.text, -1, wrapW);

    // OK button.
    const btnSpr = this.buttonSprite >= 0 ? this.g.pack.sprites[this.buttonSprite] : null;
    if (btnSpr && btnSpr.frames.length > 0) {
      let sub = 0;
      if (this.buttonPressed && btnSpr.frames.length > 2) sub = 2;
      else if (this.buttonHovered && btnSpr.frames.length > 1) sub = 1;
      const frame = btnSpr.frames[sub]!;
      gfx.quad(
        frame,
        btnX, btnY, btnX + btnW, btnY, btnX + btnW, btnY + btnH, btnX, btnY + btnH,
        COL_WHITE, COL_WHITE, COL_WHITE, COL_WHITE,
        a,
      );
    } else {
      this.fillRect(btnX, btnY, btnW, btnH, COL_FACE, a);
      this.drawBevel(btnX, btnY, btnW, btnH, this.buttonPressed, a);
    }

    draw.color = this.buttonHovered ? this.mouseColor : this.buttonFont.color;
    draw.alpha = a;
    draw.halign = 1;
    draw.valign = 1;
    const pressShift = this.buttonPressed ? 1 : 0;
    draw.drawTextWithFont(btnFont, Math.floor(btnX + btnW / 2) + pressShift, Math.floor(btnY + btnH / 2) + pressShift, "OK", -1, -1);

    draw.color = savedColor;
    draw.alpha = savedAlpha;
    draw.halign = savedHalign;
    draw.valign = savedValign;
    this.needsDraw = false;
  }

  private fillRect(x: number, y: number, w: number, h: number, color: number, alpha: number): void {
    this.g.gfx.quad(null, x, y, x + w, y, x + w, y + h, x, y + h, color, color, color, color, alpha);
  }

  private drawBevel(x: number, y: number, w: number, h: number, sunken: boolean, alpha: number): void {
    const tl = sunken ? COL_DARK : COL_LIGHT;
    const br = sunken ? COL_LIGHT : COL_DARK;
    const gfx = this.g.gfx;
    // Outer black frame.
    gfx.line(x, y, COL_BLACK, alpha, x + w - 1, y, COL_BLACK, alpha);
    gfx.line(x + w - 1, y, COL_BLACK, alpha, x + w - 1, y + h - 1, COL_BLACK, alpha);
    gfx.line(x + w - 1, y + h - 1, COL_BLACK, alpha, x, y + h - 1, COL_BLACK, alpha);
    gfx.line(x, y + h - 1, COL_BLACK, alpha, x, y, COL_BLACK, alpha);
    // Inner 3D highlight/shadow.
    gfx.line(x + 1, y + 1, tl, alpha, x + w - 2, y + 1, tl, alpha);
    gfx.line(x + 1, y + 1, tl, alpha, x + 1, y + h - 2, tl, alpha);
    gfx.line(x + w - 2, y + 1, br, alpha, x + w - 2, y + h - 2, br, alpha);
    gfx.line(x + 1, y + h - 2, br, alpha, x + w - 2, y + h - 2, br, alpha);
  }
}
