// object objBigExplosion (index 13)
// sprite: sprExplosion
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=-10+random(20)
image_xscale=2+random(2)
image_yscale=image_xscale
image_speed=0.25+random(0.1)
image_blend=global.firecolor
hspeed=-2+random(4)
gravity=0.1
gravity_direction=90
friction=0.05
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
