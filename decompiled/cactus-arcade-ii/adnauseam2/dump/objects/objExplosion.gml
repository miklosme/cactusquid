// object objExplosion (index 4)
// sprite: sprExplosion
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.5+random(1)
image_yscale=image_xscale
direction=random(360)
speed=random(2)
image_speed=0.15+random(0.1)
image_angle=random(360)
image_index=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(20+random(30),random(255),255)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
