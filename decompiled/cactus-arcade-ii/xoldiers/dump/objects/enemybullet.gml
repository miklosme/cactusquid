// object enemybullet (index 16)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>0 image_xscale-=0.03 else instance_destroy()
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=12) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
