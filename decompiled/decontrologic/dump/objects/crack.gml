// object crack (index 6)
// sprite: crack_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=16) =====
// --- code action ---
image_index=1 global.crack_open=1
with other instance_destroy()
sound_play(smack)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.crack_open=0 my_text="Hmm, looks like there's a#crack in the wall here." else {instance_destroy() instance_create(x,y,open_crack)}
// --- end code ---
