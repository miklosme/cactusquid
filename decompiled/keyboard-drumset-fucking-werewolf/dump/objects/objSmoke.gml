// object objSmoke (index 9)
// sprite: sprSmoke
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1.5+random(1)
image_yscale=image_xscale
image_speed=0.15+random(0.1)
image_blend=c_white
friction=0.05
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_outline()
// --- end code ---
