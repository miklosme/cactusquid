// object interface (index 14)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
jbfmod_init(3,16)
jbfmod_load_song(1,"pd-pos.xm")
jbfmod_play_song(1)
jbfmod_set_master_volume(355)
my_text=''
time=0
alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if time>0 time-=1 else my_text=''
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(c_black)
draw_text_transformed(view_xview[0]+161,view_yview[0]+13,string_upper(my_text),1,1,0)
draw_set_color(c_white)
draw_text_transformed(view_xview[0]+160,view_yview[0]+12,string_upper(my_text),1,1,0)
draw_set_alpha(alpha)
if alpha>0 alpha-=0.01
draw_set_color(c_black)
draw_rectangle(view_xview[0],view_yview[0],view_xview[0]+320,view_yview[0]+240,0)
draw_set_alpha(1)
// --- end code ---
