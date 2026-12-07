// object objTV (index 32)
// sprite: sprTV
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=5
image_blend=make_color_hsv(180,100,180)
image_speed=0.5
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(180,100,180)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---
