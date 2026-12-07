// object objLaser (index 9)
// sprite: sprLaser
// mask: -1
// parent: objHazard
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.1)
image_index=random(10)
alarm[0]=100
if y>0 and place_free(x,y-4) instance_create(x,y-16,object_index)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100
visible=!visible
// --- end code ---
