// Minimal faithful implementation of `flash.geom.*`.

export class Point {
  constructor(public x = 0, public y = 0) {}

  get length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  clone(): Point {
    return new Point(this.x, this.y);
  }

  copyFrom(source: Point): void {
    this.x = source.x;
    this.y = source.y;
  }

  offset(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }

  static distance(p1: Point, p2: Point): number {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}

export class Rectangle {
  constructor(public x = 0, public y = 0, public width = 0, public height = 0) {}

  get left(): number { return this.x; }
  set left(v: number) { this.width += this.x - v; this.x = v; }
  get right(): number { return this.x + this.width; }
  set right(v: number) { this.width = v - this.x; }
  get top(): number { return this.y; }
  set top(v: number) { this.height += this.y - v; this.y = v; }
  get bottom(): number { return this.y + this.height; }
  set bottom(v: number) { this.height = v - this.y; }

  clone(): Rectangle {
    return new Rectangle(this.x, this.y, this.width, this.height);
  }

  contains(px: number, py: number): boolean {
    return px >= this.x && px < this.x + this.width && py >= this.y && py < this.y + this.height;
  }
}

export class Matrix {
  constructor(
    public a = 1,
    public b = 0,
    public c = 0,
    public d = 1,
    public tx = 0,
    public ty = 0,
  ) {}

  identity(): void {
    this.a = 1;
    this.b = 0;
    this.c = 0;
    this.d = 1;
    this.tx = 0;
    this.ty = 0;
  }

  translate(dx: number, dy: number): void {
    this.tx += dx;
    this.ty += dy;
  }

  scale(sx: number, sy: number): void {
    this.a *= sx;
    this.b *= sy;
    this.c *= sx;
    this.d *= sy;
    this.tx *= sx;
    this.ty *= sy;
  }

  rotate(angle: number): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const a = this.a * cos - this.b * sin;
    const b = this.a * sin + this.b * cos;
    const c = this.c * cos - this.d * sin;
    const d = this.c * sin + this.d * cos;
    const tx = this.tx * cos - this.ty * sin;
    const ty = this.tx * sin + this.ty * cos;
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
  }

  concat(m: Matrix): void {
    const a = this.a * m.a + this.b * m.c;
    const b = this.a * m.b + this.b * m.d;
    const c = this.c * m.a + this.d * m.c;
    const d = this.c * m.b + this.d * m.d;
    const tx = this.tx * m.a + this.ty * m.c + m.tx;
    const ty = this.tx * m.b + this.ty * m.d + m.ty;
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
  }

  invert(): void {
    const det = this.a * this.d - this.b * this.c;
    if (det === 0) {
      this.identity();
      return;
    }
    const inv = 1 / det;
    const a = this.d * inv;
    const b = -this.b * inv;
    const c = -this.c * inv;
    const d = this.a * inv;
    const tx = (this.c * this.ty - this.d * this.tx) * inv;
    const ty = (this.b * this.tx - this.a * this.ty) * inv;
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
  }

  clone(): Matrix {
    return new Matrix(this.a, this.b, this.c, this.d, this.tx, this.ty);
  }
}

export class ColorTransform {
  constructor(
    public redMultiplier = 1,
    public greenMultiplier = 1,
    public blueMultiplier = 1,
    public alphaMultiplier = 1,
    public redOffset = 0,
    public greenOffset = 0,
    public blueOffset = 0,
    public alphaOffset = 0,
  ) {}

  get color(): number {
    return (((this.redOffset & 0xff) << 16) | ((this.greenOffset & 0xff) << 8) | (this.blueOffset & 0xff)) >>> 0;
  }

  set color(v: number) {
    this.redMultiplier = 0;
    this.greenMultiplier = 0;
    this.blueMultiplier = 0;
    this.redOffset = (v >> 16) & 0xff;
    this.greenOffset = (v >> 8) & 0xff;
    this.blueOffset = v & 0xff;
  }
}
