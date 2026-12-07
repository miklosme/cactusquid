// object airvent (index 17)
// sprite: vent_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=16) =====
// --- code action ---
image_index=1
global.vent_open=1
with other instance_destroy()
sound_play(smack)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.clogg=0 my_text="This airvent#seems clogged." else my_text="I feel a fresh breeze#from the vent now."
// --- end code ---
