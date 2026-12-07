// object ebullet (index 5)
// sprite: sprEBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=2
image_yscale=4
image_blend=c64_orange
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
