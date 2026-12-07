// object objCartridge (index 11)
// sprite: sprCartridge
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=hspeed*10
if y>view_yview[0]+320 instance_destroy()
// --- end code ---
