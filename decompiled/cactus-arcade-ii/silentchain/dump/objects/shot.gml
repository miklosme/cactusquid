// object shot (index 7)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: collision with enemy (type=4, subtype=1) =====
// --- code action ---
move_bounce_all(1)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,12+random(3),c_gray,c_black,0)
draw_set_blend_mode(bm_normal)
draw_circle_color(x,y,4+random(1),c_white,make_color_hsv(random(255),random(255),255),0)
// --- end code ---
