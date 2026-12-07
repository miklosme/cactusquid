// object objRocks (index 64)
// sprite: sprRocks
// mask: -1
// parent: objSolid
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(0,0,120)
image_index=random(100)
image_speed=0
image_xscale=4+random(8)
image_yscale=4+random(8)
move_contact_solid(270,-1)
y+=16+floor(random(room_height-y)*(1/16))*16
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
x-=image_xscale
y+=image_yscale
image_blend=make_color_hsv(0,0,90)
draw_snap()
image_blend=color
y-=image_yscale
x+=image_xscale
draw_snap()
// --- end code ---
