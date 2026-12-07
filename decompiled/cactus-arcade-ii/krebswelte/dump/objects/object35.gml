// object object35 (index 35)
// sprite: sprMenu
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.random=image_index
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
image_index=!image_index
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
image_index=!image_index
// --- end code ---
