// object objSmoke (index 5)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1+random(0.25)
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=3) =====
// --- code action ---
speed=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
