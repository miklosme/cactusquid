// object gun (index 1)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
image_yscale=player.image_xscale
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
if reload>0 exit
reload=30
my_id=instance_create(x,y,bullet2)
my_id.speed=6
my_id.direction=image_angle
my_id.image_angle=image_angle
sound_play(shoot2)
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if reload>0 exit
reload=4
my_id=instance_create(x,y,bullet)
my_id.speed=8
my_id.direction=image_angle-2+random(4)
my_id.image_angle=my_id.direction
sound_play(shoot1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---

// --- end code ---
