// object objWaterDrop (index 20)
// sprite: sprShowerWater
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=1
image_speed=0
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=3) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_index=direction*(1/45)
draw_sprite_snap()
// --- end code ---
