import { describe, expect, test } from "bun:test";
import {
  as3As,
  as3Bind,
  as3Int,
  as3Is,
  as3SortOn,
  as3String,
  as3Uint,
  AS3Array,
  BitmapData,
  ColorTransform,
  decodePng,
  encodePng,
  Matrix,
  MD5,
  Point,
  Quad,
  Rectangle,
  TweenLite,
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
