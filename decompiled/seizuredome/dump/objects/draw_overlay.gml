// object draw_overlay (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start>-4 start-=0.1 else start=0
draw_set_blend_mode(bm_add)
draw_sprite_tiled_ext(scanlines,0,0,start,1,1,c_gray,1)
draw_circle_color(400,300,700,make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(400,300,700,c_black,make_color_hsv(0,0,85),0)
draw_set_blend_mode(bm_normal)
// --- end code ---
