// object move_tazer2 (index 48)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color
// --- end code ---
action_move_contact(270, -1, 0);
action_snap(16, 16);
action_set_hspeed(1, /*relative=*/0);

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
if place_free(x+hspeed*32,y+6) or !place_free(x+hspeed,y) hspeed=-hspeed
// --- end code ---
