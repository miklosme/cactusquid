// Browser verification for Hot Throttle against the built site (`dist/`):
// 1. Throttled Preloader: verifies stage.frameRate === 30, measures ~30 steps/s, verifies
//    tummy loading bar grows monotonically with bytesLoaded/bytesTotal, and verifies all 48 MP3s
//    load before CLICK TO PLAY appears.
// 2. Clicks MORE GAMES and CLICK TO PLAY by mouse; verifies stage.frameRate switches 30 -> 60,
//    measures ~60 steps/s in MenuState, verifies blur/pause drops stage.frameRate to 10 and
//    focus/resume restores 60.
// 3. Starts Tournament, clicks cutscene and PlayState MORE GAMES buttons, advances cutscenes by
//    mouse into PlayState, completes all 4 laps of Justice City via real CDP key events, and
//    advances through CityOutroCutscene -> PodiumState -> RankingState -> UpgradeState by mouse.
// 4. Fails on any page exception, console error, asset 404 (ignoring /favicon.ico), or missing state.
//
// Usage: bun scripts/hot-throttle-check.ts [--dist dist] [--out <dir>]
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const WIDTH = 960;
const HEIGHT = 720;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const KEYS: Record<string, [number, string, string]> = {
  ArrowLeft: [37, "ArrowLeft", "ArrowLeft"],
  ArrowUp: [38, "ArrowUp", "ArrowUp"],
  ArrowRight: [39, "ArrowRight", "ArrowRight"],
  ArrowDown: [40, "ArrowDown", "ArrowDown"],
  KeyX: [88, "KeyX", "x"],
};

class Cdp {
  private next = 1;
  private readonly waiting = new Map<number, (result: any) => void>();
  readonly events: { method: string; params: any; sessionId?: string }[] = [];

  private constructor(private readonly socket: WebSocket) {
    socket.onmessage = (message) => {
      const data = JSON.parse(String(message.data));
      if (data.id) this.waiting.get(data.id)?.(data.result ?? data.error);
      else this.events.push(data);
    };
  }

  static async open(url: string): Promise<Cdp> {
    const socket = new WebSocket(url);
    await new Promise((ok, fail) => ((socket.onopen = ok), (socket.onerror = fail)));
    return new Cdp(socket);
  }

