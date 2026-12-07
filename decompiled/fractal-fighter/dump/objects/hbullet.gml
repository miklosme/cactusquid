// object hbullet (index 11)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//image_blend=c_yellow
homing=120
reload=20
image_speed=0.5
image_yscale=0.3
image_xscale=0.3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 {reload-=1 exit}
if homing>0
{
homing-=1
if instance_exists(player)
{
motion_add(point_direction(x,y,player.x,player.y),0.14)
}
else {if speed<12 speed+=0.14}
}
else {if speed<12 speed+=0.14}
image_xscale=speed*0.15
if image_xscale<0.25 image_xscale=0.25
image_angle=direction
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
