// Browser verification for Hot Throttle against the built site (`dist/`):
// 1. Throttled Preloader: verifies stage.frameRate === 30, measures ~30 steps/s, verifies
//    tummy loading bar grows monotonically with bytesLoaded/bytesTotal, and verifies all 48 MP3s
//    load before CLICK TO PLAY appears.
// 2. Clicks MORE GAMES and CLICK TO PLAY by mouse; verifies stage.frameRate switches 30 -> 60,
//    measures ~60 steps/s in MenuState, verifies blur/pause drops stage.frameRate to 10 and
//    focus/resume restores 60.
// 3. Starts Tournament and plays the entire 5-track championship by real CDP key and mouse input:
//    - Track 1 (City): CityIntroCutscene -> CityIntroCutsceneTwo (by mouse) -> PlayState (4 laps)
//      -> CityOutroCutscene (by mouse) -> PodiumState -> RankingState -> UpgradeState (buys HEAD upgrade)
//    - Track 2 (Junkyard): JunkyardIntroCutscene -> PlayState (4 laps, with bought upgrade active)
//      -> JunkyardCutscene -> PodiumState -> RankingState -> UpgradeState (verifies upgrade persisted)
//    - Track 3 (Beach): BeachCutscene -> PlayState (4 laps) -> BeachOutroCutscene -> PodiumState
//      -> RankingState (verifies top-3 qualification) -> UpgradeState
//    - Track 4 (Facility): FacilityCutscene -> PlayState (4 laps) -> FacilityOutroCutscene
//      -> PodiumState -> RankingState -> UpgradeState
//    - Track 5 (Forest): ForestIntroCutscene -> PlayState (4 laps) -> ForestOutroCutscene
//      -> PodiumState -> RankingState
//    - Ending: WinCutscene1 -> WinCutscene2 -> WinCutscene3 ("YOU ARE A REAL CAR.") -> MenuState
//    - Persisted save in localStorage verified for all 5 tracks.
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

