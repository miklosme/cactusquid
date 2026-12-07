// object objSpaceFuck (index 11)
// sprite: sprSpaceFuck
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_speed=0
if !variable_global_exists("start")
{
global.start=1
jbfmod_init(3,16)
jbfmod_load_song(1,"mega_heli.xm")
jbfmod_play_song(1)
jbfmod_set_looping(1)
global.colors=1
global.my_background=background2
global.surfon=1
}
if global.start=3 image_index=1
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room_goto_next()
// --- end code ---
