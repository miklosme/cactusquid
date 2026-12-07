// object other_vent (index 19)
// sprite: vent_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_text="The vent is empty now!"
// --- end code ---

// ===== EVENT: collision with you (type=4, subtype=1) =====
// --- code action ---
if keyboard_check(vk_up) and global.vent_open=1
{
image_index=2 global.clogg=1 alarm[0]=2
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.vent_open=1
{
image_index=1
if global.clogg=0 {my_text="A bag was hidden in here...#It's full of money!"} else {my_text="The vent is empty now!"}
}
else {image_index=0 my_text="This airvent#seems clogged!"}
image_speed=0
// --- end code ---
