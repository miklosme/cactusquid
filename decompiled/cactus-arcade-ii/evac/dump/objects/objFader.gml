// object objFader (index 14)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
if room=room4 {
bgm_Init()
song=bgm_LoadMod("modnarse.mod")
bgm_Play(song,1)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(alpha)
draw_set_color(c_white)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
if alpha>0 alpha-=0.05 else instance_destroy()
// --- end code ---
