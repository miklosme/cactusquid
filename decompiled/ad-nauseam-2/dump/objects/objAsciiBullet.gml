// object objAsciiBullet (index 19)
// sprite: sprLetters
// mask: -1
// parent: objEnemyProjectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(27)
image_speed=0
image_xscale=0.6+random(0.4)
image_yscale=image_xscale
energie=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(50),255,255)
image_angle+=hspeed*3
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
