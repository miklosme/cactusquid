// object object0 (index 0)
// sprite: sprite2
// mask: sprite3
// parent: block
// solid=1 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0
left=place_free(x-17,y)
right=place_free(x+17,y)
if left=0 and right=0 image_index=0
if left=1 and right=0 image_index=1
if left=0 and right=1 image_index=2
if left=1 and right=1 image_index=3
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(1,c_sheldon,0,0)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_white,image_alpha)
d3d_set_fog(0,0,0,0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
