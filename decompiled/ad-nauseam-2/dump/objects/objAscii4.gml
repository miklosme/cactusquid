// object objAscii4 (index 22)
// sprite: sprAscii4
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
energie=38
reload=0
image_blend=c_black
start_x=x
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if reload=0
{
reload=5
repeat (2)
{
my_id=instance_create(x+lengthdir_x(40,image_angle+90),y+lengthdir_y(40,image_angle+90),objAsciiBullet)
my_id.direction=direction-15+random(30)-180
my_id.speed=3+random(1)
my_id.gravity=0.1
my_id=instance_create(x+lengthdir_x(40,image_angle+135),y+lengthdir_y(40,image_angle+135),objAsciiBullet)
my_id.direction=direction-15+random(30)-180
my_id.speed=3+random(1)
my_id.gravity=0.1
my_id=instance_create(x+lengthdir_x(40,image_angle+45),y+lengthdir_y(40,image_angle+45),objAsciiBullet)
my_id.direction=direction-15+random(30)-180
my_id.speed=3+random(1)
my_id.gravity=0.1
}
}
image_angle=direction+90
if stage=0
{
motion_add(point_direction(x,y,320,1000),0.3)
if y>280 stage+=1
}
if stage=1
{
if start_x<320 motion_add(point_direction(0,480,x,y),0.3) else motion_add(point_direction(640,480,x,y),0.3)
}

if speed>3 speed-=0.5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if stage=1 instance_destroy()
// --- end code ---
