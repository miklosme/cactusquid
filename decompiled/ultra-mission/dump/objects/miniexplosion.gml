// object miniexplosion (index 7)
// sprite: sprite8
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5-random(0.2)
image_blend=make_color_hsv(50,random(255),255)
image_index=1
direction=random(360)
speed=random(1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(50,random(255),255)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
