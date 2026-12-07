// object letter (index 9)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
start_x=x
start_y=y
image_blend=c_lime
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
motion_add(point_direction(x,y,my_x,my_y),0.15)
if speed>3 speed=3
}
else
{
motion_add(point_direction(x,y,start_x,start_y),0.2)
if speed>30 instance_destroy()
}
image_angle=-hspeed*5
// --- end code ---

// ===== EVENT: collision with letter (type=4, subtype=9) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.1)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if instance_exists(player) instance_destroy()
// --- end code ---
