// object button (index 7)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: collision with throwing_star (type=4, subtype=5) =====
// --- code action ---
if image_index=0 sound_play(door_snd)
image_index=1 
with operate image_speed=0.25
with other hit=1
// --- end code ---