const CHAMPIONSHIP_TRACKS: { name: string; intro: string[]; outro: string }[] = [
  { name: "City", intro: ["CityIntroCutscene", "CityIntroCutsceneTwo"], outro: "CityOutroCutscene" },
  { name: "Junkyard", intro: ["JunkyardIntroCutscene"], outro: "JunkyardCutscene" },
  { name: "Beach", intro: ["BeachCutscene"], outro: "BeachOutroCutscene" },
  { name: "Facility", intro: ["FacilityCutscene"], outro: "FacilityOutroCutscene" },
  { name: "Forest", intro: ["ForestIntroCutscene"], outro: "ForestOutroCutscene" },
];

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
  const rn = st?.runner;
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
    menuSelection: typeof st?.menuSelection === "number" ? st.menuSelection : null,
    displayedStandings: Boolean(st?.displayedStandings),
    playerRank: typeof st?.playerRank === "number" ? st.playerRank : null,
    headState: typeof st?.headState === "number" ? st.headState : null,
    shouldersState: typeof st?.shouldersState === "number" ? st.shouldersState : null,
    legState: typeof st?.legState === "number" ? st.legState : null,
    costText: typeof st?.costText?.text === "string" ? st.costText.text : null,
    scoreText: typeof st?.scoreValue?.text === "string" ? st.scoreValue.text : null,
    endingText: typeof st?.endingText?.text === "string" ? st.endingText.text : null,
    endingAlpha: typeof st?.endingText?.alpha === "number" ? st.endingText.alpha : null,
    winState: typeof st?.state === "number" ? st.state : null,
    runner: rn ? {
      start: Boolean(rn.start),
      lap: typeof rn.currentLap === "number" ? rn.currentLap : null,
      laps: typeof rn.raceLaps === "number" ? rn.raceLaps : null,
      position: typeof rn.position === "number" ? rn.position : null,
      bestLapTime: typeof rn.bestLapTime === "number" ? rn.bestLapTime : null,
      totalTime: typeof rn.totalTime === "number" ? rn.totalTime : null,
      runLevel: typeof rn.run_level === "number" ? rn.run_level : null,
      x: Math.round(rn.x),
      y: Math.round(rn.y),
    } : null,
    rect: { left: r.left, top: r.top, width: r.width, height: r.height },
  };
})()`;

// Closed-loop racing bot reading only live PlayState telemetry (never mutating game state).
const BOT_EXPR = `(() => {
  const c = document.querySelector("canvas");
  const h = c && c.__flxHost;
  const g = h?.game;
  const fg = g && "_state" in g ? g : (g?.children ?? []).find((ch) => ch && "_state" in ch);
  const ps = fg?._state;
  const clsName = (obj) => {
    if (!obj || !obj.constructor) return null;
    const s = String(obj.constructor);
    const m = /^\\[class (.+)\\]$/.exec(s);
    return m ? m[1] : (obj.constructor.name || null);
  };
  const state = clsName(ps);
  if (state !== "PlayState") return { state, keys: [] };
  const r = ps?.runner;
  const stepNow = h?.steps ?? 0;
  const b = (window.__htBot ??= { aim: null, checkStep: stepNow, cx: 0, cy: 0, evadeUntil: 0, sign: 1, phase: 0, lastThrowStep: -99 });
  if (!r || !r.start) return { state, keys: [], wait: true, lap: r?.currentLap ?? null, laps: r?.raceLaps ?? null, position: r?.position ?? null, bestLap: r?.bestLapTime ?? null, scoreText: ps?.scoreValue?.text ?? null };
  if (r.currentLap > r.raceLaps) return { state, keys: [], lap: r.currentLap, laps: r.raceLaps, position: r.position, bestLap: r.bestLapTime, totalTime: r.totalTime, scoreText: ps?.scoreValue?.text ?? null, done: true };
  const wps = r.waypoints;
  if (b.aim === null) b.aim = r.target_waypoint_id ?? 0;
  const prev = wps[(b.aim - 1 + wps.length) % wps.length];
  const seg = Math.hypot(wps[b.aim].x - prev.x, wps[b.aim].y - prev.y);
  const reach = Math.max(60, Math.min(115, seg * 0.38));
  if (Math.hypot(wps[b.aim].x - r.x, wps[b.aim].y - r.y) < reach) b.aim = (b.aim + 1) % wps.length;
  const t = wps[b.aim];
  const dx = t.x - r.x, dy = t.y - r.y, dist = Math.hypot(dx, dy) || 1;
  if (stepNow >= b.evadeUntil && stepNow - b.checkStep >= 18) {
    if (Math.hypot(r.x - b.cx, r.y - b.cy) < 18) {
      b.evadeUntil = stepNow + (b.phase > 0 ? 26 : 18);
      b.phase = (b.phase + 1) % 3;
      if (b.phase === 1) b.sign = -b.sign;
    } else b.phase = 0;
    b.checkStep = stepNow;
    b.cx = r.x;
    b.cy = r.y;
  }
  let sx, sy;
  if (stepNow < b.evadeUntil) {
    const px = (-dy / dist) * b.sign, py = (dx / dist) * b.sign;
    const back = b.phase === 2 ? -0.6 : -0.25;
    sx = px + (dx / dist) * back;
    sy = py + (dy / dist) * back;
  } else {
    const sp = Math.max(180, (4 + r.run_level) * 40);
    sx = (dx / dist) * sp - r.velocity.x * 0.55;
    sy = (dy / dist) * sp - r.velocity.y * 0.55;
    const rcx = r.x + r.width * 0.5, rcy = r.y + r.height * 0.5;
    const env = ps.environment?.members;
    if (env) {
      for (const o of env) {
        if (!o || !o.exists) continue;
        const nx = Math.max(o.x, Math.min(rcx, o.x + o.width));
        const ny = Math.max(o.y, Math.min(rcy, o.y + o.height));
        const ox = rcx - nx, oy = rcy - ny, d2 = ox * ox + oy * oy;
        if (d2 > 0.25 && d2 < 1296) {
          const d = Math.sqrt(d2), p = ((36 - d) / 36) * 280;
          sx += (ox / d) * p;
          sy += (oy / d) * p;
        }
      }
    }
    const obs = ps.obstacles?.members;
    if (obs) {
      for (const o of obs) {
        if (!o || !o.exists || o.obstacleType === 1 || o.obstacleType === 2) continue;
        const ox = rcx - (o.x + o.width * 0.5), oy = rcy - (o.y + o.height * 0.5), d2 = ox * ox + oy * oy;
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
  if (sx / m > 0.25) keys.push("ArrowRight");
  else if (sx / m < -0.25) keys.push("ArrowLeft");
  if (sy / m > 0.25) keys.push("ArrowDown");
  else if (sy / m < -0.25) keys.push("ArrowUp");
  let throwItem = false;
  const itemFrame = r.inventory?.itemDisplay?.[0]?.frame ?? 0;
  if ((itemFrame === 2 || itemFrame === 4) && stepNow - b.lastThrowStep >= 15) {
    const racers = ps.racers?.members;
    if (racers) {
      for (const o of racers) {
        if (!o || o === r) continue;
        const rx = o.x - r.x, ry = o.y - r.y, d = Math.hypot(rx, ry);
        if (d > 10 && d < 260 && rx * Math.cos(r.move_angle) + ry * Math.sin(r.move_angle) > d * 0.7) {
          throwItem = true;
          b.lastThrowStep = stepNow;
          break;
        }
      }
    }
  }
  return {
    state,
    keys,
    throwItem,
    lap: r.currentLap,
    laps: r.raceLaps,
    position: r.position,
    bestLap: r.bestLapTime,
    totalTime: r.totalTime,
    scoreText: ps?.scoreValue?.text ?? null,
    x: Math.round(r.x),
    y: Math.round(r.y),
  };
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
    const tap = async (name: string, holdMs = 55, afterMs = 130) => {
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

    const clickGame = async (gx: number, gy: number, holdMs = 50, afterMs = 140) => {
      const [x, y] = await gameToClient(gx, gy);
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "none", buttons: 0 }, sessionId);
      await sleep(25);
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 }, sessionId);
      await sleep(holdMs);
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 }, sessionId);
      await sleep(afterMs);
    };

    const advanceCutsceneByKey = async (expectedState: string, timeoutMs = 45_000): Promise<string> => {
      const st0 = await inspect();
      assert(st0?.state === expectedState, `Expected cutscene ${expectedState}, got ${st0?.state}`);
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const st = await inspect();
        if (st?.state !== expectedState) return st?.state ?? "";
        await tap("KeyX", 40, 95);
      }
      throw new Error(`Timed out in cutscene ${expectedState}`);
    };

    const driveRace = async (trackIdx: number, trackName: string, expectedOutro: string) => {
      await evalVal("window.__htBot = null");
      const held = new Set<string>();
      const lapsSeen = new Set<number>();
      const raceStart = Date.now();
      let lastLap = -1;
      let lastPosition = 9;
      let lastBestLap = 9999;
      let startScore = -1;
      let endScore = -1;
      const parseScore = (txt: string | null) => (txt ? Number(txt.replace(/,/g, "")) : -1);

      while (Date.now() - raceStart < 180_000) {
        const v = await evalVal(BOT_EXPR);
        if (v?.state !== "PlayState") break;
        const sc = parseScore(v?.scoreText ?? null);
        if (sc >= 0) {
          if (startScore < 0) startScore = sc;
          endScore = sc;
        }
        if (typeof v?.position === "number") lastPosition = v.position;
        if (typeof v?.bestLap === "number" && v.bestLap < 9999) lastBestLap = v.bestLap;
        if (typeof v?.lap === "number" && v.lap !== lastLap) {
          lapsSeen.add(v.lap);
          lastLap = v.lap;
          note(`track ${trackIdx + 1} (${trackName}) lap ${v.lap}/${v.laps} pos=${v.position} posXY=[${v.x},${v.y}]`);
          if (v.lap === 2) await shot(`track${trackIdx + 1}-${trackName.toLowerCase()}-lap2`);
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
        if (v?.throwItem) {
          await key("keyDown", "KeyX");
          await sleep(20);
          await key("keyUp", "KeyX");
        }
        await sleep(16);
      }
      for (const k of held) await key("keyUp", k);

      const postRace = await inspect();
      const elapsedSec = (Date.now() - raceStart) / 1000;
      note(
        `track ${trackIdx + 1} (${trackName}) finished in ${elapsedSec.toFixed(1)}s: laps=${JSON.stringify([...lapsSeen])}, pos=${lastPosition}, bestLap=${lastBestLap.toFixed(2)}s, score=${startScore}->${endScore}, nextState=${postRace?.state}`,
      );
      assert(lapsSeen.has(1) && lapsSeen.has(4), `Track ${trackName}: expected laps 1..4 completed, saw ${JSON.stringify([...lapsSeen])}`);
      assert(postRace?.state === expectedOutro, `Track ${trackName}: expected ${expectedOutro} after race, got ${postRace?.state}`);
      assert(lastBestLap > 5 && lastBestLap < 120, `Track ${trackName}: unexpected bestLap ${lastBestLap}`);
      assert(lastPosition >= 1 && lastPosition <= 9, `Track ${trackName}: unexpected position ${lastPosition}`);
      return { position: lastPosition, bestLap: lastBestLap, startScore, endScore };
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
    await clickGame(200, 250, 80, 350);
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
      await tap("KeyX", 60, 420);
    }
    await sleep(350);
    const afterMenu = await inspect();
    note(`after menu X taps: state=${afterMenu?.state}`);
    assert(afterMenu?.state === "CityIntroCutscene", `Expected CityIntroCutscene, got ${afterMenu?.state}`);
    await shot("03-cutscene-city-intro");

    // Click MORE GAMES FlxButton in CityIntroCutscene (302, 15).
    await clickGame(330, 22);
    const urlsAfterCutscene: string[] = await evalVal("window.__openedUrls");
    assert(urlsAfterCutscene.some((u) => u.includes("_cinema")), `Cutscene MORE GAMES did not fire: ${JSON.stringify(urlsAfterCutscene)}`);

    // 3. Play the entire 5-track Championship by real key and mouse input.
    const statesReached: string[] = ["Preloader", "MenuState", "CityIntroCutscene"];
    const recordState = (s: string) => {
      if (s && statesReached[statesReached.length - 1] !== s) statesReached.push(s);
    };
    const recordedPositions: number[] = [];
    const recordedBestLaps: number[] = [];
    let boughtHeadLevel = 0;

    for (let i = 0; i < CHAMPIONSHIP_TRACKS.length; i++) {
      const track = CHAMPIONSHIP_TRACKS[i]!;
      if (i === 0) {
        // Track 1 intro cutscenes: traverse purely by mouse clicks to verify mouse cutscene advancement.
        const seenCutscenes = new Set<string>(["CityIntroCutscene"]);
        for (let k = 0; k < 220; k++) {
          const st = await inspect();
          if (st?.state) {
            seenCutscenes.add(st.state);
            recordState(st.state);
          }
          if (st?.state === "PlayState") break;
          await clickGame(120, 180, 35, 110);
        }
        assert(seenCutscenes.has("CityIntroCutsceneTwo"), `Did not observe CityIntroCutsceneTwo (${[...seenCutscenes].join(", ")})`);
        assert((await inspect())?.state === "PlayState", "Did not reach Track 1 PlayState by mouse clicks");
        note(`track 1 intro cutscenes traversed by mouse: ${[...seenCutscenes].join(" -> ")}`);
        await shot("04-track1-race-start");

        // Click MORE GAMES FlxButton in PlayState (centered at x=198, y=285).
        await clickGame(198, 290);
        const urlsAfterRaceBtn: string[] = await evalVal("window.__openedUrls");
        assert(urlsAfterRaceBtn.some((u) => u.includes("_gameplay")), `PlayState MORE GAMES did not fire: ${JSON.stringify(urlsAfterRaceBtn)}`);
      } else {
        for (const introState of track.intro) {
          recordState(introState);
          const next = await advanceCutsceneByKey(introState);
          recordState(next);
          note(`track ${i + 1} (${track.name}) intro ${introState} -> ${next}`);
        }
        assert((await inspect())?.state === "PlayState", `Expected PlayState for track ${track.name}`);
      }

      // Race all 4 laps of this track by real CDP key events.
      const race = await driveRace(i, track.name, track.outro);
      recordedPositions.push(race.position);
      recordedBestLaps.push(race.bestLap);
      recordState(track.outro);

      // On Track 2, verify that the HEAD upgrade bought after Track 1 is active and score increases during the race.
      if (i === 1) {
        assert(boughtHeadLevel >= 1, "Expected HEAD upgrade bought before Track 2");
        assert(race.endScore > race.startScore, `Expected score to increase on Track 2 with HEAD upgrade (${race.startScore} -> ${race.endScore})`);
      }

      // Advance outro cutscene -> PodiumState.
      if (i === 0) {
        await shot("05-track1-outro");
        for (let k = 0; k < 220; k++) {
          const st = await inspect();
          if (st?.state !== track.outro) break;
          await clickGame(200, 180, 35, 110);
        }
      } else {
        await advanceCutsceneByKey(track.outro);
      }

      const podiumSt = await inspect();
      assert(podiumSt?.state === "PodiumState", `Track ${track.name}: expected PodiumState, got ${podiumSt?.state}`);
      recordState("PodiumState");
      if (i === 0) {
        await sleep(250);
        await clickGame(340, 281, 50, 150);
        const urlsPodium: string[] = await evalVal("window.__openedUrls");
        assert(urlsPodium.some((u) => u.includes("_levelcomplete")), `Podium MORE GAMES did not fire: ${JSON.stringify(urlsPodium)}`);
      }
      for (let k = 0; k < 80; k++) {
        const st = await inspect();
        if (st?.state !== "PodiumState") break;
        await tap("KeyX", 45, 120);
      }

      // RankingState: wait for displayedStandings.
      const rankSt0 = await inspect();
      assert(rankSt0?.state === "RankingState", `Track ${track.name}: expected RankingState, got ${rankSt0?.state}`);
      recordState("RankingState");
      let rankSt = rankSt0;
      for (let k = 0; k < 100 && rankSt?.state === "RankingState" && !rankSt.displayedStandings; k++) {
        await sleep(150);
        rankSt = await inspect();
      }
      assert(rankSt?.displayedStandings, `Track ${track.name}: RankingState never displayed standings`);
      note(`track ${i + 1} (${track.name}) RankingState: playerRank=${rankSt.playerRank}`);

      if (i === 0) {
        await clickGame(200, 286, 50, 150);
        const urlsRank: string[] = await evalVal("window.__openedUrls");
        assert(urlsRank.some((u) => u.includes("_scores")), `Ranking MORE GAMES did not fire: ${JSON.stringify(urlsRank)}`);
      }
      if (i >= 2) {
        assert(
          typeof rankSt.playerRank === "number" && rankSt.playerRank <= 3,
          `Must stay in top 3 after Track ${i + 1} (${track.name}) to advance in the championship (got rank ${rankSt.playerRank})`,
        );
      }
      for (let k = 0; k < 80; k++) {
        const st = await inspect();
        if (st?.state !== "RankingState") break;
        await tap("KeyX", 45, 120);
      }

      // UpgradeState after Tracks 1..4 (Tracks 1..4 -> UpgradeState; Track 5 -> WinCutscene1).
      if (i < CHAMPIONSHIP_TRACKS.length - 1) {
        const upg0 = await inspect();
        assert(upg0?.state === "UpgradeState", `Track ${track.name}: expected UpgradeState, got ${upg0?.state}`);
        recordState("UpgradeState");
        await sleep(200);

        if (i === 0) {
          await shot("06-upgrade-before-buy");
          await clickGame(200, 268, 50, 150);
          const urlsUpg: string[] = await evalVal("window.__openedUrls");
          assert(urlsUpg.some((u) => u.includes("_upgrades")), `Upgrade MORE GAMES did not fire: ${JSON.stringify(urlsUpg)}`);
          assert(upg0.headState === 0, `Expected initial headState === 0 on Track 1 UpgradeState, got ${upg0.headState}`);
          // Buy HEAD upgrade on slot 0 (menuSelection === 0).
          await tap("KeyX", 50, 150);
          const upgAfter = await inspect();
          assert(
            typeof upgAfter?.headState === "number" && upgAfter.headState === 1,
            `Expected HEAD upgrade to raise headState 0 -> 1, got ${upgAfter?.headState} (${upgAfter?.costText})`,
          );
          boughtHeadLevel = upgAfter.headState;
          note(`upgrade bought on Track 1 UpgradeState: headState 0 -> ${boughtHeadLevel} (${upgAfter.costText})`);
          await shot("07-upgrade-after-buy");
        } else {
          // Verify previous HEAD upgrade persisted in GameData across the track just raced.
          assert(
            typeof upg0.headState === "number" && upg0.headState >= boughtHeadLevel,
            `Expected persisted headState >= ${boughtHeadLevel} on Track ${i + 1} UpgradeState, got ${upg0.headState}`,
          );
          // Buy another HEAD upgrade if affordable (up to max 3).
          if (upg0.headState < 3) {
            await tap("KeyX", 50, 120);
            const upgAfter = await inspect();
            if (typeof upgAfter?.headState === "number" && upgAfter.headState > boughtHeadLevel) {
              boughtHeadLevel = upgAfter.headState;
              note(`upgrade bought on Track ${i + 1} UpgradeState: headState -> ${boughtHeadLevel}`);
            }
          }
        }

        // Navigate down to DONE (menuSelection === 3) and confirm to start next track.
        for (let k = 0; k < 12; k++) {
          const st = await inspect();
          if (st?.state !== "UpgradeState" || st.menuSelection === 3) break;
          await tap("ArrowDown", 45, 100);
        }
        assert((await inspect())?.menuSelection === 3, `Track ${track.name}: could not select DONE on UpgradeState`);
        await tap("KeyX", 50, 180);
      }
    }

    // 4. Championship ending: WinCutscene1 -> WinCutscene2 -> WinCutscene3 -> MenuState.
    for (const winState of ["WinCutscene1", "WinCutscene2"]) {
      recordState(winState);
      const next = await advanceCutsceneByKey(winState);
      recordState(next);
      note(`ending cutscene ${winState} -> ${next}`);
    }
    const win3Start = await inspect();
    assert(win3Start?.state === "WinCutscene3", `Expected WinCutscene3, got ${win3Start?.state}`);
    recordState("WinCutscene3");
    // Wait for WinCutscene3's intro pan + "YOU ARE A REAL CAR." fade-in, then advance to MenuState.
    let sawEndingText = false;
    const win3Deadline = Date.now() + 45_000;
    while (Date.now() < win3Deadline) {
      const st = await inspect();
      if (st?.state !== "WinCutscene3") break;
      if (st.endingText === "YOU ARE A REAL CAR." && typeof st.endingAlpha === "number" && st.endingAlpha > 0.5) {
        if (!sawEndingText) {
          sawEndingText = true;
          note(`WinCutscene3 displayed "${st.endingText}" (state=${st.winState})`);
          await shot("08-ending-win3");
        }
        await tap("KeyX", 50, 150);
      } else {
        await sleep(200);
      }
    }
    assert(sawEndingText, 'WinCutscene3 never showed "YOU ARE A REAL CAR."');
    const finalSt = await inspect();
    assert(finalSt?.state === "MenuState", `Expected MenuState after WinCutscene3, got ${finalSt?.state}`);
    recordState("MenuState");
    await shot("09-final-menu");
    note(`championship completed -> MenuState; positions=${JSON.stringify(recordedPositions)}, headState=${boughtHeadLevel}`);

    // Verify SharedObject save persisted in localStorage for all 5 tracks.
    const saved = await evalVal(`JSON.parse(window.localStorage.getItem("cactusquid:hot-throttle:userData") || "null")`);
    assert(saved && Array.isArray(saved.bestPlaces) && saved.bestPlaces.length === 5, `Unexpected persisted save: ${JSON.stringify(saved)}`);
    for (let i = 0; i < 5; i++) {
      assert(saved.bestPlaces[i] === recordedPositions[i], `Saved bestPlace[${i}] mismatch: ${saved.bestPlaces[i]} vs ${recordedPositions[i]}`);
      assert(saved.bestLaps[i] > 5 && saved.bestLaps[i] < 120, `Saved bestLap[${i}] out of range: ${saved.bestLaps[i]}`);
      assert(saved.bestTimes[i] > 20, `Saved bestTime[${i}] out of range: ${saved.bestTimes[i]}`);
      assert(saved.unlocks[i] === (recordedPositions[i]! <= 3), `Saved unlock[${i}] mismatch: ${saved.unlocks[i]}`);
    }
    note(`localStorage save verified: bestPlaces=${JSON.stringify(saved.bestPlaces)}, unlocks=${JSON.stringify(saved.unlocks)}`);

    // Verify 0 post-preloader MP3 requests occurred across the entire championship.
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
    note(`states reached (${statesReached.length}): ${statesReached.join(" -> ")}`);
    assert(errors.length === 0, `Browser errors:\n${errors.join("\n")}`);
    note("HOT THROTTLE FULL CHAMPIONSHIP BROWSER CHECK PASSED");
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
