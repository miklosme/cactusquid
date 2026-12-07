// object objPickUp (index 12)
// sprite: sprPickUp
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(0,100,150)
image_xscale=5
image_yscale=3
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
depth=1000-y
y-=image_yscale*2
x+=image_xscale*2
color=image_blend
image_blend=merge_color(color,c_black,0.5)
draw_snap()

y+=image_yscale*2
x-=image_xscale*2
image_blend=color
draw_snap()
// --- end code ---