  send(method: string, params: object = {}, sessionId?: string): Promise<any> {
    const id = this.next++;
    this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((r) => this.waiting.set(id, r));
  }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

// In-page read-only helper inspecting `canvas.__flxHost` (handles minified constructor names via AS3 `toString()`).
const INSPECT_EXPR = `(() => {
  const c = document.querySelector("canvas");
  const h = c && c.__flxHost;
  if (!h) return null;
  const g = h.game;
  const findFg = () => {
    if (g && "_state" in g) return g;
    if (g && Array.isArray(g.children)) {
      for (const ch of g.children) if (ch && "_state" in ch) return ch;
    }
    return null;
  };
  const fg = findFg();
  const st = fg ? fg._state : null;
  const clsName = (obj) => {
    if (!obj || !obj.constructor) return null;
    const s = String(obj.constructor);
    const m = /^\\[class (.+)\\]$/.exec(s);
    return m ? m[1] : (obj.constructor.name || null);
  };
  const li = g?.root?.loaderInfo;
  const r = c.getBoundingClientRect();
  return {
    steps: h.steps,
    frameRate: h.stage?.frameRate ?? null,
    stageWidth: h.stage?.stageWidth ?? null,
    stageHeight: h.stage?.stageHeight ?? null,
    scaleMode: h.stage?.scaleMode ?? null,
    align: h.stage?.align ?? null,
    color: h.stage?.color ?? null,
    inPreloader: !fg,
    doneLoading: Boolean(g?.doneLoading),
    playVisible: Boolean(g?.playButton?.visible),
    moreVisible: Boolean(g?.moreGamesButton?.visible),
    bgY: typeof g?._bg?.y === "number" ? g._bg.y : null,
    tummyH: typeof g?.loadingTummy?.scrollRect?.height === "number" ? g.loadingTummy.scrollRect.height : null,
    tummyMax: typeof g?.loadingTummyHeight === "number" ? g.loadingTummyHeight : null,
    bytesLoaded: li?.bytesLoaded ?? null,
    bytesTotal: li?.bytesTotal ?? null,
    state: clsName(st),
    paused: Boolean(fg?._paused),
    menuState: typeof st?.menuState === "number" ? st.menuState : null,
    displayedStandings: Boolean(st?.displayedStandings),
    rect: { left: r.left, top: r.top, width: r.width, height: r.height },
  };
})()`;

const BOT_EXPR = `(() => {
  const c = document.querySelector("canvas");
  const h = c && c.__flxHost;
  const g = h?.game;
  const fg = g && "_state" in g ? g : (g?.children ?? []).find((ch) => ch && "_state" in ch);
  const ps = fg?._state;
  const r = ps?.runner;
  const b = (window.__htBot ??= { aim: null, check: 0, cx: 0, cy: 0, evade: 0, sign: 1, phase: 0, f: 0 });
  b.f++;
  if (!r || !r.start) return { keys: [], wait: true, lap: r?.currentLap ?? null, laps: r?.raceLaps ?? null };
  if (r.currentLap > r.raceLaps) return { keys: [], lap: r.currentLap, laps: r.raceLaps, done: true };
  const wps = r.waypoints;
  if (b.aim === null) b.aim = r.target_waypoint_id ?? 0;
  const prev = wps[(b.aim - 1 + wps.length) % wps.length];
  const seg = Math.hypot(wps[b.aim].x - prev.x, wps[b.aim].y - prev.y);
  const reach = Math.max(55, Math.min(110, seg * 0.4));
  if (Math.hypot(wps[b.aim].x - r.x, wps[b.aim].y - r.y) < reach) b.aim = (b.aim + 1) % wps.length;
  const t = wps[b.aim];
  const dx = t.x - r.x, dy = t.y - r.y, dist = Math.hypot(dx, dy) || 1;
  if (b.evade === 0 && b.f - b.check >= 6) {
    if (Math.hypot(r.x - b.cx, r.y - b.cy) < 18) {
      b.evade = 7;
      b.phase = (b.phase + 1) % 3;
      if (b.phase === 1) b.sign = -b.sign;
    } else b.phase = 0;
    b.check = b.f;
    b.cx = r.x;
    b.cy = r.y;
  }
  let sx, sy;
  if (b.evade > 0) {
    b.evade--;
    const px = (-dy / dist) * b.sign, py = (dx / dist) * b.sign;
    const back = b.phase === 2 ? -0.6 : -0.25;
    sx = px + (dx / dist) * back;
    sy = py + (dy / dist) * back;
  } else {
    const sp = Math.max(180, (4 + r.run_level) * 40);
    sx = (dx / dist) * sp - r.velocity.x * 0.3;
    sy = (dy / dist) * sp - r.velocity.y * 0.3;
    const obs = ps.obstacles?.members;
    if (obs) {
      for (const o of obs) {
        if (!o || !o.exists || o.obstacleType === 2) continue;
        const ox = r.x - o.x, oy = r.y - o.y, d2 = ox * ox + oy * oy;
        if (d2 > 1 && d2 < 2704) {
          const d = Math.sqrt(d2), p = ((52 - d) / 52) * 260;
          sx += (ox / d) * p;
          sy += (oy / d) * p;
        }
      }
    }
  }
  const m = Math.hypot(sx, sy) || 1;
  const keys = [];
  if (sx / m > 0.28) keys.push("ArrowRight");
  else if (sx / m < -0.28) keys.push("ArrowLeft");
  if (sy / m > 0.28) keys.push("ArrowDown");
  else if (sy / m < -0.28) keys.push("ArrowUp");
  return { keys, lap: r.currentLap, laps: r.raceLaps, x: Math.round(r.x), y: Math.round(r.y) };
})()`;

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let distDir = join(ROOT, "dist");
  let outDir: string | null = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--dist") distDir = resolve(args[++i]!);
    else if (args[i] === "--out") outDir = resolve(args[++i]!);
  }
  assert(existsSync(join(distDir, "index.html")), `Built site not found at ${distDir}; run \`bun run build\` first.`);
  if (outDir) mkdirSync(outDir, { recursive: true });

  const scratch = mkdtempSync(join(tmpdir(), "cactusquid-ht-check-"));
  const server = Bun.serve({
    hostname: "localhost",
    port: 0,
    async fetch(request) {
      const path = normalize(join(distDir, decodeURIComponent(new URL(request.url).pathname)));
      if (path !== distDir && !path.startsWith(distDir + sep)) return new Response("Not found", { status: 404 });
      for (const candidate of [path, join(path, "index.html")]) {
        const file = Bun.file(candidate);
        if ((await file.exists()) && (await file.stat()).isFile()) return new Response(file);
      }
      return new Response("Not found", { status: 404 });
    },
  });

  const chromePath = process.env.CHROME ?? Bun.which("google-chrome") ?? Bun.which("chromium") ?? Bun.which("chromium-browser");
  assert(chromePath, "No Chrome/Chromium binary found (set $CHROME)");
  const chrome = Bun.spawn(
    [
      chromePath,
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${join(scratch, "profile")}`,
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--autoplay-policy=no-user-gesture-required",
      "--mute-audio",
      "--no-first-run",
      "--hide-scrollbars",
      `--window-size=${WIDTH},${HEIGHT}`,
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "about:blank",
    ],
    { stdout: "ignore", stderr: "pipe" },
  );

  const log: string[] = [];
  const t0 = Date.now();
  const note = (msg: string) => {
    const line = `[${((Date.now() - t0) / 1000).toFixed(1)}s] ${msg}`;
    log.push(line);
    console.log(line);
  };

  try {
    let wsUrl = "";
    const reader = chrome.stderr.getReader();
    for (let text = ""; !wsUrl; ) {
      const { value, done } = await reader.read();
      if (done) throw new Error(`Chrome exited: ${text}`);
      text += new TextDecoder().decode(value);
      wsUrl = /DevTools listening on (ws:\S+)/.exec(text)?.[1] ?? "";
    }
    reader.releaseLock();

    const cdp = await Cdp.open(wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank", newWindow: true });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Network.enable", {}, sessionId);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId);

    // Record outbound window.open URLs without opening external pages.
    await cdp.send(
      "Page.addScriptToEvaluateOnNewDocument",
      {
        source: `
          window.__openedUrls = [];
          window.open = (url) => { window.__openedUrls.push(String(url)); return null; };
        `,
      },
      sessionId,
    );

    const evalVal = async (expr: string): Promise<any> => {
      const r = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true }, sessionId);
      if (r.exceptionDetails) {
        throw new Error(`Page eval error: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
      }
      return r.result?.value;
    };
    const inspect = () => evalVal(INSPECT_EXPR);
    const shot = async (name: string) => {
      if (!outDir) return;
      const { data } = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
      writeFileSync(join(outDir, `${name}.png`), Buffer.from(data, "base64"));
    };

    const key = (type: string, name: string) => {
      const [vk, code, kk] = KEYS[name]!;
      return cdp.send(
        "Input.dispatchKeyEvent",
        {
          type,
          windowsVirtualKeyCode: vk,
          nativeVirtualKeyCode: vk,
          code,
          key: kk,
          ...(type === "keyDown" && kk.length === 1 ? { text: kk } : {}),
        },
        sessionId,
      );
    };
    const tap = async (name: string, holdMs = 70, afterMs = 180) => {
      await key("keyDown", name);
      await sleep(holdMs);
      await key("keyUp", name);
      await sleep(afterMs);
    };

    // Map 400x300 Hot Throttle coordinates onto the letterboxed canvas element in the site layout.
    const gameToClient = async (gx: number, gy: number): Promise<[number, number]> => {
      const st = await inspect();
      assert(st?.rect && st.rect.width > 0 && st.rect.height > 0, "Canvas not laid out");
      const scale = Math.min(st.rect.width / 400, st.rect.height / 300);
      const offX = (st.rect.width - 400 * scale) * 0.5;
      const offY = (st.rect.height - 300 * scale) * 0.5;
      return [st.rect.left + offX + gx * scale, st.rect.top + offY + gy * scale];
    };

    const clickGame = async (gx: number, gy: number, holdMs = 60, afterMs = 180) => {
      const [x, y] = await gameToClient(gx, gy);
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "none", buttons: 0 }, sessionId);
      await sleep(30);
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 }, sessionId);
      await sleep(holdMs);
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 }, sessionId);
      await sleep(afterMs);
    };

    // 1. Throttled Preloader: verify 30 fps rate and tummy bar growth.
    await cdp.send(
      "Network.emulateNetworkConditions",
      { offline: false, latency: 40, downloadThroughput: 180_000, uploadThroughput: 100_000 },
      sessionId,
    );
    await cdp.send("Page.navigate", { url: `http://localhost:${server.port}/#/hot-throttle` }, sessionId);

    let pre0: any = null;
    for (let i = 0; i < 120; i++) {
      pre0 = await inspect();
      if (pre0) break;
      await sleep(80);
    }
    assert(pre0, "Hot Throttle canvas.__flxHost did not initialize");
    assert(pre0.inPreloader, "Expected game to start in Preloader");
    assert(pre0.frameRate === 30, `Expected Preloader stage.frameRate === 30, got ${pre0.frameRate}`);
    assert(pre0.stageWidth === 800 && pre0.stageHeight === 600, `Unexpected stage size ${pre0.stageWidth}x${pre0.stageHeight}`);
    assert(pre0.color === 0xffffff, `Expected white SWF background 0xffffff, got ${pre0.color}`);

    // Measure Preloader step rate and bar progression over ~1.6 s while still loading.
    const tPreStart = performance.now();
    const sPreStart = pre0.steps;
    const bgPreStart = pre0.bgY;
    const barSamples: { loaded: number; total: number; height: number; frameRate: number }[] = [];
    for (let i = 0; i < 8; i++) {
      await sleep(200);
      const s = await inspect();
      if (s && s.inPreloader) {
        barSamples.push({
          loaded: s.bytesLoaded ?? 0,
          total: s.bytesTotal ?? 0,
          height: s.tummyH ?? 0,
          frameRate: s.frameRate,
        });
      }
      if (i === 2) await shot("01-preloader-loading");
    }
    const pre1 = await inspect();
    const preElapsedSec = (performance.now() - tPreStart) / 1000;
    const preFps = (pre1.steps - sPreStart) / preElapsedSec;
    const bgSpeed = bgPreStart !== null && pre1.bgY !== null ? (pre1.bgY - bgPreStart) / preElapsedSec : null;
    note(
      `preloader timing: rate=${preFps.toFixed(1)} steps/s (stage.frameRate=${pre1.frameRate}), bgSpeed=${bgSpeed?.toFixed(1)} px/s (expected ~24.6), samples=${JSON.stringify(barSamples.map((b) => Math.round(b.height * 10) / 10))}`,
    );
    assert(pre1.frameRate === 30, `Preloader stage.frameRate drifted to ${pre1.frameRate}`);
    assert(preFps >= 20 && preFps <= 36, `Expected Preloader ~30 steps/s, measured ${preFps.toFixed(1)}`);
    assert(barSamples.length >= 2, "Expected multiple Preloader samples");
    for (let i = 1; i < barSamples.length; i++) {
      assert(barSamples[i]!.height >= barSamples[i - 1]!.height - 0.01, "Preloader tummy bar decreased");
      assert(barSamples[i]!.frameRate === 30, `Preloader sample frameRate was ${barSamples[i]!.frameRate}`);
    }
    assert(barSamples[barSamples.length - 1]!.height > barSamples[0]!.height, "Preloader tummy bar did not grow while loading");

    // Lift throttle so remaining assets finish loading and CLICK TO PLAY appears.
    await cdp.send(
      "Network.emulateNetworkConditions",
      { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
      sessionId,
    );
    let preDone: any = null;
    for (let i = 0; i < 200; i++) {
      const s = await inspect();
      if (s?.doneLoading && s?.playVisible && s?.moreVisible) {
        preDone = s;
        break;
      }
      await sleep(100);
    }
    assert(preDone, "Preloader never reached CLICK TO PLAY");
    assert(preDone.frameRate === 30, `Expected stage.frameRate === 30 at CLICK TO PLAY, got ${preDone.frameRate}`);
    await sleep(800); // wait for 0.7 s moreGamesButton tween to finish
    await shot("02-preloader-ready");

    const mp3Responses = cdp.events.filter(
      (e) => e.sessionId === sessionId && e.method === "Network.responseReceived" && String(e.params?.response?.url ?? "").endsWith(".mp3"),
    ).length;
    note(`preloader ready: loaded=${preDone.bytesLoaded}/${preDone.bytesTotal} mp3Responses=${mp3Responses}`);
    assert(mp3Responses === 48, `Expected 48 deduplicated MP3 responses during preloader, got ${mp3Responses}`);

    // Click MORE GAMES on Preloader (moreGamesButton at y=278).
    await clickGame(200, 285);
    const urlsAfterPreMore: string[] = await evalVal("window.__openedUrls");
    assert(urlsAfterPreMore.some((u) => u.includes("splashscreen")), `Preloader MORE GAMES did not fire: ${JSON.stringify(urlsAfterPreMore)}`);

    // 2. Click CLICK TO PLAY (y=245) by mouse -> enters MenuState at 60 fps.
    await clickGame(200, 250, 80, 400);
    let menuSt = await inspect();
    for (let i = 0; i < 30 && menuSt?.state !== "MenuState"; i++) {
      await sleep(100);
      menuSt = await inspect();
    }
    assert(menuSt?.state === "MenuState", `Expected MenuState after CLICK TO PLAY, got ${menuSt?.state}`);
    assert(menuSt.frameRate === 60, `Expected FlxGame stage.frameRate === 60, got ${menuSt.frameRate}`);

    // Verify 60 steps/s in MenuState.
    const t60 = performance.now();
    const s60 = menuSt.steps;
    await sleep(1000);
    const menuSt2 = await inspect();
    const gameFps = (menuSt2.steps - s60) / ((performance.now() - t60) / 1000);
    note(`MenuState timing: rate=${gameFps.toFixed(1)} steps/s (stage.frameRate=${menuSt2.frameRate})`);
    assert(gameFps >= 45 && gameFps <= 66, `Expected MenuState ~60 steps/s, measured ${gameFps.toFixed(1)}`);

    // Verify pause (blur) drops stage.frameRate to 10 and focus restores 60.
    await evalVal("window.dispatchEvent(new Event('blur'))");
    await sleep(250);
    const pausedSt = await inspect();
    assert(pausedSt.paused === true && pausedSt.frameRate === 10, `Expected paused @ 10 fps on blur, got ${JSON.stringify(pausedSt)}`);
    await evalVal("window.dispatchEvent(new Event('focus'))");
    await sleep(250);
    const resumedSt = await inspect();
    assert(resumedSt.paused === false && resumedSt.frameRate === 60, `Expected resumed @ 60 fps on focus, got ${JSON.stringify(resumedSt)}`);
    note(`pause/resume frameRate verified: 60 -> ${pausedSt.frameRate} -> ${resumedSt.frameRate}`);

    // Skip splash -> title -> mode select -> Tournament -> CityIntroCutscene.
    for (let i = 0; i < 3; i++) {
      await tap("KeyX", 60, 450);
    }
    await sleep(400);
    const afterMenu = await inspect();
    note(`after menu X taps: state=${afterMenu?.state}`);
    assert(afterMenu?.state === "CityIntroCutscene", `Expected CityIntroCutscene, got ${afterMenu?.state}`);
    await shot("03-cutscene");

    // Click MORE GAMES FlxButton in CityIntroCutscene (302, 15).
    await clickGame(330, 22);
    const urlsAfterCutscene: string[] = await evalVal("window.__openedUrls");
    assert(urlsAfterCutscene.some((u) => u.includes("_cinema")), `Cutscene MORE GAMES did not fire: ${JSON.stringify(urlsAfterCutscene)}`);

    // Advance CityIntroCutscene -> CityIntroCutsceneTwo -> PlayState purely by mouse clicks.
    const seenCutscenes = new Set<string>([afterMenu.state]);
    for (let i = 0; i < 160; i++) {
      const st = await inspect();
      if (st?.state) seenCutscenes.add(st.state);
      if (st?.state === "PlayState") break;
      await clickGame(120, 180, 40, 160);
    }
    assert(seenCutscenes.has("CityIntroCutsceneTwo"), `Did not observe CityIntroCutsceneTwo (${[...seenCutscenes].join(", ")})`);
    assert((await inspect())?.state === "PlayState", "Did not reach PlayState by mouse clicks");
    note(`cutscenes traversed by mouse: ${[...seenCutscenes].join(" -> ")}`);
    await shot("04-race-start");

    // Click MORE GAMES FlxButton in PlayState (centered at x=198, y=285).
    await clickGame(198, 290);
    const urlsAfterRaceBtn: string[] = await evalVal("window.__openedUrls");
    assert(urlsAfterRaceBtn.some((u) => u.includes("_gameplay")), `PlayState MORE GAMES did not fire: ${JSON.stringify(urlsAfterRaceBtn)}`);

    // 3. Complete all 4 laps of Justice City using real key events.
    const held = new Set<string>();
    const lapsSeen = new Set<number>();
    const raceStart = Date.now();
    let lastLap = -1;
    while (Date.now() - raceStart < 240_000) {
      const st = await inspect();
      if (st?.state !== "PlayState") break;
      const v = await evalVal(BOT_EXPR);
      if (typeof v?.lap === "number" && v.lap !== lastLap) {
        lapsSeen.add(v.lap);
        lastLap = v.lap;
        note(`race lap ${v.lap}/${v.laps} pos=[${v.x},${v.y}]`);
        if (v.lap === 2) await shot("05-race-lap2");
      }
      const want = new Set<string>(v?.keys ?? []);
      for (const k of [...held]) {
        if (!want.has(k)) {
          await key("keyUp", k);
          held.delete(k);
        }
      }
      for (const k of want) {
        if (!held.has(k)) {
          await key("keyDown", k);
          held.add(k);
        }
      }
      await sleep(30);
    }
    for (const k of held) await key("keyUp", k);

    const postRace = await inspect();
    note(`race finished in ${((Date.now() - raceStart) / 1000).toFixed(1)}s: laps=${JSON.stringify([...lapsSeen])}, nextState=${postRace?.state}`);
    assert(lapsSeen.has(1) && lapsSeen.has(4), `Expected laps 1..4 completed, saw ${JSON.stringify([...lapsSeen])}`);
    assert(postRace?.state === "CityOutroCutscene", `Expected CityOutroCutscene after race, got ${postRace?.state}`);
    await shot("06-outro");

    // 4. Advance CityOutroCutscene by mouse -> PodiumState -> RankingState -> UpgradeState,
    // clicking each screen's MORE GAMES FlxButton along the way.
    const postStates: string[] = [postRace.state];
    const clickedMore = new Set<string>();
    for (let i = 0; i < 160; i++) {
      const st = await inspect();
      const name = st?.state ?? "";
      if (name && postStates[postStates.length - 1] !== name) {
        postStates.push(name);
        note(`post-race state: ${name}`);
        await shot(`07-post-${postStates.length}-${name}`);
      }
      if (name === "CityOutroCutscene") {
        await clickGame(200, 180, 50, 200);
        continue;
      }
      if (name === "PodiumState") {
        if (!clickedMore.has("PodiumState")) {
          clickedMore.add("PodiumState");
          await sleep(250);
          await clickGame(340, 281, 60, 200);
        }
        // PodiumState.as:163 advances on FlxG.keys.pressedAnyKey().
        await tap("KeyX", 60, 250);
        continue;
      }
      if (name === "RankingState") {
        if (!st.displayedStandings) {
          await sleep(250);
          continue;
        }
        if (!clickedMore.has("RankingState")) {
          clickedMore.add("RankingState");
          await clickGame(200, 286, 60, 200);
        }
        // RankingState.as:179 advances on FlxG.keys.pressedAnyKey().
        await tap("KeyX", 60, 250);
        continue;
      }
      if (name === "UpgradeState") {
        await sleep(250);
        await clickGame(200, 268, 60, 200);
        break;
      }
      await sleep(200);
    }
    note(`post-race states reached: ${postStates.join(" -> ")}`);
    assert(postStates.includes("CityOutroCutscene"), "Missing CityOutroCutscene");
    assert(postStates.includes("PodiumState"), "Missing PodiumState");
    assert(postStates.includes("RankingState"), "Missing RankingState");
    assert(postStates.includes("UpgradeState"), "Missing UpgradeState");
    const urlsAfterResults: string[] = await evalVal("window.__openedUrls");
    assert(urlsAfterResults.some((u) => u.includes("_levelcomplete")), `Podium MORE GAMES did not fire: ${JSON.stringify(urlsAfterResults)}`);
    assert(urlsAfterResults.some((u) => u.includes("_scores")), `Ranking MORE GAMES did not fire: ${JSON.stringify(urlsAfterResults)}`);
    assert(urlsAfterResults.some((u) => u.includes("_upgrades")), `Upgrade MORE GAMES did not fire: ${JSON.stringify(urlsAfterResults)}`);

    // Verify 0 post-preloader MP3 requests occurred.
    const mp3AfterAll = cdp.events.filter(
      (e) => e.sessionId === sessionId && e.method === "Network.requestWillBeSent" && String(e.params?.request?.url ?? "").endsWith(".mp3"),
    ).length;
    assert(mp3AfterAll === 48, `Expected 48 total MP3 requests (0 after preloader), got ${mp3AfterAll}`);

    // 5. Assert 0 page errors, 0 console errors, 0 asset 404s.
    const errors: string[] = [];
    for (const e of cdp.events) {
      if (e.sessionId !== sessionId) continue;
      if (e.method === "Runtime.exceptionThrown") {
        errors.push(`exception: ${e.params.exceptionDetails?.exception?.description ?? e.params.exceptionDetails?.text}`);
      }
      if (e.method === "Runtime.consoleAPICalled" && e.params.type === "error") {
        errors.push(`console.error: ${e.params.args.map((a: any) => a.description ?? a.value).join(" ")}`);
      }
      if (e.method === "Network.responseReceived" && e.params.response?.status >= 400) {
        const url = String(e.params.response.url ?? "");
        if (!url.endsWith("/favicon.ico")) {
          errors.push(`HTTP ${e.params.response.status}: ${url}`);
        }
      }
    }
    const domErr = await evalVal("[...document.querySelectorAll('pre, .failure')].map((e) => e.textContent).join(' ')");
    if (domErr) errors.push(`DOM error: ${domErr}`);

    const allUrls: string[] = await evalVal("window.__openedUrls");
    note(`opened URLs: ${JSON.stringify(allUrls)}`);
    assert(errors.length === 0, `Browser errors:\n${errors.join("\n")}`);
    note("HOT THROTTLE BROWSER CHECK PASSED");
    await cdp.send("Target.closeTarget", { targetId });
  } finally {
    if (outDir) writeFileSync(join(outDir, "log.txt"), log.join("\n") + "\n");
    chrome.kill();
    server.stop(true);
    await chrome.exited;
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  await main();
}
