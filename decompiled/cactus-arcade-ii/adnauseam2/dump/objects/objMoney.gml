// object objMoney (index 31)
// sprite: sprMoney
// mask: -1
// parent: objEnemyProjectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.1)
image_xscale=0.1
image_yscale=0.1
energie=2
scale=0.9+random(0.2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>5 speed-=0.05
if image_xscale<scale image_xscale+=0.05 else image_xscale=scale
image_yscale=image_xscale
image_angle=direction
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
