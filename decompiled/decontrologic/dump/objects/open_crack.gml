// object open_crack (index 18)
// sprite: crack_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_index=1
// --- end code ---

// ===== EVENT: collision with you (type=4, subtype=1) =====
// --- code action ---
if keyboard_check(vk_up)
{
keyboard_clear(vk_up)
if room=the_crack room=beyond_crack else room=the_crack
}
// --- end code ---
