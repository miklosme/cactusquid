// object objGroundTop (index 4)
// sprite: sprGround
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_height+8 instance_destroy()
// --- end code ---
