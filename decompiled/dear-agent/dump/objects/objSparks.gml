// object objSparks (index 6)
// sprite: sprSparks
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(50),random(255),255)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
