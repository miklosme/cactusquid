// object clear_china (index 119)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=0
on=0
alarm[0]=100
alpha2=0
v=jbfmod_get_master_volume()
fade=-20
my_dir=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
exit
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
fade=500
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0 exit
if alpha<1 alpha+=0.005 else {my_dir+=4 v=225+lengthdir_x(25,my_dir)}
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(alpha*2)
draw_set_color(c_red)
draw_line(120,88,520,88) 
draw_line(120,382,520,382) 
draw_set_color(make_color_hsv(40,255,v))
draw_set_font(font3)
draw_set_halign(fa_center) 
draw_text(320,18,"BATTLE RESULTS")
draw_set_font(font7)
draw_text(320,390,"MISSION COMPLETE")
draw_set_font(font0)
draw_set_color(make_color_hsv(0,0,v))
draw_text(320,275,"DETAILS CLASSIFIED")
draw_set_halign(fa_left)
draw_set_alpha(1)
if fade>0 fade-=1
if fade<255 {v=fade jbfmod_set_master_volume(v)}
if fade>-20 and fade<100 
{
if alpha2<1 alpha2+=0.01 else {player.nospawn=1 with all instance_destroy() global.finished_china=1 instance_create(320,240,menu_bg) instance_create(320,240,map) jbfmod_stop_song(1) if global.finished_china=0 or global.finished_thailand=0 or global.finished_korea=0 jbfmod_load_song(1,"unmental_loop.xm") else jbfmod_load_song(1,"boymgirl.xm") jbfmod_play_song(1) jbfmod_set_master_volume(255)}
draw_set_alpha(alpha2)
draw_set_color(c_black)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
}
// --- end code ---
