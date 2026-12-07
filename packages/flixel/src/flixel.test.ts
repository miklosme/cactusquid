import { describe, expect, test } from "bun:test";
import { decodePng, encodePng } from "./png.ts";
import {
  as3As,
  as3Bind,
  as3CoerceString,
  as3Int,
  as3Is,
  as3SortOn,
  as3String,
  as3Uint,
  AS3Array,
  Bitmap,
  BitmapData,
  ColorTransform,
  Event,
  FlxHost,
  IOErrorEvent,
  Loader,
  Matrix,
  MD5,
  MemoryAssetStore,
  MemoryStorage,
  NotImplemented,
  Point,
  Quad,
  Rectangle,
  setPlatform,
  SharedObject,
  silentAudio,
  Sprite,
  StageQuality,
  StageScaleMode,
  TtfFontRasterizer,
  TweenLite,
  URLRequest,
} from "./index.ts";

describe("AS3 runtime helpers", () => {
  test("int and uint truncation match AS3", () => {
    expect(as3Int(3.9)).toBe(3);
    expect(as3Int(-3.9)).toBe(-3);
    expect(as3Uint(-1)).toBe(0xffffffff);
    expect(as3Uint(42.8)).toBe(42);
  });

  test("as3Is and as3As", () => {
    class Base {}
    class Sub extends Base {}
    const sub = new Sub();
    expect(as3Is(sub, Base)).toBe(true);
    expect(as3Is(sub, Sub)).toBe(true);
    expect(as3As(sub, Base)).toBe(sub);
    expect(as3As("hi", Base)).toBeNull();
    expect(as3Is(5, "int")).toBe(true);
    expect(as3Is(5.5, "int")).toBe(false);
  });

  test("as3Bind preserves closure identity", () => {
    class C {
      v = 42;
      getV() { return this.v; }
    }
    const c = new C();
    const f1 = as3Bind(c, "getV");
    const f2 = as3Bind(c, "getV");
    expect(f1).toBe(f2);
    expect(f1()).toBe(42);
  });

  test("as3String formats classes like AS3", () => {
    class Foo {
      static toString() { return "[class Foo]"; }
    }
    expect(as3String(Foo)).toBe("[class Foo]");
    expect(as3String(null)).toBe("null");
  });

  test("as3SortOn supports numeric ascending and descending", () => {
    const items = [{ v: 10 }, { v: 2 }, { v: 30 }];
    as3SortOn(items, "v", AS3Array.NUMERIC);
    expect(items.map((x) => x.v)).toEqual([2, 10, 30]);
    as3SortOn(items, "v", AS3Array.NUMERIC! | AS3Array.DESCENDING!);
    expect(items.map((x) => x.v)).toEqual([30, 10, 2]);
  });

  test("MD5 matches standard test vectors", () => {
    expect(MD5.hash("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(MD5.hash("abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
  });
});

describe("BitmapData & PNG roundtrip", () => {
  test("fillRect, copyPixels, colorTransform, draw and PNG roundtrip", () => {
    const dst = new BitmapData(16, 16, true, 0xff102030);
    expect(dst.getPixel32(0, 0)).toBe(0xff102030);

    const src = new BitmapData(4, 4, true, 0x80ff0000);
    dst.copyPixels(src, src.rect, new Point(2, 2), null, null, true);
    const blended = dst.getPixel32(2, 2);
    expect((blended >>> 16) & 0xff).toBeGreaterThan(0x70);

    const m = new Matrix();
    m.translate(8, 8);
    dst.draw(src, m, new ColorTransform(0, 1, 1, 1, 0, 200, 0, 0));
    expect((dst.getPixel32(9, 9) >>> 8) & 0xff).toBeGreaterThan(0x60);

    const png = encodePng(dst.width, dst.height, dst.rgba);
    const decoded = decodePng(png);
    expect(decoded.width).toBe(16);
    expect(decoded.height).toBe(16);
    expect(decoded.rgba[0]).toBe(0x10);
    expect(decoded.rgba[1]).toBe(0x20);
    expect(decoded.rgba[2]).toBe(0x30);
    expect(decoded.rgba[3]).toBe(0xff);
  });
});

describe("TweenLite", () => {
  test("interpolates properties deterministically and fires onComplete", () => {
    TweenLite.reset();
    const obj = { y: 100 };
    let done = false;
    TweenLite.to(obj, 0.5, { y: 200, ease: Quad.easeIn, onComplete: () => { done = true; } });
    TweenLite.advance(0.25);
    expect(obj.y).toBeCloseTo(125, 5);
    expect(done).toBe(false);
    TweenLite.advance(0.25);
    expect(obj.y).toBe(200);
    expect(done).toBe(true);
  });
});

describe("Graphics, DisplayObject bounds, child alpha, hitTest, and SharedObject", () => {
  test("Graphics draws filled rects and lines, and Sprite computes width/height", () => {
    const sp = new Sprite();
    sp.graphics.beginFill(0xff0000, 1);
    sp.graphics.drawRect(2, 3, 6, 4);
    sp.graphics.endFill();
    sp.graphics.lineStyle(1, 0x00ff00, 1);
    sp.graphics.moveTo(0, 10);
    sp.graphics.lineTo(10, 10);
    expect(sp.width).toBeGreaterThanOrEqual(10);
    expect(sp.height).toBeGreaterThanOrEqual(7);

    const dst = new BitmapData(16, 16, true, 0xff000000);
    dst.draw(sp);
    expect(dst.getPixel32(4, 5)).toBe(0xffff0000);
    expect((dst.getPixel32(5, 10) >>> 8) & 0xff).toBe(0xff);
  });

  test("BitmapData.draw respects child DisplayObject.alpha and scrollRect", () => {
    const container = new Sprite();
    const src = new BitmapData(8, 8, true, 0xffffffff);
    src.fillRect(new Rectangle(4, 0, 4, 8), 0xff0000ff);
    const bmp = new Bitmap(src);
    bmp.alpha = 0.5;
    bmp.scrollRect = new Rectangle(4, 0, 4, 8);
    container.addChild(bmp);

    const dst = new BitmapData(8, 8, true, 0xff000000);
    dst.draw(container);
    // Blue half-alpha over black => (0, 0, ~128)
    const px = dst.getPixel32(1, 1);
    expect((px >>> 16) & 0xff).toBe(0);
    expect(px & 0xff).toBeGreaterThan(120);
    expect(px & 0xff).toBeLessThan(135);
    // Outside scrollRect width (x >= 4) remains black
    expect(dst.getPixel32(5, 1)).toBe(0xff000000);
  });

  test("BitmapData.hitTest supports Point, Rectangle, BitmapData and throws NotImplemented otherwise", () => {
    const a = new BitmapData(8, 8, true, 0x00000000);
    a.fillRect(new Rectangle(2, 2, 3, 3), 0xffffffff);
    expect(a.hitTest(new Point(0, 0), 128, new Point(3, 3))).toBe(true);
    expect(a.hitTest(new Point(0, 0), 128, new Point(0, 0))).toBe(false);
    expect(a.hitTest(new Point(0, 0), 128, new Rectangle(4, 4, 2, 2))).toBe(true);
    expect(a.hitTest(new Point(0, 0), 128, new Rectangle(6, 6, 2, 2))).toBe(false);
    const b = new BitmapData(4, 4, true, 0xffffffff);
    expect(a.hitTest(new Point(0, 0), 128, b, new Point(3, 3), 128)).toBe(true);
    expect(a.hitTest(new Point(0, 0), 128, b, new Point(5, 5), 128)).toBe(false);
    expect(() => a.hitTest(new Point(0, 0), 128, "invalid")).toThrow(NotImplemented);
  });

  test("SharedObject.getLocal loads lazily after setPlatform and survives restart", () => {
    // Obtain handle BEFORE platform is configured (simulates static field init at module load).
    const so = SharedObject.getLocal("testSave");
    const storage = new MemoryStorage();
    const makePlatform = () => ({
      assets: new MemoryAssetStore(),
      audio: silentAudio,
      storage,
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    setPlatform(makePlatform());
    expect(so.data.score).toBeUndefined();
    so.data.score = 42;
    so.flush();

    // Simulate a fresh session/restart with the same underlying storage.
    setPlatform(makePlatform());
    expect(so.data.score).toBe(42);
    expect(as3CoerceString(null)).toBe(null);
    expect(as3CoerceString(123)).toBe("123");
  });

  test("Stage defaults, SWF_META frameRate/color, FlxHost.steps, and Loader offline IOErrorEvent", () => {
    class Doc extends Sprite {
      static readonly SWF_META = { width: 800, height: 600, backgroundColor: 0x123456, frameRate: 30 };
    }
    const host = new FlxHost(Doc);
    expect(host.stage.stageWidth).toBe(800);
    expect(host.stage.stageHeight).toBe(600);
    expect(host.stage.frameRate).toBe(30);
    expect(host.stage.color).toBe(0x123456);
    expect(host.stage.scaleMode).toBe(StageScaleMode.SHOW_ALL);
    expect(host.stage.align).toBe("");
    expect(host.stage.quality).toBe(StageQuality.HIGH);
    expect(host.steps).toBe(0);

    // Preloader frame background follows SWF backgroundColor.
    expect(host.getFrame().getPixel(0, 0)).toBe(0x123456);

    // Without a wall-clock, step() advances 1 / stage.frameRate seconds and increments steps.
    host.stepFrames(30);
    expect(host.steps).toBe(30);
    expect(host.platform.nowMs).toBeCloseTo(1000, 3);

    host.stage.frameRate = 60;
    host.stepFrames(60);
    expect(host.steps).toBe(90);
    expect(host.platform.nowMs).toBeCloseTo(2000, 3);

    // Offline Loader.load dispatches IO_ERROR, never COMPLETE, leaving content null.
    const loader = new Loader();
    let ioErrors = 0;
    let completes = 0;
    loader.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR, () => ioErrors++);
    loader.contentLoaderInfo.addEventListener(Event.COMPLETE, () => completes++);
    loader.load(new URLRequest("http://www.kongregate.com/flash/API_AS3_Local.swf"));
    expect(ioErrors).toBe(1);
    expect(completes).toBe(0);
    expect(loader.content).toBeNull();
  });
});
