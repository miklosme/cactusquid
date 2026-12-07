// object chunks (index 102)
// sprite: sprite84
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_index=floor(random(4))
image_speed=0
speed=3+random(2)
rotate_speed=-10+random(20)
h=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=rotate_speed
if h<250 h+=25 else h=0
image_blend=make_color_hsv(120,200,150+random(75))
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
