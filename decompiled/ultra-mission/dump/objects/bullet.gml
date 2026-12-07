// object bullet (index 4)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=-y*(1/16)
// --- end code ---

// ===== EVENT: collision with searcher (type=4, subtype=21) =====
// --- code action ---
instance_destroy()
instance_create(x,y,spark)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=20) =====
// --- code action ---
move_contact_solid(direction,-1)
instance_destroy()
my_id=instance_create(x,y,spark)
my_id.direction=direction-200+random(40)
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=17) =====
// --- code action ---
instance_destroy()
instance_create(x,y,spark)
other.energie-=1
// --- end code ---

// ===== EVENT: collision with civilian (type=4, subtype=10) =====
// --- code action ---
instance_destroy()
repeat (3) instance_create(x,y,blood)
other.energie-=1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
