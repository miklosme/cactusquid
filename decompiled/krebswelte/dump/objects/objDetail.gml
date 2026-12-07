// object objDetail (index 7)
// sprite: sprMisc
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_index=floor(random(16))
if place_meeting(x,y,objDetail) instance_destroy()
if place_meeting(x,y,parEnemy) instance_destroy()
// --- end code ---
