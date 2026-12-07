// object laser (index 13)
// sprite: laser_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_alpha=0
image_speed=0
image_index=1
image_xscale=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=turn*image_alpha
if image_alpha<1 image_alpha+=0.025 else {if image_index=1 sound_play(laser_snd) if image_index<16 image_index+=0.25 else instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_hidden(0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,0.5+random(0.1),image_angle,image_blend,(0.25+random(0.5))*image_alpha)
draw_set_blend_mode(bm_add)
draw_sprite_ext(laser_white,image_index,x,y,image_xscale,0.75+random(0.1),image_angle,c_red,image_alpha)
draw_set_blend_mode(bm_normal)
d3d_set_hidden(1)
// --- end code ---
