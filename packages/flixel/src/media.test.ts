import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  Event,
  FlxHost,
  getTimer,
  MemoryAssetStore,
  MemoryStorage,
  mp3DurationMs,
  setPlatform,
  Sound,
  SoundTransform,
  Sprite,
  TtfFontRasterizer,
  TweenLite,
} from "./index.ts";
import { BrowserAudioPort } from "./web.ts";

interface MockSource {
  buffer: AudioBuffer | null;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  onended: (() => void) | null;
  startedArgs: number[] | null;
  stopped: boolean;
  connectedTo: any[];
  connect(dest: any): void;
  disconnect(): void;
  start(...args: number[]): void;
  stop(): void;
}

function createMockAudioContext(durationSec = 2.0) {
  const sources: MockSource[] = [];
  const gains: { gain: { value: number }; disconnected: boolean; connect(d: any): void; disconnect(): void }[] = [];
  const panners: { pan: { value: number }; disconnected: boolean; connect(d: any): void; disconnect(): void }[] = [];
  let currentTime = 10.0;
  let decodeShouldFail = false;

  const ctx = {
    state: "running",
    destination: { kind: "destination" },
    get currentTime() {
      return currentTime;
    },
    advanceTime(sec: number) {
      currentTime += sec;
    },
    setDecodeShouldFail(v: boolean) {
      decodeShouldFail = v;
    },
    async resume() {
      this.state = "running";
    },
    async close() {
      this.state = "closed";
    },
    async decodeAudioData(_arr: ArrayBuffer): Promise<AudioBuffer> {
      if (decodeShouldFail) throw new Error("corrupt audio stream");
      return { duration: durationSec } as AudioBuffer;
    },
    createBufferSource(): MockSource {
      const src: MockSource = {
        buffer: null,
        loop: false,
        loopStart: 0,
        loopEnd: 0,
        onended: null,
        startedArgs: null,
        stopped: false,
        connectedTo: [],
        connect(dest: any) {
          this.connectedTo.push(dest);
        },
        disconnect() {},
        start(...args: number[]) {
          this.startedArgs = args;
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(src);
      return src;
    },
    createGain() {
      const g = {
        gain: { value: 1 },
        disconnected: false,
        connect(_d: any) {},
        disconnect() {
          this.disconnected = true;
        },
      };
      gains.push(g);
      return g;
    },
    createStereoPanner() {
      const p = {
        pan: { value: 0 },
        disconnected: false,
        connect(_d: any) {},
        disconnect() {
          this.disconnected = true;
        },
      };
      panners.push(p);
      return p;
    },
  };

  return { ctx: ctx as unknown as AudioContext & { advanceTime(s: number): void; setDecodeShouldFail(v: boolean): void }, sources, gains, panners };
}

function makeOkFetch(bytes = new Uint8Array([0, 1, 2, 3])): (url: string) => Promise<Response> {
  return async () => new Response(bytes, { status: 200 });
}

describe("mp3DurationMs", () => {
  test("computes positive durations for all 61 Hot Throttle MP3 sounds", () => {
    const soundsDir = resolve(import.meta.dir, "../../../decompiled/hot-throttle/sounds");
    const files = readdirSync(soundsDir).filter((f) => f.endsWith(".mp3"));
    expect(files.length).toBe(61);
    for (const f of files) {
      const bytes = new Uint8Array(readFileSync(join(soundsDir, f)));
      const ms = mp3DurationMs(bytes);
      expect(ms).toBeGreaterThan(20);
      expect(ms).toBeLessThan(600_000);
    }
  });
});

describe("flash.media & BrowserAudioPort", () => {
  test("finite loops, SOUND_COMPLETE, Sound.length, position, transform, and stop", async () => {
    const { ctx, sources, gains, panners } = createMockAudioContext(2.5);
    const errors: Error[] = [];
    const audio = new BrowserAudioPort("http://test/", { sfx: "sfx.mp3", music: "music.mp3" }, {
      createContext: () => ctx,
      fetchFn: makeOkFetch(),
      onAudioError: (e) => errors.push(e),
    });
    await audio.preload();
    expect(errors).toEqual([]);

    setPlatform({
      assets: new MemoryAssetStore(),
      audio,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    // Sound.length reflects decoded duration in milliseconds.
    const sfx = new Sound("sfx");
    expect(sfx.length).toBeCloseTo(2500, 3);
    expect(new Sound("missing").length).toBe(0);
    expect(new Sound("missing").play()).toBeNull();

    // loops = 0 plays once without looping and fires SOUND_COMPLETE on end.
    let completed0 = 0;
    const ch0 = sfx.play(100, 0, new SoundTransform(0.6, -0.5))!;
    expect(ch0).not.toBeNull();
    ch0.addEventListener(Event.SOUND_COMPLETE, () => completed0++);
    expect(sources.length).toBe(1);
    expect(sources[0]!.loop).toBe(false);
    expect(sources[0]!.startedArgs).toEqual([0, 0.1]);
    expect(gains[0]!.gain.value).toBeCloseTo(0.6, 5);
    expect(panners[0]!.pan.value).toBeCloseTo(-0.5, 5);

    ctx.advanceTime(0.4);
    expect(ch0.position).toBeCloseTo(500, 3);

    // Updating soundTransform updates gain and pan immediately (and clamps pan to [-1, 1]).
    ch0.soundTransform = new SoundTransform(0.25, 2.0);
    expect(gains[0]!.gain.value).toBeCloseTo(0.25, 5);
    expect(panners[0]!.pan.value).toBe(1);

    // Natural end triggers SOUND_COMPLETE.
    sources[0]!.onended?.();
    expect(completed0).toBe(1);
    expect(ch0.position).toBeCloseTo(2500, 3);

    // loops = 1 also plays once (Flash semantics: loops <= 1 plays 1 time).
    const ch1 = sfx.play(0, 1)!;
    expect(sources[1]!.loop).toBe(false);
    expect(sources[1]!.startedArgs).toEqual([0, 0]);
    ch1.stop();

    // loops = 3 plays 3 finite iterations looping back to startTime, then completes.
    let completed3 = 0;
    const ch3 = sfx.play(500, 3, new SoundTransform(0.8, 0.25))!;
    ch3.addEventListener(Event.SOUND_COMPLETE, () => completed3++);
    const s3 = sources[2]!;
    expect(s3.loop).toBe(true);
    expect(s3.loopStart).toBeCloseTo(0.5, 5);
    expect(s3.loopEnd).toBeCloseTo(2.5, 5);
    // Each iteration is 2.0s (2.5 - 0.5), so 3 iterations = 6.0s total duration.
    expect(s3.startedArgs![0]).toBe(0);
    expect(s3.startedArgs![1]).toBeCloseTo(0.5, 5);
    expect(s3.startedArgs![2]).toBeCloseTo(6.0, 5);

    // Position wraps across loop iterations within [startTime, length).
    ctx.advanceTime(2.3); // 1 full 2.0s loop + 0.3s into 2nd loop => 500 + 300 = 800 ms
    expect(ch3.position).toBeCloseTo(800, 3);

    s3.onended?.();
    expect(completed3).toBe(1);

    // Manual stop() does NOT dispatch SOUND_COMPLETE and freezes position.
    let completedStopped = 0;
    const chStop = sfx.play(200, 2)!;
    chStop.addEventListener(Event.SOUND_COMPLETE, () => completedStopped++);
    ctx.advanceTime(0.3);
    chStop.stop();
    expect(sources[3]!.stopped).toBe(true);
    expect(sources[3]!.onended).toBeNull();
    expect(completedStopped).toBe(0);
    expect(chStop.position).toBeCloseTo(500, 3);
    ctx.advanceTime(1.0);
    expect(chStop.position).toBeCloseTo(500, 3);

    audio.dispose();
  });

  test("reports HTTP fetch errors and audio decode errors instead of swallowing them", async () => {
    const origError = console.error;
    const logged: unknown[][] = [];
    console.error = (...args: unknown[]) => logged.push(args);
    try {
      // 1) HTTP 404 fetch failure
      const { ctx: ctx404 } = createMockAudioContext(1.0);
      const errors404: Error[] = [];
      const audio404 = new BrowserAudioPort("http://test/", { bad: "missing.mp3" }, {
        createContext: () => ctx404,
        fetchFn: async () => new Response(null, { status: 404 }),
        onAudioError: (e) => errors404.push(e),
      });
      await audio404.preload();
      expect(errors404.length).toBe(1);
      expect(errors404[0]!.message).toContain("HTTP 404");

      // 2) decodeAudioData failure
      const { ctx: ctxBad } = createMockAudioContext(1.0);
      ctxBad.setDecodeShouldFail(true);
      const errorsDecode: Error[] = [];
      const audioBad = new BrowserAudioPort("http://test/", { corrupt: "corrupt.mp3" }, {
        createContext: () => ctxBad,
        fetchFn: makeOkFetch(),
        onAudioError: (e) => errorsDecode.push(e),
      });
      await audioBad.preload();
      expect(errorsDecode.length).toBe(1);
      expect(errorsDecode[0]!.message).toContain("corrupt audio stream");
      expect(logged.length).toBeGreaterThanOrEqual(2);
    } finally {
      console.error = origError;
    }
  });

  test("returns build-time Sound.length without decoding and deduplicates lazy fetches/decodes", async () => {
    const { ctx, sources } = createMockAudioContext(3.2);
    let fetchCount = 0;
    let decodeCount = 0;
    const origDecode = ctx.decodeAudioData.bind(ctx);
    ctx.decodeAudioData = async (arr: ArrayBuffer) => {
      decodeCount++;
      return origDecode(arr);
    };

    const audio = new BrowserAudioPort(
      "http://test/",
      { cutscene1: "cutscene.mp3", cutscene2: "cutscene.mp3" },
      {
        createContext: () => ctx,
        fetchFn: async () => {
          fetchCount++;
          return new Response(new Uint8Array([0, 1, 2, 3]), { status: 200 });
        },
        soundDurations: { "cutscene.mp3": 3210.5 },
      },
    );

    setPlatform({
      assets: new MemoryAssetStore(),
      audio,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    // Sound.length is available immediately from manifest metadata without any fetch or decode.
    expect(new Sound("cutscene1").length).toBeCloseTo(3210.5, 3);
    expect(new Sound("cutscene2").length).toBeCloseTo(3210.5, 3);
    expect(fetchCount).toBe(0);
    expect(decodeCount).toBe(0);

    // Concurrent play() calls on two assetIds sharing one content path trigger only 1 fetch + 1 decode.
    const ch1 = new Sound("cutscene1").play(0, 0)!;
    const ch2 = new Sound("cutscene2").play(0, 0)!;
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 10));

    expect(fetchCount).toBe(1);
    expect(decodeCount).toBe(1);
    expect(sources.length).toBe(2);
    expect(new Sound("cutscene1").length).toBeCloseTo(3200, 3);
    ch1.stop();
    ch2.stop();
    audio.dispose();
  });

  test("starts lazily-decoded sounds at the position Flash would be at (and completes if already past end)", async () => {
    const { ctx, sources } = createMockAudioContext(4.0);
    let resolveMusicFetch!: (res: Response) => void;
    let resolveSfxFetch!: (res: Response) => void;

    const audio = new BrowserAudioPort(
      "http://test/",
      { music: "music.mp3", sfx: "sfx.mp3" },
      {
        createContext: () => ctx,
        fetchFn: (url) =>
          new Promise<Response>((resolve) => {
            if (url.endsWith("music.mp3")) resolveMusicFetch = resolve;
            else resolveSfxFetch = resolve;
          }),
        soundDurations: { "music.mp3": 4000, "sfx.mp3": 500 },
      },
    );

    setPlatform({
      assets: new MemoryAssetStore(),
      audio,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    // Request looped music (start=1000ms, 3 loops => 3s/loop, 9s total) before it is decoded.
    const musicCh = new Sound("music").play(1000, 3)!;
    ctx.advanceTime(0.6);
    // Position projects forward while still fetching.
    expect(musicCh.position).toBeCloseTo(1600, 3);

    // Finish fetch + decode: should start at 1.6s with 8.4s remaining, looping back to 1.0s.
    resolveMusicFetch(new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(sources.length).toBe(1);
    expect(sources[0]!.loop).toBe(true);
    expect(sources[0]!.loopStart).toBeCloseTo(1.0, 5);
    expect(sources[0]!.loopEnd).toBeCloseTo(4.0, 5);
    expect(sources[0]!.startedArgs![1]).toBeCloseTo(1.6, 5);
    expect(sources[0]!.startedArgs![2]).toBeCloseTo(8.4, 5);
    ctx.advanceTime(0.4);
    expect(musicCh.position).toBeCloseTo(2000, 3);
    musicCh.stop();

    // Request a short one-shot SFX whose entire duration elapses before decode completes:
    // it should not start playback and should still fire SOUND_COMPLETE.
    const { ctx: ctxShort, sources: shortSources } = createMockAudioContext(0.5);
    const audioShort = new BrowserAudioPort(
      "http://test/",
      { sfx: "sfx.mp3" },
      {
        createContext: () => ctxShort,
        fetchFn: () => new Promise<Response>((resolve) => (resolveSfxFetch = resolve)),
        soundDurations: { "sfx.mp3": 500 },
      },
    );
    setPlatform({
      assets: new MemoryAssetStore(),
      audio: audioShort,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    let completed = 0;
    const sfxCh = new Sound("sfx").play(0, 0)!;
    sfxCh.addEventListener(Event.SOUND_COMPLETE, () => completed++);
    ctxShort.advanceTime(0.8);
    resolveSfxFetch(new Response(new Uint8Array([1, 2, 3]), { status: 200 }));
    await new Promise((r) => setTimeout(r, 10));
    expect(shortSources.length).toBe(0);
    expect(completed).toBe(1);

    audio.dispose();
    audioShort.dispose();
  });

  test("failed lazy sound reports error via onAudioError and completes its pending channel", async () => {
    const origError = console.error;
    console.error = () => {};
    try {
      const { ctx } = createMockAudioContext(1.0);
      const errors: Error[] = [];
      const audio = new BrowserAudioPort("http://test/", { broken: "broken.mp3" }, {
        createContext: () => ctx,
        fetchFn: async () => new Response(null, { status: 500 }),
        onAudioError: (e) => errors.push(e),
      });
      setPlatform({
        assets: new MemoryAssetStore(),
        audio,
        storage: new MemoryStorage(),
        fonts: new TtfFontRasterizer(),
        nowMs: 0,
        openUrl() {},
      });

      let completed = 0;
      const ch = new Sound("broken").play(0, 0)!;
      ch.addEventListener(Event.SOUND_COMPLETE, () => completed++);
      await new Promise((r) => setTimeout(r, 10));

      expect(errors.length).toBe(1);
      expect(errors[0]!.message).toContain("HTTP 500");
      expect(completed).toBe(1);
      expect(audio.hasActivePlayback()).toBe(false);
      audio.dispose();
    } finally {
      console.error = origError;
    }
  });
});

describe("FlxHost clock and focus events", () => {
  test("wall-clock option drives getTimer() and TweenLite by real elapsed time", () => {
    let fakeNow = 1000;
    class DummyGame extends Sprite {}
    const host = new FlxHost(DummyGame, { clock: () => fakeNow });

    const obj = { x: 0 };
    TweenLite.to(obj, 1.0, { x: 100 });
    expect(getTimer()).toBe(0);

    // Advance wall clock by 250 ms (a slow frame) and step once.
    fakeNow += 250;
    host.step();
    expect(getTimer()).toBe(250);
    expect(obj.x).toBeGreaterThan(20);
    expect(obj.x).toBeLessThan(100);

    // Advance another 800 ms (total 1050 ms > 1.0 s) and step once: tween finishes.
    fakeNow += 800;
    host.step();
    expect(getTimer()).toBe(1050);
    expect(obj.x).toBe(100);
  });

  test("deactivate() and activate() dispatch Event.DEACTIVATE and Event.ACTIVATE on stage", () => {
    class DummyGame extends Sprite {}
    const host = new FlxHost(DummyGame);
    const seen: string[] = [];
    host.stage.addEventListener(Event.DEACTIVATE, () => seen.push("deactivate"));
    host.stage.addEventListener(Event.ACTIVATE, () => seen.push("activate"));

    host.deactivate();
    host.activate();
    expect(seen).toEqual(["deactivate", "activate"]);
  });

  test("MouseEvent and KeyboardEvent support updateAfterEvent(), mouseOut(), and scaled DisplayObject.mouseX/Y", () => {
    class DummyGame extends Sprite {
      readonly buf = new Sprite();
      readonly child = new Sprite();
      constructor() {
        super();
        this.buf.scaleX = 2;
        this.buf.scaleY = 2;
        this.buf.x = 10;
        this.buf.y = 20;
        this.addChild(this.buf);
        this.buf.addChild(this.child);
      }
    }
    const host = new FlxHost(DummyGame, { width: 400, height: 300, zoom: 2 });
    const g = host.game as DummyGame;
    const events: string[] = [];

    host.stage.addEventListener("mouseMove", (e: any) => {
      events.push(`move:${e.localX},${e.localY}`);
      e.updateAfterEvent();
    });
    host.stage.addEventListener("mouseDown", (e: any) => {
      events.push("down");
      e.updateAfterEvent();
    });
    host.stage.addEventListener("mouseUp", (e: any) => {
      events.push("up");
      e.updateAfterEvent();
    });
    host.stage.addEventListener("mouseOut", (e: any) => {
      events.push("out");
      e.updateAfterEvent();
    });
    host.stage.addEventListener("keyDown", (e: any) => {
      events.push(`kd:${e.keyCode}`);
      e.updateAfterEvent();
    });

    expect(host.consumeRedrawRequest()).toBe(false);
    host.mouseMove(105, 60); // stage coords (210, 120) -> buf local ((210-10)/2, (120-20)/2) = (100, 50)
    expect(host.consumeRedrawRequest()).toBe(true);
    expect(host.consumeRedrawRequest()).toBe(false);
    expect(host.stage.mouseX).toBe(210);
    expect(host.stage.mouseY).toBe(120);
    expect(g.child.mouseX).toBe(100);
    expect(g.child.mouseY).toBe(50);

    host.mouseDown();
    expect(host.consumeRedrawRequest()).toBe(true);
    host.mouseUp();
    expect(host.consumeRedrawRequest()).toBe(true);
    host.mouseOut();
    expect(host.consumeRedrawRequest()).toBe(true);
    host.keyDown(77);
    expect(host.consumeRedrawRequest()).toBe(true);
    expect(events).toEqual(["move:210,120", "down", "up", "out", "kd:77"]);
  });

  test("BrowserAudioPort.preload streams byte progress, deduplicates, and plays synchronously on first cue", async () => {
    const { ctx, sources } = createMockAudioContext(1.5);
    let fetchCount = 0;
    let decodeCount = 0;
    const origDecode = ctx.decodeAudioData.bind(ctx);
    ctx.decodeAudioData = async (arr: ArrayBuffer) => {
      decodeCount++;
      return origDecode(arr);
    };

    const audio = new BrowserAudioPort(
      "http://test/",
      { cueA: "shared.mp3", cueB: "shared.mp3", music: "music.mp3" },
      {
        createContext: () => ctx,
        fetchFn: async (url) => {
          fetchCount++;
          const body = new ReadableStream<Uint8Array>({
            start(controller) {
              controller.enqueue(new Uint8Array(url.endsWith("shared.mp3") ? 100 : 250));
              controller.enqueue(new Uint8Array(50));
              controller.close();
            },
          });
          return new Response(body, { status: 200 });
        },
      },
    );

    const chunks: number[] = [];
    await audio.preload((delta) => chunks.push(delta));
    expect(fetchCount).toBe(2);
    expect(decodeCount).toBe(2);
    expect(chunks.reduce((a, b) => a + b, 0)).toBe(450);

    setPlatform({
      assets: new MemoryAssetStore(),
      audio,
      storage: new MemoryStorage(),
      fonts: new TtfFontRasterizer(),
      nowMs: 0,
      openUrl() {},
    });

    // First play is synchronous with zero extra fetch/decode and zero catch-up offset.
    const ch = new Sound("cueA").play(0, 0)!;
    expect(fetchCount).toBe(2);
    expect(decodeCount).toBe(2);
    expect(sources.length).toBe(1);
    expect(sources[0]!.startedArgs).toEqual([0, 0]);
    ch.stop();
    audio.dispose();
  });
});
