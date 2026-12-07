// object obj_p (index 11)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
threeshot=0
lasershot=0
electro=0
my_dir=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
repeat(8) instance_create(x-32+random(64),y-32+random(64),glim)
gameplay.blow=1
if object_index=p1 instance_create(x,y,dead_p1)
if object_index=p2 instance_create(x,y,dead_p2)
gameplay.alarm[0]=2
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=6) =====
// --- code action ---
with obj_p instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
if other.image_blend=c_red 
{
with obj_p instance_destroy()
}
// --- end code ---
