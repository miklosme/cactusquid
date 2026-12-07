// object objAscii3 (index 21)
// sprite: sprAscii3
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=9.5
friction=0.15
shot=0
image_speed=0.15
energie=48
image_blend=c_black
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if vspeed=0
{
if x<320 image_angle+=2 else image_angle-=2
if reload>0 {reload-=1 exit}
if reload=0
{
reload=10
i=0
repeat (4)
{
dir=-15
repeat (4)
{
my_id=instance_create(x+lengthdir_x(100,image_angle+90*i),y+lengthdir_y(100,image_angle+90*i),objAsciiBullet)
my_id.direction=image_angle+90*i+dir
my_id.speed=4
dir+=10
}
i+=1
}
friction=0
}
}
// --- end code ---
