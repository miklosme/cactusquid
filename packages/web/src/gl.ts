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

const TEX_WHITE = 0;
const TEX_ATLAS = 1;
const TEX_IMAGE = 2;
const TEX_SURFACE = 3;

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

interface GpuSurface {
  width: number;
  height: number;
  tex: WebGLTexture | null;
  fbo: WebGLFramebuffer | null;
}

interface GpuImage {
  width: number;
  height: number;
  rgba: Uint8Array;
  tex: WebGLTexture | null;
}

type Op =
  | { kind: "frameBegin"; windowW: number; windowH: number }
  | { kind: "view"; view: View }
  | { kind: "clear"; color: number; alpha: number }
  | { kind: "blend"; mode: number }
  | { kind: "interp"; linear: boolean }
  | { kind: "draw"; texKind: number; texId: number; prim: number; first: number; count: number }
  | { kind: "surfaceCreate"; id: number; width: number; height: number }
  | { kind: "surfaceFree"; id: number }
  | { kind: "surfaceSetTarget"; id: number }
  | { kind: "surfaceResetTarget" }
  | { kind: "surfaceCopy"; dstId: number; dx: number; dy: number; srcId: number; sx: number; sy: number; w: number; h: number }
  | { kind: "imageCreate"; id: number; width: number; height: number; rgba: Uint8Array }
  | { kind: "imageFree"; id: number }
  | { kind: "windowColor"; color: number };

type QueueItem =
  | { kind: "ops"; ops: Op[]; vertices: Uint8Array | null; present: boolean }
  | { kind: "wait"; ms: number }
  | { kind: "action"; fn: () => void };

