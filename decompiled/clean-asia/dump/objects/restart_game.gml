// object restart_game (index 121)
// sprite: -1
// mask: -1
// parent: quit_game
// solid=0 visible=1 depth=-999999 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=0
v=255
if instance_exists(credits) instance_destroy()
if instance_exists(results) instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if v>0 v-=2.55
jbfmod_set_master_volume(v)
draw_set_color(c_black)
draw_set_alpha(alpha)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
view_angle[0]=0
if alpha<1 alpha+=0.01 else room_restart()
// --- end code ---
