// object miniexplosion (index 12)
// sprite: expwhite
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.25-random(0.1)
image_yscale=image_xscale
image_speed=0.25+random(0.75)
gravity=0.05
gravity_direction=270
friction=0.025
image_blend=c_red
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
//image_angle=direction-90
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_hidden(0)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
draw_set_blend_mode(bm_add)
draw_sprite_ext(expwhite,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,1)
draw_set_blend_mode(bm_normal)
// --- end code ---
