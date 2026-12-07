// object objEnd (index 122)
// sprite: sprHanging
// mask: -1
// parent: objSolid
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6
image_yscale=4

image_blend=make_color_hsv(50,60,120)
image_speed=0.1
sound_loop(sndEnd)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
image_blend=make_color_hsv(0,100,60)
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---
