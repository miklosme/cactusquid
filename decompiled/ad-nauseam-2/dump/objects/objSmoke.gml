// object objSmoke (index 37)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.9+random(0.3)
image_yscale=0.9+random(0.3)
image_angle=random(360)
speed=0.2+random(0.5)
direction=random(360)
image_speed=0.15+random(0.1)
image_blend=make_color_hsv(0,0,100+random(25))
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
