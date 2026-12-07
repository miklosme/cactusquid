// object smoke (index 14)
// sprite: smokspr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(1)
image_yscale=2+random(1)
speed=random(1)
direction=random(360)
image_angle=random(360)
image_speed=0.1+random(0.1)
image_blend=make_color_hsv(0,0,random(100))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_alpha>0 image_alpha-=0.02 else instance_destroy()
image_xscale+=0.2 
image_yscale=image_xscale
// --- end code ---
