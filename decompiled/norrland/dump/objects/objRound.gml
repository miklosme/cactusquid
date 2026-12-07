// object objRound (index 56)
// sprite: sprRound
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(50,100,200)
image_speed=0.2
image_xscale=5
image_yscale=5
gravity=0.5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=make_color_hsv(50,100,200)
draw_snap()
// --- end code ---
