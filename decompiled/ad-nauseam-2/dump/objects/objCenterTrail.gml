// object objCenterTrail (index 11)
// sprite: sprCenterSpr
// mask: -1
// parent: objEnemyProjectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15
image_angle=random(360)
image_xscale=0.75-random(0.2)
image_yscale=image_xscale
amount=1
energie=1
gravity_direction=random(360)
gravity=0.05
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>10 speed=10
image_blend=merge_color(c_white,color1,amount)
if amount>0 amount-=0.01 else amount=0
image_angle+=hspeed
if image_xscale>0.05 image_xscale-=0.0025 else {instance_destroy()}
image_yscale=image_xscale
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
