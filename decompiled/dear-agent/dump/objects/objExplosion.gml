// object objExplosion (index 10)
// sprite: sprExplosion
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_speed=0.2+random(0.1)
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(50),random(255),255)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,round(x*0.25)*4,round(y*0.25)*4,image_xscale,image_yscale,0,image_blend,1)
// --- end code ---
