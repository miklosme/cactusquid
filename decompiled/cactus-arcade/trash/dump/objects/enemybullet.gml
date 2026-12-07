// object enemybullet (index 4)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.3+random(3)
image_yscale=0.3+random(3)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_index=random(16)
image_angle=random(360)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
