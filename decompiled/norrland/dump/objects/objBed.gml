// object objBed (index 34)
// sprite: sprBed
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=8
image_blend=make_color_hsv(130,100,180)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(100,100,180)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---
