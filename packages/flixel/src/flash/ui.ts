// Minimal implementation of `flash.ui.Mouse`.

export class Mouse {
  static visible = true;
  static hide(): void {
    Mouse.visible = false;
  }
  static show(): void {
    Mouse.visible = true;
  }
}
