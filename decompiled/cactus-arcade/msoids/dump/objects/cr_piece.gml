// object cr_piece (index 3)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
color1=c_white
color2=c_black
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(color1)
draw_paint_rectangle_angle_c(0,image_angle,0,4)
draw_set_color(color2)
draw_paint_rectangle_angle_c(1,image_angle,1,4)
// --- end code ---
