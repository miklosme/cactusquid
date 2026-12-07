// object object16 (index 16)
// sprite: sprite12
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
action_move("010000010", 2, /*relative=*/0);
// --- code action ---
if global.colors=1 image_blend=c_red else image_blend=global.color
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.25+random(0.5)
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
action_reverse_ydir();
