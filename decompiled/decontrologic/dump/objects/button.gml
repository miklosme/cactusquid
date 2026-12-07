// object button (index 10)
// sprite: button_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text="I pushed the button!"
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index=1 and !instance_exists(lamp) 
{
jbfmod_init(3,16)
jbfmod_load_song(1,"c-heart.xm")
jbfmod_play_song(1)
/*
instance_create(80,112,flower)
instance_create(128,112,flower)
instance_create(176,112,flower)
*/
instance_create(80,48,lamp)
instance_create(128,48,lamp)
instance_create(176,48,lamp)
}
// --- end code ---

// ===== EVENT: collision with you (type=4, subtype=1) =====
// --- code action ---
if keyboard_check(vk_up)=1 {image_index=1 global.pushed_button=1}
// --- end code ---
