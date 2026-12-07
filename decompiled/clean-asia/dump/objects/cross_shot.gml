// object cross_shot (index 15)
// sprite: sprite15
// mask: -1
// parent: enemy_projectile
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=3
image_blend=c_red
bounce=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.6+random(0.4)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
