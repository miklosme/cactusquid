// object button (index 8)
// sprite: sprite11
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
my_color=c_gray
// --- end code ---

// ===== EVENT: mouse mouse_leave (type=6, subtype=11) =====
// --- code action ---
my_color=c_gray
// --- end code ---

// ===== EVENT: mouse mouse_enter (type=6, subtype=10) =====
// --- code action ---
my_color=c_white
// --- end code ---

// ===== EVENT: mouse left_pressed (type=6, subtype=4) =====
// --- code action ---
if global.initiating=0 {sound_play(clicksnd) execute_string(perform)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=0.1-random(0.2)
draw_y+=0.1-random(0.2)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
draw_sprite_ext(sprite_index,image_index,x+draw_x,y+draw_y,image_xscale,image_yscale,draw_x,image_blend,image_alpha)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(my_color)
draw_text(x+40+draw_x,y+draw_y+6,my_text)
// --- end code ---
