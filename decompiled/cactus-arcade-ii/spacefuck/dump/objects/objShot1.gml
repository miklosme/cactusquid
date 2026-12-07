// object objShot1 (index 23)
// sprite: sprShot2
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: collision with objMan (type=4, subtype=8) =====
// --- code action ---
with other 
{
sound_play(step)
instance_create(x,y,objDead)
instance_destroy()
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objHouse (type=4, subtype=6) =====
// --- code action ---
instance_destroy()
sound_play(step)
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=2) =====
// --- code action ---
instance_destroy()
sound_play(step)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
