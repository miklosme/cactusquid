// object drop (index 19)
// sprite: sprite27
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=4
sound_play(beep2)
// --- end code ---

// ===== EVENT: collision with object15 (type=4, subtype=15) =====
// --- code action ---
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
instance_destroy()
// --- end code ---
