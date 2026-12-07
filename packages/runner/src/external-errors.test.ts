import { describe, expect, test } from "bun:test";
import { global, run } from "./fixture.ts";

describe("bgm.dll error messages on failed unload, pause, unpause, play and fade", () => {
  test("bgm_UnloadById(0) sets the QP song error text (ping-pong Escape path)", () => {
    const g = run(`
      dll = "bgm.dll";
      f_init = external_define(dll, "bgm_Init", dll_cdecl, ty_real, 5, ty_real, ty_real, ty_real, ty_real, ty_real);
      f_unload_id = external_define(dll, "bgm_UnloadById", dll_cdecl, ty_real, 1, ty_real);
      f_unload_fn = external_define(dll, "bgm_UnloadByFname", dll_cdecl, ty_real, 1, ty_string);
      f_pause_id = external_define(dll, "bgm_PauseById", dll_cdecl, ty_real, 1, ty_real);
      f_pause_fn = external_define(dll, "bgm_PauseByFname", dll_cdecl, ty_real, 1, ty_string);
      f_unpause_id = external_define(dll, "bgm_UnpauseById", dll_cdecl, ty_real, 1, ty_real);
      f_unpause_fn = external_define(dll, "bgm_UnpauseByFname", dll_cdecl, ty_real, 1, ty_string);
      f_play_id = external_define(dll, "bgm_PlayById", dll_cdecl, ty_real, 2, ty_real, ty_real);
      f_fade_id = external_define(dll, "bgm_FadeVolById", dll_cdecl, ty_real, 3, ty_real, ty_real, ty_real);
      f_err = external_define(dll, "bgm_Error", dll_cdecl, ty_string, 0);

      external_call(f_init, -1, 44100, 0, 0, window_handle());

      global.r_u0 = external_call(f_unload_id, 0);
      global.e_u0 = external_call(f_err);
      global.r_u9 = external_call(f_unload_id, 99);
      global.e_u9 = external_call(f_err);
      global.r_uf = external_call(f_unload_fn, "missing.mod");
      global.e_uf = external_call(f_err);

      global.r_p0 = external_call(f_pause_id, 0);
      global.e_p0 = external_call(f_err);
      global.r_pf = external_call(f_pause_fn, "missing.mod");
      global.e_pf = external_call(f_err);

      global.r_up0 = external_call(f_unpause_id, 0);
      global.e_up0 = external_call(f_err);
      global.r_upf = external_call(f_unpause_fn, "missing.mod");
      global.e_upf = external_call(f_err);

      global.r_pl = external_call(f_play_id, 99, 1);
      global.e_pl = external_call(f_err);

      global.r_fd = external_call(f_fade_id, 0, 0, 500);
      global.e_fd = external_call(f_err);
    `);

    expect(global(g, "r_u0")).toBe(0);
    expect(global(g, "e_u0")).toBe("Failed to unload song - QP song not loaded.");
    expect(global(g, "r_u9")).toBe(0);
    expect(global(g, "e_u9")).toBe("Failed to unload song - Invalid ID or filename.");
    expect(global(g, "r_uf")).toBe(0);
    expect(global(g, "e_uf")).toBe("Failed to unload song - Invalid ID or filename.");

    expect(global(g, "r_p0")).toBe(0);
    expect(global(g, "e_p0")).toBe("Failed to pause song - QP song not loaded.");
    expect(global(g, "r_pf")).toBe(0);
    expect(global(g, "e_pf")).toBe("Failed to pause song - Invalid ID or filename.");

    expect(global(g, "r_up0")).toBe(0);
    expect(global(g, "e_up0")).toBe("Failed to unpause song - QP song not loaded.");
    expect(global(g, "r_upf")).toBe(0);
    expect(global(g, "e_upf")).toBe("Failed to unpause song - Invalid ID or filename.");

    expect(global(g, "r_pl")).toBe(0);
    expect(global(g, "e_pl")).toBe("Failed to play song - Invalid song ID.");

    expect(global(g, "r_fd")).toBe(0);
    expect(global(g, "e_fd")).toBe("Failed to fade volume - QP song not loaded.");
  });
});