/**
 * Draws the runner's commands with WebGL2 through one ordered command stream.
 * Every drawing, state, surface, image and timing call is recorded in order and executed in order
 * at playback (or flushed on demand for `surfaceGetPixel` / `screenRead`), so surfaces drawn to
 * the screen and later mutated or freed always show the contents they had when drawn.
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
  private selfCopyTex: WebGLTexture | null = null;
  private selfCopyW = 0;
  private selfCopyH = 0;

  // Record-side staging buffer and metadata (used to compute UVs before playback).
  private buffer = new ArrayBuffer(VERTEX_SIZE * 6 * 1024);
  private floats = new Float32Array(this.buffer);
  private words = new Uint32Array(this.buffer);
  private vertexCount = 0;
  private ops: Op[] = [];
  private current: Extract<Op, { kind: "draw" }> | null = null;
  private queue: QueueItem[] = [];
  private recBlend: number = BM.NORMAL;
  private recLinear = false;
  private recSurfaces = new Map<number, { width: number; height: number }>();
  private recImages = new Map<number, { width: number; height: number }>();

  // Playback-side GPU state (persists across segments and survives context loss).
  private gpuWindowW = 1;
  private gpuWindowH = 1;
  private gpuView: View = { x: 0, y: 0, w: 1, h: 1, portX: 0, portY: 0, portW: 1, portH: 1, angle: 0 };
  private gpuBlend: number = BM.NORMAL;
  private gpuLinear = false;
  private gpuWindowColor = 0;
  private gpuTargetId: number | null = null;
  private gpuSurfaces = new Map<number, GpuSurface>();
  private gpuImages = new Map<number, GpuImage>();
  private dirty = false;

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

    this.backFbo = gl.createFramebuffer()!;
    this.backTex = gl.createTexture()!;
    this.backW = 0;
    this.backH = 0;
    this.selfCopyTex = null;
    this.selfCopyW = 0;
    this.selfCopyH = 0;

    // On context restore, re-allocate every live surface FBO (cleared to transparent black, matching
    // GM's volatile VRAM surfaces while keeping ids valid for games that omit surface_exists checks)
    // and re-upload every live run-time image from its retained RGBA bytes (GM managed sprites).
    for (const s of this.gpuSurfaces.values()) {
      const allocated = this.allocSurfaceGpu(s.width, s.height);
      s.tex = allocated.tex;
      s.fbo = allocated.fbo;
    }
    for (const img of this.gpuImages.values()) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, img.width, img.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, img.rgba);
      img.tex = tex;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  private allocSurfaceGpu(width: number, height: number): { tex: WebGLTexture; fbo: WebGLFramebuffer } {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return { tex, fbo };
  }

  // ---- Gfx recording methods -------------------------------------------------------------------

  frameBegin(windowWidth: number, windowHeight: number): void {
    this.pushOp({ kind: "frameBegin", windowW: windowWidth, windowH: windowHeight });
  }

  setView(x: number, y: number, w: number, h: number, portX: number, portY: number, portW: number, portH: number, angle: number): void {
    this.pushOp({ kind: "view", view: { x, y, w, h, portX, portY, portW, portH, angle } });
  }

  clear(color: number, alpha: number): void {
    this.pushOp({ kind: "clear", color, alpha });
  }

  setBlendMode(mode: number): void {
    if (mode === this.recBlend) return;
    this.recBlend = mode;
    this.pushOp({ kind: "blend", mode });
  }

  setInterpolation(on: boolean): void {
    if (on === this.recLinear) return;
    this.recLinear = on;
    this.pushOp({ kind: "interp", linear: on });
  }

  quad(
    img: AtlasRect | null,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void {
    let texKind = TEX_WHITE;
    let texId = 0;
    let u0 = 0, v0 = 0, u1 = 0, v1 = 0;
    if (img) {
      if (img.page >= 0) {
        const p = this.pages[img.page];
        if (!p) return;
        texKind = TEX_ATLAS;
        texId = img.page;
        u0 = img.x / p.width;
        v0 = img.y / p.height;
        u1 = (img.x + img.w) / p.width;
        v1 = (img.y + img.h) / p.height;
      } else {
        const id = -1 - img.page;
        const dim = this.recImages.get(id);
        if (!dim) return;
        texKind = TEX_IMAGE;
        texId = id;
        u0 = img.x / dim.width;
        v0 = img.y / dim.height;
        u1 = (img.x + img.w) / dim.width;
        v1 = (img.y + img.h) / dim.height;
      }
    }
    const op = this.batch(texKind, texId, PRIM_TRIANGLES, 6);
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
    const op = this.batch(TEX_WHITE, 0, PRIM_TRIANGLES, 3);
    this.vertex(x0, y0, 0, 0, this.packColor(c0, a0));
    this.vertex(x1, y1, 0, 0, this.packColor(c1, a1));
    this.vertex(x2, y2, 0, 0, this.packColor(c2, a2));
    op.count += 3;
  }

  line(
    x0: number, y0: number, c0: number, a0: number,
    x1: number, y1: number, c1: number, a1: number,
  ): void {
    const op = this.batch(TEX_WHITE, 0, PRIM_LINES, 2);
    this.vertex(x0 + 0.5, y0 + 0.5, 0, 0, this.packColor(c0, a0));
    this.vertex(x1 + 0.5, y1 + 0.5, 0, 0, this.packColor(c1, a1));
    op.count += 2;
  }

  point(x: number, y: number, c: number, a: number): void {
    const op = this.batch(TEX_WHITE, 0, PRIM_POINTS, 1);
    this.vertex(x + 0.5, y + 0.5, 0, 0, this.packColor(c, a));
    op.count += 1;
  }

  surfaceCreate(id: number, width: number, height: number): void {
    this.recSurfaces.set(id, { width, height });
    this.pushOp({ kind: "surfaceCreate", id, width, height });
  }

  surfaceFree(id: number): void {
    this.recSurfaces.delete(id);
    this.pushOp({ kind: "surfaceFree", id });
  }

  surfaceSetTarget(id: number): void {
    if (!this.recSurfaces.has(id)) return;
    this.pushOp({ kind: "surfaceSetTarget", id });
  }

  surfaceResetTarget(): void {
    this.pushOp({ kind: "surfaceResetTarget" });
  }

  surfaceQuad(
    id: number,
    sx: number, sy: number, sw: number, sh: number,
    x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number,
    c0: number, c1: number, c2: number, c3: number,
    alpha: number,
  ): void {
    const src = this.recSurfaces.get(id);
    if (!src) return;
    const u0 = sx / src.width;
    const v0 = sy / src.height;
    const u1 = (sx + sw) / src.width;
    const v1 = (sy + sh) / src.height;
    const op = this.batch(TEX_SURFACE, id, PRIM_TRIANGLES, 6);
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
    if (!this.recSurfaces.has(dstId) || !this.recSurfaces.has(srcId)) return;
    this.pushOp({ kind: "surfaceCopy", dstId, dx, dy, srcId, sx, sy, w, h });
  }

  surfaceGetPixel(id: number, x: number, y: number): number {
    this.flushForRead();
    const s = this.gpuSurfaces.get(id);
    if (!s || !s.fbo) return 0;
    const cx = Math.max(0, Math.trunc(x));
    const cy = Math.max(0, Math.trunc(y));
    if (cx >= s.width || cy >= s.height) return 0;
    const gl = this.gl;
    if (gl.isContextLost()) return 0;
    const px = new Uint8Array(4);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.fbo);
    gl.readPixels(cx, cy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    return px[0]! | (px[1]! << 8) | (px[2]! << 16);
  }

  screenRead(x: number, y: number, w: number, h: number): Uint8Array {
    const rw = Math.max(0, Math.trunc(w));
    const rh = Math.max(0, Math.trunc(h));
    const out = new Uint8Array(rw * rh * 4);
    if (rw === 0 || rh === 0) return out;
    this.flushForRead();
    const gl = this.gl;
    if (gl.isContextLost()) return out;
    this.ensureBackbuffer(this.gpuWindowW, this.gpuWindowH);
    const ix = Math.trunc(x);
    const iy = Math.trunc(y);
    const x0 = Math.max(0, ix);
    const y0 = Math.max(0, iy);
    const x1 = Math.min(this.backW, ix + rw);
    const y1 = Math.min(this.backH, iy + rh);
    const cw = x1 - x0;
    const ch = y1 - y0;
    if (cw <= 0 || ch <= 0) return out;
    const tmp = new Uint8Array(cw * ch * 4);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.backFbo);
    gl.readPixels(x0, this.backH - y1, cw, ch, gl.RGBA, gl.UNSIGNED_BYTE, tmp);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    // WebGL readPixels returns rows bottom-to-top; flip vertically to top-row-first.
    const dstX = x0 - ix;
    const dstY = y0 - iy;
    const rowBytes = cw * 4;
    for (let r = 0; r < ch; r++) {
      const srcOff = (ch - 1 - r) * rowBytes;
      const dstOff = ((dstY + r) * rw + dstX) * 4;
      out.set(tmp.subarray(srcOff, srcOff + rowBytes), dstOff);
    }
    return out;
  }

  imageCreate(id: number, width: number, height: number, rgba: Uint8Array): void {
    const copy = new Uint8Array(rgba);
    this.recImages.set(id, { width, height });
    this.pushOp({ kind: "imageCreate", id, width, height, rgba: copy });
  }

  imageFree(id: number): void {
    this.recImages.delete(id);
    this.pushOp({ kind: "imageFree", id });
  }

  setWindowColor(color: number): void {
    this.pushOp({ kind: "windowColor", color: color & 0xffffff });
  }

  frameEnd(): void {
    this.seal(true);
  }

  screenRefresh(): void {
    this.seal(true);
  }

  wait(ms: number): void {
    if (ms <= 0) return;
    if (this.ops.length > 0) this.seal(false);
    this.queue.push({ kind: "wait", ms });
  }

  /** Whether any `sleep` wait is still pending in the playback queue. */
  isWaiting(): boolean {
    return this.queue.some((item) => item.kind === "wait");
  }

  /** Schedules `fn` at the current point in playback if a `sleep` wait is ahead of it. */
  enqueue(fn: () => void): boolean {
    if (!this.isWaiting()) return false;
    if (this.ops.length > 0) this.seal(false);
    this.queue.push({ kind: "action", fn });
    return true;
  }

  // ---- Staging helpers -------------------------------------------------------------------------

  private pushOp(op: Op): void {
    this.ops.push(op);
    this.current = null;
  }

  private batch(texKind: number, texId: number, prim: number, verts: number): Extract<Op, { kind: "draw" }> {
    let op = this.current;
    if (!op || op.texKind !== texKind || op.texId !== texId || op.prim !== prim) {
      op = this.current = { kind: "draw", texKind, texId, prim, first: this.vertexCount, count: 0 };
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

  private seal(present: boolean): void {
    const vertices = this.vertexCount > 0 ? new Uint8Array(this.buffer.slice(0, this.vertexCount * VERTEX_SIZE)) : null;
    this.queue.push({ kind: "ops", ops: this.ops, vertices, present });
    this.ops = [];
    this.vertexCount = 0;
    this.current = null;
    if (present) this.dirty = true;
  }

  /** Executes all recorded GPU ops up to now so synchronous pixel readbacks see them in order. */
  private flushForRead(): void {
    if (this.ops.length > 0) this.seal(false);
    if (this.queue.length === 0) return;
    const remaining: QueueItem[] = [];
    for (const item of this.queue) {
      if (item.kind === "ops") {
        this.executeOps(item);
        if (item.present) this.dirty = true;
      } else {
        remaining.push(item);
      }
    }
    this.queue = remaining;
  }

  // ---- Playback & presentation -----------------------------------------------------------------

  /**
   * Advances recorded `screen_refresh` / `sleep` playback by `dtMs` milliseconds and blits the
   * latest backbuffer to the canvas. Returns true while a `sleep` is still holding the game.
   */
  advancePlayback(dtMs: number): boolean {
    let remaining = Math.max(0, dtMs);
    let presented = false;
    while (this.queue.length > 0) {
      const head = this.queue[0]!;
      if (head.kind === "ops") {
        this.queue.shift();
        this.executeOps(head);
        if (head.present) presented = true;
      } else if (head.kind === "action") {
        this.queue.shift();
        head.fn();
      } else {
        if (remaining < head.ms) {
          head.ms -= remaining;
          if (presented || this.dirty) this.redraw();
          return true;
        }
        remaining -= head.ms;
        this.queue.shift();
      }
    }
    if (presented || this.dirty) this.redraw();
    return false;
  }

  /** Puts the latest frame on screen if it has not been shown yet. Call once per display refresh. */
  present(): void {
    this.advancePlayback(0);
  }

  /** Frees the GPU resources. The canvas cannot be drawn to again. */
  dispose(): void {
    this.queue = [];
    this.ops = [];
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
    gl.clearColor(
      (this.gpuWindowColor & 255) / 255,
      ((this.gpuWindowColor >> 8) & 255) / 255,
      ((this.gpuWindowColor >> 16) & 255) / 255,
      1,
    );
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private ensureSelfCopyTex(w: number, h: number): WebGLTexture {
    const gl = this.gl;
    if (!this.selfCopyTex) this.selfCopyTex = gl.createTexture()!;
    if (this.selfCopyW !== w || this.selfCopyH !== h) {
      this.selfCopyW = w;
      this.selfCopyH = h;
      gl.bindTexture(gl.TEXTURE_2D, this.selfCopyTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    return this.selfCopyTex;
  }

  private bindTargetAndView(): boolean {
    const gl = this.gl;
    const v = this.gpuView;
    const cos = Math.cos((v.angle * Math.PI) / 180);
    const sin = Math.sin((v.angle * Math.PI) / 180);
    const sx = 2 / v.w;
    const cx = v.x + v.w / 2;
    const cy = v.y + v.h / 2;

    if (this.gpuTargetId !== null) {
      const s = this.gpuSurfaces.get(this.gpuTargetId);
      if (!s || !s.fbo) return false;
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.fbo);
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, s.width, s.height);
      // Surface FBO row 0 is v = 0 (top), so y increases upward in NDC (+2 / view.h).
      const sy = 2 / v.h;
      gl.uniformMatrix3fv(this.uProjection, false, [
        cos * sx, sin * sy, 0,
        -sin * sx, cos * sy, 0,
        (-cx * cos + cy * sin) * sx, (-cx * sin - cy * cos) * sy, 1,
      ]);
      gl.uniform1f(this.uPointSize, Math.max(1, s.width / v.w));
      return true;
    }

    this.ensureBackbuffer(this.gpuWindowW, this.gpuWindowH);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.backFbo);
    gl.enable(gl.SCISSOR_TEST);
    const px = Math.round(v.portX);
    const py = Math.round(v.portY);
    const pw = Math.round(v.portW);
    const ph = Math.round(v.portH);
    gl.viewport(px, this.backH - py - ph, pw, ph);
    gl.scissor(px, this.backH - py - ph, pw, ph);
    // Backbuffer blits bottom-up to the canvas, so y increases downward in NDC (-2 / view.h).
    const sy = -2 / v.h;
    gl.uniformMatrix3fv(this.uProjection, false, [
      cos * sx, sin * sy, 0,
      -sin * sx, cos * sy, 0,
      (-cx * cos + cy * sin) * sx, (-cx * sin - cy * cos) * sy, 1,
    ]);
    gl.uniform1f(this.uPointSize, Math.max(1, v.portW / v.w));
    return true;
  }

  private executeOps(seg: Extract<QueueItem, { kind: "ops" }>): void {
    if (seg.ops.length === 0) return;
    const gl = this.gl;
    const lost = gl.isContextLost();

    if (!lost) {
      gl.useProgram(this.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      if (seg.vertices) gl.bufferData(gl.ARRAY_BUFFER, seg.vertices, gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
    }

    let stateDirty = true;
    for (const op of seg.ops) {
      switch (op.kind) {
        case "frameBegin":
          this.gpuWindowW = op.windowW;
          this.gpuWindowH = op.windowH;
          if (!lost && this.gpuTargetId === null) {
            this.ensureBackbuffer(op.windowW, op.windowH);
            stateDirty = true;
          }
          break;

        case "view":
          this.gpuView = op.view;
          stateDirty = true;
          break;

        case "blend":
          this.gpuBlend = op.mode;
          break;

        case "interp":
          this.gpuLinear = op.linear;
          break;

        case "windowColor":
          this.gpuWindowColor = op.color;
          this.dirty = true;
          break;

        case "surfaceCreate": {
          const prev = this.gpuSurfaces.get(op.id);
          if (prev && !lost) {
            if (prev.fbo) gl.deleteFramebuffer(prev.fbo);
            if (prev.tex) gl.deleteTexture(prev.tex);
          }
          if (lost) {
            this.gpuSurfaces.set(op.id, { width: op.width, height: op.height, tex: null, fbo: null });
          } else {
            const { tex, fbo } = this.allocSurfaceGpu(op.width, op.height);
            this.gpuSurfaces.set(op.id, { width: op.width, height: op.height, tex, fbo });
            stateDirty = true;
          }
          break;
        }

        case "surfaceFree": {
          const s = this.gpuSurfaces.get(op.id);
          if (s) {
            this.gpuSurfaces.delete(op.id);
            if (!lost) {
              if (s.fbo) gl.deleteFramebuffer(s.fbo);
              if (s.tex) gl.deleteTexture(s.tex);
            }
          }
          if (this.gpuTargetId === op.id) {
            this.gpuTargetId = null;
            stateDirty = true;
          }
          break;
        }

        case "surfaceSetTarget": {
          const s = this.gpuSurfaces.get(op.id);
          if (s) {
            this.gpuTargetId = op.id;
            this.gpuView = { x: 0, y: 0, w: s.width, h: s.height, portX: 0, portY: 0, portW: s.width, portH: s.height, angle: 0 };
            stateDirty = true;
          }
          break;
        }

        case "surfaceResetTarget":
          this.gpuTargetId = null;
          this.gpuView = {
            x: 0, y: 0, w: this.gpuWindowW, h: this.gpuWindowH,
            portX: 0, portY: 0, portW: this.gpuWindowW, portH: this.gpuWindowH, angle: 0,
          };
          stateDirty = true;
          break;

        case "surfaceCopy": {
          if (lost) break;
          const src = this.gpuSurfaces.get(op.srcId);
          const dst = this.gpuSurfaces.get(op.dstId);
          if (!src || !dst || !src.fbo || !dst.tex) break;
          let { dx, dy, sx, sy, w, h } = op;
          if (sx < 0) { dx -= sx; w += sx; sx = 0; }
          if (sy < 0) { dy -= sy; h += sy; sy = 0; }
          if (sx + w > src.width) w = src.width - sx;
          if (sy + h > src.height) h = src.height - sy;
          if (dx < 0) { sx -= dx; w += dx; dx = 0; }
          if (dy < 0) { sy -= dy; h += dy; dy = 0; }
          if (dx + w > dst.width) w = dst.width - dx;
          if (dy + h > dst.height) h = dst.height - dy;
          if (w <= 0 || h <= 0) break;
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
          break;
        }

        case "imageCreate": {
          const existing = this.gpuImages.get(op.id);
          if (lost) {
            this.gpuImages.set(op.id, { width: op.width, height: op.height, rgba: op.rgba, tex: null });
          } else {
            const tex = existing?.tex ?? gl.createTexture()!;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, op.width, op.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, op.rgba);
            gl.bindTexture(gl.TEXTURE_2D, null);
            this.gpuImages.set(op.id, { width: op.width, height: op.height, rgba: op.rgba, tex });
          }
          break;
        }

        case "imageFree": {
          const img = this.gpuImages.get(op.id);
          if (img) {
            this.gpuImages.delete(op.id);
            if (!lost && img.tex) gl.deleteTexture(img.tex);
          }
          break;
        }

        case "clear": {
          if (lost) break;
          if (stateDirty) {
            if (!this.bindTargetAndView()) break;
            stateDirty = false;
          }
          gl.clearColor((op.color & 255) / 255, ((op.color >> 8) & 255) / 255, ((op.color >> 16) & 255) / 255, op.alpha);
          gl.clear(gl.COLOR_BUFFER_BIT);
          break;
        }

        case "draw": {
          if (lost) break;
          if (stateDirty) {
            if (!this.bindTargetAndView()) break;
            stateDirty = false;
          }
          let tex: WebGLTexture | null | undefined;
          if (op.texKind === TEX_WHITE) {
            tex = this.white;
          } else if (op.texKind === TEX_ATLAS) {
            tex = this.textures[op.texId];
          } else if (op.texKind === TEX_IMAGE) {
            tex = this.gpuImages.get(op.texId)?.tex;
          } else if (op.texKind === TEX_SURFACE) {
            const s = this.gpuSurfaces.get(op.texId);
            if (!s || !s.tex) break;
            if (this.gpuTargetId === op.texId && s.fbo) {
              // Drawing a surface into itself: snapshot to a scratch texture to avoid a WebGL feedback loop.
              const copy = this.ensureSelfCopyTex(s.width, s.height);
              gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.fbo);
              gl.bindTexture(gl.TEXTURE_2D, copy);
              gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, s.width, s.height);
              gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
              tex = copy;
            } else {
              tex = s.tex;
            }
          }
          if (!tex) break;
          // Game Maker blends straight (not premultiplied) alpha with these Direct3D factors.
          if (this.gpuBlend === BM.ADD) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          else if (this.gpuBlend === BM.MAX) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_COLOR);
          else if (this.gpuBlend === BM.SUBTRACT) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
          else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.bindSampler(0, this.gpuLinear ? this.linearSampler : this.nearest);
          const mode = op.prim === PRIM_LINES ? gl.LINES : op.prim === PRIM_POINTS ? gl.POINTS : gl.TRIANGLES;
          gl.drawArrays(mode, op.first, op.count);
          break;
        }
      }
    }
    if (!lost) gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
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
    gl.clearColor(
      (this.gpuWindowColor & 255) / 255,
      ((this.gpuWindowColor >> 8) & 255) / 255,
      ((this.gpuWindowColor >> 16) & 255) / 255,
      1,
    );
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
}
