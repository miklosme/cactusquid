// object coconut (index 19)
// sprite: sprite17
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.75+random(0.5)
image_yscale=0.75+random(0.5)
image_angle=random(360)
hit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0 image_angle+=5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();
