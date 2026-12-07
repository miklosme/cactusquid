// object object6 (index 6)
// sprite: sprite12
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: collision with throwing_star (type=4, subtype=5) =====
// --- code action ---
with other hit=1
if image_speed=0 sound_play(beep3)
image_speed=0.2
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
