// object powertank (index 15)
// sprite: sprite11
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_lime else image_blend=global.color
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
if !instance_exists(player) exit
if player.limit=0 visible=1
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if visible=1 {other.limit=75 sound_play(pickup) visible=0}
// --- end code ---
