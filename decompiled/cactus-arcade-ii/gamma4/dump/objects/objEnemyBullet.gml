// object objEnemyBullet (index 9)
// sprite: sprPlayer
// mask: -1
// parent: objDangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_red
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
