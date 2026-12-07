// object bullet (index 2)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=6
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_blend=c_red
{
image_xscale=1+random(1)
image_yscale=1+random(1)
image_angle=random(360)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
