// object edit_square_small (index 28)
// sprite: sprite17
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: collision with edit_square_small (type=4, subtype=28) =====
// --- code action ---
if id>other.id instance_destroy()
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---
