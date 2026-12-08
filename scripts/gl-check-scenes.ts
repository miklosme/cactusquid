import { mat4LookAt, mat4PerspectiveExt } from "@cactusquid/runner";
import { FrameLoop, UNSLEPT_REFRESH_MS, WebGLGfx } from "@cactusquid/web";

export interface SceneResult {
  name: string;
  ok: boolean;
  detail: string;
}

const RED = 0x0000ff;
const GREEN = 0x00ff00;
const BLUE = 0xff0000;
const YELLOW = 0x00ffff;
const CYAN = 0xffff00;
const MAGENTA = 0xff00ff;
const WHITE = 0xffffff;
const BLACK = 0x000000;

function makeGfx(w: number, h: number): { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; gfx: WebGLGfx } {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  document.body.append(canvas);
  const gfx = new WebGLGfx(canvas, []);
  const gl = canvas.getContext("webgl2")!;
  return { canvas, gl, gfx };
}

function readCanvasRgb(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, x: number, y: number): [number, number, number] {
  const rgba = new Uint8Array(4);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  gl.readPixels(x, canvas.height - 1 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  return [rgba[0]!, rgba[1]!, rgba[2]!];
}

function rgbStr(rgb: [number, number, number]): string {
  return `(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function bgrHex(c: number): string {
  return `0x${(c >>> 0).toString(16).padStart(6, "0")}`;
}

function eqRgb(a: [number, number, number], b: [number, number, number]): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

async function runScene(name: string, fn: () => void | Promise<void>): Promise<SceneResult> {
  try {
    await fn();
    return { name, ok: true, detail: "ok" };
  } catch (err) {
    return { name, ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

async function runAll(): Promise<SceneResult[]> {
  const results: SceneResult[] = [];

  // 1. triangle, line, point draw to the active surface and NOT to the screen.
  results.push(
    await runScene("primitives-to-surface", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 8, 8);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);

        gfx.surfaceSetTarget(0);
        gfx.clear(RED, 1);
        gfx.triangle(0, 0, GREEN, 1, 8, 0, GREEN, 1, 0, 8, GREEN, 1);
        gfx.line(0, 7, BLUE, 1, 6, 7, BLUE, 1);
        gfx.point(7, 7, YELLOW, 1);
        const triPx = gfx.surfaceGetPixel(0, 2, 2);
        const linePx = gfx.surfaceGetPixel(0, 2, 7);
        const ptPx = gfx.surfaceGetPixel(0, 7, 7);
        gfx.surfaceResetTarget();
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const screenPx = readCanvasRgb(gl, canvas, 2, 2);
        assert(triPx === GREEN, `triangle on surface: got ${bgrHex(triPx)}, want ${bgrHex(GREEN)}`);
        assert(linePx === BLUE, `line on surface: got ${bgrHex(linePx)}, want ${bgrHex(BLUE)}`);
        assert(ptPx === YELLOW, `point on surface: got ${bgrHex(ptPx)}, want ${bgrHex(YELLOW)}`);
        assert(eqRgb(screenPx, [0, 0, 0]), `screen should be black, got ${rgbStr(screenPx)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 2. Surface drawn to screen, then mutated after screen_refresh + wait, shows old contents first and new contents after wait.
  results.push(
    await runScene("surface-order-across-sleep", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 8, 8);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);

        gfx.surfaceSetTarget(0);
        gfx.clear(RED, 1);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 0, 0, 8, 0, 8, 8, 0, 8, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.screenRefresh();
        gfx.wait(30);

        gfx.surfaceSetTarget(0);
        gfx.clear(GREEN, 1);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 8, 0, 16, 0, 16, 8, 8, 8, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.screenRefresh();

        gfx.advancePlayback(0);
        const beforeLeft = readCanvasRgb(gl, canvas, 2, 2);
        const beforeRight = readCanvasRgb(gl, canvas, 10, 2);
        assert(eqRgb(beforeLeft, [255, 0, 0]), `before wait left: got ${rgbStr(beforeLeft)}, want (255,0,0)`);
        assert(eqRgb(beforeRight, [0, 0, 0]), `before wait right: got ${rgbStr(beforeRight)}, want (0,0,0)`);

        gfx.advancePlayback(30);
        const afterLeft = readCanvasRgb(gl, canvas, 2, 2);
        const afterRight = readCanvasRgb(gl, canvas, 10, 2);
        assert(eqRgb(afterLeft, [255, 0, 0]), `after wait left: got ${rgbStr(afterLeft)}, want (255,0,0)`);
        assert(eqRgb(afterRight, [0, 255, 0]), `after wait right: got ${rgbStr(afterRight)}, want (0,255,0)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 3. Surface drawn to screen, mutated, and drawn again in the same frame preserves both states.
  results.push(
    await runScene("surface-mutated-same-frame", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 8, 8);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);

        gfx.surfaceSetTarget(0);
        gfx.clear(RED, 1);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 0, 0, 8, 0, 8, 8, 0, 8, WHITE, WHITE, WHITE, WHITE, 1);

        gfx.surfaceSetTarget(0);
        gfx.clear(GREEN, 1);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 8, 0, 16, 0, 16, 8, 8, 8, WHITE, WHITE, WHITE, WHITE, 1);

        gfx.frameEnd();
        gfx.advancePlayback(0);

        const left = readCanvasRgb(gl, canvas, 2, 2);
        const right = readCanvasRgb(gl, canvas, 10, 2);
        assert(eqRgb(left, [255, 0, 0]), `left: got ${rgbStr(left)}, want (255,0,0)`);
        assert(eqRgb(right, [0, 255, 0]), `right: got ${rgbStr(right)}, want (0,255,0)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 4. Surface drawn to screen and then freed in the same frame still shows on screen.
  results.push(
    await runScene("surface-freed-after-draw", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 8, 8);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);

        gfx.surfaceSetTarget(0);
        gfx.clear(GREEN, 1);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 0, 0, 8, 0, 8, 8, 0, 8, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.surfaceFree(0);

        gfx.frameEnd();
        gfx.advancePlayback(0);

        const px = readCanvasRgb(gl, canvas, 2, 2);
        assert(eqRgb(px, [0, 255, 0]), `draw before free: got ${rgbStr(px)}, want (0,255,0)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 5. View change while targeting a surface keeps surface viewport and updates projection (nordic-game-jam-the-game).
  results.push(
    await runScene("surface-view-projection", () => {
      const { canvas, gfx } = makeGfx(32, 32);
      try {
        gfx.surfaceCreate(0, 16, 16);
        gfx.frameBegin(32, 32);
        gfx.surfaceSetTarget(0);
        gfx.clear(BLACK, 1);
        // Simulate screen_redraw of a 32x32 room into a 16x16 surface.
        gfx.setView(0, 0, 32, 32, 0, 0, 32, 32, 0);
        // Draw green quad in the bottom-right quadrant of the 32x32 view: (16,16)-(32,32).
        gfx.quad(null, 16, 16, 32, 16, 32, 32, 16, 32, GREEN, GREEN, GREEN, GREEN, 1);
        const topLeft = gfx.surfaceGetPixel(0, 4, 4);
        const botRight = gfx.surfaceGetPixel(0, 12, 12);
        gfx.surfaceResetTarget();

        assert(topLeft === BLACK, `top-left should be black, got ${bgrHex(topLeft)}`);
        assert(botRight === GREEN, `bottom-right (12,12) should be green, got ${bgrHex(botRight)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 6. Drawing a surface into itself reads a stable copy without feedback corruption (ultra-mission).
  results.push(
    await runScene("surface-self-draw", () => {
      const { canvas, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 16, 16);
        gfx.surfaceSetTarget(0);
        gfx.clear(BLACK, 1);
        gfx.quad(null, 0, 0, 8, 0, 8, 8, 0, 8, RED, RED, RED, RED, 1);
        // Draw surface 0 into itself at bottom-right (8,8)-(16,16).
        gfx.surfaceQuad(0, 0, 0, 8, 8, 8, 8, 16, 8, 16, 16, 8, 16, WHITE, WHITE, WHITE, WHITE, 1);
        const srcPx = gfx.surfaceGetPixel(0, 2, 2);
        const dstPx = gfx.surfaceGetPixel(0, 10, 10);
        gfx.surfaceResetTarget();

        assert(srcPx === RED, `source (2,2): got ${bgrHex(srcPx)}, want ${bgrHex(RED)}`);
        assert(dstPx === RED, `self-drawn (10,10): got ${bgrHex(dstPx)}, want ${bgrHex(RED)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 7. surface_getpixel clamps negative coordinates to (0, 0) and flushes pending surface draws.
  results.push(
    await runScene("surface-getpixel-clamp-and-flush", () => {
      const { canvas, gfx } = makeGfx(16, 16);
      try {
        gfx.surfaceCreate(0, 8, 8);
        gfx.surfaceSetTarget(0);
        gfx.clear(BLUE, 1);
        gfx.quad(null, 0, 0, 2, 0, 2, 2, 0, 2, RED, RED, RED, RED, 1);
        const atOrigin = gfx.surfaceGetPixel(0, 0, 0);
        const atNeg = gfx.surfaceGetPixel(0, -5, -3);
        const atNegX = gfx.surfaceGetPixel(0, -1, 4);
        const atOob = gfx.surfaceGetPixel(0, 8, 0);
        gfx.surfaceResetTarget();

        assert(atOrigin === RED, `(0,0): got ${bgrHex(atOrigin)}, want ${bgrHex(RED)}`);
        assert(atNeg === RED, `(-5,-3) clamped to (0,0): got ${bgrHex(atNeg)}, want ${bgrHex(RED)}`);
        assert(atNegX === BLUE, `(-1,4) clamped to (0,4): got ${bgrHex(atNegX)}, want ${bgrHex(BLUE)}`);
        assert(atOob === 0, `(8,0) oob: got ${bgrHex(atOob)}, want 0x000000`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 8. screenRead flushes pending screen draws and returns RGBA bytes, top row first.
  results.push(
    await runScene("screen-read", () => {
      const { canvas, gfx } = makeGfx(16, 16);
      try {
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);
        gfx.quad(null, 0, 0, 8, 0, 8, 8, 0, 8, RED, RED, RED, RED, 1);
        gfx.quad(null, 8, 8, 16, 8, 16, 16, 8, 16, BLUE, BLUE, BLUE, BLUE, 1);
        // No frameEnd() yet — screenRead must flush what was drawn so far!
        const full = gfx.screenRead(0, 0, 16, 16);
        assert(full.length === 16 * 16 * 4, `expected ${16 * 16 * 4} bytes, got ${full.length}`);
        const tlOff = (2 * 16 + 2) * 4;
        const brOff = (10 * 16 + 10) * 4;
        const tl: [number, number, number] = [full[tlOff]!, full[tlOff + 1]!, full[tlOff + 2]!];
        const br: [number, number, number] = [full[brOff]!, full[brOff + 1]!, full[brOff + 2]!];
        assert(eqRgb(tl, [255, 0, 0]), `top-left (2,2): got ${rgbStr(tl)}, want (255,0,0)`);
        assert(eqRgb(br, [0, 0, 255]), `bottom-right (10,10): got ${rgbStr(br)}, want (0,0,255)`);

        const sub = gfx.screenRead(8, 8, 8, 8);
        const subOff = (2 * 8 + 2) * 4;
        const subPx: [number, number, number] = [sub[subOff]!, sub[subOff + 1]!, sub[subOff + 2]!];
        assert(eqRgb(subPx, [0, 0, 255]), `sub-rect (2,2): got ${rgbStr(subPx)}, want (0,0,255)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 9. imageCreate / imageFree: runtime image drawn via page: -1 - id, even when freed in the same frame.
  results.push(
    await runScene("runtime-image", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        const rgba = new Uint8Array(4 * 4 * 4);
        for (let i = 0; i < rgba.length; i += 4) {
          rgba[i] = 255;
          rgba[i + 1] = 0;
          rgba[i + 2] = 255;
          rgba[i + 3] = 255;
        }
        gfx.imageCreate(0, 4, 4, rgba);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);
        gfx.quad({ page: -1, x: 0, y: 0, w: 4, h: 4 }, 2, 2, 10, 2, 10, 10, 2, 10, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.imageFree(0);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const px = readCanvasRgb(gl, canvas, 5, 5);
        assert(eqRgb(px, [255, 0, 255]), `runtime image: got ${rgbStr(px)}, want (255,0,255)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 10. setWindowColor colours the letterbox area outside the views' ports.
  results.push(
    await runScene("window-color", () => {
      const { canvas, gl, gfx } = makeGfx(32, 16);
      try {
        gfx.setWindowColor(BLUE); // GM BGR 0xff0000 = RGB (0, 0, 255)
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(RED, 1);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const letterbox = readCanvasRgb(gl, canvas, 2, 8);
        const center = readCanvasRgb(gl, canvas, 16, 8);
        assert(eqRgb(letterbox, [0, 0, 255]), `letterbox: got ${rgbStr(letterbox)}, want (0,0,255)`);
        assert(eqRgb(center, [255, 0, 0]), `center: got ${rgbStr(center)}, want (255,0,0)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 11. GPU context loss & restore recovers live surfaces and runtime images.
  results.push(
    await runScene("context-loss-recovery", async () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        const ext = gl.getExtension("WEBGL_lose_context");
        assert(!!ext, "WEBGL_lose_context extension unavailable");

        gfx.surfaceCreate(0, 8, 8);
        const rgba = new Uint8Array(4 * 4 * 4);
        for (let i = 0; i < rgba.length; i += 4) {
          rgba[i] = 0;
          rgba[i + 1] = 255;
          rgba[i + 2] = 255;
          rgba[i + 3] = 255;
        }
        gfx.imageCreate(0, 4, 4, rgba);
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const restored = new Promise<void>((resolve) => {
          canvas.addEventListener("webglcontextrestored", () => resolve(), { once: true });
        });
        ext!.loseContext();
        await new Promise((r) => setTimeout(r, 20));
        ext!.restoreContext();
        await restored;

        // After restore, surface 0 must still be drawable and runtime image 0 must still render cyan.
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);
        gfx.surfaceSetTarget(0);
        gfx.clear(YELLOW, 1);
        const surfRead = gfx.surfaceGetPixel(0, 2, 2);
        gfx.surfaceResetTarget();
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.surfaceQuad(0, 0, 0, 8, 8, 0, 0, 8, 0, 8, 8, 0, 8, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.quad({ page: -1, x: 0, y: 0, w: 4, h: 4 }, 8, 0, 16, 0, 16, 8, 8, 8, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const surfPx = readCanvasRgb(gl, canvas, 2, 2);
        const imgPx = readCanvasRgb(gl, canvas, 10, 2);
        assert(surfRead === YELLOW, `surfaceGetPixel after restore: got ${bgrHex(surfRead)}, want ${bgrHex(YELLOW)}`);
        assert(eqRgb(surfPx, [255, 255, 0]), `surface after restore: got ${rgbStr(surfPx)}, want (255,255,0)`);
        assert(eqRgb(imgPx, [0, 255, 255]), `image after restore: got ${rgbStr(imgPx)}, want (0,255,255)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 12. 3D perspective: lit, fogged, depth-tested block occludes a farther block drawn after it.
  results.push(
    await runScene("d3d-lit-fogged-depth-block", () => {
      const { canvas, gl, gfx } = makeGfx(64, 64);
      try {
        // Helper to build a front-facing (+Y normal) quad at y = yPos spanning x in [-r, r], z in [-r, r].
        const makeQuad = (yPos: number, r: number, cr: number, cg: number, cb: number): Float32Array => {
          const v = (x: number, y: number, z: number) => [x, y, z, 0, 1, 0, 0, 0, cr, cg, cb, 1];
          // CW when viewed from +Y looking toward -Y with up = +Z:
          // (-r, y, -r) -> (-r, y, +r) -> (+r, y, +r), (-r, y, -r) -> (+r, y, +r) -> (+r, y, -r)
          return new Float32Array([
            ...v(-r, yPos, -r), ...v(-r, yPos, r), ...v(r, yPos, r),
            ...v(-r, yPos, -r), ...v(r, yPos, r), ...v(r, yPos, -r),
          ]);
        };

        gfx.frameBegin(64, 64);
        gfx.setView(0, 0, 64, 64, 0, 0, 64, 64, 0);
        gfx.d3dSetActive(true);
        gfx.d3dSetCulling(true);
        gfx.clear(BLACK, 1);

        // Camera at (0, 20, 0) looking at (0, 0, 0), up = (0, 0, 1), fov=60, aspect=1, near=1, far=100.
        const view = mat4LookAt(0, 20, 0, 0, 0, 0, 0, 0, 1);
        const proj = mat4PerspectiveExt(60, 1, 1, 100);
        gfx.d3dSetProjection(view, proj);

        // White point light at (0, 20, 0) with range 100 -> distance to near quad (y=10) is 10,
        // attenuation = 1 / (1 + 4*10/100) = 1 / 1.4 ≈ 0.714.
        // Fog: blue (0, 0, 255) from z=0 to z=40 -> at z=10, fog factor f = (40 - 10)/40 = 0.75.
        gfx.d3dSetLighting(true);
        gfx.d3dSetLight(0, true, 0, 20, 0, 100, WHITE);
        gfx.d3dSetLightEnable(0, true);
        gfx.d3dSetFog(true, BLUE, 0, 40);

        // Draw NEAR red quad at y = 10 (distance 10 from camera; at fov=60 half-width is 5.77, so r=3 covers center half).
        gfx.d3dDraw(null, 0, makeQuad(10, 3, 1, 0, 0));
        // Draw FAR green quad at y = 0 (distance 20 from camera) AFTER the near quad — depth test must keep near!
        gfx.d3dDraw(null, 0, makeQuad(0, 20, 0, 1, 0));

        gfx.frameEnd();
        gfx.advancePlayback(0);

        // Center (32, 32) hits the near red quad (lit + blue fog): R > 90, G = 0, B > 40.
        const center = readCanvasRgb(gl, canvas, 32, 32);
        // Outer (4, 32) misses the near quad and hits the far green quad (lit + stronger blue fog).
        const outer = readCanvasRgb(gl, canvas, 4, 32);

        assert(center[0] > 90 && center[1] === 0 && center[2] > 40, `center (near lit+fogged red): got ${rgbStr(center)}`);
        assert(outer[0] === 0 && outer[1] > 30 && outer[2] > center[2], `outer (far lit+fogged green, more fog): got ${rgbStr(outer)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 13. 2D fog silhouette without d3d_start() (Cactus Arcade launcher / Psychosomnium / Werewolf).
  results.push(
    await runScene("d3d-2d-fog-silhouette", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(BLACK, 1);
        gfx.d3dSetFog(true, MAGENTA, 0, 0);
        gfx.quad(null, 0, 0, 8, 0, 8, 8, 0, 8, GREEN, GREEN, GREEN, GREEN, 1);
        gfx.d3dSetFog(false, 0, 0, 0);
        gfx.quad(null, 8, 0, 16, 0, 16, 8, 8, 8, GREEN, GREEN, GREEN, GREEN, 1);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const fogged = readCanvasRgb(gl, canvas, 4, 4);
        const unfogged = readCanvasRgb(gl, canvas, 12, 4);
        assert(eqRgb(fogged, [255, 0, 255]), `fogged 2D quad: got ${rgbStr(fogged)}, want (255,0,255)`);
        assert(eqRgb(unfogged, [0, 255, 0]), `unfogged 2D quad: got ${rgbStr(unfogged)}, want (0,255,0)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 14. 3D depth-tested rendering into a surface (objWerewolf3D pattern).
  results.push(
    await runScene("d3d-surface-depth", () => {
      const { canvas, gfx } = makeGfx(32, 32);
      try {
        const makeQuad = (yPos: number, r: number, cr: number, cg: number, cb: number): Float32Array => {
          const v = (x: number, y: number, z: number) => [x, y, z, 0, 1, 0, 0, 0, cr, cg, cb, 1];
          return new Float32Array([
            ...v(-r, yPos, -r), ...v(-r, yPos, r), ...v(r, yPos, r),
            ...v(-r, yPos, -r), ...v(r, yPos, r), ...v(r, yPos, -r),
          ]);
        };
        gfx.surfaceCreate(0, 32, 32);
        gfx.frameBegin(32, 32);
        gfx.d3dSetActive(true);
        gfx.d3dSetCulling(true);
        gfx.surfaceSetTarget(0);
        gfx.clear(BLACK, 1);
        gfx.d3dSetProjection(mat4LookAt(0, 20, 0, 0, 0, 0, 0, 0, 1), mat4PerspectiveExt(60, 1, 1, 100));
        // Near red quad (r=3 covers center half), then far green quad -> surface depth buffer must keep red at center.
        gfx.d3dDraw(null, 0, makeQuad(10, 3, 1, 0, 0));
        gfx.d3dDraw(null, 0, makeQuad(0, 20, 0, 1, 0));
        const pxCenter = gfx.surfaceGetPixel(0, 16, 16);
        const pxOuter = gfx.surfaceGetPixel(0, 4, 16);
        gfx.surfaceResetTarget();

        assert(pxCenter === RED, `surface center (near red): got ${bgrHex(pxCenter)}, want ${bgrHex(RED)}`);
        assert(pxOuter === GREEN, `surface outer (far green): got ${bgrHex(pxOuter)}, want ${bgrHex(GREEN)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 15. Synchronous screenRead after a queued sleep must not show the later frame during the earlier wait.
  results.push(
    await runScene("read-during-queued-wait", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(RED, 1);
        gfx.screenRefresh();
        gfx.wait(100);
        gfx.clear(BLUE, 1);
        const captured = gfx.screenRead(3, 3, 1, 1);
        gfx.frameEnd();

        gfx.advancePlayback(0);
        const early = readCanvasRgb(gl, canvas, 3, 3);
        gfx.advancePlayback(100);
        const late = readCanvasRgb(gl, canvas, 3, 3);

        const capRgb: [number, number, number] = [captured[0]!, captured[1]!, captured[2]!];
        assert(eqRgb(capRgb, [0, 0, 255]), `captured readback: got ${rgbStr(capRgb)}, want (0,0,255)`);
        assert(eqRgb(early, [255, 0, 0]), `during wait: got ${rgbStr(early)}, want (255,0,0)`);
        assert(eqRgb(late, [0, 0, 255]), `after wait: got ${rgbStr(late)}, want (0,0,255)`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 16. 3D culling winding: mondo-medicals floor & ceiling (d3d_draw_floor) on screen and surface.
  results.push(
    await runScene("d3d-culling-winding-mondo", () => {
      const { canvas, gl, gfx } = makeGfx(32, 32);
      try {
        // Matches D3D.drawFloor (and OpenGMK game/model.rs:432-435) TRIANGLEFAN expansion:
        // (x1,y1,z1), (x1,y2,z1), (x2,y2,z2) and (x1,y1,z1), (x2,y2,z2), (x2,y1,z2).
        const makeFloor = (
          x1: number, y1: number, z1: number,
          x2: number, y2: number, z2: number,
          cr: number, cg: number, cb: number,
        ): Float32Array => {
          const v = (x: number, y: number, z: number) => [x, y, z, 0, 0, 1, 0, 0, cr, cg, cb, 1];
          return new Float32Array([
            ...v(x1, y1, z1), ...v(x1, y2, z1), ...v(x2, y2, z2),
            ...v(x1, y1, z1), ...v(x2, y2, z2), ...v(x2, y1, z2),
          ]);
        };

        // Camera from mondo-medicals player_obj.gml:192: eye=(0,0,8), at=(2,0,8), up=(0,0,1).
        const view = mat4LookAt(0, 0, 8, 2, 0, 8, 0, 0, 1);
        const proj = mat4PerspectiveExt(60, 1, 1, 200);
        // Floor (y1=+40, y2=-40 at z=0) is front-facing; ceiling (y1=-40, y2=+40 at z=16) is front-facing;
        // reversed floor (y1=-40, y2=+40 at z=0.5, closer to camera) must be culled!
        const floor = makeFloor(1, 40, 0, 80, -40, 0, 0, 1, 0);
        const ceiling = makeFloor(1, -40, 16, 80, 40, 16, 0, 0, 1);
        const reversedFloor = makeFloor(1, -40, 0.5, 80, 40, 0.5, 1, 0, 0);

        gfx.surfaceCreate(0, 32, 32);
        gfx.frameBegin(32, 32);
        gfx.setView(0, 0, 32, 32, 0, 0, 32, 32, 0);
        gfx.d3dSetActive(true);
        gfx.d3dSetCulling(true);
        gfx.d3dSetProjection(view, proj);
        gfx.clear(BLACK, 1);
        gfx.d3dDraw(null, 0, floor);
        gfx.d3dDraw(null, 0, ceiling);
        gfx.d3dDraw(null, 0, reversedFloor);

        // Same draws into a surface (Y-flipped FBO, gl.CCW frontFace).
        gfx.surfaceSetTarget(0);
        gfx.clear(BLACK, 1);
        gfx.d3dSetProjection(view, proj);
        gfx.d3dDraw(null, 0, floor);
        gfx.d3dDraw(null, 0, ceiling);
        gfx.d3dDraw(null, 0, reversedFloor);
        const surfTop = gfx.surfaceGetPixel(0, 16, 4);
        const surfBot = gfx.surfaceGetPixel(0, 16, 28);
        gfx.surfaceResetTarget();

        gfx.frameEnd();
        gfx.advancePlayback(0);

        const screenTop = readCanvasRgb(gl, canvas, 16, 4);
        const screenBot = readCanvasRgb(gl, canvas, 16, 28);
        assert(eqRgb(screenTop, [0, 0, 255]), `screen ceiling: got ${rgbStr(screenTop)}, want (0,0,255)`);
        assert(eqRgb(screenBot, [0, 255, 0]), `screen floor (reversed red culled): got ${rgbStr(screenBot)}, want (0,255,0)`);
        assert(surfTop === BLUE, `surface ceiling: got ${bgrHex(surfTop)}, want ${bgrHex(BLUE)}`);
        assert(surfBot === GREEN, `surface floor (reversed red culled): got ${bgrHex(surfBot)}, want ${bgrHex(GREEN)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 17. Flat shading uses FIRST vertex (OpenGMK/D3D FIRST_VERTEX_CONVENTION), not WebGL's last vertex.
  results.push(
    await runScene("d3d-flat-shading-first-vertex", () => {
      const { canvas, gl, gfx } = makeGfx(32, 32);
      try {
        gfx.frameBegin(32, 32);
        gfx.setView(0, 0, 32, 32, 0, 0, 32, 32, 0);
        gfx.d3dSetActive(true);
        gfx.d3dSetPerspective(false);
        gfx.setView(0, 0, 32, 32, 0, 0, 32, 32, 0);
        gfx.clear(BLACK, 1);
        gfx.d3dSetLighting(true);
        gfx.d3dSetShading(false); // flat shading
        gfx.d3dSetAmbient(BLACK);
        // Directional light ray (0,0,-1); evalLights uses dot(ray, -normal), so normal (0,0,+1) is lit, (0,0,-1) is dark.
        gfx.d3dSetLight(0, false, 0, 0, -1, 0, WHITE);
        gfx.d3dSetLightEnable(0, true);

        // Single triangle covering the canvas: v0 has lit normal (0,0,+1), v1 & v2 have dark normal (0,0,-1).
        const tri = new Float32Array([
          0, 0, 0,   0, 0, 1,  0, 0, 1, 1, 1, 1,
          32, 0, 0,  0, 0, -1, 0, 0, 1, 1, 1, 1,
          0, 32, 0,  0, 0, -1, 0, 0, 1, 1, 1, 1,
        ]);
        gfx.d3dDraw(null, 0, tri);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const px = readCanvasRgb(gl, canvas, 6, 6);
        assert(eqRgb(px, [255, 255, 255]), `flat-shaded triangle should use v0 (white): got ${rgbStr(px)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 18. 2D drawing without d3d_start() still applies model transform and ambient-only lighting (normal (0,0,0)).
  results.push(
    await runScene("d3d-2d-transform-and-lighting-no-start", () => {
      const { canvas, gl, gfx } = makeGfx(32, 16);
      try {
        gfx.frameBegin(32, 16);
        gfx.setView(0, 0, 32, 16, 0, 0, 32, 16, 0);
        gfx.clear(BLACK, 1);
        // Do NOT call d3dSetActive(true).
        gfx.d3dSetModelMatrix(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 16, 0, 0, 1]));
        gfx.d3dSetLighting(true);
        gfx.d3dSetAmbient(0x004000); // BGR green = 64
        // Bright red directional light along (0,0,-1): with 2D normal (0,0,0), diffuse contribution must be 0.
        gfx.d3dSetLight(0, false, 0, 0, -1, 0, RED);
        gfx.d3dSetLightEnable(0, true);
        gfx.quad(null, 0, 0, 16, 0, 16, 16, 0, 16, WHITE, WHITE, WHITE, WHITE, 1);
        gfx.frameEnd();
        gfx.advancePlayback(0);

        const left = readCanvasRgb(gl, canvas, 8, 8);
        const right = readCanvasRgb(gl, canvas, 24, 8);
        assert(eqRgb(left, [0, 0, 0]), `untranslated left half should be black: got ${rgbStr(left)}`);
        assert(eqRgb(right, [0, 64, 0]), `translated right half should be ambient green only (normal 0,0,0): got ${rgbStr(right)}`);
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  // 19. Un-slept screen_refresh bursts advance by UNSLEPT_REFRESH_MS per refresh (not display refreshes),
  // slept loops advance by their sleep durations, and pixel readback between refreshes preserves order.
  results.push(
    await runScene("unslept-screen-refresh-pacing", () => {
      const { canvas, gl, gfx } = makeGfx(16, 16);
      try {
        // Part A: 3 consecutive un-slept screen_refresh calls + trailing action.
        // Total duration is 3 * UNSLEPT_REFRESH_MS regardless of display refresh rate.
        gfx.frameBegin(16, 16);
        gfx.setView(0, 0, 16, 16, 0, 0, 16, 16, 0);
        gfx.clear(RED, 1);
        gfx.screenRefresh();
        gfx.clear(GREEN, 1);
        gfx.screenRefresh();
        gfx.clear(BLUE, 1);
        gfx.screenRefresh();
        let afterDone = false;
        const queued = gfx.enqueue(() => {
          afterDone = true;
        });
        assert(queued, "enqueue after multi-refresh should queue behind the refreshes");

        assert(gfx.advancePlayback(0) === true, "t=0 should show frame 1 (RED) and hold");
        assert(gfx.isWaiting() === true, "isWaiting should stay true after frame 1");
        assert(!afterDone, "trailing action must not run after frame 1");
        const p1 = readCanvasRgb(gl, canvas, 8, 8);
        assert(eqRgb(p1, [255, 0, 0]), `frame 1 should be RED, got ${rgbStr(p1)}`);

        // Advance by 1.5 * UNSLEPT_REFRESH_MS: frame 2 (GREEN) is active, frame 3 not yet due.
        assert(gfx.advancePlayback(UNSLEPT_REFRESH_MS * 1.5) === true, "mid-burst should show frame 2 (GREEN)");
        assert(!afterDone, "trailing action must not run at frame 2");
        const p2 = readCanvasRgb(gl, canvas, 8, 8);
        assert(eqRgb(p2, [0, 255, 0]), `frame 2 should be GREEN, got ${rgbStr(p2)}`);

        // Advance by 1.0 * UNSLEPT_REFRESH_MS (total 2.5x): frame 3 (BLUE) is active, still dwelling.
        assert(gfx.advancePlayback(UNSLEPT_REFRESH_MS) === true, "frame 3 (BLUE) should dwell before finishing");
        assert(!afterDone, "trailing action must not run while frame 3 is dwelling");
        const p3 = readCanvasRgb(gl, canvas, 8, 8);
        assert(eqRgb(p3, [0, 0, 255]), `frame 3 should be BLUE, got ${rgbStr(p3)}`);

        // Advance by remaining 0.5 * UNSLEPT_REFRESH_MS (total 3.0x): finishes and runs trailing action.
        assert(gfx.advancePlayback(UNSLEPT_REFRESH_MS * 0.5 + 0.01) === false, "burst should finish at 3 * UNSLEPT_REFRESH_MS");
        assert(gfx.isWaiting() === false, "isWaiting should be false after last frame");
        assert(afterDone, "trailing action must run once the last refresh finishes");

        // Part B: a single 16 ms browser frame skips intermediate un-slept refreshes and shows the latest.
        gfx.clear(RED, 1);
        gfx.screenRefresh();
        gfx.clear(GREEN, 1);
        gfx.screenRefresh();
        gfx.clear(BLUE, 1);
        gfx.screenRefresh();
        assert(gfx.advancePlayback(16) === false, "3 un-slept refreshes should finish inside one 16ms frame");
        const pFast = readCanvasRgb(gl, canvas, 8, 8);
        assert(eqRgb(pFast, [0, 0, 255]), `16ms frame should land on BLUE, got ${rgbStr(pFast)}`);

        // Part C: pixel readback (flushForRead) between un-slept refreshes sees immediate backbuffer
        // while preserving earlier snapshots for timed playback.
        gfx.clear(RED, 1);
        gfx.screenRefresh();
        gfx.clear(GREEN, 1);
        gfx.screenRefresh();
        const midRead = gfx.screenRead(8, 8, 1, 1);
        assert(midRead !== null && midRead[0] === 0 && midRead[1] === 255 && midRead[2] === 0, `flushForRead between refreshes should see GREEN, got ${midRead ? rgbStr([midRead[0]!, midRead[1]!, midRead[2]!]) : "null"}`);
        gfx.clear(BLUE, 1);
        gfx.screenRefresh();

        assert(gfx.advancePlayback(0) === true, "snapshotted burst should start on RED");
        assert(eqRgb(readCanvasRgb(gl, canvas, 8, 8), [255, 0, 0]), "snapshotted frame 1 should be RED");
        assert(gfx.advancePlayback(UNSLEPT_REFRESH_MS) === true, "snapshotted burst should reach GREEN");
        assert(eqRgb(readCanvasRgb(gl, canvas, 8, 8), [0, 255, 0]), "snapshotted frame 2 should be GREEN");
        assert(gfx.advancePlayback(UNSLEPT_REFRESH_MS * 2 + 0.01) === false, "snapshotted burst should finish on BLUE");
        assert(eqRgb(readCanvasRgb(gl, canvas, 8, 8), [0, 0, 255]), "snapshotted frame 3 should be BLUE");

        // Part D: slept refresh loop (wait(5) between refreshes) still advances by its exact sleep durations.
        gfx.clear(RED, 1);
        gfx.screenRefresh();
        gfx.wait(5);
        gfx.clear(GREEN, 1);
        gfx.screenRefresh();
        gfx.wait(5);
        gfx.clear(YELLOW, 1);
        gfx.screenRefresh();

        assert(gfx.advancePlayback(16) === false, "slept loop with 10ms total wait should finish in one 16ms tick");
        const p4 = readCanvasRgb(gl, canvas, 8, 8);
        assert(eqRgb(p4, [255, 255, 0]), `slept loop should reach YELLOW in one 16ms tick, got ${rgbStr(p4)}`);

        // Part E: FrameLoop + WebGLGfx pixel verification for a 5-refresh burst per step
        // (RED, GREEN, BLUE, YELLOW, MAGENTA): frame 5 (MAGENTA) stays on screen for the rest of each step.
        const burstColors = [RED, GREEN, BLUE, YELLOW, MAGENTA];
        const measurePixels = (roomSpeed: number, displayFps: number, frames: number) => {
          const loop = new FrameLoop();
          let steps = 0;
          let magenta = 0;
          let red = 0;
          const dt = 1000 / displayFps;
          const hooks = {
            roomSpeed: () => roomSpeed,
            isStopped: () => false,
            isBlocked: () => false,
            step: () => {
              steps++;
              for (const c of burstColors) {
                gfx.clear(c, 1);
                gfx.screenRefresh();
              }
            },
            isPlaybackWaiting: () => gfx.isWaiting(),
            advancePlayback: (ms: number) => gfx.advancePlaybackBy(ms),
          };
          for (let f = 0; f < frames; f++) {
            loop.tick(dt, hooks);
            const px = readCanvasRgb(gl, canvas, 8, 8);
            if (eqRgb(px, [255, 0, 255])) magenta++;
            if (eqRgb(px, [255, 0, 0])) red++;
          }
          // Drain any leftover wait before the next measurement.
          gfx.advancePlayback(50);
          return { steps, magenta, red, share5: magenta / frames, share1: red / frames };
        };

        // 40 Hz room @ 60 Hz (30 frames = 0.5 s -> 20 steps, 2/3 MAGENTA, 0 RED)
        const m40_60 = measurePixels(40, 60, 30);
        assert(m40_60.steps === 20, `40Hz@60Hz steps: got ${m40_60.steps}, want 20`);
        assert(m40_60.share5 >= 0.6 && m40_60.red === 0, `40Hz@60Hz pixel mix: share5=${m40_60.share5}, red=${m40_60.red}`);

        // 60 Hz room @ 60 Hz (30 frames = 0.5 s -> 30 steps, 100% MAGENTA, 0 RED)
        const m60_60 = measurePixels(60, 60, 30);
        assert(m60_60.steps === 30, `60Hz@60Hz steps: got ${m60_60.steps}, want 30`);
        assert(m60_60.magenta === 30 && m60_60.red === 0, `60Hz@60Hz pixel mix: magenta=${m60_60.magenta}/30, red=${m60_60.red}`);

        // 60 Hz room @ 144 Hz (72 frames = 0.5 s -> 30 steps, 5/12 = 41.7% MAGENTA, >= 25% idle floor)
        const m60_144 = measurePixels(60, 144, 72);
        assert(m60_144.steps === 30, `60Hz@144Hz steps: got ${m60_144.steps}, want 30`);
        assert(m60_144.share5 >= 0.35 && m60_144.share5 <= 0.5, `60Hz@144Hz pixel mix: share5=${m60_144.share5}`);

        // 60 Hz room under >5% jittered 60 Hz display (neon pattern): phase-locked 1 step/frame and 100% MAGENTA.
        {
          const loop = new FrameLoop();
          const neonSeq = [1000 / 60, 17.6, 1000 / 60, 2000 / 60 - 17.6];
          let steps = 0;
          let magenta = 0;
          let red = 0;
          let irregular = 0;
          const hooks = {
            roomSpeed: () => 60,
            isStopped: () => false,
            isBlocked: () => false,
            step: () => {
              steps++;
              for (const c of burstColors) {
                gfx.clear(c, 1);
                gfx.screenRefresh();
              }
            },
            isPlaybackWaiting: () => gfx.isWaiting(),
            advancePlayback: (ms: number) => gfx.advancePlaybackBy(ms),
          };
          for (let f = 0; f < 32; f++) {
            const s0 = steps;
            loop.tick(neonSeq[f % neonSeq.length]!, hooks);
            if (steps - s0 !== 1) irregular++;
            const px = readCanvasRgb(gl, canvas, 8, 8);
            if (eqRgb(px, [255, 0, 255])) magenta++;
            if (eqRgb(px, [255, 0, 0])) red++;
          }
          gfx.advancePlayback(50);
          assert(steps === 32 && irregular === 0, `60Hz@neon steps=${steps}, irregular=${irregular}`);
          assert(magenta === 32 && red === 0, `60Hz@neon pixel mix: magenta=${magenta}/32, red=${red}`);
        }
      } finally {
        gfx.dispose();
        canvas.remove();
      }
    }),
  );

  return results;
}

(window as any).__glCheckDone = runAll();
