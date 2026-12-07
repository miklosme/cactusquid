// object objMushroom (index 63)
// sprite: sprMushrooms
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(100)
image_speed=0
image_xscale=2+random(2)
image_yscale=2+random(2)
image_blend=make_color_hsv(random(255),50,120)
move_contact_solid(270,-1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=color
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---
