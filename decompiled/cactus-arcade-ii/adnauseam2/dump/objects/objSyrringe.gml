// object objSyrringe (index 25)
// sprite: sprSyrringe
// mask: -1
// parent: objEnemyProjectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=8
image_speed=0.15+random(0.1)
image_xscale=0.1
image_yscale=0.1
scale=0.9+random(0.2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objPlayer) motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.2) else motion_add(point_direction(x,y,320,1000),0.3)
image_angle=direction
if image_xscale*10<floor(scale*10) image_xscale+=0.05 else image_xscale=scale
image_yscale=image_xscale
if speed>6 speed=6
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
