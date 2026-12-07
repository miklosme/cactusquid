// object floorblood (index 19)
// sprite: blood
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(11)
image_speed=0
image_blend=make_color_hsv(0,0,255-random(65))
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(image_blend)
d3d_set_fog(0,0,0,0)
d3d_draw_floor(x-6,y-6,0.1,x+6,y+6,0.1,sprite_get_texture(sprite_index,image_index),1,1)
// --- end code ---
