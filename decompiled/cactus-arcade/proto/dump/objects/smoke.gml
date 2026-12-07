// object smoke (index 20)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.05+random(0.05)
image_yscale=image_xscale
image_speed=0.3+random(0.1)
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(0)
d3d_set_hidden(1)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,make_color_hsv(0,random(25),225+random(30)),0.25+random(0.25))
draw_set_blend_mode(bm_add)
draw_sprite_ext(smokewhite,image_index,x,y,image_xscale,image_yscale,image_angle,make_color_hsv(0,160,255),0.25+random(0.25))
draw_set_blend_mode(bm_normal)
// --- end code ---
