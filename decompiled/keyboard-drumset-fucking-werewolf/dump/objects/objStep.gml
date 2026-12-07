// object objStep (index 24)
// sprite: sprStep
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(30,100,200)
image_xscale=2
image_yscale=2
image_speed=0.35
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x-2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x+2,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)

draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
