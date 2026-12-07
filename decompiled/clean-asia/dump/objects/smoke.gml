// object smoke (index 109)
// sprite: smoke_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_speed=0.2+random(0.2)
image_blend=make_color_hsv(42,150+random(100),200+random(50))
image_xscale=0.5+random(0.5)
image_yscale=image_xscale
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
