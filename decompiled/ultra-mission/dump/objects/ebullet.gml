// object ebullet (index 18)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=2
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=20) =====
// --- code action ---
move_contact_solid(direction,-1)
instance_destroy()
my_id=instance_create(x,y,spark)
my_id.direction=direction-200+random(40)
my_id=instance_create(x,y,spark)
my_id.direction=direction-200+random(40)
my_id=instance_create(x,y,spark)
my_id.direction=direction-200+random(40)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
