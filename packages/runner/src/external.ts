import type { MusicPort } from "./ports.ts";
import { argInt as int, argNum as num, argStr as str, coerceNum, coerceStr, NotImplemented, type Value } from "./values.ts";

interface ExternalDef {
  id: number;
  dllRaw: string;
  dllKey: string;
  fn: string;
  callConv: number;
  resType: number;
  argTypes: number[];
}

interface BgmSong {
  id: number;
  handle: number;
  fname: string;
}

interface JbfmodSlot {
  handle: number;
  name: string;
}

interface SxmsSound {
  handle: number;
  loopCount: number;
}

function normalizeDll(path: string): string {
  const base = path.replace(/\\/g, "/").split("/").pop() ?? path;
  return base.toLowerCase();
}

function normalizeFname(path: string): string {
  return path.replace(/\\/g, "/").toLowerCase();
}

// Coercion helpers matching OpenGMK external_call (`game.rs:2113-2120`): string -> 0, real -> "".

/**
 * Holds external DLL definitions (`external_define`) and dispatches `external_call` to TypeScript
 * implementations for the DLLs shipped with the games (music libraries, online-score DLLs,
 * SurfaceFix). Unknown DLLs or unimplemented functions throw `NotImplemented`.
 */
export class ExternalState {
  private nextId = 1;
  private readonly defs = new Map<number, ExternalDef>();

  // ---- bgm.dll (BASS/BGM) state ----
  private bgmNextSongId = 1;
  private readonly bgmSongs = new Map<number, BgmSong>();
  private readonly bgmByFname = new Map<string, number>();
  private readonly bgmFailedIds = new Map<number, string>();
  private readonly bgmFailedFnames = new Map<string, string>();
  private bgmQuickPlayId = 0;
  private bgmLastError = "";
  private bgmLastAttrType = 1; // 1 = real, 0 = string
  private readonly bgmAttrs = new Map<string, string>();

  // ---- jbfmod.dll (FMOD) state ----
  private readonly jbfmodSlots = new Map<number, JbfmodSlot>();
  private jbfmodCurrentSlot = -1;
  private jbfmodLooping = true;
  private jbfmodSpectrumOpen = false;
  private jbfmodLastErrorCode = 0;
  private jbfmodLastErrorMessage = "";

  // ---- SXMS-3.dll (FMOD Ex) state ----
  private readonly sxmsSounds = new Map<number, SxmsSound>();
  private readonly sxmsChannels = new Map<number, number>();
  private sxmsNextChannel = 0;
  private sxmsSpectrum: number[] = [];

  constructor(private readonly music: MusicPort) {}

  define(dll: string, fn: string, callConv: number, resType: number, argTypes: number[]): number {
    const id = this.nextId++;
    this.defs.set(id, {
      id,
      dllRaw: dll,
      dllKey: normalizeDll(dll),
      fn,
      callConv,
      resType,
      argTypes,
    });
    return id;
  }

  free(dll: string): void {
    const key = normalizeDll(dll);
    for (const [id, def] of this.defs) {
      if (def.dllKey === key) this.defs.delete(id);
    }
    if (key === "bgm.dll") this.bgmClose();
    else if (key === "jbfmod.dll") this.jbfmodClose();
    else if (key === "sxms-3.dll") this.sxmsClose();
  }

  call(id: number, args: Value[]): Value {
    const def = this.defs.get(id);
    if (!def || args.length !== def.argTypes.length) return 0;
    const converted: Value[] = def.argTypes.map((t, i) => (t === 0 ? coerceNum(args[i]) : coerceStr(args[i])));

    switch (def.dllKey) {
      case "bgm.dll":
        return this.callBgm(def.fn, converted);
      case "jbfmod.dll":
        return this.callJbfmod(def.fn, converted);
      case "supersound.dll":
        return this.callSuperSound(def.fn, converted);
      case "sxms-3.dll":
        return this.callSxms(def.fn, converted);
      case "downloaddll.dll":
        return this.callDownloadDll(def.fn);
      case "netread.dll":
        return this.callNetRead(def.fn);
      case "gmsql.dll":
        return this.callGmsql(def.fn);
      case "surfacefix.dll":
        return this.callSurfaceFix(def.fn);
      default:
        throw new NotImplemented(`external_call(${def.dllRaw}, ${def.fn})`);
    }
  }

  // ---- bgm.dll (BASS/BGM) ----------------------------------------------------------------------

  private bgmResolveId(id: number): BgmSong | undefined {
    const target = id === 0 ? this.bgmQuickPlayId : id;
    return target > 0 ? this.bgmSongs.get(target) : undefined;
  }

  private bgmResolveFname(fname: string): BgmSong | undefined {
    const id = this.bgmByFname.get(normalizeFname(fname));
    return id !== undefined ? this.bgmSongs.get(id) : undefined;
  }

