// object laser_grow (index 13)
// sprite: sprite14
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_id=-1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index<38 image_index+=1 else instance_destroy()
if image_index=15 {my_id=instance_create(x,y,enemy_laser)}
if instance_exists(my_id)
{
if instance_exists(master) my_id.image_angle=master.image_angle
my_id.x=x
my_id.y=y
}
// --- end code ---
