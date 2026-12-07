// object arrow_shooter (index 11)
// sprite: sprite18
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=30
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(x,y-10,arrow)
alarm[0]=60
// --- end code ---
