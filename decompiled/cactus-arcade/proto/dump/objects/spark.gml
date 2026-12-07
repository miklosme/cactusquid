// object spark (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.1
gravity_direction=270
gravity=0.025
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed<0.2 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_hidden(0)
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,speed*0.5,c_red,c_black,0)
draw_circle_color(x,y,speed*0.25,c_white,c_black,0)
draw_set_blend_mode(bm_normal)
// --- end code ---
