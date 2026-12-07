import { BM, type AtlasRect, type Gfx } from "@cactusquid/runner";

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
in vec2 aUv;
in vec4 aColor;
uniform mat3 uProjection;
out vec2 vUv;
out vec4 vColor;
void main() {
  vUv = aUv;
  vColor = aColor;
  gl_Position = vec4((uProjection * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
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
  | { kind: "draw"; view: View; page: number; blend: number; linear: boolean; first: number; count: number }
  | { kind: "clear"; view: View; color: number; alpha: number };

/**
 * Draws the runner's quads with WebGL2. A frame is recorded as a list of batches and executed at
 * `frameEnd`, so it can be drawn again after the canvas is resized without re-running game code.
 * The game window is letterboxed into the canvas and rasterised at the canvas's own resolution.
 */
export class WebGLGfx implements Gfx {
  private gl!: WebGL2RenderingContext;
  private program!: WebGLProgram;
  private uProjection!: WebGLUniformLocation;
  private vbo!: WebGLBuffer;
  private textures: WebGLTexture[] = [];
  private white!: WebGLTexture;
  private nearest!: WebGLSampler;
  private linearSampler!: WebGLSampler;

  private buffer = new ArrayBuffer(VERTEX_SIZE * 6 * 1024);
  private floats = new Float32Array(this.buffer);
  private words = new Uint32Array(this.buffer);
  private vertexCount = 0;
  private ops: Op[] = [];
  private current: Extract<Op, { kind: "draw" }> | null = null;
  private view: View = { x: 0, y: 0, w: 1, h: 1, portX: 0, portY: 0, portW: 1, portH: 1, angle: 0 };
  private blend: number = BM.NORMAL;
  private linear = false;
  private windowW = 1;
  private windowH = 1;
  private uploaded = false;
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
    this.uploaded = false;
  }

  frameBegin(windowWidth: number, windowHeight: number): void {
    this.windowW = windowWidth;
    this.windowH = windowHeight;
    this.vertexCount = 0;
    this.ops = [];
    this.current = null;
    this.blend = BM.NORMAL;
  }

  setView(x: number, y: number, w: number, h: number, portX: number, portY: number, portW: number, portH: number, angle: number): void {
    this.view = { x, y, w, h, portX, portY, portW, portH, angle };
    this.current = null;
  }

  clear(color: number, alpha: number): void {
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
    const page = img ? img.page : WHITE_PAGE;
    let op = this.current;
    if (!op || op.page !== page) {
      op = this.current = { kind: "draw", view: this.view, page, blend: this.blend, linear: this.linear, first: this.vertexCount, count: 0 };
      this.ops.push(op);
    }
    if ((this.vertexCount + 6) * VERTEX_SIZE > this.buffer.byteLength) this.grow();
    let u0 = 0, v0 = 0, u1 = 0, v1 = 0;
    if (img) {
      const p = this.pages[img.page]!;
      u0 = img.x / p.width;
      v0 = img.y / p.height;
      u1 = (img.x + img.w) / p.width;
      v1 = (img.y + img.h) / p.height;
    }
    const a = Math.max(0, Math.min(255, Math.round(alpha * 255))) << 24;
    // A Game Maker colour is BGR, which is the byte order R, G, B in little-endian memory.
    const k0 = ((c0 & 0xffffff) | a) >>> 0;
    const k1 = ((c1 & 0xffffff) | a) >>> 0;
    const k2 = ((c2 & 0xffffff) | a) >>> 0;
    const k3 = ((c3 & 0xffffff) | a) >>> 0;
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x1, y1, u1, v0, k1);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x0, y0, u0, v0, k0);
    this.vertex(x2, y2, u1, v1, k2);
    this.vertex(x3, y3, u0, v1, k3);
    op.count += 6;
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

  frameEnd(): void {
    this.uploaded = false;
    this.dirty = true;
  }

  /** Puts the latest frame on screen if it has not been shown yet. Call once per display refresh. */
  present(): void {
    if (this.dirty) this.redraw();
  }

  /** Frees the GPU resources. The canvas cannot be drawn to again. */
  dispose(): void {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** Draws the last recorded frame again, for example after the canvas changed size. */
  redraw(): void {
    this.dirty = false;
    const gl = this.gl;
    if (gl.isContextLost()) return;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    if (!this.uploaded) {
      gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(this.buffer, 0, this.vertexCount * VERTEX_SIZE), gl.DYNAMIC_DRAW);
      this.uploaded = true;
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0);

    // Fit the game window into the canvas, keeping its shape.
    const scale = Math.min(cw / this.windowW, ch / this.windowH);
    const left = (cw - this.windowW * scale) / 2;
    const top = (ch - this.windowH * scale) / 2;
    let view: View | null = null;
    for (const op of this.ops) {
      if (op.view !== view) {
        view = op.view;
        const px = Math.round(left + view.portX * scale);
        const py = Math.round(top + view.portY * scale);
        const pw = Math.round(view.portW * scale);
        const ph = Math.round(view.portH * scale);
        gl.viewport(px, ch - py - ph, pw, ph);
        gl.scissor(px, ch - py - ph, pw, ph);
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
      gl.bindTexture(gl.TEXTURE_2D, op.page === WHITE_PAGE ? this.white : this.textures[op.page]!);
      gl.bindSampler(0, op.linear ? this.linearSampler : this.nearest);
      gl.drawArrays(gl.TRIANGLES, op.first, op.count);
    }
  }
}
