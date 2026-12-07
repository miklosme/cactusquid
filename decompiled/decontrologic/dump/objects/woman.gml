// object woman (index 9)
// sprite: woman_spr
// mask: -1
// parent: talker
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
my_text="It's really hot in here!#Why don't you fix it!"
image_blend=c_red
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.clogg=1 {my_text="I'm not feeling#hot anymore!" image_blend=c_lime} else image_index=c_red
// --- end code ---
