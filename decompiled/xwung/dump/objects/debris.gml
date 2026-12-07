// object debris (index 3)
// sprite: sprite17
// mask: -1
// parent: lethal
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
out=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=0 instance_create(x,y,blip)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,50,240+random(15))
image_angle+=hspeed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
out=1
instance_destroy()
// --- end code ---
