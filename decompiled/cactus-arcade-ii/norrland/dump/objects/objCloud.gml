// object objCloud (index 6)
// sprite: sprCloud
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6+random(3)
image_yscale=4+random(3)
hspeed=image_xscale*0.01
image_blend=c_black//merge_color(background_color,c_white,0.2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
