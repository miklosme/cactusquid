// object quit_game (index 120)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-999999 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=0
v=255
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if v>0 v-=2.55
jbfmod_set_master_volume(v)
draw_set_color(c_black)
draw_set_alpha(alpha)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
if alpha<1 alpha+=0.01 else {jbfmod_stop_song() jbfmod_close() sleep(500) game_end()}
// --- end code ---
