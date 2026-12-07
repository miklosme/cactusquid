// object shot (index 0)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.1
image_blend=c_yellow
scale=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if type=0 image_blend=make_color_hsv(random(50),random(255),255) else image_blend=make_color_hsv(150+random(50),random(255),255)
if scale<target scale+=target*0.1
image_xscale=scale*0.9+random(scale*0.2)
image_index=random(16)
// --- end code ---

// ===== EVENT: collision with enemybullet (type=4, subtype=4) =====
// --- code action ---
if type=1 {with other instance_destroy()}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
