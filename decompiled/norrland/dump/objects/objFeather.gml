// object objFeather (index 61)
// sprite: sprFeather
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(50,100,200)
image_speed=0.2
image_xscale=3-random(1)
image_yscale=3-random(1)
gravity=0.1
image_index=random(100)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if speed>3 speed=3
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=make_color_hsv(0,0,100)
draw_snap()
// --- end code ---
