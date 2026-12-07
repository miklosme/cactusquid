// object objBloodSplat (index 85)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.5
image_xscale=4
image_yscale=4
image_blend=make_color_hsv(0,100,180)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
if speed<=0.2 instance_destroy()
// --- end code ---
