// object objShot (index 21)
// sprite: sprShot
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
// --- end code ---

// ===== EVENT: collision with objHouse (type=4, subtype=6) =====
// --- code action ---
if other.solid=1 {sound_play(blow) instance_destroy()}
if other.image_index<4 other.image_index+=1 else
{
other.image_index=5
other.solid=0
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
