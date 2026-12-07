// object objAscii2 (index 23)
// sprite: sprAscii2
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=9.5
friction=0.15
shot=0
image_speed=0.15
energie=64
image_blend=c_black
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if vspeed=0
{
if reload>0 {reload-=1 exit}
if reload=0
{
reload=90
dir=random(360)
repeat (16)
{
my_id=instance_create(x-60,y-60,objAsciiBullet)
my_id.gravity=0.2
my_id.direction=70+random(40)
my_id.speed=3+random(4)
my_id=instance_create(x,y-60,objAsciiBullet)
my_id.gravity=0.2
my_id.direction=70+random(40)
my_id.speed=2+random(4)
my_id=instance_create(x+60,y-60,objAsciiBullet)
my_id.gravity=0.2
my_id.direction=70+random(40)
my_id.speed=3+random(4)
}
friction=0
}
}
// --- end code ---
