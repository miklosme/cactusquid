// object die (index 29)
// sprite: sprite34
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
sound_play(deathsnd)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
get_kill.alarm[0]=100
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
