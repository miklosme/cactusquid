// object objSmoke (index 4)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.1)
image_blend=c_gray
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
