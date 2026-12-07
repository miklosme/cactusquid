// object title_indian (index 17)
// sprite: sprite17
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
if point_distance(x,y,1300,1200)<10 instance_destroy()
motion_add(point_direction(x,y,1300,1200),0.2)
if speed>5 speed=5
}
else
{
motion_add(point_direction(x,y,800,600),point_distance(x,y,800,600)*0.02)
if speed>1+point_distance(x,y,800,600)*0.1 speed=1+point_distance(x,y,800,600)*0.1
}
image_angle=-hspeed*4
image_blend=background_color
// --- end code ---