  /**
   * Prunes tracks whose asynchronous browser load (fetch, decode, or module player start-up)
   * failed after `bgmLoad` already returned a synchronous song ID.
   *
   * Accepted difference: files absent from the pack fail synchronously in `bgmLoad` (returning `0`
   * so the game's missing-file GML branch runs as in the original DLL), whereas a pack-listed file
   * that fails late over the network or decoder cannot re-run that branch retroactively; the track
   * stays silent and subsequent `bgm.dll` calls see an unloaded/errored handle.
   */
  private bgmPruneFailed(): void {
    for (const [id, song] of this.bgmSongs) {
      if (!this.music.isLoaded(song.handle)) {
        const err = `Failed to load ${song.fname}`;
        this.bgmLastError = err;
        this.bgmFailedIds.set(id, err);
        this.bgmFailedFnames.set(normalizeFname(song.fname), err);
        this.bgmSongs.delete(id);
        const key = normalizeFname(song.fname);
        if (this.bgmByFname.get(key) === id) this.bgmByFname.delete(key);
        if (this.bgmQuickPlayId === id) this.bgmQuickPlayId = 0;
      }
    }
  }

  private bgmLoad(fname: string): number {
    this.bgmFailedFnames.delete(normalizeFname(fname));
    const handle = this.music.load(fname);
    if (handle <= 0) {
      this.bgmLastError = `Failed to load ${fname}`;
      return 0;
    }
    const id = this.bgmNextSongId++;
    this.bgmSongs.set(id, { id, handle, fname });
    this.bgmByFname.set(normalizeFname(fname), id);
    return id;
  }

  private bgmUnloadSong(song: BgmSong | undefined): number {
    if (!song) return 0;
    this.music.unload(song.handle);
    this.bgmSongs.delete(song.id);
    const key = normalizeFname(song.fname);
    if (this.bgmByFname.get(key) === song.id) this.bgmByFname.delete(key);
    if (this.bgmQuickPlayId === song.id) this.bgmQuickPlayId = 0;
    return 1;
  }

  private bgmClose(): void {
    for (const song of this.bgmSongs.values()) this.music.unload(song.handle);
    this.bgmSongs.clear();
    this.bgmByFname.clear();
    this.bgmFailedIds.clear();
    this.bgmFailedFnames.clear();
    this.bgmQuickPlayId = 0;
  }

  private bgmIsPlaying(song: BgmSong | undefined): number {
    if (!song) return 0;
    if (this.music.isPaused(song.handle)) return 2;
    if (this.music.isPlaying(song.handle)) return 1;
    return 0;
  }

  private bgmGetAttr(song: BgmSong | undefined, isGlobal: boolean, attr: string): string {
    const key = attr.toLowerCase();
    if (key === "cvolume" || key === "volume" || key === "gvolume") {
      this.bgmLastAttrType = 1;
      if (isGlobal || !song) return String(Math.round(this.music.getMasterVolume() * 100));
      return String(Math.round(this.music.getVolume(song.handle) * 100));
    }
    if (key === "pan") {
      this.bgmLastAttrType = 1;
      return String(song ? Math.round(this.music.getPan(song.handle) * 100) : 0);
    }
    if (key === "freq") {
      this.bgmLastAttrType = 1;
      return String(song ? Math.round(this.music.getFrequency(song.handle)) : 44100);
    }
    this.bgmLastAttrType = 1;
    return this.bgmAttrs.get(`${song?.id ?? 0}:${key}`) ?? "0";
  }

  private bgmSetAttr(song: BgmSong | undefined, isGlobal: boolean, attr: string, value: string): number {
    const key = attr.toLowerCase();
    const v = Number(value);
    if (key === "cvolume" || key === "volume" || key === "gvolume") {
      const norm = Number.isFinite(v) ? v / 100 : 1;
      if (isGlobal || !song) this.music.setMasterVolume(norm);
      else this.music.setVolume(song.handle, norm);
      return 1;
    }
    if (key === "pan" && song && Number.isFinite(v)) {
      this.music.setPan(song.handle, v / 100);
      return 1;
    }
    if (key === "freq" && song && Number.isFinite(v)) {
      this.music.setFrequency(song.handle, v);
      return 1;
    }
    if ((key === "pos" || key === "position") && song && Number.isFinite(v)) {
      this.music.setPosition(song.handle, v);
      return 1;
    }
    if (key === "order" && song && Number.isFinite(v)) {
      this.music.setOrder(song.handle, v);
      return 1;
    }
    this.bgmAttrs.set(`${song?.id ?? 0}:${key}`, value);
    return 1;
  }

