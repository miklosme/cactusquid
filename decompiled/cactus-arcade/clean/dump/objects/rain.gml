// object rain (index 83)
// sprite: sprite73
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=4+random(10)
vspeed=image_yscale
image_alpha=image_yscale/10
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>room_height instance_destroy()
// --- end code ---
