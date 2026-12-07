import { BM, type AtlasRect, type Gfx } from "@cactusquid/runner";

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
in vec2 aUv;
in vec4 aColor;
uniform mat3 uProjection;
uniform float uPointSize;
out vec2 vUv;
out vec4 vColor;
void main() {
  vUv = aUv;
  vColor = aColor;
  gl_Position = vec4((uProjection * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  gl_PointSize = uPointSize;
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
in vec2 vUv;
in vec4 vColor;
uniform sampler2D uTexture;
out vec4 color;
void main() {
  color = texture(uTexture, vUv) * vColor;
}`;

/** Bytes per vertex: x, y, u, v as floats, then RGBA as four bytes. */
const VERTEX_SIZE = 20;
const WHITE_PAGE = -1;
const SURFACE_PAGE_BASE = -2;

interface Surface {
  width: number;
  height: number;
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
}
const PRIM_TRIANGLES = 0;
const PRIM_LINES = 1;
const PRIM_POINTS = 2;

interface View {
  x: number;
  y: number;
  w: number;
  h: number;
  portX: number;
  portY: number;
  portW: number;
  portH: number;
  angle: number;
}

type Op =
  | { kind: "draw"; view: View; page: number; prim: number; blend: number; linear: boolean; first: number; count: number }
  | { kind: "clear"; view: View; color: number; alpha: number };

type QueueItem =
  | { kind: "present"; windowW: number; windowH: number; ops: Op[]; vertices: Uint8Array | null }
  | { kind: "wait"; ms: number }
  | { kind: "action"; fn: () => void };

/**
 * Draws the runner's quads with WebGL2. A frame is recorded as a list of batches and executed at
 * `frameEnd`, so it can be drawn again after the canvas is resized without re-running game code.
 * The game window is letterboxed into the canvas and rasterised at the canvas's own resolution.
 */
export class WebGLGfx implements Gfx {
  private gl!: WebGL2RenderingContext;
  private program!: WebGLProgram;
  private uProjection!: WebGLUniformLocation;
  private uPointSize!: WebGLUniformLocation;
  private vbo!: WebGLBuffer;
  private textures: WebGLTexture[] = [];
  private white!: WebGLTexture;
  private nearest!: WebGLSampler;
  private linearSampler!: WebGLSampler;
  private backFbo!: WebGLFramebuffer;
  private backTex!: WebGLTexture;
  private backW = 0;
  private backH = 0;

  private buffer = new ArrayBuffer(VERTEX_SIZE * 6 * 1024);
  private floats = new Float32Array(this.buffer);
  private words = new Uint32Array(this.buffer);
  private vertexCount = 0;
  private ops: Op[] = [];
  private current: Extract<Op, { kind: "draw" }> | null = null;
  private queue: QueueItem[] = [];
  private view: View = { x: 0, y: 0, w: 1, h: 1, portX: 0, portY: 0, portW: 1, portH: 1, angle: 0 };
  private blend: number = BM.NORMAL;
  private linear = false;
  private windowW = 1;
  private windowH = 1;
  private dirty = false;
  private surfaces = new Map<number, Surface>();
  private activeSurface: Surface | null = null;
  private surfVao!: WebGLVertexArrayObject;
  private surfVbo!: WebGLBuffer;
  private readonly surfBuffer = new ArrayBuffer(VERTEX_SIZE * 6);
  private readonly surfFloats = new Float32Array(this.surfBuffer);
  private readonly surfWords = new Uint32Array(this.surfBuffer);
  private readonly surfBytes = new Uint8Array(this.surfBuffer);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly pages: ImageBitmap[],
  ) {
    this.init();
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => {
      this.init();
      this.redraw();
    });
  }

  private init(): void {
    const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, premultipliedAlpha: false });
    if (!gl) throw new Error("This browser does not support WebGL2");
    this.gl = gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed to compile");
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.bindAttribLocation(program, 1, "aUv");
    gl.bindAttribLocation(program, 2, "aColor");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Program failed to link");
    this.program = program;
    this.uProjection = gl.getUniformLocation(program, "uProjection")!;
    this.uPointSize = gl.getUniformLocation(program, "uPointSize")!;

    this.vbo = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, VERTEX_SIZE, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, VERTEX_SIZE, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, VERTEX_SIZE, 16);

    // Original pixels go to the GPU untouched: no premultiplication, no colour conversion.
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const texture = (source: ImageBitmap | null) => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      return t;
    };
    this.textures = this.pages.map(texture);
    this.white = texture(null);
    const sampler = (filter: number) => {
      const s = gl.createSampler()!;
      gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, filter);
      gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, filter);
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return s;
    };
    this.nearest = sampler(gl.NEAREST);
    this.linearSampler = sampler(gl.LINEAR);
    this.surfaces.clear();
    this.activeSurface = null;
    this.surfVao = gl.createVertexArray()!;
    this.surfVbo = gl.createBuffer()!;
    gl.bindVertexArray(this.surfVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.surfVbo);
    gl.bufferData(gl.ARRAY_BUFFER, VERTEX_SIZE * 6, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, VERTEX_SIZE, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, VERTEX_SIZE, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, VERTEX_SIZE, 16);
    gl.bindVertexArray(null);
    this.backFbo = gl.createFramebuffer()!;
    this.backTex = gl.createTexture()!;
    this.backW = 0;
    this.backH = 0;
  }

  frameBegin(windowWidth: number, windowHeight: number): void {
    this.windowW = windowWidth;
    this.windowH = windowHeight;
  }

  setView(x: number, y: number, w: number, h: number, portX: number, portY: number, portW: number, portH: number, angle: number): void {
    this.view = { x, y, w, h, portX, portY, portW, portH, angle };
    this.current = null;
  }

  clear(color: number, alpha: number): void {
    if (this.activeSurface) {
      const gl = this.gl;
      if (gl.isContextLost()) return;
      const s = this.activeSurface;
      gl.bindFramebuffer(gl.FRAMEBUFFER, s.fbo);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, s.width, s.height);
      gl.clearColor((color & 255) / 255, ((color >> 8) & 255) / 255, ((color >> 16) & 255) / 255, alpha);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return;
    }
    this.ops.push({ kind: "clear", view: this.view, color, alpha });
    this.current = null;
  }

  setBlendMode(mode: number): void {
    if (mode === this.blend) return;
    this.blend = mode;
    this.current = null;
  }

  setInterpolation(on: boolean): void {
    if (on === this.linear) return;
    this.linear = on;
    this.current = null;
  }

  quad(
    img: AtlasRect | null,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void {
    let u0 = 0, v0 = 0, u1 = 0, v1 = 0;
    if (img) {
      const p = this.pages[img.page]!;
      u0 = img.x / p.width;
      v0 = img.y / p.height;
      u1 = (img.x + img.w) / p.width;
      v1 = (img.y + img.h) / p.height;
    }
    if (this.activeSurface) {
      const tex = img ? this.textures[img.page]! : this.white;
      this.drawToActiveSurface(tex, u0, v0, u1, v1, x0, y0, x1, y1, x2, y2, x3, y3, c0, c1, c2, c3, alpha);
      return;
    }
    const op = this.batch(img ? img.page : WHITE_PAGE, PRIM_TRIANGLES, 6);
    const k0 = this.packColor(c0, alpha);
    const k1 = this.packColor(c1, alpha);
    const k2 = this.packColor(c2, alpha);
    const k3 = this.packColor(c3, alpha);
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x1, y1, u1, v0, k1);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x3, y3, u0, v1, k3);
    op.count += 6;
  }

  triangle(
    x0: number, y0: number, c0: number, a0: number,
    x1: number, y1: number, c1: number, a1: number,
    x2: number, y2: number, c2: number, a2: number,
  ): void {
    const op = this.batch(WHITE_PAGE, PRIM_TRIANGLES, 3);
    this.vertex(x0, y0, 0, 0, this.packColor(c0, a0));
    this.vertex(x1, y1, 0, 0, this.packColor(c1, a1));
    this.vertex(x2, y2, 0, 0, this.packColor(c2, a2));
    op.count += 3;
  }

  line(
    x0: number, y0: number, c0: number, a0: number,
    x1: number, y1: number, c1: number, a1: number,
  ): void {
    const op = this.batch(WHITE_PAGE, PRIM_LINES, 2);
    this.vertex(x0 + 0.5, y0 + 0.5, 0, 0, this.packColor(c0, a0));
    this.vertex(x1 + 0.5, y1 + 0.5, 0, 0, this.packColor(c1, a1));
    op.count += 2;
  }

  point(x: number, y: number, c: number, a: number): void {
    const op = this.batch(WHITE_PAGE, PRIM_POINTS, 1);
    this.vertex(x + 0.5, y + 0.5, 0, 0, this.packColor(c, a));
    op.count += 1;
  }

  private batch(page: number, prim: number, verts: number): Extract<Op, { kind: "draw" }> {
    let op = this.current;
    if (!op || op.page !== page || op.prim !== prim) {
      op = this.current = { kind: "draw", view: this.view, page, prim, blend: this.blend, linear: this.linear, first: this.vertexCount, count: 0 };
      this.ops.push(op);
    }
    while ((this.vertexCount + verts) * VERTEX_SIZE > this.buffer.byteLength) this.grow();
    return op;
  }

  private packColor(c: number, alpha: number): number {
    const a = Math.max(0, Math.min(255, Math.round(alpha * 255))) << 24;
    // A Game Maker colour is BGR, which is the byte order R, G, B in little-endian memory.
    return ((c & 0xffffff) | a) >>> 0;
  }

  private vertex(x: number, y: number, u: number, v: number, color: number): void {
    const i = this.vertexCount++ * 5;
    this.floats[i] = x;
    this.floats[i + 1] = y;
    this.floats[i + 2] = u;
    this.floats[i + 3] = v;
    this.words[i + 4] = color;
  }

  private grow(): void {
    const next = new ArrayBuffer(this.buffer.byteLength * 2);
    new Uint8Array(next).set(new Uint8Array(this.buffer));
    this.buffer = next;
    this.floats = new Float32Array(next);
    this.words = new Uint32Array(next);
  }

  private sealPresent(): void {
    const vertices = this.vertexCount > 0 ? new Uint8Array(this.buffer.slice(0, this.vertexCount * VERTEX_SIZE)) : null;
    this.queue.push({ kind: "present", windowW: this.windowW, windowH: this.windowH, ops: this.ops, vertices });
    this.ops = [];
    this.vertexCount = 0;
    this.current = null;
    this.dirty = true;
  }

  frameEnd(): void {
    this.sealPresent();
  }

  screenRefresh(): void {
    this.sealPresent();
  }

  wait(ms: number): void {
    if (ms > 0) this.queue.push({ kind: "wait", ms });
  }

  /** Whether any `sleep` wait is still pending in the playback queue. */
  isWaiting(): boolean {
    return this.queue.some((item) => item.kind === "wait");
  }

  /** Schedules `fn` at the current point in playback if a `sleep` wait is ahead of it. */
  enqueue(fn: () => void): boolean {
    if (!this.isWaiting()) return false;
    this.queue.push({ kind: "action", fn });
    return true;
  }

  /**
   * Advances recorded `screen_refresh` / `sleep` playback by `dtMs` milliseconds and blits the
   * latest backbuffer to the canvas. Returns true while a `sleep` is still holding the game.
   */
  advancePlayback(dtMs: number): boolean {
    let remaining = Math.max(0, dtMs);
    let drew = false;
    while (this.queue.length > 0) {
      const head = this.queue[0]!;
      if (head.kind === "present") {
        this.queue.shift();
        this.renderToBackbuffer(head);
        drew = true;
      } else if (head.kind === "action") {
        this.queue.shift();
        head.fn();
      } else {
        if (remaining < head.ms) {
          head.ms -= remaining;
          if (drew || this.dirty) this.redraw();
          return true;
        }
        remaining -= head.ms;
        this.queue.shift();
      }
    }
    if (drew || this.dirty) this.redraw();
    return false;
  }

  /** Puts the latest frame on screen if it has not been shown yet. Call once per display refresh. */
  present(): void {
    this.advancePlayback(0);
  }

  /** Frees the GPU resources. The canvas cannot be drawn to again. */
  dispose(): void {
    this.queue = [];
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  private ensureBackbuffer(w: number, h: number): void {
    const bw = Math.max(1, Math.round(w));
    const bh = Math.max(1, Math.round(h));
    if (this.backW === bw && this.backH === bh) return;
    const gl = this.gl;
    this.backW = bw;
    this.backH = bh;
    gl.bindTexture(gl.TEXTURE_2D, this.backTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.backFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.backTex, 0);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, bw, bh);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private renderToBackbuffer(seg: Extract<QueueItem, { kind: "present" }>): void {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    this.ensureBackbuffer(seg.windowW, seg.windowH);
    if (seg.ops.length === 0) return;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.backFbo);
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    if (seg.vertices) {
      gl.bufferData(gl.ARRAY_BUFFER, seg.vertices, gl.DYNAMIC_DRAW);
    }
    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);

    const bh = this.backH;
    let view: View | null = null;
    for (const op of seg.ops) {
      if (op.view !== view) {
        view = op.view;
        const px = Math.round(view.portX);
        const py = Math.round(view.portY);
        const pw = Math.round(view.portW);
        const ph = Math.round(view.portH);
        gl.viewport(px, bh - py - ph, pw, ph);
        gl.scissor(px, bh - py - ph, pw, ph);
        // Room coordinates to clip space: centre on the view, turn it, then scale; y points down.
        const cos = Math.cos((view.angle * Math.PI) / 180);
        const sin = Math.sin((view.angle * Math.PI) / 180);
        const sx = 2 / view.w;
        const sy = -2 / view.h;
        const cx = view.x + view.w / 2;
        const cy = view.y + view.h / 2;
        gl.uniformMatrix3fv(this.uProjection, false, [
          cos * sx, sin * sy, 0,
          -sin * sx, cos * sy, 0,
          (-cx * cos + cy * sin) * sx, (-cx * sin - cy * cos) * sy, 1,
        ]);
        // The back buffer has the window's own resolution, so a point is one view pixel.
        gl.uniform1f(this.uPointSize, Math.max(1, view.portW / view.w));
      }
      if (op.kind === "clear") {
        gl.clearColor((op.color & 255) / 255, ((op.color >> 8) & 255) / 255, ((op.color >> 16) & 255) / 255, op.alpha);
        gl.clear(gl.COLOR_BUFFER_BIT);
        continue;
      }
      // Game Maker blends straight (not premultiplied) alpha with these Direct3D factors.
      if (op.blend === BM.ADD) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      else if (op.blend === BM.MAX) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_COLOR);
      else if (op.blend === BM.SUBTRACT) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
      else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const tex =
        op.page === WHITE_PAGE
          ? this.white
          : op.page >= 0
            ? this.textures[op.page]!
            : this.surfaces.get(SURFACE_PAGE_BASE - op.page)?.tex;
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindSampler(0, op.linear ? this.linearSampler : this.nearest);
      const mode = op.prim === PRIM_LINES ? gl.LINES : op.prim === PRIM_POINTS ? gl.POINTS : gl.TRIANGLES;
      gl.drawArrays(mode, op.first, op.count);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /** Blits the persistent backbuffer to the canvas, letterboxed with nearest-neighbour scaling. */
  redraw(): void {
    this.dirty = false;
    const gl = this.gl;
    if (gl.isContextLost() || this.backW === 0 || this.backH === 0) return;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const scale = Math.min(cw / this.backW, ch / this.backH);
    const dstW = Math.round(this.backW * scale);
    const dstH = Math.round(this.backH * scale);
    const dstX = Math.round((cw - dstW) / 2);
    const dstY = Math.round((ch - dstH) / 2);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.backFbo);
    gl.blitFramebuffer(0, 0, this.backW, this.backH, dstX, dstY, dstX + dstW, dstY + dstH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  }

  // ---- surfaces --------------------------------------------------------------------------------

  surfaceCreate(id: number, width: number, height: number): void {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    this.surfaces.set(id, { width, height, tex, fbo });
  }

  surfaceFree(id: number): void {
    const s = this.surfaces.get(id);
    if (!s) return;
    if (this.activeSurface === s) this.activeSurface = null;
    this.surfaces.delete(id);
    const gl = this.gl;
    if (gl.isContextLost()) return;
    gl.deleteFramebuffer(s.fbo);
    gl.deleteTexture(s.tex);
  }

  surfaceSetTarget(id: number): void {
    const s = this.surfaces.get(id);
    if (s) this.activeSurface = s;
  }

  surfaceResetTarget(): void {
    this.activeSurface = null;
  }

  surfaceQuad(
    id: number,
    sx: number, sy: number, sw: number, sh: number,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void {
    const src = this.surfaces.get(id);
    if (!src) return;
    const u0 = sx / src.width;
    const v0 = sy / src.height;
    const u1 = (sx + sw) / src.width;
    const v1 = (sy + sh) / src.height;
    if (this.activeSurface) {
      this.drawToActiveSurface(src.tex, u0, v0, u1, v1, x0, y0, x1, y1, x2, y2, x3, y3, c0, c1, c2, c3, alpha);
      return;
    }
    const op = this.batch(SURFACE_PAGE_BASE - id, PRIM_TRIANGLES, 6);
    const k0 = this.packColor(c0, alpha);
    const k1 = this.packColor(c1, alpha);
    const k2 = this.packColor(c2, alpha);
    const k3 = this.packColor(c3, alpha);
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x1, y1, u1, v0, k1);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x3, y3, u0, v1, k3);
    op.count += 6;
  }

  surfaceCopy(dstId: number, dx: number, dy: number, srcId: number, sx: number, sy: number, w: number, h: number): void {
    const src = this.surfaces.get(srcId);
    const dst = this.surfaces.get(dstId);
    if (!src || !dst) return;
    const gl = this.gl;
    if (gl.isContextLost()) return;
    if (sx < 0) { dx -= sx; w += sx; sx = 0; }
    if (sy < 0) { dy -= sy; h += sy; sy = 0; }
    if (sx + w > src.width) w = src.width - sx;
    if (sy + h > src.height) h = src.height - sy;
    if (dx < 0) { sx -= dx; w += dx; dx = 0; }
    if (dy < 0) { sy -= dy; h += dy; dy = 0; }
    if (dx + w > dst.width) w = dst.width - dx;
    if (dy + h > dst.height) h = dst.height - dy;
    if (w <= 0 || h <= 0) return;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src.fbo);
    gl.bindTexture(gl.TEXTURE_2D, dst.tex);
    if (src === dst) {
      const pixels = new Uint8Array(w * h * 4);
      gl.readPixels(sx, sy, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, dx, dy, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    } else {
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, dx, dy, sx, sy, w, h);
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  }

  surfaceGetPixel(id: number, x: number, y: number): number {
    const s = this.surfaces.get(id);
    if (!s || x < 0 || y < 0 || x >= s.width || y >= s.height) return 0;
    const gl = this.gl;
    if (gl.isContextLost()) return 0;
    const px = new Uint8Array(4);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.fbo);
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    return px[0]! | (px[1]! << 8) | (px[2]! << 16);
  }

  /** Renders one quad directly into the currently targeted surface FBO (top-left origin, y down). */
  private drawToActiveSurface(
    tex: WebGLTexture,
    u0: number, v0: number, u1: number, v1: number,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void {
    const gl = this.gl;
    const s = this.activeSurface;
    if (!s || gl.isContextLost()) return;
    const a = Math.max(0, Math.min(255, Math.round(alpha * 255))) << 24;
    const k0 = ((c0 & 0xffffff) | a) >>> 0;
    const k1 = ((c1 & 0xffffff) | a) >>> 0;
    const k2 = ((c2 & 0xffffff) | a) >>> 0;
    const k3 = ((c3 & 0xffffff) | a) >>> 0;
    const put = (idx: number, x: number, y: number, u: number, v: number, color: number) => {
      const i = idx * 5;
      this.surfFloats[i] = x;
      this.surfFloats[i + 1] = y;
      this.surfFloats[i + 2] = u;
      this.surfFloats[i + 3] = v;
      this.surfWords[i + 4] = color;
    };
    put(0, x0, y0, u0, v0, k0);
    put(1, x1, y1, u1, v0, k1);
    put(2, x2, y2, u1, v1, k2);
    put(3, x0, y0, u0, v0, k0);
    put(4, x2, y2, u1, v1, k2);
    put(5, x3, y3, u0, v1, k3);

    gl.useProgram(this.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.fbo);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, s.width, s.height);
    // Map surface (0, 0) to FBO row 0 (v = 0) so surface textures match atlas texture orientation.
    gl.uniformMatrix3fv(this.uProjection, false, [
      2 / s.width, 0, 0,
      0, 2 / s.height, 0,
      -1, -1, 1,
    ]);
    gl.enable(gl.BLEND);
    if (this.blend === BM.ADD) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    else if (this.blend === BM.MAX) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_COLOR);
    else if (this.blend === BM.SUBTRACT) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindSampler(0, this.linear ? this.linearSampler : this.nearest);
    gl.bindVertexArray(this.surfVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.surfVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.surfBytes);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
