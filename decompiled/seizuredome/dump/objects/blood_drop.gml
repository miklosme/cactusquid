// object blood_drop (index 6)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1+random(2)
image_yscale=1+random(2)
image_blend=make_color_hsv(0,255,255-random(100))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>0 image_xscale-=0.1 else instance_destroy()
if image_yscale>0 image_yscale-=0.1 else instance_destroy()
image_angle=random(360)
direction+=-10+random(20)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
