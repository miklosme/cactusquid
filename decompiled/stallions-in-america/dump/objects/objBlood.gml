// object objBlood (index 2)
// sprite: sprBigBlood
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(2)
image_yscale=image_xscale
image_speed=0
gravity=0.2
image_blend=global.bloodcolor
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_index=direction*(1/45)
if speed>3 sprite_index=sprBigBlood else sprite_index=sprSmallBlood
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=4) =====
// --- code action ---
instance_create(x,y,objExplosion)
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
