// object objPlayer (index 18)
// sprite: sprHuman
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
view_object[0]=object_index
room_persistent=1
// --- end code ---

// ===== EVENT: collision with objSuit (type=4, subtype=19) =====
// --- code action ---
with other instance_destroy()
instance_create(x,y,objSpaceMan)
instance_destroy()
sound_play(step)
room=note
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+8,y) x+=8
image_index+=0.25
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-8,y) x-=8
image_index+=0.25
// --- end code ---
