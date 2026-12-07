// object objAscii1 (index 18)
// sprite: sprAscii1
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.05)
image_xscale=0.9+random(0.1)
image_yscale=image_xscale
ammo=4
stage=0
energie=24
reload=0
image_blend=c_black
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
image_angle=direction+90
if stage=0
{
if instance_exists(objPlayer) motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.3) else motion_add(point_direction(x,y,320,1000),0.3)
if speed>0.5 {speed-=0.5 exit}
if ammo>0 
{
if reload=0
{
reload=30
ammo-=1
repeat (8)
{
my_id=instance_create(x+lengthdir_x(40,image_angle-130),y+lengthdir_y(40,image_angle-130),objAsciiBullet)
my_id.direction=direction-15+random(30)
my_id.speed=3+random(1)
my_id=instance_create(x+lengthdir_x(40,image_angle-50),y+lengthdir_y(40,image_angle-50),objAsciiBullet)
my_id.direction=direction-15+random(30)
my_id.speed=3+random(1)
}
}
}
else stage+=1
}

if stage=1
{
motion_add(point_direction(320,480,x,y),0.3)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if stage=1 instance_destroy()
// --- end code ---
