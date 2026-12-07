import { bootFlixel, type RunningFlixelGame } from "@cactusquid/flixel/web";
import { GameData, Preloader, registerAllClasses } from "./generated/index.ts";

export interface BootHotThrottleOptions {
  canvas: HTMLCanvasElement;
  packUrl: string;
}

export async function bootHotThrottle(opts: BootHotThrottleOptions): Promise<RunningFlixelGame> {
  registerAllClasses();
  GameData.fromPreloader = true;
  GameData.skipCutscenes = false;
  GameData.Tracks = null;
  return bootFlixel({
    canvas: opts.canvas,
    packUrl: opts.packUrl,
    GameCtor: Preloader,
    width: 400,
    height: 300,
    zoom: 2,
    frameRate: Preloader.SWF_META.frameRate,
    backgroundColor: Preloader.SWF_META.backgroundColor,
    storagePrefix: "cactusquid:hot-throttle",
  });
}
