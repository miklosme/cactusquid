// object explosion (index 15)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=random(4)
image_yscale=image_xscale
image_speed=0.2+random(0.1)
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=random(360)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
