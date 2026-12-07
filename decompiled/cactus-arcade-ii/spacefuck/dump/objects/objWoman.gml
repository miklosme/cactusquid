// object objWoman (index 9)
// sprite: sprWoman
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objSpaceMan)
{
if objSpaceMan.x<x image_xscale=-4 else image_xscale=4
}
// --- end code ---
