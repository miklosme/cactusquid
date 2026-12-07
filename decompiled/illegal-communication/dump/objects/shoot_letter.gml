// object shoot_letter (index 46)
// sprite: sprite30
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=0.5
alarm[0]=150
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
action_kill_object();

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if size<2 size+=0.02
image_angle=direction
image_xscale=size
image_yscale=size
if my_letter=" " or my_letter="" instance_destroy()
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
action_kill_object();

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_yellow)
draw_set_alpha(0.5+random(0.5))
draw_set_font(font2)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_ext_transformed(x,y,my_letter,-1,-1,size,size,image_angle-180)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_alpha(1)
// --- end code ---
