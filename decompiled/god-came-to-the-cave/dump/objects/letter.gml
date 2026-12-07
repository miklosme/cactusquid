// object letter (index 29)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=90
angle=-15+random(30)
scale=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
scale=0.5+lengthdir_y(0.5,my_dir)
if my_dir<450 my_dir+=2 else instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_set_font(font1)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(x,y,my_letter,scale,scale,angle)
// --- end code ---
