// object cn_piece (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(gameplay.textcolor1)
draw_paint_rectangle_c(0,4)
draw_set_color(c_black)
draw_paint_rectangle_c(1,4)
// --- end code ---
