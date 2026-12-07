import { describe, expect, test } from "bun:test";
import { fixtureGame, global, run } from "./fixture.ts";
import { NotImplemented } from "./values.ts";

describe("external DLLs and MusicPort", () => {
  test("constants and window_handle", () => {
    const g = run(`
      global.c0 = dll_cdecl;
      global.c1 = dll_stdcall;
      global.t0 = ty_real;
      global.t1 = ty_string;
      global.hwnd = window_handle();
    `);
    expect(global(g, "c0")).toBe(0);
    expect(global(g, "c1")).toBe(1);
    expect(global(g, "t0")).toBe(0);
    expect(global(g, "t1")).toBe(1);
    expect(Number(global(g, "hwnd"))).toBeGreaterThan(0);
  });

  test("bgm.dll lifecycle, state readback, volume and fades", () => {
    const g = fixtureGame({
      objects: {
        ctrl: {
          events: {
            create: `
              dll = "bgm.dll";
              f_init = external_define(dll, "bgm_Init", dll_cdecl, ty_real, 5, ty_real, ty_real, ty_real, ty_real, ty_real);
              f_load = external_define(dll, "bgm_LoadMod", dll_cdecl, ty_real, 2, ty_string, ty_real);
              f_play = external_define(dll, "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
              f_pause = external_define(dll, "bgm_PauseById", dll_cdecl, ty_real, 1, ty_real);
              f_unpause = external_define(dll, "bgm_UnpauseById", dll_cdecl, ty_real, 1, ty_real);
              f_stop = external_define(dll, "bgm_StopById", dll_cdecl, ty_real, 1, ty_real);
              f_isp = external_define(dll, "bgm_IsPlayingById", dll_cdecl, ty_real, 1, ty_real);
              f_geta = external_define(dll, "bgm_GetAttrById", dll_cdecl, ty_string, 2, ty_real, ty_string);
              f_seta = external_define(dll, "bgm_SetAttrById", dll_cdecl, ty_real, 3, ty_real, ty_string, ty_string);
              f_fade = external_define(dll, "bgm_FadeVolById", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
              f_fading = external_define(dll, "bgm_VolIsFadingById", dll_cdecl, ty_real, 1, ty_real);
              f_close = external_define(dll, "bgm_Close", dll_cdecl, ty_real, 0);

              global.ok = external_call(f_init, -1, 44100, 0, 0, window_handle());
              song = external_call(f_load, "track.xm", 0);
              global.song = song;
              global.s0 = external_call(f_isp, song);
              external_call(f_play, song, 1);
              global.s1 = external_call(f_isp, song);
              external_call(f_pause, song);
              global.s2 = external_call(f_isp, song);
              external_call(f_unpause, song);
              global.s3 = external_call(f_isp, song);

              external_call(f_seta, song, "cvolume", "50");
              global.vol1 = real(external_call(f_geta, song, "cvolume"));
              external_call(f_fade, song, 0, 100);
              global.fadingStart = external_call(f_fading, song);
            `,
            step: `
              global.fadingNow = external_call(f_fading, song);
              global.volNow = real(external_call(f_geta, song, "cvolume"));
            `,
          },
        },
      },
      rooms: { r0: { speed: 30, instances: [["ctrl", 0, 0]] } },
    });
    expect(global(g, "ok")).toBe(1);
    expect(Number(global(g, "song"))).toBeGreaterThan(0);
    expect(global(g, "s0")).toBe(0); // stopped
    expect(global(g, "s1")).toBe(1); // playing
    expect(global(g, "s2")).toBe(2); // paused
    expect(global(g, "s3")).toBe(1); // resumed
    expect(global(g, "vol1")).toBe(50);
    expect(global(g, "fadingStart")).toBe(1);

    // 4 steps at 30fps = 133ms > 100ms fade duration
    for (let i = 0; i < 4; i++) g.step();
    expect(global(g, "fadingNow")).toBe(0);
    expect(global(g, "volNow")).toBe(0);
  });

  test("jbfmod.dll loads, plays, sets master volume and reads spectrum", () => {
    const g = run(`
      dll = "jbfmod.dll";
      f_init = external_define(dll, "Init", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_load = external_define(dll, "LoadSong", dll_cdecl, ty_real, 2, ty_real, ty_string);
      f_play = external_define(dll, "PlaySong", dll_cdecl, ty_real, 1, ty_real);
      f_isp = external_define(dll, "IsPlaying", dll_cdecl, ty_real, 0);
      f_setv = external_define(dll, "SetMasterVolume", dll_cdecl, ty_real, 1, ty_real);
      f_getv = external_define(dll, "GetMasterVolume", dll_cdecl, ty_real, 0);
      f_ispec = external_define(dll, "InitSpectrum", dll_cdecl, ty_real, 0);
      f_gspec = external_define(dll, "GetSpectrum", dll_cdecl, ty_real, 1, ty_real);
      f_gspecm = external_define(dll, "GetSpectrum", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_stop = external_define(dll, "StopSong", dll_cdecl, ty_real, 0);
      f_close = external_define(dll, "Close", dll_cdecl, ty_real, 0);

      global.r_init = external_call(f_init, 44100, 32);
      global.r_load = external_call(f_load, 0, "endless.mod");
      global.r_play = external_call(f_play, 0);
      global.playing = external_call(f_isp);
      external_call(f_setv, 180);
      global.vol = external_call(f_getv);
      external_call(f_ispec);
      global.spec1 = external_call(f_gspec, 4);
      global.specMean = external_call(f_gspecm, 0, 10);
      external_call(f_stop);
      global.afterStop = external_call(f_isp);
      external_call(f_close);
    `);
    expect(global(g, "r_init")).toBe(1);
    expect(global(g, "r_load")).toBe(1);
    expect(global(g, "r_play")).toBe(1);
    expect(global(g, "playing")).toBe(1);
    expect(global(g, "vol")).toBe(180);
    expect(global(g, "spec1")).toBe(0);
    expect(global(g, "specMean")).toBe(0);
    expect(global(g, "afterStop")).toBe(0);
  });

  test("supersound.dll uses string handles and DirectSound volume scale", () => {
    const g = run(`
      dll = "supersound.dll";
      f_init = external_define(dll, "SS_Init", dll_stdcall, ty_string, 0);
      f_load = external_define(dll, "SS_LoadSound", dll_stdcall, ty_string, 1, ty_string);
      f_loop = external_define(dll, "SS_LoopSound", dll_stdcall, ty_string, 1, ty_string);
      f_isp = external_define(dll, "SS_IsSoundPlaying", dll_stdcall, ty_string, 1, ty_string);
      f_isl = external_define(dll, "SS_IsSoundLooping", dll_stdcall, ty_string, 1, ty_string);
      f_setv = external_define(dll, "SS_SetSoundVol", dll_stdcall, ty_string, 2, ty_string, ty_string);
      f_getv = external_define(dll, "SS_GetSoundVol", dll_stdcall, ty_string, 1, ty_string);
      f_free = external_define(dll, "SS_FreeSound", dll_stdcall, ty_string, 1, ty_string);

      global.init = external_call(f_init);
      h = external_call(f_load, "s1lv3.ogg");
      external_call(f_loop, h);
      global.playing = external_call(f_isp, h);
      global.looping = external_call(f_isl, h);
      // Wrapper subtracts 10000: 7500 -> -2500
      external_call(f_setv, h, "-2500");
      global.vol = real(external_call(f_getv, h)) + 10000;
      external_call(f_free, h);
      global.afterFree = external_call(f_isp, h);
    `);
    expect(global(g, "init")).toBe("Yes");
    expect(global(g, "playing")).toBe("1");
    expect(global(g, "looping")).toBe("1");
    expect(global(g, "vol")).toBe(7500);
    expect(global(g, "afterFree")).toBe("-1");
  });

  test("SXMS-3.dll loads and plays Mother.mp3", () => {
    const g = run(`
      dll = "SXMS-3.dll";
      f_init = external_define(dll, "sxms_init", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_sc = external_define(dll, "sxfmod_system_create", dll_cdecl, ty_real, 0);
      f_so = external_define(dll, "sxfmod_system_setOutput", dll_cdecl, ty_real, 1, ty_real);
      f_si = external_define(dll, "sxfmod_system_init", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
      f_cs = external_define(dll, "sxfmod_system_createSound", dll_cdecl, ty_real, 4, ty_string, ty_real, ty_real, ty_real);
      f_lc = external_define(dll, "sxfmod_sound_setLoopCount", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_ps = external_define(dll, "sxfmod_system_playSound", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
      f_sv = external_define(dll, "sxfmod_channel_setVolume", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_gv = external_define(dll, "sxfmod_channel_getVolume", dll_cdecl, ty_real, 1, ty_real);
      f_ip = external_define(dll, "sxfmod_channel_isPlaying", dll_cdecl, ty_real, 1, ty_real);
      f_rel = external_define(dll, "sxfmod_system_release", dll_cdecl, ty_real, 0);

      external_call(f_init, window_handle(), 0);
      external_call(f_sc);
      external_call(f_so, 7);
      external_call(f_si, 2, 0, 0);
      global.created = external_call(f_cs, "Mother.mp3", 0, 0, 1);
      external_call(f_lc, 1, 10000);
      ch = external_call(f_ps, 1, 0, 0);
      global.ch = ch;
      global.playing = external_call(f_ip, ch);
      external_call(f_sv, ch, 0.75);
      global.vol = external_call(f_gv, ch);
      external_call(f_rel);
    `);
    expect(global(g, "created")).toBe(1);
    expect(global(g, "ch")).toBe(0);
    expect(global(g, "playing")).toBe(1);
    expect(global(g, "vol")).toBe(0.75);
  });

  test("online DLLs fail as dead connections and SurfaceFix is a no-op", () => {
    const g = run(`
      f_dl = external_define("downloaddll.dll", "DownloadFile", dll_stdcall, ty_real, 2, ty_string, ty_string);
      f_nr = external_define("NetRead.dll", "NetRead", 1, 1, 2, 1, 1);
      f_sqi = external_define("GMSQL.DLL", "GMSQLInit", dll_cdecl, ty_real, 0);
      f_sqc = external_define("GMSQL.DLL", "GMSQLConnect", dll_cdecl, ty_real, 4, ty_string, ty_string, ty_string, ty_string);
      f_sf = external_define("SurfaceFix.dll", "FixSurfaces", dll_cdecl, ty_real, 0);

      global.dl = external_call(f_dl, "http://example.com/score", "result.txt");
      global.nr = external_call(f_nr, "http://example.com/list", "5000");
      global.sqi = external_call(f_sqi);
      global.sqc = external_call(f_sqc, "freesql.org", "u", "p", "db");
      global.sf = external_call(f_sf);
    `);
    expect(global(g, "dl")).toBe(0);
    expect(global(g, "nr")).toBe("");
    expect(global(g, "sqi")).toBe(1);
    expect(global(g, "sqc")).toBe(0);
    expect(global(g, "sf")).toBe(1);
  });

  test("unknown DLL or unimplemented function throws NotImplemented", () => {
    expect(() =>
      run(`
        f = external_define("unknown.dll", "DoThing", dll_cdecl, ty_real, 0);
        external_call(f);
      `),
    ).toThrow(NotImplemented);

    expect(() =>
      run(`
        f = external_define("bgm.dll", "bgm_NotARealFunc", dll_cdecl, ty_real, 0);
        external_call(f);
      `),
    ).toThrow(NotImplemented);
  });
});
