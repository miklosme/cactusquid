// object explosion (index 4)
// sprite: sprExplosion
// mask: -1
// parent: visibles
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=-120+random(240)
direction=image_angle+90
speed=2+random(2)
image_xscale=0.8+random(2)
image_yscale=image_xscale
image_speed=0.1+random(0.1)
anglespeed=-1+random(2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(h,s*0.5+random(s*0.5),v-random(30))
if round(random(1)) image_blend=c_black
image_angle+=anglespeed
if y>250 y=250
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
