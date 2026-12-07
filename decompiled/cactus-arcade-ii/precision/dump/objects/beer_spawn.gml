// object beer_spawn (index 2)
// sprite: appear_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.1)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_create(x,y,beer_bottle)
visible=0
image_index=0
image_speed=0
// --- end code ---
