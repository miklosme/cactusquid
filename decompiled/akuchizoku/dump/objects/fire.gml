// object fire (index 107)
// sprite: fire_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
depth=-y
image_xscale=4
image_yscale=4
image_speed=0.2+random(0.1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(30+random(20),random(255),255)
if x>-64 x-=4 else instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