  private callBgm(fn: string, args: Value[]): Value {
    this.bgmPruneFailed();
    switch (fn) {
      case "bgm_Init":
        this.bgmLastError = "";
        return 1;
      case "bgm_Close":
        this.bgmClose();
        return 1;
      case "bgm_Load":
      case "bgm_LoadMod":
      case "bgm_LoadSample":
      case "bgm_LoadStream":
        return this.bgmLoad(str(args, 0));
      case "bgm_LoadNetStream":
        // Online network streams are unavailable; behave as a failed connection.
        this.bgmLastError = "Cannot open network stream";
        return 0;
      case "bgm_UnloadById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedIds.get(id) ??
            (id === 0
              ? "Failed to unload song - QP song not loaded."
              : "Failed to unload song - Invalid ID or filename.");
          return 0;
        }
        return this.bgmUnloadSong(song);
      }
      case "bgm_UnloadByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedFnames.get(normalizeFname(fname)) ?? "Failed to unload song - Invalid ID or filename.";
          return 0;
        }
        return this.bgmUnloadSong(song);
      }
      case "bgm_IsLoadedById": {
        const song = this.bgmResolveId(int(args, 0));
        if (!song) return 0;
        (this.music as { holdHandle?: (h: number) => void }).holdHandle?.(song.handle);
        return 1;
      }
      case "bgm_IsLoadedByFname": {
        const song = this.bgmResolveFname(str(args, 0));
        if (!song) return 0;
        (this.music as { holdHandle?: (h: number) => void }).holdHandle?.(song.handle);
        return 1;
      }
      case "bgm_PlayById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedIds.get(id) ??
            (id === 0 ? "Failed to play song - QP song not loaded." : "Failed to play song - Invalid song ID.");
          return 0;
        }
        this.music.play(song.handle, num(args, 1) >= 0.5);
        return 1;
      }
      case "bgm_PlayByFname": {
        const fname = str(args, 0);
        const loop = num(args, 1) >= 0.5;
        let song = this.bgmResolveFname(fname);
        if (!song) {
          if (this.bgmQuickPlayId > 0) this.bgmUnloadSong(this.bgmSongs.get(this.bgmQuickPlayId));
          const id = this.bgmLoad(fname);
          if (!id) return 0;
          this.bgmQuickPlayId = id;
          song = this.bgmSongs.get(id)!;
        }
        this.music.play(song.handle, loop);
        return 1;
      }
      case "bgm_StopById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) return 1;
        this.music.stop(song.handle);
        if (id === 0) this.bgmUnloadSong(song);
        return 1;
      }
      case "bgm_StopByFname": {
        const song = this.bgmResolveFname(str(args, 0));
        if (song) this.music.stop(song.handle);
        return 1;
      }
      case "bgm_PauseById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedIds.get(id) ??
            (id === 0
              ? "Failed to pause song - QP song not loaded."
              : "Failed to pause song - Invalid ID or filename.");
          return 0;
        }
        this.music.pause(song.handle);
        return 1;
      }
      case "bgm_PauseByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedFnames.get(normalizeFname(fname)) ?? "Failed to pause song - Invalid ID or filename.";
          return 0;
        }
        this.music.pause(song.handle);
        return 1;
      }
      case "bgm_UnpauseById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedIds.get(id) ??
            (id === 0
              ? "Failed to unpause song - QP song not loaded."
              : "Failed to unpause song - Invalid ID or filename.");
          return 0;
        }
        this.music.resume(song.handle);
        return 1;
      }
      case "bgm_UnpauseByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedFnames.get(normalizeFname(fname)) ?? "Failed to unpause song - Invalid ID or filename.";
          return 0;
        }
        this.music.resume(song.handle);
        return 1;
      }
      case "bgm_IsPlayingById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          const err = this.bgmFailedIds.get(id);
          if (err) {
            this.bgmLastError = err;
            return -1;
          }
          return 0;
        }
        return this.bgmIsPlaying(song);
      }
      case "bgm_IsPlayingByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          const err = this.bgmFailedFnames.get(normalizeFname(fname));
          if (err) {
            this.bgmLastError = err;
            return -1;
          }
          return 0;
        }
        return this.bgmIsPlaying(song);
      }
      case "bgm_GetLenById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          const err = this.bgmFailedIds.get(id);
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getDuration(song.handle);
      }
      case "bgm_GetLenByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          const err = this.bgmFailedFnames.get(normalizeFname(fname));
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getDuration(song.handle);
      }
      case "bgm_GetPosById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          const err = this.bgmFailedIds.get(id);
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getPosition(song.handle);
      }
      case "bgm_GetPosByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          const err = this.bgmFailedFnames.get(normalizeFname(fname));
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getPosition(song.handle);
      }
      case "bgm_GetOrderById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          const err = this.bgmFailedIds.get(id);
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getOrder(song.handle);
      }
      case "bgm_GetOrderByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          const err = this.bgmFailedFnames.get(normalizeFname(fname));
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getOrder(song.handle);
      }
      case "bgm_GetRowById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          const err = this.bgmFailedIds.get(id);
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getRow(song.handle);
      }
      case "bgm_GetRowByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          const err = this.bgmFailedFnames.get(normalizeFname(fname));
          if (err) this.bgmLastError = err;
          return -1;
        }
        return this.music.getRow(song.handle);
      }
      case "bgm_GetAttrById": {
        const id = int(args, 0);
        return this.bgmGetAttr(this.bgmResolveId(id), id === 0, str(args, 1));
      }
      case "bgm_GetAttrByFname":
        return this.bgmGetAttr(this.bgmResolveFname(str(args, 0)), false, str(args, 1));
      case "bgm_GetAttrTypeLast":
        return this.bgmLastAttrType;
      case "bgm_SetAttrById": {
        const id = int(args, 0);
        return this.bgmSetAttr(this.bgmResolveId(id), id === 0, str(args, 1), str(args, 2));
      }
      case "bgm_SetAttrByFname":
        return this.bgmSetAttr(this.bgmResolveFname(str(args, 0)), false, str(args, 1), str(args, 2));
      case "bgm_FadeVolById": {
        const id = int(args, 0);
        const song = this.bgmResolveId(id);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedIds.get(id) ??
            (id === 0
              ? "Failed to fade volume - QP song not loaded."
              : "Failed to fade volume - Invalid ID or filename.");
          return 0;
        }
        this.music.fadeVolume(song.handle, num(args, 1) / 100, num(args, 2));
        return 1;
      }
      case "bgm_FadeVolByFname": {
        const fname = str(args, 0);
        const song = this.bgmResolveFname(fname);
        if (!song) {
          this.bgmLastError =
            this.bgmFailedFnames.get(normalizeFname(fname)) ?? "Failed to fade volume - Invalid ID or filename.";
          return 0;
        }
        this.music.fadeVolume(song.handle, num(args, 1) / 100, num(args, 2));
        return 1;
      }
      case "bgm_VolIsFadingById": {
        const song = this.bgmResolveId(int(args, 0));
        return song && this.music.isFading(song.handle) ? 1 : 0;
      }
      case "bgm_VolIsFadingByFname": {
        const song = this.bgmResolveFname(str(args, 0));
        return song && this.music.isFading(song.handle) ? 1 : 0;
      }
      case "bgm_Error": {
        const err = this.bgmLastError;
        this.bgmLastError = "";
        return err;
      }
      case "bgm_SetReportErrors":
        return 1;
      default:
        throw new NotImplemented(`external_call(bgm.dll, ${fn})`);
    }
  }

  // ---- jbfmod.dll (FMOD) -----------------------------------------------------------------------

  private jbfmodCurrentHandle(): number {
    return this.jbfmodSlots.get(this.jbfmodCurrentSlot)?.handle ?? 0;
  }

  private jbfmodClose(): void {
    for (const slot of this.jbfmodSlots.values()) this.music.unload(slot.handle);
    this.jbfmodSlots.clear();
    this.jbfmodCurrentSlot = -1;
    this.jbfmodSpectrumOpen = false;
  }

  /**
   * Prunes slots whose asynchronous browser load failed after `LoadSong` already returned `1`.
   * Files absent from the pack fail synchronously in `LoadSong` (`0` + error code/message); late
   * network/decode/start-up failures leave the track silent (accepted difference) and invalidate
   * the slot for subsequent calls.
   */
  private jbfmodPruneFailed(): void {
    for (const [slot, entry] of this.jbfmodSlots) {
      if (!this.music.isLoaded(entry.handle)) {
        this.jbfmodLastErrorCode = 1;
        this.jbfmodLastErrorMessage = `Failed to load ${entry.name}`;
        this.jbfmodSlots.delete(slot);
        if (this.jbfmodCurrentSlot === slot) this.jbfmodCurrentSlot = -1;
      }
    }
  }

  private callJbfmod(fn: string, args: Value[]): Value {
    this.jbfmodPruneFailed();
    switch (fn) {
      case "Init":
        return 1;
      case "Close":
        this.jbfmodClose();
        return 1;
      case "LoadSong": {
        const slot = int(args, 0);
        const fname = str(args, 1);
        const prev = this.jbfmodSlots.get(slot);
        if (prev) {
          this.music.unload(prev.handle);
          this.jbfmodSlots.delete(slot);
          if (this.jbfmodCurrentSlot === slot) this.jbfmodCurrentSlot = -1;
        }
        const handle = this.music.load(fname);
        if (handle <= 0) {
          this.jbfmodLastErrorCode = 1;
          this.jbfmodLastErrorMessage = `Failed to load ${fname}`;
          return 0;
        }
        this.jbfmodLastErrorCode = 0;
        this.jbfmodLastErrorMessage = "";
        this.jbfmodSlots.set(slot, { handle, name: fname });
        return 1;
      }
      case "PlaySong": {
        const slot = int(args, 0);
        const entry = this.jbfmodSlots.get(slot);
        if (!entry) {
          this.jbfmodLastErrorCode = 1;
          this.jbfmodLastErrorMessage = "No song in slot";
          return 0;
        }
        const cur = this.jbfmodCurrentHandle();
        if (cur && cur !== entry.handle) this.music.stop(cur);
        this.jbfmodCurrentSlot = slot;
        this.jbfmodLastErrorCode = 0;
        this.jbfmodLastErrorMessage = "";
        this.music.play(entry.handle, this.jbfmodLooping);
        return 1;
      }
      case "StopSong": {
        const cur = this.jbfmodCurrentHandle();
        if (cur) this.music.stop(cur);
        return 1;
      }
      case "SetLooping": {
        this.jbfmodLooping = num(args, 0) >= 0.5;
        const cur = this.jbfmodCurrentHandle();
        if (cur) this.music.setLooping(cur, this.jbfmodLooping);
        return 1;
      }
      case "SetPaused": {
        const cur = this.jbfmodCurrentHandle();
        if (!cur) return 0;
        if (num(args, 0) >= 0.5) this.music.pause(cur);
        else this.music.resume(cur);
        return 1;
      }
      case "GetPaused": {
        const cur = this.jbfmodCurrentHandle();
        return cur && this.music.isPaused(cur) ? 1 : 0;
      }
      case "IsPlaying": {
        const cur = this.jbfmodCurrentHandle();
        return cur && this.music.isPlaying(cur) ? 1 : 0;
      }
      case "IsFinished": {
        const cur = this.jbfmodCurrentHandle();
        return cur && !this.music.isPlaying(cur) && !this.music.isPaused(cur) ? 1 : 0;
      }
      case "SetMasterVolume":
        this.music.setMasterVolume(num(args, 0) / 255);
        return 1;
      case "GetMasterVolume":
        return Math.round(this.music.getMasterVolume() * 255);
      case "SetOrder": {
        const cur = this.jbfmodCurrentHandle();
        if (cur) this.music.setOrder(cur, int(args, 0));
        return cur ? 1 : 0;
      }
      case "GetOrder": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getOrder(cur) : 0;
      }
      case "GetPattern": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getPattern(cur) : 0;
      }
      case "GetPatternLength": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getPatternLength(cur) : 0;
      }
      case "GetRow": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getRow(cur) : 0;
      }
      case "GetBPM": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getBpm(cur) : 125;
      }
      case "GetSpeed": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? this.music.getSpeed(cur) : 6;
      }
      case "GetTime": {
        const cur = this.jbfmodCurrentHandle();
        return cur ? Math.round(this.music.getPosition(cur) * 1000) : 0;
      }
      case "GetTimeFormat": {
        const cur = this.jbfmodCurrentHandle();
        const totalSec = cur ? Math.floor(this.music.getPosition(cur)) : 0;
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }
      case "GetCurrentSong":
        return this.jbfmodCurrentSlot;
      case "GetSongExists": {
        const entry = this.jbfmodSlots.get(int(args, 0));
        if (!entry) return 0;
        (this.music as { holdHandle?: (h: number) => void }).holdHandle?.(entry.handle);
        return 1;
      }
      case "GetName":
        return this.jbfmodSlots.get(int(args, 0))?.name ?? "";
      case "GetNumOrders": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getNumOrders(h) : 0;
      }
      case "GetNumPatterns": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getNumPatterns(h) : 0;
      }
      case "GetNumChannels": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getNumChannels(h) : 0;
      }
      case "GetNumInstruments": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getNumInstruments(h) : 0;
      }
      case "GetNumSamples": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getNumSamples(h) : 0;
      }
      case "GetChannelsPlaying": {
        const cur = this.jbfmodCurrentHandle();
        return cur && this.music.isPlaying(cur) ? this.music.getPlayingChannels(cur) : 0;
      }
      case "GetFrequency": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getFrequency(h) : 44100;
      }
      case "SetPanSeperation": {
        const cur = this.jbfmodCurrentHandle();
        if (!cur) return 0;
        this.music.setPanSeparation(cur, num(args, 0));
        return 1;
      }
      case "InitSpectrum":
        this.jbfmodSpectrumOpen = true;
        return 1;
      case "CloseSpectrum":
        this.jbfmodSpectrumOpen = false;
        return 1;
      case "GetSpectrum": {
        if (!this.jbfmodSpectrumOpen) return 0;
        if (args.length >= 2) {
          const a = Math.max(0, int(args, 0));
          const b = Math.max(a, int(args, 1));
          let sum = 0;
          for (let i = a; i <= b; i++) sum += this.music.getSpectrum(i);
          return sum / (b - a + 1);
        }
        return this.music.getSpectrum(int(args, 0));
      }
      case "GetErrorCode":
        return this.jbfmodLastErrorCode;
      case "GetErrorMessage":
        return this.jbfmodLastErrorMessage;
      case "GetType": {
        const h = this.jbfmodSlots.get(int(args, 0))?.handle ?? 0;
        return h ? this.music.getType(h) : 0;
      }
      case "GetCPUUsage":
      case "GetJBInfo":
      case "GetPackInfo":
        throw new NotImplemented(`external_call(jbfmod.dll, ${fn})`);
      default:
        throw new NotImplemented(`external_call(jbfmod.dll, ${fn})`);
    }
  }

  // ---- supersound.dll --------------------------------------------------------------------------
  // Files absent from the pack return `"0"` synchronously from `SS_LoadSound` (as the original DLL
  // does). If a pack-listed file fails asynchronously after a positive handle string was returned,
  // the game's load-time check cannot re-run and the track stays silent (accepted difference);
  // subsequent calls observe `valid === false` via `music.isLoaded(h)` and return the DLL's
  // invalid-handle results (`"-1"`, `"0"`, `"-10001"`, or no-op `""`).

  private callSuperSound(fn: string, args: Value[]): Value {
    const h = Number(str(args, 0));
    const valid = Number.isInteger(h) && h > 0 && this.music.isLoaded(h);

    switch (fn) {
      case "SS_Init":
        return "Yes";
      case "SS_LoadSound": {
        const handle = this.music.load(str(args, 0));
        return String(handle);
      }
      case "SS_FreeSound":
        if (valid) this.music.unload(h);
        return "";
      case "SS_PlaySound":
        if (valid) this.music.play(h, false);
        return "";
      case "SS_LoopSound":
        if (valid) this.music.play(h, true);
        return "";
      case "SS_StopSound":
        if (valid) this.music.stop(h);
        return "";
      case "SS_PauseSound":
        if (!valid) return "-1";
        this.music.pause(h);
        return "1";
      case "SS_ResumeSound":
        if (!valid) return "0";
        this.music.resume(h);
        return "1";
      case "SS_IsSoundPlaying":
        return !valid ? "-1" : this.music.isPlaying(h) ? "1" : "0";
      case "SS_IsSoundPaused":
        return !valid ? "-1" : this.music.isPaused(h) ? "1" : "0";
      case "SS_IsSoundLooping":
        return !valid ? "-1" : this.music.isLooping(h) ? "1" : "0";
      case "SS_SetSoundVol": {
        if (!valid) return "0";
        // Wrapper subtracts 10000: -10000 is muted, 0 is full volume.
        const db = Number(str(args, 1));
        this.music.setVolume(h, (db + 10000) / 10000);
        return "1";
      }
      case "SS_GetSoundVol":
        // Wrapper adds 10000 to the return value.
        return !valid ? "-10001" : String(Math.round(this.music.getVolume(h) * 10000 - 10000));
      case "SS_SetSoundPan":
        if (!valid) return "0";
        this.music.setPan(h, Number(str(args, 1)) / 10000);
        return "1";
      case "SS_GetSoundPan":
        return !valid ? "0" : String(Math.round(this.music.getPan(h) * 10000));
      case "SS_SetSoundFreq":
        if (!valid) return "0";
        this.music.setFrequency(h, Number(str(args, 1)));
        return "1";
      case "SS_GetSoundFreq":
        return !valid ? "-1" : String(Math.round(this.music.getFrequency(h)));
      case "SS_GetSoundLength":
        return !valid ? "-1" : String(Math.round(this.music.getDuration(h) * 44100 * 4));
      case "SS_GetSoundPosition":
        return !valid ? "-1" : String(Math.round(this.music.getPosition(h) * 44100 * 4));
      case "SS_SetSoundPosition":
        // Wrapper adds 1 to the return value (0 = failure, 1 = success).
        if (!valid) return "-1";
        this.music.setPosition(h, Number(str(args, 1)) / (44100 * 4));
        return "0";
      default:
        throw new NotImplemented(`external_call(supersound.dll, ${fn})`);
    }
  }

  // ---- SXMS-3.dll (FMOD Ex) --------------------------------------------------------------------

  private sxmsClose(): void {
    for (const s of this.sxmsSounds.values()) this.music.unload(s.handle);
    this.sxmsSounds.clear();
    this.sxmsChannels.clear();
    this.sxmsNextChannel = 0;
    this.sxmsSpectrum = [];
  }

  private sxmsChannelHandle(ch: number): number {
    const soundIndex = this.sxmsChannels.get(ch);
    if (soundIndex === undefined) return 0;
    return this.sxmsSounds.get(soundIndex)?.handle ?? 0;
  }

  /**
   * Prunes sounds and channels whose asynchronous browser load failed after
   * `sxfmod_system_createSound` already returned `1`. Files absent from the pack fail
   * synchronously (`0` from `createSound`, `-1` from `playSound`); late network/decode failures
   * leave the track silent (accepted difference) and invalidate the sound/channel for later calls.
   */
  private sxmsPruneFailed(): void {
    for (const [soundIndex, s] of this.sxmsSounds) {
      if (!this.music.isLoaded(s.handle)) {
        this.sxmsSounds.delete(soundIndex);
        for (const [ch, idx] of this.sxmsChannels) {
          if (idx === soundIndex) this.sxmsChannels.delete(ch);
        }
      }
    }
  }

  private callSxms(fn: string, args: Value[]): Value {
    this.sxmsPruneFailed();
    switch (fn) {
      case "sxms_init":
      case "sxfmod_system_create":
      case "sxfmod_system_setOutput":
      case "sxfmod_system_init":
      case "sxfmod_system_update":
      case "sxfmod_system_setStreamBufferSize":
        return 1;
      case "sxfmod_system_close":
      case "sxfmod_system_release":
        this.sxmsClose();
        return 1;
      case "sxfmod_system_createSound": {
        const fname = str(args, 0);
        const flags = int(args, 1);
        const soundIndex = int(args, 3);
        const prev = this.sxmsSounds.get(soundIndex);
        if (prev) {
          this.music.unload(prev.handle);
          this.sxmsSounds.delete(soundIndex);
          for (const [ch, idx] of this.sxmsChannels) {
            if (idx === soundIndex) this.sxmsChannels.delete(ch);
          }
          this.sxmsSpectrum = [];
        }
        const handle = this.music.load(fname);
        if (handle <= 0) return 0;
        // FMOD_LOOP_OFF = 1
        const loopCount = (flags & 1) !== 0 ? 0 : -1;
        this.sxmsSounds.set(soundIndex, { handle, loopCount });
        return 1;
      }
      case "sxfmod_sound_release": {
        const idx = int(args, 0);
        const s = this.sxmsSounds.get(idx);
        if (s) {
          this.music.unload(s.handle);
          this.sxmsSounds.delete(idx);
          for (const [ch, sIdx] of this.sxmsChannels) {
            if (sIdx === idx) this.sxmsChannels.delete(ch);
          }
          this.sxmsSpectrum = [];
        }
        return 1;
      }
      case "sxfmod_sound_setLoopCount": {
        const s = this.sxmsSounds.get(int(args, 0));
        if (!s) return 0;
        s.loopCount = int(args, 1);
        this.music.setLooping(s.handle, s.loopCount !== 0);
        return 1;
      }
      case "sxfmod_sound_getLength": {
        const s = this.sxmsSounds.get(int(args, 0));
        return s ? Math.round(this.music.getDuration(s.handle) * 1000) : 0;
      }
      case "sxfmod_system_playSound": {
        const soundIndex = int(args, 0);
        const reqCh = int(args, 1);
        const paused = num(args, 2) >= 0.5;
        const s = this.sxmsSounds.get(soundIndex);
        if (!s) return -1;
        const ch = reqCh < 0 ? this.sxmsNextChannel++ : reqCh;
        const prevSoundIdx = this.sxmsChannels.get(ch);
        if (prevSoundIdx !== undefined && prevSoundIdx !== soundIndex) {
          const prevH = this.sxmsSounds.get(prevSoundIdx)?.handle;
          if (prevH) this.music.stop(prevH);
        }
        this.sxmsSpectrum = [];
        this.sxmsChannels.set(ch, soundIndex);
        this.music.play(s.handle, s.loopCount !== 0);
        if (paused) this.music.pause(s.handle);
        return ch;
      }
      case "sxfmod_channel_stop": {
        const h = this.sxmsChannelHandle(int(args, 0));
        if (h) this.music.stop(h);
        this.sxmsSpectrum = [];
        return 1;
      }
      case "sxfmod_channel_setPaused": {
        const h = this.sxmsChannelHandle(int(args, 0));
        if (!h) return 0;
        if (num(args, 1) >= 0.5) this.music.pause(h);
        else this.music.resume(h);
        return 1;
      }
      case "sxfmod_channel_getPaused": {
        const h = this.sxmsChannelHandle(int(args, 0));
        return h && this.music.isPaused(h) ? 1 : 0;
      }
      case "sxfmod_channel_isPlaying": {
        const h = this.sxmsChannelHandle(int(args, 0));
        return h && this.music.isPlaying(h) ? 1 : 0;
      }
      case "sxfmod_channel_setVolume": {
        const h = this.sxmsChannelHandle(int(args, 0));
        if (!h) return 0;
        this.music.setVolume(h, num(args, 1));
        return 1;
      }
      case "sxfmod_channel_getVolume": {
        const h = this.sxmsChannelHandle(int(args, 0));
        return h ? this.music.getVolume(h) : 0;
      }
      case "sxfmod_channel_setPan": {
        const h = this.sxmsChannelHandle(int(args, 0));
        if (!h) return 0;
        this.music.setPan(h, num(args, 1));
        return 1;
      }
      case "sxfmod_channel_getPan": {
        const h = this.sxmsChannelHandle(int(args, 0));
        return h ? this.music.getPan(h) : 0;
      }
      case "sxfmod_channel_setPosition": {
        const h = this.sxmsChannelHandle(int(args, 0));
        if (!h) return 0;
        this.music.setPosition(h, num(args, 1) / 1000);
        return 1;
      }
      case "sxfmod_channel_getPosition": {
        const h = this.sxmsChannelHandle(int(args, 0));
        return h ? Math.round(this.music.getPosition(h) * 1000) : 0;
      }
      case "sxfmod_channel_getSpectrum":
      case "sxfmod_channelGroup_getSpectrum": {
        const count = Math.max(0, Math.min(512, int(args, 1)));
        const channelOffset = int(args, 2);
        const windowType = int(args, 3);
        this.sxmsSpectrum = Array.from({ length: count }, (_, i) =>
          this.music.getSpectrum(i, channelOffset, windowType),
        );
        return 1;
      }
      case "sxfmod_system_getSpectrum": {
        const count = Math.max(0, Math.min(512, int(args, 0)));
        const channelOffset = int(args, 1);
        const windowType = int(args, 2);
        this.sxmsSpectrum = Array.from({ length: count }, (_, i) =>
          this.music.getSpectrum(i, channelOffset, windowType),
        );
        return 1;
      }
      case "sxfmod_system_getSpectrumStereo": {
        const count = Math.max(0, Math.min(512, int(args, 0)));
        const windowType = int(args, 1);
        this.sxmsSpectrum = Array.from({ length: count }, (_, i) =>
          this.music.getSpectrum(i, -1, windowType),
        );
        return 1;
      }
      case "sxfmod_getSpectrum": {
        const idx = int(args, 0);
        return this.sxmsSpectrum[idx] ?? this.music.getSpectrum(idx);
      }
      default:
        throw new NotImplemented(`external_call(SXMS-3.dll, ${fn})`);
    }
  }

  // ---- Online score / download DLLs (servers are gone; behave as a failed connection) ----------

  private callDownloadDll(fn: string): Value {
    if (fn === "DownloadFile") return 0;
    throw new NotImplemented(`external_call(downloaddll.dll, ${fn})`);
  }

  private callNetRead(fn: string): Value {
    if (fn === "NetRead") return "";
    throw new NotImplemented(`external_call(NetRead.dll, ${fn})`);
  }

  private callGmsql(fn: string): Value {
    switch (fn) {
      case "GMSQLInit":
      case "GMSQLClose":
        return 1;
      case "GMSQLConnect":
      case "GMSQLQuery":
      case "GMSQLSelectDB":
      case "GMSQLPing":
      case "GMSQLChangeUser":
      case "GMSQLStoreResult":
      case "GMSQLUseResult":
      case "GMSQLFetchRow":
      case "GMSQLDataSeek":
      case "GMSQLKill":
      case "GMSQLShutDown":
      case "GMSQLReload":
      case "GMSQLSaveData":
      case "GMSQLSaveDataXY":
      case "GMSQLNumRows":
      case "GMSQLNumFields":
      case "GMSQLAffectedRows":
      case "GMSQLThreadID":
      case "GMSQLInsertID":
        return 0;
      case "GMSQLErrorCode":
        return 2003;
      case "GMSQLErrorMessage":
        return "Can't connect to MySQL server";
      case "GMSQLGetValue":
      case "GMSQLGetValueXY":
      case "GMSQLGetFieldName":
      case "GMSQLGetServerInfo":
      case "GMSQLGetClientInfo":
      case "GMSQLGetHostInfo":
      case "GMSQLInfo":
      case "GMSQLStat":
      case "GMSQLGetVersion":
        return "";
      default:
        throw new NotImplemented(`external_call(GMSQL.dll, ${fn})`);
    }
  }

  // ---- SurfaceFix.dll (GM7 Direct3D surface bug workaround; no-op on WebGL2) -------------------

  private callSurfaceFix(fn: string): Value {
    if (fn === "FixSurfaces") {
      // SurfaceFix.dll patched a Windows Direct3D surface bug in GM7; no observable effect on WebGL2.
      return 1;
    }
    throw new NotImplemented(`external_call(SurfaceFix.dll, ${fn})`);
  }
}
