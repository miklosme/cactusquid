// object objWerewolfIntro (index 74)
// sprite: sprWerewolfIntro
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=room_width/sprite_width
image_yscale=image_xscale
vspeed=2.5
image_alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_alpha<1 image_alpha+=0.1
if y-260*image_yscale>room_height-360 and !instance_exists(objMenu) instance_create(480,192,objMenu)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y-260*image_yscale>room_height-96 {instance_destroy()}
// --- end code ---
